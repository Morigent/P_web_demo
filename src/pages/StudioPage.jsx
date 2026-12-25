import { useCallback, useEffect, useState } from 'react';
import { request } from '../lib/api.js';
import Loading, { ErrorBox, NoticeBox, FieldError } from '../components/ui.jsx';

const EMPTY_FORM = {
    title: '',
    type: '',
    genre: '',
    synopsis: '',
    release_year: '',
};

const TYPES = ['anime', 'manga', 'drama', 'donghua'];

function ContentForm({ editing, onCancelEdit, onSaved }) {
    const [form, setForm] = useState(EMPTY_FORM);
    const [thumbnail, setThumbnail] = useState(null);
    const [fileInputKey, setFileInputKey] = useState(0);
    const [errors, setErrors] = useState({});
    const [message, setMessage] = useState('');
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        if (editing) {
            setForm({
                title: editing.title ?? '',
                type: editing.type ?? '',
                genre: editing.genre ?? '',
                synopsis: editing.synopsis ?? '',
                release_year: editing.release_year ?? '',
            });
            setThumbnail(null);
            setFileInputKey((k) => k + 1);
        } else {
            setForm(EMPTY_FORM);
            setThumbnail(null);
        }
        setErrors({});
        setMessage('');
    }, [editing]);

    const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const onSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        setErrors({});
        setMessage('');

        // FormData untuk mengirim field teks + file thumbnail (multipart/form-data).
        const data = new FormData();
        data.append('title', form.title);
        data.append('type', form.type);
        data.append('genre', form.genre);
        data.append('synopsis', form.synopsis);
        data.append('release_year', form.release_year);
        if (thumbnail) data.append('thumbnail', thumbnail);

        try {
            if (editing) {
                // PHP hanya mem-parsing multipart pada POST; method spoofing PATCH dipakai Laravel.
                data.append('_method', 'PATCH');
                await request(`/creator/contents/${editing.id}`, {
                    method: 'POST',
                    body: data,
                    formData: true,
                    auth: true,
                });
                onSaved(`Konten “${form.title}” berhasil diperbarui.`);
            } else {
                await request('/creator/contents', {
                    method: 'POST',
                    body: data,
                    formData: true,
                    auth: true,
                });
                onSaved(`Konten “${form.title}” berhasil ditambahkan.`);
            }
            setForm(EMPTY_FORM);
            setThumbnail(null);
            setFileInputKey((k) => k + 1);
            onCancelEdit();
        } catch (err) {
            setMessage(err.message);
            setErrors(err.errors || {});
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <form onSubmit={onSubmit} className="bg-white rounded-lg shadow-lg p-5 space-y-4" noValidate>
            <h2 className="text-xl font-bold">{editing ? `Ubah Konten #${editing.id}` : 'Tambah Konten Baru'}</h2>
            {message && <ErrorBox message={message} />}

            <div>
                <label htmlFor="title" className="block font-semibold mb-1">
                    Judul
                </label>
                <input
                    id="title"
                    name="title"
                    value={form.title}
                    onChange={onChange}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2"
                    required
                />
                <FieldError errors={errors.title} />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                    <label htmlFor="type" className="block font-semibold mb-1">
                        Jenis
                    </label>
                    <select
                        id="type"
                        name="type"
                        value={form.type}
                        onChange={onChange}
                        className="w-full border border-gray-300 rounded-lg px-3 py-2"
                        required
                    >
                        <option value="">Pilih jenis…</option>
                        {TYPES.map((t) => (
                            <option key={t} value={t} className="capitalize">
                                {t}
                            </option>
                        ))}
                    </select>
                    <FieldError errors={errors.type} />
                </div>
                <div>
                    <label htmlFor="genre" className="block font-semibold mb-1">
                        Genre
                    </label>
                    <input
                        id="genre"
                        name="genre"
                        value={form.genre}
                        onChange={onChange}
                        className="w-full border border-gray-300 rounded-lg px-3 py-2"
                        required
                    />
                    <FieldError errors={errors.genre} />
                </div>
            </div>

            <div>
                <label htmlFor="release_year" className="block font-semibold mb-1">
                    Tahun Rilis (opsional)
                </label>
                <input
                    id="release_year"
                    name="release_year"
                    type="number"
                    value={form.release_year}
                    onChange={onChange}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2"
                />
                <FieldError errors={errors.release_year} />
            </div>

            <div>
                <label htmlFor="synopsis" className="block font-semibold mb-1">
                    Sinopsis (opsional)
                </label>
                <textarea
                    id="synopsis"
                    name="synopsis"
                    rows={3}
                    value={form.synopsis}
                    onChange={onChange}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2"
                />
                <FieldError errors={errors.synopsis} />
            </div>

            <div>
                <label htmlFor="thumbnail" className="block font-semibold mb-1">
                    Thumbnail {editing ? '(kosongkan jika tidak diganti)' : '(opsional)'}
                </label>
                <input
                    key={fileInputKey}
                    id="thumbnail"
                    name="thumbnail"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={(e) => setThumbnail(e.target.files?.[0] ?? null)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2"
                />
                {editing?.thumbnail_url && !thumbnail && (
                    <img
                        src={editing.thumbnail_url}
                        alt="Thumbnail saat ini"
                        className="mt-3 h-24 w-40 object-cover rounded"
                    />
                )}
                {thumbnail && (
                    <p className="text-sm text-gray-600 mt-2">
                        Dipilih: {thumbnail.name} ({(thumbnail.size / 1024).toFixed(1)} KB)
                    </p>
                )}
                <p className="text-xs text-gray-500 mt-1">Format jpg/jpeg/png/webp, maksimal 2 MB.</p>
                <FieldError errors={errors.thumbnail} />
            </div>

            <div className="flex gap-3">
                <button
                    type="submit"
                    disabled={submitting}
                    className="bg-red-900 text-white px-4 py-2 rounded-lg hover:bg-red-800 disabled:opacity-60 disabled:cursor-not-allowed"
                >
                    {submitting ? 'Menyimpan…' : editing ? 'Simpan Perubahan' : 'Tambah Konten'}
                </button>
                {editing && (
                    <button
                        type="button"
                        onClick={onCancelEdit}
                        disabled={submitting}
                        className="bg-gray-300 text-gray-800 px-4 py-2 rounded-lg hover:bg-gray-400 disabled:opacity-60"
                    >
                        Batal
                    </button>
                )}
            </div>
        </form>
    );
}

export default function StudioPage() {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [notice, setNotice] = useState('');
    const [editing, setEditing] = useState(null);
    const [deletingId, setDeletingId] = useState(null);
    const [deleteError, setDeleteError] = useState('');

    const load = useCallback(async () => {
        setLoading(true);
        setError('');
        try {
            const res = await request('/creator/contents?page=1', { auth: true });
            setItems(res?.data ?? []);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        load();
    }, [load]);

    const handleSaved = (okMessage) => {
        setNotice(okMessage);
        setError('');
        load();
    };

    const handleDelete = async (item) => {
        setDeletingId(item.id);
        setDeleteError('');
        setNotice('');
        try {
            await request(`/creator/contents/${item.id}`, { method: 'DELETE', auth: true });
            setNotice(`Konten “${item.title}” berhasil dihapus.`);
            if (editing?.id === item.id) setEditing(null);
            await load();
        } catch (err) {
            setDeleteError(err.message);
        } finally {
            setDeletingId(null);
        }
    };

    return (
        <section className="max-w-6xl mx-auto px-6 py-8">
            <h1 className="text-3xl font-bold mb-6 text-center">Creator Studio</h1>
            <div className="space-y-3 mb-6">
                {notice && <NoticeBox message={notice} />}
                {deleteError && <ErrorBox message={deleteError} />}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div>
                    <ContentForm
                        editing={editing}
                        onCancelEdit={() => setEditing(null)}
                        onSaved={handleSaved}
                    />
                </div>

                <div>
                    <div className="flex items-center justify-between mb-3">
                        <h2 className="text-xl font-bold">Konten yang Dikelola</h2>
                        <button
                            type="button"
                            onClick={load}
                            disabled={loading}
                            className="bg-red-900 text-white px-3 py-1 rounded-lg hover:bg-red-800 disabled:opacity-60"
                        >
                            {loading ? 'Memuat…' : 'Muat ulang'}
                        </button>
                    </div>

                    {loading && <Loading text="Memuat konten Creator Studio…" />}
                    {error && <ErrorBox message={error} />}
                    {!loading && !error && items.length === 0 && (
                        <p className="text-gray-600">Belum ada konten. Tambahkan melalui form.</p>
                    )}
                    {!loading && !error && items.length > 0 && (
                        <ul className="space-y-4">
                            {items.map((item) => (
                                <li
                                    key={item.id}
                                    className="bg-white rounded-lg shadow p-4 flex flex-col sm:flex-row gap-4"
                                >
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
                                        <h3 className="font-bold truncate">{item.title}</h3>
                                        <p className="text-sm text-gray-500 capitalize">
                                            {item.type} · {item.genre}
                                            {item.release_year ? ` · ${item.release_year}` : ''}
                                        </p>
                                        {item.thumbnail_url && (
                                            <a
                                                href={item.thumbnail_url}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="text-xs text-blue-700 underline break-all"
                                            >
                                                {item.thumbnail_url}
                                            </a>
                                        )}
                                        <div className="flex gap-2 mt-3">
                                            <button
                                                type="button"
                                                onClick={() => setEditing(item)}
                                                disabled={deletingId === item.id}
                                                className="bg-red-900 text-white px-3 py-1 rounded text-sm hover:bg-red-800 disabled:opacity-60"
                                            >
                                                Ubah
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => handleDelete(item)}
                                                disabled={deletingId === item.id}
                                                className="bg-gray-300 text-gray-800 px-3 py-1 rounded text-sm hover:bg-gray-400 disabled:opacity-60"
                                            >
                                                {deletingId === item.id ? 'Menghapus…' : 'Hapus'}
                                            </button>
                                        </div>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            </div>
        </section>
    );
}
