import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { request } from '../lib/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useCollection } from '../context/CollectionContext.jsx';
import Loading, { ErrorBox, NoticeBox, FieldError, LinkButton } from '../components/ui.jsx';

const TYPE_STYLES = {
    anime: 'bg-red-100 text-red-800',
    manga: 'bg-purple-100 text-purple-800',
    drama: 'bg-blue-100 text-blue-800',
    donghua: 'bg-amber-100 text-amber-800',
};

function CollectionItem({ item, editable, busy, onRemove }) {
    return (
        <li className="bg-white rounded-lg shadow p-4 flex flex-col sm:flex-row gap-4">
            {item.thumbnail_url ? (
                <img
                    src={item.thumbnail_url}
                    alt={item.title}
                    className="h-24 w-40 object-cover rounded shrink-0"
                />
            ) : (
                <div className="h-24 w-40 bg-gray-200 rounded flex items-center justify-center text-xs text-gray-500 shrink-0">
                    Tanpa thumbnail
                </div>
            )}
            <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2 mb-1">
                    <h3 className="font-bold truncate">{item.title}</h3>
                    <span
                        className={`text-xs font-semibold px-2 py-1 rounded capitalize ${
                            TYPE_STYLES[item.type] ?? 'bg-gray-100 text-gray-700'
                        }`}
                    >
                        {item.type}
                    </span>
                </div>
                <p className="text-sm text-gray-500 mb-1">
                    {item.genre}
                    {item.release_year ? ` · ${item.release_year}` : ''}
                </p>
                <p className="text-gray-600 text-sm deskripsi">{item.synopsis || 'Belum ada sinopsis.'}</p>
                {editable && (
                    <button
                        type="button"
                        onClick={() => onRemove(item)}
                        disabled={busy}
                        className="mt-3 bg-gray-300 text-gray-800 px-3 py-1 rounded text-sm hover:bg-gray-400 disabled:opacity-60"
                    >
                        {busy ? 'Menghapus…' : 'Hapus dari Koleksi'}
                    </button>
                )}
            </div>
        </li>
    );
}

export default function CollectionPage() {
    const { userId } = useParams();
    const { user, isAuthenticated } = useAuth();
    const { items: ownItems, loading: ownLoading, error: ownError, refresh, add, remove } = useCollection();

    const isOwn = !userId || (isAuthenticated && String(user?.id) === String(userId));

    const [other, setOther] = useState({ user: null, items: [], loading: false, error: '' });
    const [catalog, setCatalog] = useState([]);
    const [catalogLoading, setCatalogLoading] = useState(false);
    const [notice, setNotice] = useState('');
    const [actionError, setActionError] = useState('');
    const [busyId, setBusyId] = useState(null);

    // Halaman koleksi pengguna lain (read-only): GET /api/users/{user}.
    useEffect(() => {
        if (isOwn || !userId) return;
        let active = true;
        setOther({ user: null, items: [], loading: true, error: '' });
        request(`/users/${userId}`)
            .then((res) => {
                if (!active) return;
                setOther({
                    user: res?.data ?? null,
                    items: res?.data?.media ?? [],
                    loading: false,
                    error: '',
                });
            })
            .catch((err) => {
                if (!active) return;
                setOther({ user: null, items: [], loading: false, error: err.message });
            });
        return () => {
            active = false;
        };
    }, [isOwn, userId]);

    // Katalog untuk menambah konten ke koleksi sendiri.
    const loadCatalog = useCallback(async () => {
        if (!isOwn) return;
        setCatalogLoading(true);
        try {
            const res = await request('/media?page=1');
            setCatalog(res?.data ?? []);
        } catch {
            // Abaikan; error utama sudah ditangani daftar koleksi.
        } finally {
            setCatalogLoading(false);
        }
    }, [isOwn]);

    useEffect(() => {
        loadCatalog();
    }, [loadCatalog]);

    const onAdd = async (item) => {
        setBusyId(item.id);
        setActionError('');
        setNotice('');
        try {
            await add(item.id);
            setNotice(`Konten “${item.title}” berhasil ditambahkan ke koleksi.`);
        } catch (err) {
            setActionError(err.message);
        } finally {
            setBusyId(null);
        }
    };

    const onRemove = async (item) => {
        setBusyId(item.id);
        setActionError('');
        setNotice('');
        try {
            await remove(item.id);
            setNotice(`Konten “${item.title}” berhasil dihapus dari koleksi.`);
        } catch (err) {
            setActionError(err.message);
        } finally {
            setBusyId(null);
        }
    };

    if (isOwn) {
        const ownIds = new Set(ownItems.map((m) => m.id));
        const available = catalog.filter((m) => !ownIds.has(m.id));

        return (
            <section className="max-w-6xl mx-auto px-6 py-8">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
                    <div>
                        <h1 className="text-3xl font-bold">Koleksi Saya</h1>
                        <p className="text-gray-600 text-sm mt-1">
                            {user?.name} ({user?.role}) — {ownItems.length} konten tersimpan.
                        </p>
                    </div>
                    <div className="flex gap-2">
                        <button
                            type="button"
                            onClick={refresh}
                            disabled={ownLoading}
                            className="bg-red-900 text-white px-3 py-2 rounded-lg hover:bg-red-800 disabled:opacity-60"
                        >
                            {ownLoading ? 'Memuat…' : 'Muat ulang'}
                        </button>
                        <LinkButton to="/">Lihat Katalog</LinkButton>
                    </div>
                </div>

                <div className="space-y-3 mb-6">
                    {notice && <NoticeBox message={notice} />}
                    {actionError && <ErrorBox message={actionError} />}
                </div>

                <h2 className="text-xl font-bold mb-3">Konten dalam Koleksi</h2>
                {ownLoading && ownItems.length === 0 && <Loading text="Memuat koleksi…" />}
                {ownError && <ErrorBox message={ownError} />}
                {!ownLoading && !ownError && ownItems.length === 0 && (
                    <FieldError errors={['Koleksi Anda masih kosong. Tambahkan konten dari daftar di bawah.']} />
                )}
                {ownItems.length > 0 && (
                    <ul className="space-y-4">
                        {ownItems.map((item) => (
                            <CollectionItem
                                key={item.id}
                                item={item}
                                editable
                                busy={busyId === item.id}
                                onRemove={onRemove}
                            />
                        ))}
                    </ul>
                )}

                <h2 className="text-xl font-bold mt-10 mb-3">Tambah dari Katalog</h2>
                {catalogLoading && <Loading text="Memuat katalog…" />}
                {!catalogLoading && available.length === 0 && (
                    <p className="text-gray-600">Semua konten di halaman pertama katalog sudah ada di koleksi Anda.</p>
                )}
                {!catalogLoading && available.length > 0 && (
                    <div className="mt-4 space-y-2">
                        {available.map((item) => (
                            <div key={item.id} className="bg-white rounded-lg shadow px-4 py-3 flex items-center justify-between gap-4">
                                <div className="min-w-0">
                                    <p className="font-semibold truncate">{item.title}</p>
                                    <p className="text-sm text-gray-500">
                                        {item.type} · {item.genre}
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => onAdd(item)}
                                    disabled={busyId === item.id}
                                    className="bg-red-900 text-white px-3 py-1 rounded text-sm hover:bg-red-800 disabled:opacity-60 shrink-0"
                                >
                                    {busyId === item.id ? 'Memproses…' : 'Tambah ke Koleksi'}
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </section>
        );
    }

    return (
        <section className="max-w-6xl mx-auto px-6 py-8">
            <div className="mb-6">
                <h1 className="text-3xl font-bold">
                    Koleksi {other.user ? other.user.name : 'Pengguna'}
                </h1>
                <p className="text-gray-600 text-sm mt-1">
                    {other.user ? `Role: ${other.user.role} · ` : ''}
                    {other.items.length} konten
                </p>
            </div>

            {other.loading && <Loading text="Memuat koleksi pengguna…" />}
            {other.error && <ErrorBox message={other.error} />}
            {!other.loading && !other.error && other.items.length === 0 && (
                <p className="text-gray-600">Pengguna ini belum memiliki konten di koleksinya.</p>
            )}
            {!other.loading && !other.error && other.items.length > 0 && (
                <ul className="space-y-4">
                    {other.items.map((item) => (
                        <CollectionItem key={item.id} item={item} editable={false} />
                    ))}
                </ul>
            )}

            <p className="mt-6 text-sm text-gray-600">
                <Link to="/" className="text-red-900 font-semibold">
                    Kembali ke Home
                </Link>
            </p>
        </section>
    );
}
