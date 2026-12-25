# FlipPlay REST API — Daftar Endpoint (Modul 5)

Lanjutan backend FlipPlay dari demo Modul 4, kini dengan **autentikasi JWT**, **middleware `auth:api`**,
**otorisasi berbasis role (`user`/`creator`)**, dan **Creator Studio** beserta **unggah thumbnail**.

- Base URL: `http://127.0.0.1:8000/api`
- Header wajib: `Accept: application/json`; untuk POST/PATCH/PUT tambahkan `Content-Type: application/json`
  (atau `multipart/form-data` saat mengunggah file)
- Endpoint terproteksi wajib mengirim `Authorization: Bearer <access_token>`

## Entitas & Relasi

| Tabel | Model | Keterangan |
|---|---|---|
| `users` | `App\Models\User` | Pengguna FlipPlay; `role` (`user`/`creator`, default `user`), password di-hash otomatis (`cast` `hashed`) |
| `media` | `App\Models\Media` | Media FlipPlay: `title` (unik), `type` (`anime`/`manga`/`drama`/`donghua`), `genre`, `synopsis`, `release_year`, `thumbnail` (path file) |
| `media_user` | — | Pivot `belongsToMany` (`user_id`, `media_id`, `timestamps`, unique `user_id + media_id`) |

Relasi: `User belongsToMany Media` lewat `media_user`, dan `Media belongsToMany User` (kebalikannya).
Struktur tabel lengkap ada di `backend/database/migrations`.

## Pembagian Route

| Jenis | Middleware | Keterangan |
|---|---|---|
| Public | — | Register, login, dan operasi baca (GET) media/pengguna |
| Protected | `auth:api` | Profil, logout, dan aksi koleksi; tanpa token → `401` |
| Creator Studio | `auth:api` + `role:creator` | CRUD konten + unggah thumbnail; role `user` → `403` |

Token yang sudah dipakai logout masuk **blacklist** JWT, sehingga request berikutnya dengan token tersebut
ditolak `401` (`Unauthenticated.`). Masa berlaku token mengikuti `JWT_TTL` (default 60 menit).

## Ringkasan Endpoint

| No | Method | Endpoint | Akses | Fungsi | Sukses | Gagal |
|---|---|---|---|---|---|---|
| 1 | `POST` | `/api/auth/register` | Public | Daftar akun (role selalu `user`) | 201 | 422 |
| 2 | `POST` | `/api/auth/login` | Public | Login, menerbitkan token JWT | 200 | 401, 422 |
| 3 | `GET` | `/api/auth/me` | Protected | Profil pengguna pemilik token | 200 | 401 |
| 4 | `POST` | `/api/auth/logout` | Protected | Blacklist token aktif | 200 | 401 |
| 5 | `GET` | `/api/media` | Public | Daftar media + pagination, `search`, `type` | 200 | — |
| 6 | `GET` | `/api/media/{media}` | Public | Detail media + pengguna yang menyimpannya | 200 | 404 |
| 7 | `GET` | `/api/users` | Public | Daftar pengguna | 200 | — |
| 8 | `GET` | `/api/users/{user}` | Public | Detail pengguna + koleksi media | 200 | 404 |
| 9 | `POST` | `/api/users/{user}/collection/{media}` | Protected | Tambah media ke koleksi (attach) | 200 | 401, 404, 409 |
| 10 | `DELETE` | `/api/users/{user}/collection/{media}` | Protected | Hapus media dari koleksi (detach) | 200 | 401, 404 |
| 11 | `GET` | `/api/creator/contents` | Creator | Daftar konten (pagination, `search`, `type`) | 200 | 401, 403 |
| 12 | `POST` | `/api/creator/contents` | Creator | Buat konten + thumbnail (multipart) | 201 | 401, 403, 422 |
| 13 | `GET` | `/api/creator/contents/{media}` | Creator | Detail konten | 200 | 401, 403, 404 |
| 14 | `PUT`/`PATCH` | `/api/creator/contents/{media}` | Creator | Ubah konten / ganti thumbnail | 200 | 401, 403, 404, 422 |
| 15 | `DELETE` | `/api/creator/contents/{media}` | Creator | Hapus konten + file thumbnail | 204 | 401, 403, 404 |

Status code: `200` OK, `201` Created, `204` No Content, `401` Unauthenticated, `403` Forbidden,
`404` Not Found, `409` Conflict, `422` Unprocessable Entity.

Catatan: operasi tulis media tidak lagi tersedia di `/api/media`. Semua penulisan konten dilakukan
lewat Creator Studio (`/api/creator/contents`), sedangkan `/api/media` hanya baca.

## 1. Register — `POST /api/auth/register`

```http
POST /api/auth/register
Content-Type: application/json

{
  "name": "Budi",
  "email": "budi@example.com",
  "password": "password123",
  "password_confirmation": "password123"
}
```

Respons `201 Created`:

```json
{
  "data": {
    "id": 8,
    "name": "Budi",
    "email": "budi@example.com",
    "role": "user",
    "created_at": "2026-12-09T16:47:14.000000Z",
    "updated_at": "2026-12-09T16:47:14.000000Z"
  }
}
```

Aturan validasi: `name` wajib ≤255, `email` wajib valid & unik, `password` wajib (minimal 8) dan
harus sama dengan `password_confirmation`.

Field `role` **tidak dibaca** dari request. Kolom `role` tidak mass assignable dan default database
`user`, sehingga mengirim `"role": "creator"` saat register tetap menghasilkan akun `user`.
Akun creator hanya dibuat melalui seeder (`DemoAccountSeeder`).

Respons `422` contoh email duplikat:

```json
{
  "message": "Email sudah terdaftar.",
  "errors": { "email": ["Email sudah terdaftar."] }
}
```

## 2. Login — `POST /api/auth/login`

```json
{ "email": "creator@flipplay.test", "password": "password" }
```

Respons `200 OK`:

```json
{
  "message": "Login berhasil.",
  "access_token": "<jwt>",
  "token_type": "bearer",
  "expires_in": 3600,
  "user": { "id": 1, "name": "FlipPlay Creator", "email": "creator@flipplay.test", "role": "creator" }
}
```

Kredensial salah → `401`:

```json
{ "message": "Email atau password salah." }
```

## 3. Profil — `GET /api/auth/me`

```http
GET /api/auth/me
Authorization: Bearer <token>
```

Respons `200 OK` berisi `data` pengguna (termasuk `role`). Tanpa token / token tidak valid / sudah
logout → `401 { "message": "Unauthenticated." }`.

## 4. Logout — `POST /api/auth/logout`

Tanpa body. Token yang dipakai langsung masuk blacklist; respons `200 OK`:

```json
{ "message": "Logout berhasil. Token tidak dapat digunakan lagi." }
```

Memakai token tersebut lagi → `401`.

## 5. Daftar Media — `GET /api/media`

Query parameter (opsional, boleh dikombinasikan):

| Parameter | Contoh | Fungsi |
|---|---|---|
| `search` | `?search=jujutsu` | Pencarian judul (`LIKE %kata%`) |
| `type` | `?type=anime` | Filter jenis: `anime`, `manga`, `drama`, `donghua` |
| `page` | `?page=2` | Halaman data (10 media per halaman) |

```json
{
  "data": [
    {
      "id": 1,
      "title": "Jujutsu Kaisen",
      "type": "anime",
      "genre": "Action",
      "synopsis": "Yuji Itadori menelan jari Sukuna dan masuk ke dunia penyihir.",
      "release_year": 2020,
      "thumbnail_url": null,
      "created_at": "2026-12-09T16:47:07.000000Z",
      "updated_at": "2026-12-09T16:47:07.000000Z"
    }
  ],
  "links": { "first": "…", "last": "…", "prev": null, "next": "…" },
  "meta": { "current_page": 1, "from": 1, "last_page": 2, "per_page": 10, "to": 10, "total": 15 }
}
```

`thumbnail_url` berisi URL publik file jika konten memiliki thumbnail, misalnya
`http://127.0.0.1:8000/storage/thumbnails/xxxx.png`. Key `users` tidak muncul karena relasi
tidak di-eager-load (perilaku `whenLoaded`).

## 6. Detail Media — `GET /api/media/{media}`

`{media}` adalah ID media (route model binding; ID tidak ada → `404`). Menyertakan `users`:

```json
{
  "data": {
    "id": 1,
    "title": "Jujutsu Kaisen",
    "type": "anime",
    "genre": "Action",
    "synopsis": "Yuji Itadori menelan jari Sukuna dan masuk ke dunia penyihir.",
    "release_year": 2020,
    "thumbnail_url": null,
    "users": [
      { "id": 1, "name": "FlipPlay Creator", "email": "creator@flipplay.test", "role": "creator" }
    ],
    "created_at": "2026-12-09T16:47:07.000000Z",
    "updated_at": "2026-12-09T16:47:07.000000Z"
  }
}
```

## 7–8. Pengguna — `GET /api/users`, `GET /api/users/{user}`

Daftar pengguna (`200`) dan detail pengguna + koleksi media (`200`, `404` bila ID tidak ada).
Setiap pengguna menyertakan `role`. Key `media` hanya muncul pada endpoint detail (`whenLoaded`).

## 9. Tambah Media ke Koleksi — `POST /api/users/{user}/collection/{media}`

Protected (`Authorization: Bearer <token>`), tanpa body.

- Berhasil → `200 OK`, mengembalikan data pengguna beserta koleksi terbaru.
- Media sudah ada di koleksi → `409 Conflict` (`{ "message": "Media sudah ada di koleksi pengguna ini." }`).
- Pengguna/media tidak ditemukan → `404`.
- Tanpa token → `401`.

Pengecekan duplikat dilakukan sebelum `attach()`; tabel pivot juga memiliki `unique (user_id, media_id)`
sehingga request bersamaan tetap ditolak dengan `409`, bukan error server.

## 10. Hapus Media dari Koleksi — `DELETE /api/users/{user}/collection/{media}`

Protected, tanpa body.

- Berhasil → `200 OK`, data pengguna dengan koleksi terbaru.
- Media tidak ada di koleksi → `404` (`{ "message": "Media tidak ditemukan di koleksi pengguna ini." }`).

## 11–15. Creator Studio — `/api/creator/contents`

Seluruh endpoint memakai `Authorization: Bearer <token>` milik akun **creator**.
Token akun `user` → `403`:
`{ "message": "Akses ditolak. Fitur ini hanya dapat diakses oleh role: creator." }`.

### 11. Daftar konten — `GET /api/creator/contents`

Sama seperti `GET /api/media` (pagination 10/halaman, filter `search` & `type`), sehingga creator
melihat seluruh konten yang dikelola.

### 12. Buat konten — `POST /api/creator/contents`

Body `multipart/form-data` (disarankan, karena ada file):

| Field | Tipe | Aturan |
|---|---|---|
| `title` | text | wajib, ≤255, unik |
| `type` | text | wajib: `anime`, `manga`, `drama`, `donghua` |
| `genre` | text | wajib, ≤100 |
| `synopsis` | text | opsional |
| `release_year` | text | opsional, 1900–2100 |
| `thumbnail` | file | opsional; gambar `jpg`/`jpeg`/`png`/`webp`, maksimal **2 MB** |

Body JSON juga diterima bila tanpa thumbnail. Respons `201 Created`:

```json
{
  "data": {
    "id": 21,
    "title": "Verify Upload Anime",
    "type": "anime",
    "genre": "Action",
    "synopsis": "desc",
    "release_year": 2024,
    "thumbnail_url": "http://127.0.0.1:8000/storage/thumbnails/AbC123.png",
    "created_at": "2026-12-09T16:46:55.000000Z",
    "updated_at": "2026-12-09T16:46:55.000000Z"
  }
}
```

File disimpan di disk `public` (`storage/app/public/thumbnails`). Jalankan `php artisan storage:link`
sekali agar `thumbnail_url` dapat dibuka langsung di browser/Postman.

File bukan gambar / tipe tidak didukung / >2 MB → `422`:

```json
{
  "message": "Thumbnail harus berupa gambar. (and 1 more error)",
  "errors": {
    "thumbnail": ["Thumbnail harus berupa gambar.", "Thumbnail harus berformat jpg, jpeg, png, atau webp."]
  }
}
```

### 13. Detail konten — `GET /api/creator/contents/{media}`

`200` berisi `data` konten (termasuk `thumbnail_url`); ID tidak ada → `404`.

### 14. Ubah konten — `PUT`/`PATCH /api/creator/contents/{media}`

PATCH boleh sebagian field (`sometimes`). Jika mengirim `thumbnail` baru (multipart), file lama
otomatis dihapus dari disk. Validasi sama dengan create, cek unik judul mengecualikan konten itu.

```http
PATCH /api/creator/contents/21
Content-Type: application/json

{ "genre": "Adventure" }
```

### 15. Hapus konten — `DELETE /api/creator/contents/{media}`

`204 No Content`. Baris pivot koleksi ikut terhapus dan file thumbnail dihapus dari disk.

## Alur Pengujian Postman

Koleksi siap pakai: `postman/FlipPlay_Modul5.postman_collection.json` (import ke Postman, jalankan
folder sesuai urutan). Token disimpan otomatis ke variabel koleksi (`userToken`, `creatorToken`,
`contentId`, `thumbnailUrl`). Untuk request unggah, pilih file gambar nyata pada field `thumbnail`.

## Alur Pengujian Apidog

Apidog mengimpor koleksi Postman v2.1 beserta folder, variabel, dan test script (menjadi
post-processor). Gunakan:

- `apidog/FlipPlay_Modul5_Apidog.postman_collection.json` — 46 request dalam 7 folder:
  `AUTH — SUCCESS`, `AUTH — FAILED`, `PUBLIC — SUCCESS`, `PUBLIC — FAILED`,
  `PROTECTED (auth:api)`, `CREATOR STUDIO (RBAC + upload)`, dan `SESSION — jalankan terakhir`.
- `apidog/FlipPlay_Modul5_Apidog.postman_environment.json` — environment `FlipPlay — Apidog`
  (`baseUrl` + variabel token/konten yang diisi otomatis).
- Fixture upload: `apidog/thumbnail.png` (1×1 PNG), `apidog/notimage.txt` (bukan gambar),
  `apidog/large.png` (>2 MB).

Langkah: **Settings → Import Data → Postman**, unggah koleksi + environment, pilih environment,
lalu jalankan request berurutan (folder 7 paling akhir karena logout mem-blacklist token). Semua
request memiliki assertion status; yang berlabel `SUCCESS` mengharapkan 200/201/204, yang berlabel
`FAILED` mengharapkan 401/403/404/409/422. Koleksi ini sudah diverifikasi dengan Newman: 46 request,
65 assertion, 0 gagal.

Urutan manual (happy path):

1. `POST /api/auth/register` — akun baru, `role` = `user` (kirim `role: creator` tetap ditolak).
2. `POST /api/auth/login` (`creator@flipplay.test` / `password`) — simpan `access_token`.
3. `GET /api/auth/me` — profil creator, `200`.
4. `GET /api/media` — daftar media publik, `200`.
5. `POST /api/creator/contents` multipart + `thumbnail` — `201`, simpan `id` dan `thumbnail_url`.
6. `GET <thumbnail_url>` — file gambar terbuka (`200`, `image/png`).
7. `PATCH /api/creator/contents/{id}` body `{ "genre": "Adventure" }` — `200`.
8. `DELETE /api/creator/contents/{id}` — `204`; file thumbnail hilang.
9. `POST /api/auth/logout` — `200`; token berikutnya ditolak.

Failure path:

1. Register dengan email yang sudah ada / password tidak dikonfirmasi → `422`.
2. Login password salah → `401`.
3. `GET /api/auth/me` tanpa token → `401`.
4. `GET /api/creator/contents` dengan token role `user` → `403`.
5. `POST /api/creator/contents` tanpa token → `401`.
6. Upload file `.txt` atau >2 MB → `422`.
7. Token yang sudah logout dipakai lagi → `401`.
8. ID media/konten yang tidak ada → `404`.
9. Tambah media ke koleksi dua kali → `409`.

## Menjalankan Backend

```bash
cd backend
copy .env.example .env          # Windows; Linux/macOS: cp .env.example .env
composer install
php artisan key:generate
php artisan jwt:secret          # mengisi JWT_SECRET di .env
# buat database MySQL bernama flip_play (Laragon/phpMyAdmin) sesuai .env
php artisan migrate:fresh --seed
php artisan storage:link        # agar /storage/thumbnails/... dapat diakses
php artisan serve               # http://127.0.0.1:8000
```

`migrate:fresh --seed` membuat:

- akun demo `creator@flipplay.test` (role `creator`) dan `user@flipplay.test` (role `user`), password `password`;
- 5 pengguna acak dan 20 media, masing-masing pengguna memiliki 3 media di koleksinya.

`APP_URL` di `.env` harus sesuai alamat server (default `http://localhost:8000`) karena dipakai
membentuk `thumbnail_url`.

## Verifikasi Route

```text
$ php artisan route:list --path=api

  POST            api/auth/login .............................................................. AuthController@login
  POST            api/auth/logout ............................................................. AuthController@logout
  GET|HEAD        api/auth/me ................................................................... AuthController@me
  POST            api/auth/register ......................................................... AuthController@register
  GET|HEAD        api/creator/contents ................................ creator.contents.index › MediaController@index
  POST            api/creator/contents ................................ creator.contents.store › MediaController@store
  GET|HEAD        api/creator/contents/{media} .......................... creator.contents.show › MediaController@show
  PUT|PATCH       api/creator/contents/{media} ...................... creator.contents.update › MediaController@update
  DELETE          api/creator/contents/{media} .................... creator.contents.destroy › MediaController@destroy
  GET|HEAD        api/media .................................................................... MediaController@index
  GET|HEAD        api/media/{media} ............................................................. MediaController@show
  GET|HEAD        api/users ..................................................................... UserController@index
  GET|HEAD        api/users/{user} ............................................................... UserController@show
  POST            api/users/{user}/collection/{media} ................................. UserController@addToCollection
  DELETE          api/users/{user}/collection/{media} ............................ UserController@removeFromCollection
```

## Hasil Pengujian Endpoint

Diuji dengan request HTTP nyata terhadap server berjalan (SQLite sementara, migrasi + seeder):

| Skenario | Status yang diharapkan | Hasil |
|---|---|---|
| Register (termasuk mengirim `role: creator`) | 201, `role` = `user` | sesuai |
| Register email duplikat / password tidak cocok | 422 | sesuai |
| Login benar / password salah | 200 / 401 | sesuai |
| `GET /api/auth/me` dengan / tanpa token | 200 / 401 | sesuai |
| Logout lalu memakai token yang sama | 200 lalu 401 | sesuai |
| `GET /api/media`, `GET /api/media/{media}` | 200 | sesuai |
| `GET /api/creator/contents` dengan token user | 403 | sesuai |
| `GET /api/creator/contents` tanpa token | 401 | sesuai |
| `POST /api/creator/contents` + PNG 1×1 | 201, `thumbnail_url` terisi | sesuai |
| Buka `thumbnail_url` | 200, `image/png` | sesuai |
| Upload file `.txt` | 422 | sesuai |
| `PATCH /api/creator/contents/{id}` | 200 | sesuai |
| `PATCH` tanpa token / sebagai user | 401 / 403 | sesuai |
| `DELETE /api/creator/contents/{id}` | 204, file thumbnail terhapus | sesuai |
| `DELETE` sebagai user | 403 | sesuai |

## Frontend React (Modul 6)

Frontend ada di root project (`src/`, Vite + React) dan memakai base URL dari environment
variable `VITE_API_URL` (lihat `.env.example`, default `http://127.0.0.1:8000/api`).
File `src/lib/config.js` menyimpan konfigurasi terpusat tersebut.

- Login menyimpan `access_token` dan objek `user` (termasuk `role`) di `localStorage`.
- Request terproteksi mengirim header `Authorization: Bearer <token>`.
- Logout memanggil `POST /api/auth/logout`, lalu menghapus token dan data user lokal.
- `422` → error validasi ditampilkan per field; `401` → sesi dihapus, redirect ke `/login`;
  `403` → pesan akses ditolak ditampilkan tanpa halaman error.
- Create/update konten mengirim `multipart/form-data` berisi field teks + `thumbnail`.
  Update memakai `POST /api/creator/contents/{media}` dengan `_method=PATCH` (method spoofing)
  agar file tetap terbaca PHP.
