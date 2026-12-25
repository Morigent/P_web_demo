import { useEffect, useMemo, useState } from 'react';
import { request } from '../lib/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useCollection } from '../context/CollectionContext.jsx';
import Loading, { ErrorBox } from '../components/ui.jsx';

const TYPE_STYLES = {
    anime: 'bg-red-100 text-red-800',
    manga: 'bg-purple-100 text-purple-800',
    drama: 'bg-blue-100 text-blue-800',
    donghua: 'bg-amber-100 text-amber-800',
};

function CollectionButton({ mediaId }) {
    const { add, remove, has } = useCollection();
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const inCollection = has(mediaId);

    const onClick = async () => {
        setBusy(true);
        setError('');
        try {
            if (inCollection) await remove(mediaId);
            else await add(mediaId);
        } catch (err) {
            setError(err.message);
        } finally {
            setBusy(false);
        }
    };

    return (
        <div className="mt-3">
            <button
                type="button"
                onClick={onClick}
                disabled={busy}
                className={`w-full px-3 py-2 rounded-lg text-sm font-semibold disabled:opacity-60 disabled:cursor-not-allowed ${
                    inCollection
                        ? 'bg-gray-200 text-gray-800 hover:bg-gray-300'
                        : 'bg-red-900 text-white hover:bg-red-800'
                }`}
            >
                {busy
                    ? 'Memproses…'
                    : inCollection
                      ? 'Hapus dari Koleksi'
                      : 'Tambah ke Koleksi'}
            </button>
            {error && <p className="text-xs text-red-700 mt-1">{error}</p>}
        </div>
    );
}

export default function MediaCard({ item }) {
    const { isAuthenticated } = useAuth();

    return (
        <article className="bg-white rounded-lg shadow-lg overflow-hidden flex flex-col">
            {item.thumbnail_url ? (
                <img
                    src={item.thumbnail_url}
                    alt={item.title}
                    className="h-48 w-full object-cover"
                    loading="lazy"
                />
            ) : (
                <div className="h-48 w-full bg-gray-200 flex items-center justify-center text-gray-500 text-sm">
                    Tanpa thumbnail
                </div>
            )}
            <div className="p-4 flex flex-col flex-1">
                <div className="flex items-center justify-between gap-2 mb-2">
                    <h3 className="text-lg font-bold">{item.title}</h3>
                    <span
                        className={`text-xs font-semibold px-2 py-1 rounded capitalize ${
                            TYPE_STYLES[item.type] ?? 'bg-gray-100 text-gray-700'
                        }`}
                    >
                        {item.type}
                    </span>
                </div>
                <p className="text-sm text-gray-500 mb-2">
                    {item.genre}
                    {item.release_year ? ` · ${item.release_year}` : ''}
                </p>
                <p className="text-gray-600 text-sm deskripsi">{item.synopsis || 'Belum ada sinopsis.'}</p>
                {isAuthenticated && <CollectionButton mediaId={item.id} />}
            </div>
        </article>
    );
}

export function useMediaList({ search = '', type = '', page = 1 } = {}) {
    const [state, setState] = useState({ items: [], meta: null, loading: true, error: '' });
    const query = useMemo(() => {
        const params = new URLSearchParams();
        if (search) params.set('search', search);
        if (type) params.set('type', type);
        if (page > 1) params.set('page', String(page));
        const qs = params.toString();
        return qs ? `?${qs}` : '';
    }, [search, type, page]);

    useEffect(() => {
        let active = true;
        setState((s) => ({ ...s, loading: true, error: '' }));
        request(`/media${query}`)
            .then((res) => {
                if (!active) return;
                setState({ items: res?.data ?? [], meta: res?.meta ?? null, loading: false, error: '' });
            })
            .catch((err) => {
                if (!active) return;
                setState((s) => ({ ...s, loading: false, error: err.message }));
            });
        return () => {
            active = false;
        };
    }, [query]);

    return state;
}
