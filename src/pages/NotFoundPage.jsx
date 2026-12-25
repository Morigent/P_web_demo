import { Link } from 'react-router-dom';

export default function NotFoundPage() {
    return (
        <div className="py-20 flex flex-col items-center text-center px-6">
            <h1 className="text-5xl font-bold mb-4">404</h1>
            <p className="text-gray-600 mb-6">Halaman yang Anda cari tidak ditemukan.</p>
            <Link to="/" className="bg-red-900 text-white px-4 py-2 rounded-lg hover:bg-red-800">
                Kembali ke Beranda
            </Link>
        </div>
    );
}
