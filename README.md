# FlipPlay — Modul 6 (React Frontend + Laravel API)

Frontend React (Vite + Tailwind CSS v4 + React Router) untuk REST API FlipPlay Modul 5
(JWT auth, role `user`/`creator`, Creator Studio, upload thumbnail).

## Struktur

| Path | Isi |
|---|---|
| `backend/` | REST API Laravel 12 (`/api/*`), JWT `auth:api`, RBAC `role:creator` |
| `src/` | Frontend React: pages, komponen, context auth, API client |
| `.env.example` | Contoh environment frontend (`VITE_API_URL`) |
| `API_ENDPOINTS.md` | Dokumentasi endpoint API |
| `postman/`, `apidog/` | Koleksi pengujian endpoint API |
| `TASK.MD` | Ketentuan pengerjaan modul |

## Prasyarat

- PHP 8.2+ dan Composer
- MySQL (default `127.0.0.1:3306`, database `flip_play`) atau SQLite
- Node.js 20+ dan npm

## 1. Menjalankan Backend

```bash
cd backend
copy .env.example .env            # Linux/macOS: cp .env.example .env
composer install
php artisan key:generate
php artisan jwt:secret             # mengisi JWT_SECRET di .env
# buat database MySQL bernama flip_play sesuai .env, atau pakai SQLite:
#   DB_CONNECTION=sqlite dan buat backend/database/database.sqlite
php artisan migrate:fresh --seed
php artisan storage:link           # agar /storage/thumbnails/... dapat diakses
php artisan serve                  # http://127.0.0.1:8000
```

Server harus berjalan di `APP_URL` (default `http://localhost:8000`) karena nilai itu dipakai
membentuk `thumbnail_url`.

Jika memakai SQLite sementara tanpa MySQL, buat file DB lalu jalankan migrasi dengan env:
`DB_CONNECTION=sqlite DB_DATABASE=database/database.sqlite php artisan migrate:fresh --seed`.

## 2. Menjalankan Frontend

Dari root project (`modul_6/demo/demo`):

```bash
copy .env.example .env             # opsional; default VITE_API_URL=http://127.0.0.1:8000/api
npm install
npm run dev                        # http://localhost:5173
```

Build produksi:

```bash
npm run build                      # hasil ke dist/
npm run preview
```

`VITE_API_URL` dibaca oleh `src/lib/config.js` (fallback `http://127.0.0.1:8000/api`).
Pastikan backend berjalan dan CORS mengizinkan origin frontend (default Laravel `api/*` → `*`).

## Akun Demo

| Role | Email | Password |
|---|---|---|
| `creator` | `creator@flipplay.test` | `password` |
| `user` | `user@flipplay.test` | `password` |

Akun creator hanya dibuat lewat seeder (`DemoAccountSeeder`); registrasi dari frontend selalu
menghasilkan role `user`.

## Fitur Frontend

- **Auth**: `/register`, `/login`; token JWT + user/role disimpan di `localStorage`
  (`flipplay_token`, `flipplay_user`); setiap request terproteksi mengirim
  `Authorization: Bearer <token>`; logout memanggil `POST /api/auth/logout` lalu menghapus sesi lokal.
- **Role & route guard**: menu `Creator Studio` hanya tampil untuk role `creator`.
  `/studio` tanpa login → redirect `/login`; role `user` → redirect `/` dengan pesan.
  Respons `403` ditampilkan sebagai banner pesan tanpa crash; `401` menghapus sesi dan
  mengembalikan ke `/login` dengan pesan sesi berakhir.
- **Data**: Home (`/`) menampilkan konten dari `GET /api/media` (pencarian, filter jenis,
  pagination); `/search` untuk pencarian.
- **Koleksi (`/collection`)**: daftar koleksi media milik pengguna yang sedang login; bisa menambah
  konten dari katalog dan menghapus konten dari koleksi. Halaman koleksi pengguna lain tersedia
  di `/users/:userId` (read-only, dari `GET /api/users/{user}`).
- **Creator Studio (`/studio`)**: form tambah konten via `FormData` (title, type, genre,
  synopsis, release_year, thumbnail), ubah konten, hapus konten, dan menampilkan thumbnail dari
  `thumbnail_url` API. Ubah dengan file memakai `POST` + `_method=PATCH` (method spoofing Laravel)
  karena PHP tidak mem-parsing multipart pada PATCH.
- **Loading & error**: spinner saat memuat/mengirim, tombol submit dinonaktifkan selama request,
  error validasi per field dari `errors` respons `422`.
