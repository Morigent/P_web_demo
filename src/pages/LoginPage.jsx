import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { ErrorBox, FieldError, NoticeBox } from '../components/ui.jsx';

export default function LoginPage() {
    const { login } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const notice = location.state?.notice;

    const [form, setForm] = useState({ email: '', password: '' });
    const [errors, setErrors] = useState({});
    const [message, setMessage] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const onSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        setErrors({});
        setMessage('');
        try {
            const user = await login(form.email, form.password);
            const from = location.state?.from?.pathname || (user.role === 'creator' ? '/studio' : '/');
            navigate(from, { replace: true });
        } catch (err) {
            setMessage(err.message);
            setErrors(err.errors || {});
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <section className="max-w-md mx-auto px-6 py-12">
            <h1 className="text-3xl font-bold mb-6 text-center">Login FlipPlay</h1>
            {notice && <NoticeBox message={notice} />}
            {message && (
                <div className="mt-3">
                    <ErrorBox message={message} />
                </div>
            )}

            <form onSubmit={onSubmit} className="mt-6 space-y-4" noValidate>
                <div>
                    <label htmlFor="email" className="block font-semibold mb-1">
                        Email
                    </label>
                    <input
                        id="email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        value={form.email}
                        onChange={onChange}
                        className="w-full border border-gray-300 rounded-lg px-3 py-2"
                        required
                    />
                    <FieldError errors={errors.email} />
                </div>
                <div>
                    <label htmlFor="password" className="block font-semibold mb-1">
                        Password
                    </label>
                    <input
                        id="password"
                        name="password"
                        type="password"
                        autoComplete="current-password"
                        value={form.password}
                        onChange={onChange}
                        className="w-full border border-gray-300 rounded-lg px-3 py-2"
                        required
                    />
                    <FieldError errors={errors.password} />
                </div>
                <button
                    type="submit"
                    disabled={submitting}
                    className="w-full bg-red-900 text-white px-4 py-2 rounded-lg hover:bg-red-800 disabled:opacity-60 disabled:cursor-not-allowed"
                >
                    {submitting ? 'Memproses…' : 'Login'}
                </button>
            </form>

            <p className="text-center text-sm text-gray-600 mt-4">
                Belum punya akun?{' '}
                <Link to="/register" className="text-red-900 font-semibold">
                    Register
                </Link>
            </p>
            <p className="text-center text-xs text-gray-500 mt-4">
                Demo: creator@flipplay.test / user@flipplay.test (password: <code>password</code>)
            </p>
        </section>
    );
}
