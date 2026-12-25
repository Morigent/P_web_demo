import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { ErrorBox, FieldError, NoticeBox } from '../components/ui.jsx';

export default function RegisterPage() {
    const { register } = useAuth();
    const navigate = useNavigate();

    const [form, setForm] = useState({
        name: '',
        email: '',
        password: '',
        password_confirmation: '',
    });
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
            await register(form);
            navigate('/login', {
                replace: true,
                state: { notice: 'Registrasi berhasil. Silakan login dengan akun baru Anda.' },
            });
        } catch (err) {
            setMessage(err.message);
            setErrors(err.errors || {});
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <section className="max-w-md mx-auto px-6 py-12">
            <h1 className="text-3xl font-bold mb-6 text-center">Register FlipPlay</h1>
            {message && <ErrorBox message={message} />}
            {Object.keys(errors).length > 0 && (
                <div className="mt-3">
                    <NoticeBox>Periksa kembali data yang Anda isi.</NoticeBox>
                </div>
            )}

            <form onSubmit={onSubmit} className="mt-6 space-y-4" noValidate>
                {[
                    { name: 'name', label: 'Nama', type: 'text', autoComplete: 'name' },
                    { name: 'email', label: 'Email', type: 'email', autoComplete: 'email' },
                    {
                        name: 'password',
                        label: 'Password',
                        type: 'password',
                        autoComplete: 'new-password',
                    },
                    {
                        name: 'password_confirmation',
                        label: 'Konfirmasi Password',
                        type: 'password',
                        autoComplete: 'new-password',
                    },
                ].map((field) => (
                    <div key={field.name}>
                        <label htmlFor={field.name} className="block font-semibold mb-1">
                            {field.label}
                        </label>
                        <input
                            id={field.name}
                            name={field.name}
                            type={field.type}
                            autoComplete={field.autoComplete}
                            value={form[field.name]}
                            onChange={onChange}
                            className="w-full border border-gray-300 rounded-lg px-3 py-2"
                            required
                        />
                        <FieldError errors={errors[field.name]} />
                    </div>
                ))}
                <button
                    type="submit"
                    disabled={submitting}
                    className="w-full bg-red-900 text-white px-4 py-2 rounded-lg hover:bg-red-800 disabled:opacity-60 disabled:cursor-not-allowed"
                >
                    {submitting ? 'Mendaftar…' : 'Register'}
                </button>
            </form>

            <p className="text-center text-sm text-gray-600 mt-4">
                Sudah punya akun?{' '}
                <Link to="/login" className="text-red-900 font-semibold">
                    Login
                </Link>
            </p>
        </section>
    );
}
