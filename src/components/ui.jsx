import { Link } from 'react-router-dom';

export default function Loading({ text = 'Memuat…' }) {
    return (
        <div className="flex items-center justify-center gap-2 text-gray-600 py-6" role="status" aria-live="polite">
            <span className="inline-block w-5 h-5 border-[3px] border-black/15 border-t-red-700 rounded-full animate-spin" />
            <span>{text}</span>
        </div>
    );
}

export function ErrorBox({ message }) {
    if (!message) return null;
    return (
        <div className="bg-red-50 border border-red-300 text-red-800 rounded-lg px-4 py-3" role="alert">
            {message}
        </div>
    );
}

export function NoticeBox({ message, children }) {
    if (!message && !children) return null;
    return (
        <div className="bg-green-50 border border-green-300 text-green-800 rounded-lg px-4 py-3" role="status">
            {message || children}
        </div>
    );
}

export function FieldError({ errors }) {
    if (!errors?.length) return null;
    return (
        <ul className="text-sm text-red-700 mt-1">
            {errors.map((msg) => (
                <li key={msg}>{msg}</li>
            ))}
        </ul>
    );
}

export function LinkButton({ to, children, className = '' }) {
    return (
        <Link
            to={to}
            className={`inline-block bg-red-900 text-white px-4 py-2 rounded-lg hover:bg-red-800 ${className}`}
        >
            {children}
        </Link>
    );
}
