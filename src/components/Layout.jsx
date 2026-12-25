import { useEffect } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { ErrorBox } from './ui.jsx';

const navLinkClass = ({ isActive }) =>
    `text-white px-3 py-1 rounded transition ${isActive ? 'bg-red-700' : 'hover:bg-red-800'}`;

export default function Layout() {
    const { user, isAuthenticated, isCreator, logout, forbiddenMessage, clearForbiddenMessage } = useAuth();
    const location = useLocation();

    // Pesan notice dari navigasi sebelumnya hanya berlaku sekali; bersihkan saat pindah halaman.
    useEffect(() => {
        if (location.state?.notice) {
            window.history.replaceState({}, document.title);
        }
    }, [location.key, location.state]);

    const handleLogout = async () => {
        await logout();
    };

    return (
        <div className="min-h-screen flex flex-col bg-gray-50">
            <header>
                <nav className="sticky top-0 z-50 bg-red-900 px-6 py-5 flex flex-wrap gap-3 justify-between items-center">
                    <Link to="/" className="text-white font-bold text-xl">
                        Flip Play
                    </Link>
                    <ul className="flex flex-wrap items-center gap-2">
                        <li>
                            <NavLink to="/" end className={navLinkClass}>
                                Home
                            </NavLink>
                        </li>
                        <li>
                            <NavLink to="/search" className={navLinkClass}>
                                Search
                            </NavLink>
                        </li>
                        {isAuthenticated && (
                            <li>
                                <NavLink to="/collection" className={navLinkClass}>
                                    Koleksi
                                </NavLink>
                            </li>
                        )}
                        {isCreator && (
                            <li>
                                <NavLink to="/studio" className={navLinkClass}>
                                    Creator Studio
                                </NavLink>
                            </li>
                        )}
                        {isAuthenticated ? (
                            <>
                                <li className="text-white text-sm px-2">
                                    {user.name} <span className="opacity-75">({user.role})</span>
                                </li>
                                <li>
                                    <button
                                        type="button"
                                        onClick={handleLogout}
                                        className="bg-white text-red-900 px-3 py-1 rounded hover:bg-gray-200 text-sm font-semibold"
                                    >
                                        Logout
                                    </button>
                                </li>
                            </>
                        ) : (
                            <>
                                <li>
                                    <NavLink to="/login" className={navLinkClass}>
                                        Login
                                    </NavLink>
                                </li>
                                <li>
                                    <NavLink to="/register" className={navLinkClass}>
                                        Register
                                    </NavLink>
                                </li>
                            </>
                        )}
                    </ul>
                </nav>
            </header>
            {forbiddenMessage && (
                <div className="bg-red-50 border-b border-red-300 px-6 py-3 flex items-center gap-3">
                    <div className="flex-1">
                        <ErrorBox message={forbiddenMessage} />
                    </div>
                    <button
                        type="button"
                        onClick={clearForbiddenMessage}
                        className="text-sm text-red-900 underline"
                    >
                        Tutup
                    </button>
                </div>
            )}
            <main className="flex-1">
                <Outlet />
            </main>
            <footer className="bg-gray-800 py-4">
                <div className="max-w-6xl mx-auto px-4 flex flex-col md:flex-row justify-between gap-2">
                    <p className="font-bold text-white">Copyright 2026</p>
                    <p className="font-bold text-white">FlipPlay — Anime, Manga, Drama, Donghua</p>
                </div>
            </footer>
        </div>
    );
}
