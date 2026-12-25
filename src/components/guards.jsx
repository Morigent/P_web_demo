import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

// Halaman yang butuh login (role apa pun). Tanpa login → /login.
export function RequireAuth() {
    const { isAuthenticated } = useAuth();
    const location = useLocation();

    if (!isAuthenticated) {
        return <Navigate to="/login" replace state={{ from: location }} />;
    }

    return <Outlet />;
}

// Creator Studio: login + role creator. Tanpa login → /login; role user → home + pesan.
export function RequireCreator() {
    const { isAuthenticated, isCreator } = useAuth();
    const location = useLocation();

    if (!isAuthenticated) {
        return <Navigate to="/login" replace state={{ from: location }} />;
    }

    if (!isCreator) {
        return (
            <Navigate
                to="/"
                replace
                state={{ notice: 'Creator Studio hanya dapat diakses oleh role creator.' }}
            />
        );
    }

    return <Outlet />;
}
