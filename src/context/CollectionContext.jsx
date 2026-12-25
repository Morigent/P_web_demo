import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { request } from '../lib/api.js';
import { useAuth } from './AuthContext.jsx';

const CollectionContext = createContext(null);

// Menyimpan koleksi media milik pengguna yang sedang login.
// Data diambil dari GET /api/users/{user} (menyertakan array `media`).
// POST/DELETE collection mengembalikan UserResource terbaru, jadi daftar ikut disegarkan.
export function CollectionProvider({ children }) {
    const { user, isAuthenticated } = useAuth();
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const refresh = useCallback(async () => {
        if (!isAuthenticated || !user?.id) {
            setItems([]);
            setError('');
            return;
        }
        setLoading(true);
        setError('');
        try {
            const res = await request(`/users/${user.id}`);
            setItems(res?.data?.media ?? []);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, [isAuthenticated, user?.id]);

    useEffect(() => {
        refresh();
    }, [refresh]);

    const ids = useMemo(() => new Set(items.map((m) => m.id)), [items]);

    const applyUserResponse = (res) => {
        if (res?.data?.media) setItems(res.data.media);
    };

    const add = useCallback(
        async (mediaId) => {
            if (!user?.id) return;
            try {
                const res = await request(`/users/${user.id}/collection/${mediaId}`, {
                    method: 'POST',
                    auth: true,
                });
                applyUserResponse(res);
            } catch (err) {
                // 409 = media sudah ada di koleksi; segarkan agar state sama dengan server.
                if (err.status === 409) {
                    await refresh();
                    return;
                }
                throw err;
            }
        },
        [user?.id, refresh],
    );

    const remove = useCallback(
        async (mediaId) => {
            if (!user?.id) return;
            try {
                const res = await request(`/users/${user.id}/collection/${mediaId}`, {
                    method: 'DELETE',
                    auth: true,
                });
                applyUserResponse(res);
            } catch (err) {
                // 404 = sudah tidak ada di koleksi; segarkan agar state sama dengan server.
                if (err.status === 404) {
                    await refresh();
                    return;
                }
                throw err;
            }
        },
        [user?.id, refresh],
    );

    const value = useMemo(
        () => ({
            items,
            ids,
            loading,
            error,
            refresh,
            add,
            remove,
            has: (id) => ids.has(id),
        }),
        [items, ids, loading, error, refresh, add, remove],
    );

    return <CollectionContext.Provider value={value}>{children}</CollectionContext.Provider>;
}

export function useCollection() {
    const ctx = useContext(CollectionContext);
    if (!ctx) throw new Error('useCollection harus dipakai di dalam CollectionProvider');
    return ctx;
}
