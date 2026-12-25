import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import MediaCard, { useMediaList } from '../components/MediaCard.jsx';
import Loading, { ErrorBox, NoticeBox, LinkButton, FieldError } from '../components/ui.jsx';

const CATEGORIES = [
    {
        id: 'anime',
        title: 'Anime',
        description: 'Koleksi anime pilihan, dari yang klasik sampai musim terbaru.',
    },
    {
        id: 'manga',
        title: 'Manga',
        description: 'Baca komik Jepang favorit Anda kapan saja dan di mana saja.',
    },
    {
        id: 'drama',
        title: 'Drama',
        description: 'Drama Asia pilihan — Korea, Jepang, China, hingga Indonesia.',
    },
    {
        id: 'donghua',
        title: 'Donghua',
        description: 'Animasi Tiongkok dengan cerita dan dunia yang memukau.',
    },
];

export default function HomePage() {
    const { isAuthenticated, isCreator } = useAuth();
    const location = useLocation();
    const notice = location.state?.notice;

    const [filters, setFilters] = useState({ search: '', type: '', page: 1 });
    const { items, meta, loading, error } = useMediaList(filters);

    const setFilter = (patch) => setFilters((f) => ({ ...f, page: 1, ...patch }));

    return (
        <>
            <section className="py-16 px-6 bg-white flex flex-col items-center text-center relative overflow-hidden">
                <div className="w-96 h-96 rounded-full bg-blue-200 absolute -top-20 -left-20 opacity-70 blur-2xl -z-10" />
                <h1 className="text-6xl font-bold mb-4">Flip Play</h1>
                <p className="text-gray-600 mb-6">Anime, Manga, Drama, Donghua</p>
                {!isAuthenticated && (
                    <div className="flex gap-3">
                        <LinkButton to="/login">Login</LinkButton>
                        <LinkButton to="/register" className="!bg-gray-800 hover:!bg-gray-700">
                            Register
                        </LinkButton>
                    </div>
                )}
                {isCreator && (
                    <LinkButton to="/studio" className="mt-2">
                        Buka Creator Studio
                    </LinkButton>
                )}
            </section>

            <section className="px-6 py-8 max-w-6xl mx-auto">
                <div className="space-y-3 mb-8">
                    {notice && <NoticeBox message={notice} />}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-10">
                    {CATEGORIES.map((cat) => (
                        <button
                            key={cat.id}
                            type="button"
                            onClick={() => setFilter({ type: cat.id })}
                            className={`text-left rounded-lg shadow-lg p-4 transition ${
                                filters.type === cat.id
                                    ? 'bg-red-900 text-white'
                                    : 'bg-white hover:bg-gray-100'
                            }`}
                        >
                            <h3 className="text-xl font-bold mb-2">{cat.title}</h3>
                            <p className={`text-sm ${filters.type === cat.id ? 'text-red-100' : 'text-gray-600'}`}>
                                {cat.description}
                            </p>
                        </button>
                    ))}
                </div>

                <div className="flex flex-col md:flex-row md:items-center gap-3 mb-6">
                    <h2 className="text-2xl font-bold">Konten FlipPlay</h2>
                    <div className="flex-1" />
                    <input
                        type="search"
                        placeholder="Cari judul…"
                        value={filters.search}
                        onChange={(e) => setFilter({ search: e.target.value })}
                        className="border border-gray-300 rounded-lg px-3 py-2 w-full md:w-64"
                        aria-label="Cari judul"
                    />
                    <select
                        value={filters.type}
                        onChange={(e) => setFilter({ type: e.target.value })}
                        className="border border-gray-300 rounded-lg px-3 py-2"
                        aria-label="Filter jenis"
                    >
                        <option value="">Semua jenis</option>
                        <option value="anime">Anime</option>
                        <option value="manga">Manga</option>
                        <option value="drama">Drama</option>
                        <option value="donghua">Donghua</option>
                    </select>
                </div>

                {loading && <Loading text="Memuat konten FlipPlay…" />}
                {error && <ErrorBox message={error} />}
                {!loading && !error && items.length === 0 && (
                    <FieldError errors={['Tidak ada konten yang cocok dengan filter.']} />
                )}
                {!loading && !error && items.length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                        {items.map((item) => (
                            <MediaCard key={item.id} item={item} />
                        ))}
                    </div>
                )}

                {meta && meta.last_page > 1 && (
                    <div className="flex items-center justify-center gap-3 mt-8">
                        <button
                            type="button"
                            disabled={meta.current_page <= 1}
                            onClick={() => setFilters((f) => ({ ...f, page: meta.current_page - 1 }))}
                            className="bg-red-900 text-white px-3 py-1 rounded-lg disabled:opacity-40"
                        >
                            Sebelumnya
                        </button>
                        <span className="text-gray-700">
                            Halaman {meta.current_page} dari {meta.last_page}
                        </span>
                        <button
                            type="button"
                            disabled={meta.current_page >= meta.last_page}
                            onClick={() => setFilters((f) => ({ ...f, page: meta.current_page + 1 }))}
                            className="bg-red-900 text-white px-3 py-1 rounded-lg disabled:opacity-40"
                        >
                            Berikutnya
                        </button>
                    </div>
                )}
            </section>
        </>
    );
}
