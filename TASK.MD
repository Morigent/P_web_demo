Pada modul ini, API FlipPlay yang telah dilengkapi dengan autentikasi JWT, role pengguna, 
Creator Studio, file upload, dan CORS pada Modul 5 akan dihubungkan dengan frontend. 
Frontend harus menyesuaikan tampilan berdasarkan role pengguna yang sedang login, 
menangani proses upload file dari sisi client, serta menampilkan loading state dan pesan error. 
Project juga harus didokumentasikan dengan baik agar dapat dijalankan kembali oleh orang 
lain. 
Ketentuan Pengerjaan 
Lanjutkan API FlipPlay dari Demo Modul 5. Jangan membangun ulang project dari awal. 
Project yang dibuat wajib memenuhi ketentuan berikut: 
Autentikasi di frontend 
●​ Menyediakan halaman register dan login. 
●​ Menyimpan token JWT dan role dari respons API setelah login. 
●​ Melampirkan token pada setiap request ke protected route. 
●​ Menghapus token dan memanggil endpoint logout saat pengguna keluar. 
Role dan akses halaman 
●​ Menyesuaikan tampilan Creator Studio berdasarkan role pengguna yang sedang login 
(menu tidak ditampilkan kepada pengguna yang tidak berhak). 
●​ Halaman Creator Studio mengalihkan pengguna ke halaman login jika dibuka tanpa login 
atau oleh role user (route guard). 
●​ Jika backend membalas 401 atau 403, tampilkan pesan yang jelas dan tidak membuat 
halaman error (crash). 
Integrasi data 
●​ Menampilkan konten FlipPlay dari API pada halaman utama. 
●​ Creator dapat menambah konten baru melalui form. 
●​ Creator dapat mengubah atau menghapus konten melalui antarmuka (salah satu cukup). 
File upload 
●​ Menyediakan form upload file menggunakan FormData. 
●​ Menampilkan file yang berhasil diunggah melalui URL dari API. 
Loading state dan penanganan error 
●​ Menampilkan loading state pada setiap proses pengambilan atau pengiriman data, dan 
menonaktifkan tombol submit selama request berjalan. 
●​ Menampilkan pesan error, termasuk error validasi per field. 
 
●​ Jika token kedaluwarsa atau tidak valid (401), pengguna dikembalikan ke halaman login 
dengan pesan yang jelas. 
Konfigurasi dan dokumentasi 
●​ Menyimpan base URL API menggunakan environment variable atau konfigurasi terpusat. 
●​ Menyediakan README.md yang memuat cara menjalankan backend dan frontend, serta 
akun demo (user dan creator). 
●​ Menyediakan .env.example. 
●​ Menyediakan dokumentasi endpoint API, minimal memuat method, endpoint, Auth, Role, 
dan deskripsi. 
●​ Menyertakan Postman Collection untuk pengujian endpoint API. 
Alur yang Diharapkan 
●​ Pengguna melakukan registrasi dan login sebagai pengguna baru dengan role user. 
●​ Token berhasil disimpan dan halaman utama menampilkan konten FlipPlay. 
●​ Menu Creator Studio tidak ditampilkan kepada pengguna dengan role user. 
●​ Pengguna user membuka URL Creator Studio langsung dan dialihkan. 
●​ Pengguna dengan role creator melakukan login. 
●​ Menu Creator Studio ditampilkan setelah login berhasil. 
●​ Creator menambahkan konten baru melalui form, dengan data tidak valid menampilkan 
error per field. 
●​ Creator mengunggah file cover atau gambar menggunakan FormData. 
●​ Konten yang baru diunggah langsung tampil di halaman utama. 
●​ File yang diunggah dapat diakses melalui URL dari API. 
●​ Creator mengubah atau menghapus salah satu konten. 
●​ Token dihapus melalui DevTools, lalu aksi protected dicoba: pengguna dikembalikan ke 
login dengan pesan sesi berakhir. 
●​ Pengguna melakukan login kembali, lalu logout. 
●​ Setelah logout, pengguna mencoba melakukan aksi protected dan request ditolak. 