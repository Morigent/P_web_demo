import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { request, setUnauthorizedHandler } from '../lib/api.js';
import { clearSession, getToken, getUser, setSession } from '../lib/session.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const navigate = useNavigate();
    const navigateRef = useRef(navigate);
    navigateRef.current = navigate;

    const [user, setUser] = useState(() => getUser());
    const [forbiddenMessage, setForbiddenMessage] = useState('');

    // 401 pada request terautentikasi: hapus sesi lalu kembali ke login dengan pesan jelas.
    // 403: simpan pesan agar bisa ditampilkan sebagai banner tanpa membuat halaman crash.
    useEffect(() => {
        setUnauthorizedHandler(({ status, message }) => {
            if (status === 401) {
                clearSession();
                setUser(null);
                navigateRef.current('/login', {
                    replace: true,
                    state: { notice: 'Sesi Anda telah berakhir atau token tidak valid. Silakan login kembali.' },
                });
            } else if (status === 403) {
                setForbiddenMessage(
                    message || 'Akses ditolak. Anda tidak memiliki izin untuk melakukan aksi ini.',
                );
            }
        });
        return () => setUnauthorizedHandler(null);
    }, []);

    // Sinkronkan profil dari backend saat mount bila token tersedia (memastikan role terbaru).
    useEffect(() => {
        if (!getToken()) return;
        request('/auth/me', { auth: true })
            .then((res) => {
                if (res?.data) {
                    setUser(res.data);
                    setSession(getToken(), res.data);
                }
            })
            .catch(() => {
                // 401 sudah ditangani handler global; error lain diabaikan agar halaman tetap tampil.
            });
    }, []);

    const login = useCallback(async (email, password) => {
        const res = await request('/auth/login', { method: 'POST', body: { email, password } });
        setSession(res.access_token, res.user);
        setUser(res.user);
        setForbiddenMessage('');
        return res.user;
    }, []);

    const register = useCallback(async (payload) => {
        const res = await request('/auth/register', { method: 'POST', body: payload });
        return res?.data;
    }, []);

    const logout = useCallback(async () => {
        try {
            await request('/auth/logout', { method: 'POST', auth: true });
        } catch {
            // Token mungkin sudah tidak valid; sesi lokal tetap dibersihkan.
        } finally {
            clearSession();
            setUser(null);
            setForbiddenMessage('');
            navigateRef.current('/login', { replace: true, state: { notice: 'Anda telah keluar.' } });
        }
    }, []);

    const value = useMemo(
        () => ({
            user,
            isAuthenticated: Boolean(user),
            isCreator: user?.role === 'creator',
            forbiddenMessage,
            clearForbiddenMessage: () => setForbiddenMessage(''),
            login,
            register,
            logout,
        }),
        [user, forbiddenMessage, login, register, logout],
    );

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error('useAuth harus dipakai di dalam AuthProvider');
    return ctx;
}
