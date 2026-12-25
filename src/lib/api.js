import { API_URL } from './config.js';
import { getToken } from './session.js';

export class ApiError extends Error {
    constructor(message, status = 0, errors = {}) {
        super(message);
        this.name = 'ApiError';
        this.status = status;
        this.errors = errors;
    }
}

let unauthorizedHandler = null;

// AuthContext mendaftarkan handler untuk 401/403 pada request terautentikasi.
export function setUnauthorizedHandler(handler) {
    unauthorizedHandler = handler;
}

async function parseBody(response) {
    if (response.status === 204) return null;
    const text = await response.text();
    if (!text) return null;
    try {
        return JSON.parse(text);
    } catch {
        return text;
    }
}

export async function request(path, { method = 'GET', body, auth = false, formData = false } = {}) {
    const headers = { Accept: 'application/json' };
    const token = getToken();

    if (auth && token) headers.Authorization = `Bearer ${token}`;
    if (body && !formData) headers['Content-Type'] = 'application/json';

    let response;
    try {
        response = await fetch(`${API_URL}${path}`, {
            method,
            headers,
            body: formData ? body : body ? JSON.stringify(body) : undefined,
        });
    } catch {
        throw new ApiError('Tidak dapat terhubung ke server. Pastikan backend berjalan.', 0);
    }

    const json = await parseBody(response);

    if (response.ok) return json;

    const message = (typeof json === 'object' && json?.message) || `Permintaan gagal (HTTP ${response.status}).`;
    const errors = (typeof json === 'object' && json?.errors) || {};
    const error = new ApiError(message, response.status, errors);

    // 401 pada request terautentikasi = token tidak valid/kedaluwarsa.
    if (response.status === 401 && auth && unauthorizedHandler) {
        unauthorizedHandler({ status: 401, message });
    }

    // 403 = role tidak berhak. Handler menampilkan pesan tanpa crash.
    if (response.status === 403 && auth && unauthorizedHandler) {
        unauthorizedHandler({ status: 403, message });
        throw error;
    }

    throw error;
}
