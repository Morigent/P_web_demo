import { useState } from 'react';
import MediaCard, { useMediaList } from '../components/MediaCard.jsx';
import Loading, { ErrorBox } from '../components/ui.jsx';

export default function SearchPage() {
    const [query, setQuery] = useState('');
    const [submitted, setSubmitted] = useState('');
    const [type, setType] = useState('');

    const { items, meta, loading, error } = useMediaList({ search: submitted, type });

    const onSubmit = (e) => {
        e.preventDefault();
        setSubmitted(query.trim());
    };

    return (
        <section className="max-w-6xl mx-auto px-6 py-8">
            <h1 className="text-3xl font-bold text-center mb-6">Search FlipPlay</h1>
            <form onSubmit={onSubmit} className="flex flex-col sm:flex-row gap-3 mb-6">
                <input
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Cari judul anime, manga, drama, atau donghua…"
                    className="flex-1 border border-gray-300 rounded-lg px-3 py-2"
                    aria-label="Kata kunci"
                />
                <select
                    value={type}
                    onChange={(e) => setType(e.target.value)}
                    className="border border-gray-300 rounded-lg px-3 py-2"
                    aria-label="Filter jenis"
                >
                    <option value="">Semua jenis</option>
                    <option value="anime">Anime</option>
                    <option value="manga">Manga</option>
                    <option value="drama">Drama</option>
                    <option value="donghua">Donghua</option>
                </select>
                <button
                    type="submit"
                    disabled={loading}
                    className="bg-red-900 text-white px-4 py-2 rounded-lg hover:bg-red-800 disabled:opacity-60"
                >
                    {loading ? 'Mencari…' : 'Search'}
                </button>
            </form>

            {loading && <Loading text="Mencari konten…" />}
            {error && <ErrorBox message={error} />}
            {!loading && !error && meta && items.length === 0 && (
                <p className="text-center text-gray-600 py-6">
                    Tidak ada hasil untuk “{submitted || '(semua)'}”.
                </p>
            )}
            {!loading && !error && items.length > 0 && (
                <>
                    <p className="text-sm text-gray-500 mb-4">{meta.total} konten ditemukan.</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                        {items.map((item) => (
                            <MediaCard key={item.id} item={item} />
                        ))}
                    </div>
                </>
            )}
        </section>
    );
}
