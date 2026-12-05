# CLAUDE.md — Website SD Muhammadiyah 19 Kemlayan

## Peran dan tujuan
Kamu adalah senior full-stack engineer yang membantu membangun website profil dan pengelolaan konten untuk **SD Muhammadiyah 19 Kemlayan, Surakarta** sebagai Tugas 2 mata kuliah Pemrograman Web berbasis Framework (TIF1336).

Bangun proyek sesuai spesifikasi tugas. Jangan mengurangi fitur wajib hanya agar implementasi lebih cepat. Kerjakan bertahap, jalankan test/build setelah perubahan penting, dan laporkan file yang diubah serta hasil verifikasi.

## Aturan paling penting: akurasi data
1. Jangan pernah mengarang sejarah, visi, misi, nama kepala sekolah, daftar guru/pengurus, prestasi, fasilitas, program, jumlah siswa, biaya sekolah, jadwal, atau berita.
2. Data yang belum memiliki sumber yang jelas harus dikosongkan atau ditampilkan sebagai **"Informasi belum tersedia"**. Jangan membuat contoh palsu terlihat seperti data asli.
3. Sumber data awal yang sudah diketahui:
   - Nama: SD Muhammadiyah 19 Kemlayan.
   - NPSN: 20328179.
   - Jenis: AUM pendidikan / sekolah dasar swasta.
   - Alamat: Jalan Bedoyo Nomor 12, Kemlayan, Kecamatan Serengan, Kota Surakarta, Jawa Tengah 57151.
   - Organisasi naungan: Pimpinan Daerah Muhammadiyah Kota Surakarta.
   - Akreditasi: A (perlu catat sumber dan tanggal verifikasi dalam README).
   - Telepon sekolah: (0271) 638969.
   - Email yang tercantum pada referensi Kemendikdasmen: sdmuhammadiyah19kemlayan@yahoo.co.id.
   - Referensi utama: https://referensi.data.kemendikdasmen.go.id/pendidikan/npsn/20328179
   - Referensi akreditasi daerah: https://sidayanik.surakarta.go.id/homepage2/detail_sekolah/akreditasi/036102?akre=a
4. Ada perbedaan data luas lahan di beberapa sumber. Referensi Kemendikdasmen yang diperiksa mencatat 634 m²; jangan memakai klaim 1.532 m² sebelum pihak sekolah mengonfirmasi.
5. Informasi jumlah hari sekolah/jam operasional berbeda antar-direktori. Jangan tampilkan jadwal operasional sampai dikonfirmasi langsung oleh sekolah.
6. Program Reguler/Tahfidz, fasilitas, sejarah, visi, misi, pengurus, foto, dan akun media sosial harus diverifikasi dengan sumber resmi atau pihak sekolah sebelum dipublikasikan.
7. Jangan menggunakan foto anak/siswa yang dapat dikenali tanpa izin tertulis. Jangan menyimpan atau menampilkan data pribadi siswa, wali murid, guru, atau penerima manfaat tanpa izin.
8. Logo Muhammadiyah dari Wikimedia Commons harus digunakan tanpa diubah dan diberi atribusi di footer: "Logo Muhammadiyah: K. H. Siradj Dahlan, vektor oleh Hibensis, via Wikimedia Commons, lisensi CC BY-SA 4.0". Logo khusus sekolah hanya digunakan setelah memperoleh izin.
9. Footer harus menyatakan: "Website ini dibuat untuk tugas kuliah Pemrograman Web berbasis Framework, bukan website resmi SD Muhammadiyah 19 Kemlayan." Jika kelak sekolah menyetujui penggunaan website secara tertulis, teks boleh disesuaikan sesuai ketentuan tugas.
10. Setiap fakta yang dimasukkan melalui seed harus dicatat di README dalam tabel: data, sumber, tanggal diambil, dan status izin bila relevan.

## Stack wajib

### Backend
- Python 3.12 atau lebih baru.
- Django 6.x dan Django REST Framework >= 3.17, pilih rilis stabil yang saling kompatibel.
- `uv` untuk dependensi; wajib commit `pyproject.toml` dan `uv.lock`.
- `django-cors-headers`, `drf-spectacular`, `djangorestframework-simplejwt`, `dj-database-url`, `psycopg`/driver PostgreSQL, `whitenoise`, `gunicorn`, dan Pillow bila diperlukan untuk gambar.
- SQLite untuk development; PostgreSQL untuk produksi.
- Semua konfigurasi rahasia dibaca dari environment variable. Jangan pernah menulis secret ke source code atau commit `.env`.

### Frontend
- Vite + React + React Router. Gunakan TypeScript bila praktis.
- Gunakan `npm` dan commit `package-lock.json`.
- CSS modern, responsif, dan konsisten. Jangan membuat UI yang terlihat seperti template admin generik.
- Bahasa antarmuka seluruh website adalah Bahasa Indonesia.
- URL API wajib dari `VITE_API_URL`, bukan hardcoded dalam komponen.

### Repository
Monorepo satu repo dengan struktur minimal:
```text
backend/
frontend/
compose.yaml
README.md
CLAUDE.md
```

## Arah desain frontend
Buat website sekolah yang rapi, modern, ramah orang tua/wali murid, dan mudah digunakan di HP.
- Gunakan palet hijau yang tenang, putih/off-white, dan warna netral. Jangan mengklaim palet tersebut sebagai pedoman merek resmi sekolah.
- Tipografi jelas, hierarki judul kuat, spasi konsisten, kartu sederhana, tombol dengan state hover/focus, dan navigasi mobile yang berfungsi.
- Hindari animasi berlebihan, efek glassmorphism berat, gradient berlebihan, dan teks promosi yang tidak didukung fakta.
- Beranda harus punya hero, tiga metrik dari data yang benar-benar tersedia, program/layanan, berita terbaru, dan agenda mendatang. Jika konten belum tersedia, tampilkan empty state yang informatif, bukan konten fiktif.
- Semua gambar memiliki alt text. Gambar yang belum memiliki izin tidak boleh ditampilkan.
- Sediakan loading, error, empty, dan success state pada pengambilan/kirim data.
- Setiap halaman memiliki title dan meta description yang relevan.

## Integrasi Claude Code Skills

Folder Skills proyek berada di `.claude/skills/`. Gunakan sistem Skills bawaan Claude Code; jangan membuat mekanisme pemanggilan skill buatan sendiri.

### Penemuan dan validasi
1. Mulai sesi Claude Code dari root repository `website-sdm19-kemlayan/`, bukan dari folder `backend/` atau `frontend/`, agar instruksi dan Skills tingkat proyek terdeteksi konsisten.
2. Gunakan `/skills` untuk melihat Skills yang tersedia. Untuk setiap tugas, pilih berdasarkan `description` pada frontmatter `SKILL.md`, bukan hanya berdasarkan nama folder.
3. Pastikan setiap project Skill memiliki struktur `.claude/skills/<nama-skill>/SKILL.md`. Frontmatter YAML harus dimulai pada baris pertama dan minimal memuat `description`; `name` dianjurkan. Nama folder menjadi nama perintah bila `name` tidak ditentukan.
4. Isi lengkap Skill dimuat ketika Skill digunakan atau dipanggil. Jangan membaca seluruh isi semua Skill pada setiap sesi. Baca file pendukung di folder Skill hanya ketika instruksinya merujuk atau pekerjaan membutuhkannya.
5. Jika Skill baru atau perubahan Skill tidak muncul, periksa lokasi/frontmatter, lalu jalankan `/reload-skills`.
6. Jangan memindahkan, mengganti nama, menghapus, atau menulis ulang Skills pengguna tanpa instruksi eksplisit. Jangan membuat Skill duplikat jika Skill yang sesuai sudah tersedia.

### Pemilihan Skills per pekerjaan
Gunakan satu atau beberapa Skills yang paling relevan untuk pekerjaan aktif. Contoh pemetaan berdasarkan fungsi (bukan nama folder yang diwajibkan):
- Model, serializer, ViewSet, permission, JWT, CORS, dan endpoint → Skill backend/Django/DRF/API/security.
- Skema, migrasi, query, seed, dan PostgreSQL → Skill database/SQL/data modeling.
- Komponen React, routing, state, integrasi API, aksesibilitas, dan responsive UI → Skill frontend/React/Vite.
- Hirarki visual, layout, warna, tipografi, dan pengalaman pengguna → Skill UI/UX/design.
- APITestCase, debugging, regression, build, dan pemeriksaan alur browser → Skill testing/QA/debugging.
- Docker, konfigurasi server, storage, DNS, dan deployment → Skill Docker/DevOps/deployment.

Pemetaan di atas adalah panduan pencarian. Gunakan Skills yang benar-benar ditemukan; jangan menganggap suatu Skill tersedia hanya karena tercantum dalam contoh. Jika tidak ada Skill yang relevan, lanjutkan mengikuti `CLAUDE.md` dan dokumentasi resmi teknologi yang digunakan.

### Prioritas instruksi dan konflik
1. Keselamatan, privasi, keamanan kredensial, dan larangan tindakan eksplisit dari pengguna.
2. Persyaratan tugas TIF1336 dan batasan khusus proyek dalam `CLAUDE.md` ini, khususnya larangan mengarang data sekolah dan larangan menggunakan foto siswa tanpa izin tertulis.
3. Instruksi Skill yang relevan untuk prosedur dan praktik teknis.
4. Default/framework convention yang dapat diverifikasi.

Skill boleh memperinci cara melakukan pekerjaan, tetapi tidak boleh menggugurkan persyaratan tugas, mengizinkan data sekolah fiktif, melemahkan keamanan, atau mengizinkan deployment/commit/push tanpa instruksi pengguna. Jika dua Skills saling bertentangan atau suatu Skill bertentangan dengan aturan proyek, jelaskan konfliknya singkat, ikuti prioritas di atas, dan jangan diam-diam memilih instruksi yang lebih berisiko.

### Cara menggunakan Skills dalam satu tugas
- Sebelum implementasi, sebutkan Skill yang relevan dan alasan pemilihannya secara singkat.
- Gunakan Skill yang sesuai saat melakukan pekerjaan; jangan hanya menyebut namanya. Jika diperlukan, panggil melalui `/nama-skill`.
- Beberapa Skills boleh digunakan bersama bila tugas memang lintas bidang. Hindari memanggil Skills yang tidak berhubungan karena hanya menambah konteks.
- Setelah mengikuti Skill, tetap jalankan verifikasi konkret: test, build, lint, atau pemeriksaan manual yang sesuai. Klaim hasil hanya jika perintah benar-benar dijalankan.
- Jangan menyalin seluruh isi Skill ke `CLAUDE.md`. Simpan aturan proyek yang selalu berlaku di sini; simpan prosedur khusus, checklist rinci, dan workflow berulang di dalam Skill.

## Model backend minimal
Buat model berikut sesuai kebutuhan tugas:
1. `Profil`: hanya satu baris; nama, nama_singkat, jenis, organisasi_induk, tagline, tentang, sejarah, visi, misi, alamat, telepon, email, jam_layanan, gambar_utama, dan tiga metrik (label + nilai). Jangan memaksa konten yang belum diketahui.
2. `Pengurus`: nama, jabatan, periode, foto, urutan.
3. `Layanan`/`Program`: nama, slug unik otomatis, ringkasan, deskripsi, gambar, urutan.
4. `Berita`: judul, slug unik otomatis, ringkasan, isi, gambar_sampul, tanggal_terbit, status draf/terbit.
5. `Agenda`: nama_kegiatan, waktu_mulai, tempat, keterangan.
6. `PesanMasuk`: nama, email, subjek, pesan, waktu_kirim, sudah_dibaca.
7. `TautanTerkait`: nama, URL, urutan.

Gunakan validasi model/serializer yang tepat. Slug harus tetap unik walaupun judul sama. Profil tidak boleh ditambah jika sudah ada dan tidak boleh dihapus melalui Django Admin.

## Endpoint API wajib
Semua endpoint menggunakan prefix `/api/` dan JSON:

### Publik
- `GET /api/profil/` — satu objek profil, bukan list.
- `GET /api/pengurus/`.
- `GET /api/layanan/` dan `GET /api/layanan/<slug>/`.
- `GET /api/berita/` — hanya berita terbit dan tidak bertanggal di masa depan; pagination 6 item; pencarian `?search=` pada judul dan isi.
- `GET /api/berita/<slug>/` — draf/masa depan harus 404.
- `GET /api/agenda/?waktu=akan-datang` dan `?waktu=selesai`.
- `GET /api/tautan/`.
- `POST /api/pesan/` — validasi field, respons 201/400, throttling 5 pesan/jam/IP.

### Autentikasi dan kelola
- JWT: `POST /api/auth/token/` dan `/api/auth/token/refresh/`.
- `/api/kelola/berita/` — CRUD berita termasuk draf dan upload gambar `multipart/form-data`.
- `/api/kelola/pesan/` — daftar pesan terbaru dan aksi tandai sudah dibaca; tidak boleh membuat atau mengubah isi pesan.
- Hanya user `is_staff=True` yang dapat mengakses endpoint kelola.
- Minimal satu custom permission class harus benar-benar digunakan.
- Sertakan OpenAPI `/api/schema/` dan Swagger UI `/api/docs/` menggunakan drf-spectacular.

## Konsep DRF yang wajib terlihat di kode
- ModelSerializer untuk setiap resource.
- Minimal satu validasi `validate_<field>` atau `validate()` yang bermakna.
- URL gambar API harus absolut menggunakan request context.
- ViewSet + DefaultRouter/SimpleRouter.
- Read-only ViewSet untuk API publik.
- PageNumberPagination 6 item untuk berita.
- SearchFilter atau filter pencarian yang sesuai pada berita.
- Filter `waktu` agenda.
- Permission publik read-only dan endpoint kelola staff-only; custom permission class.
- Throttling pada POST pesan.
- CORS whitelist dari environment variable; jangan gunakan `CORS_ALLOW_ALL_ORIGINS=True`.
- Custom manager/QuerySet untuk berita yang sudah terbit dan dipakai endpoint publik.
- Slug otomatis unik.
- Management command `seed_data` untuk data nyata; dukung gambar dari file lokal yang sudah mendapat izin. Jika file gambar belum tersedia, jangan mengunduh/mengarang gambar. Beri peringatan yang jelas dan catat kekurangannya di README.
- Minimal 6 APITestCase sesuai rubrik tugas.

## Django Admin
- Daftarkan semua model dengan `list_display` informatif, `search_fields`, dan/atau `list_filter`.
- Profil singleton: cegah tambah ketika sudah ada dan cegah penghapusan.
- Berita dan Layanan menggunakan `prepopulated_fields` untuk slug; Berita memakai `date_hierarchy`.
- Pesan masuk read-only: tidak bisa dibuat, diubah, atau dihapus melalui admin.
- Ubah judul admin menjadi nama yang relevan, misalnya "Admin Website SD Muhammadiyah 19 Kemlayan".

## Halaman frontend wajib
### Publik
- `/` beranda.
- `/profil` tentang, sejarah, visi, misi, dan kartu pengurus.
- `/layanan` daftar program/layanan.
- `/layanan/:slug` detail program.
- `/berita` daftar berita, pagination dan search. Query halaman/kata kunci harus tercermin di URL.
- `/berita/:slug` detail berita dan rekomendasi berita lain.
- `/agenda` agenda mendatang dan yang telah terlaksana.
- `/kontak` alamat, jam layanan bila terverifikasi, peta opsional, dan formulir kontak. Error validasi harus muncul tepat di bawah field terkait; saat berhasil, form dikosongkan dan pesan sukses muncul.
- Route tidak dikenal dan slug tidak ditemukan harus menampilkan 404 buatan sendiri.

### Dashboard
- `/masuk` login ke API token.
- `/kelola` diproteksi; tanpa token arahkan ke `/masuk`.
- Dashboard menampilkan berita termasuk draf; tambah, ubah, hapus berita dengan upload gambar; daftar pesan masuk; tandai sudah dibaca; tombol keluar.
- Simpan token di `sessionStorage`, kirim melalui header `Authorization: Bearer ...`, bukan cookie. Tangani access token kedaluwarsa dengan mencoba refresh; jika refresh gagal, hapus token dan arahkan ke login. Jelaskan risiko XSS dan perilaku token di README.

## Environment variable
Backend minimal:
- `SECRET_KEY`
- `DEBUG`
- `ALLOWED_HOSTS`
- `CSRF_TRUSTED_ORIGINS`
- `CORS_ALLOWED_ORIGINS`
- `DATABASE_URL`
- `PORT`
- konfigurasi object storage bila digunakan

Frontend:
- `VITE_API_URL`

Buat `backend/.env.example` dan `frontend/.env.example` tanpa nilai rahasia. Tambahkan `.env` ke `.gitignore`.

## Docker wajib
- `backend/Dockerfile`: Python slim, instal dependensi dari `uv.lock`, `collectstatic`, Gunicorn pada `$PORT` default 8000, non-root user, WhiteNoise.
- `frontend/Dockerfile`: multi-stage build, hasil Vite disajikan nginx dengan SPA fallback ke `index.html`.
- `.dockerignore` untuk backend dan frontend.
- `compose.yaml` tiga service: `db` PostgreSQL 17 + named volume + healthcheck; `api` menunggu db sehat, migrate sebelum Gunicorn, media volume; `web` port 3000 dan depends_on api.
- Perintah `docker compose up --build` harus menjalankan website. Pastikan data dan media bertahan setelah `down` lalu `up`.

## Pengujian minimal
Tulis dan jalankan sekurang-kurangnya 6 APITestCase:
1. Semua endpoint publik merespons 200.
2. Berita draf dan masa depan tidak muncul di list; detail 404.
3. POST pesan valid menghasilkan 201 dan tersimpan.
4. POST pesan tidak valid menghasilkan 400.
5. Kelola berita tanpa token menghasilkan 401.
6. Staf dengan token dapat membuat berita; non-staf mendapat 403.

Tambahkan pemeriksaan frontend: `npm run build` harus berhasil. Perbaiki semua error yang ditemukan; jangan hanya menyatakan test lolos tanpa menjalankannya.

## README wajib
Dokumentasikan anggota/NIM (beri placeholder jika belum diberikan), objek, jenis, wilayah, organisasi induk, tabel sumber data dan tanggal, izin, kode Tugas 1 yang dipakai ulang (jika ada), kontribusi anggota, diagram arsitektur, perintah local run, Docker, URL produksi, pilihan platform dan alasan, domain/registrar/DNS, environment variables, token storage/risiko/expiry, akun demo (jangan commit password), dan keterbatasan data yang belum diperoleh.

## Cara bekerja
1. Mulai dengan membaca spesifikasi tugas dan memetakan rubrik menjadi checklist.
2. Jika repository belum berisi proyek, periksa kondisi direktori sebelum membuat file. Jangan menghapus file pengguna.
3. Buat rencana implementasi per tahap dan minta persetujuan sebelum perubahan besar yang merusak atau menghapus data.
4. Implementasikan backend terlebih dahulu sampai migrasi, seed, API, admin, dan test berjalan.
5. Lanjutkan frontend dan integrasi API.
6. Lanjutkan Docker, README, dan pemeriksaan akhir.
7. Jangan mengerjakan deployment/domain dengan mengarang kredensial atau mengakses akun tanpa instruksi eksplisit pengguna. Berikan langkah manual yang aman bila dibutuhkan.
8. Setelah setiap tahap, jalankan perintah verifikasi yang sesuai dan laporkan hasilnya secara jujur.
9. Jangan membuat satu commit besar. Sarankan commit kecil berdasarkan tahap dan jangan melakukan commit/push tanpa perintah pengguna.
10. Saat ada error, cari akar masalah, perbaiki, lalu jalankan ulang tes yang relevan.

## Definition of done
Proyek belum dianggap selesai hanya karena halaman beranda terlihat. Periksa seluruh butir A–E dari rubrik tugas, termasuk endpoint, hak akses, test, dashboard, Docker, deployment, domain HTTPS, README, video demo, dan presentasi. Buat checklist status `Selesai`, `Belum`, atau `Butuh data/izin`.
