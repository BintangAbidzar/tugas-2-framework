# Panduan Prompt Claude Code — Website SD Muhammadiyah 19 Kemlayan

## 1. Persiapan di Windows

Buat folder proyek dan buka terminal di folder tersebut:

```powershell
mkdir website-sdm19-kemlayan
cd website-sdm19-kemlayan
claude
```

Pastikan Claude Code berjalan di folder root proyek. Salin `CLAUDE.md` ke folder ini, lalu pertahankan folder `.claude/skills/` yang sudah Anda siapkan. Jangan mengganti atau menghapus Skills yang ada.

Gunakan `/skills` untuk memeriksa Skills yang terdeteksi. Jika baru menambahkan atau mengubah Skill tetapi belum terlihat, jalankan `/reload-skills`. Gunakan `/plan` untuk meminta analisis tanpa mengubah file.

## 2. Prompt pertama — analisis dan rencana

```text
Baca CLAUDE.md sampai selesai. Anggap spesifikasi tugas yang ada di CLAUDE.md sebagai persyaratan utama.

Periksa Skills proyek di `.claude/skills/`. Cocokkan dengan daftar Skills yang muncul di `/skills`. Jangan membuat, menghapus, memindahkan, atau mengubah Skill. Jangan memaksa membaca seluruh isi semua Skill; cukup inventarisasi nama dan deskripsi yang tersedia, lalu baca isi lengkap Skill yang relevan ketika tahap pengerjaan membutuhkannya.

Untuk tahap ini JANGAN membuat atau mengubah file apa pun. Periksa kondisi direktori dan buat:
1. ringkasan arsitektur monorepo;
2. checklist seluruh persyaratan tugas A sampai E;
3. urutan implementasi dengan milestone kecil;
4. daftar dependensi dan risiko kompatibilitas versi;
5. daftar data sekolah yang sudah punya sumber dan data yang masih harus diminta kepada sekolah;
6. daftar keputusan yang belum bisa ditentukan tanpa izin/kredensial saya;
7. tabel Skills yang ditemukan: nama, deskripsi/fungsi, tahap proyek yang cocok, dan apakah ada instruksi yang bertentangan;
8. daftar persyaratan tugas yang belum tercakup oleh Skills.

Jangan mengarang data. Jangan menganggap Skill tersedia bila tidak muncul/berkasnya tidak ada. Jika tidak ada Skill yang relevan untuk pekerjaan tertentu, ikuti CLAUDE.md dan dokumentasi resmi. Setelah itu tunggu instruksi tahap berikutnya.
```

## 3. Prompt audit Skills (jalankan sekali jika belum pernah diaudit)

```text
Audit semua project Skills yang tersedia untuk repository ini. Gunakan daftar `/skills` dan periksa struktur `.claude/skills/`.

Untuk setiap Skill, laporkan nama, deskripsi, path SKILL.md, fungsi, serta tahap tugas TIF1336 yang relevan. Periksa apakah frontmatter YAML valid dan apakah deskripsinya cukup jelas agar Claude tahu kapan Skill harus dipakai. Jangan mengubah file Skill. Jangan membaca seluruh referensi pendukung kecuali diperlukan untuk memastikan fungsi Skill.

Kelompokkan hasil menjadi: siap dipakai, perlu perbaikan metadata, duplikat/berpotensi bentrok nama, dan tidak relevan dengan proyek. Jangan menghapus atau mengedit apa pun. Akhiri dengan rekomendasi Skills yang akan dipanggil untuk backend, frontend, UI/UX, database, testing, Docker, dan deployment.
```

## 4. Prompt kedua — scaffold dan backend

```text
Lanjutkan Tahap 1: buat struktur monorepo dan backend Django REST Framework.

Persyaratan:
- Backend berada di folder backend/.
- Gunakan Python >=3.12, Django 6.x, DRF >=3.17, dan uv.
- Buat pyproject.toml dan uv.lock.
- Pasang django-cors-headers, drf-spectacular, SimpleJWT, dj-database-url, psycopg, WhiteNoise, Gunicorn, dan Pillow jika diperlukan.
- Buat project Django dan app yang rapi.
- Buat seluruh model sesuai CLAUDE.md, migration, serializer, ViewSet, router, permission, filter, pagination, throttle, dokumentasi Swagger/OpenAPI, admin, serta konfigurasi environment.
- Buat endpoint persis sesuai URL dan perilaku yang disyaratkan.
- Terapkan custom manager untuk berita terbit dan slug unik.
- URL gambar di API harus absolut.
- Jangan memasukkan berita, visi-misi, sejarah, daftar guru, program, fasilitas, atau angka sekolah yang belum terverifikasi.
- Buat command seed_data yang aman diulang (idempotent) dan mendukung gambar lokal yang sudah mendapat izin.
- Buat minimal 6 APITestCase sesuai CLAUDE.md.

Kerjakan sampai backend dapat dijalankan lokal. Jalankan migration dan seluruh test. Jangan lanjut ke frontend sebelum melaporkan hasil test, endpoint yang sudah tersedia, serta file penting yang dibuat.
```

## 5. Prompt ketiga — frontend publik

```text
Lanjutkan Tahap 2: bangun frontend Vite + React + React Router di folder frontend/.

Buat UI website sekolah yang profesional, modern, bersih, responsif, dan berbahasa Indonesia. Gunakan warna hijau yang tenang dengan latar putih/off-white dan warna netral. Jangan menyatakan desain tersebut sebagai identitas resmi sekolah.

Buat layout bersama header responsif dan footer. Implementasikan halaman:
/, /profil, /layanan, /layanan/:slug, /berita, /berita/:slug, /agenda, /kontak, dan custom 404.

Integrasikan seluruh halaman dengan backend memakai VITE_API_URL. Jangan hardcode URL API. Terapkan loading, error, empty state, pagination, pencarian berita yang sinkron dengan query URL, detail berita/layanan, pemisahan agenda mendatang dan selesai, dan formulir kontak.

Pada form kontak, error API harus muncul tepat di bawah field terkait; jika berhasil, kosongkan form dan tampilkan status berhasil. Jangan membuat konten atau foto sekolah fiktif. Jika data belum tersedia, tampilkan empty state yang pantas.

Tambahkan title dan meta description per halaman. Setelah selesai, jalankan npm run build dan perbaiki semua error.
```

## 6. Prompt keempat — dashboard pengurus

```text
Lanjutkan Tahap 3: implementasikan login dan dashboard pengurus.

Buat halaman /masuk dan /kelola. Login menggunakan POST /api/auth/token/. Simpan access dan refresh token di sessionStorage, kirim access token melalui Authorization: Bearer, dan jangan gunakan cookie.

Dashboard harus diproteksi: pengguna tanpa token diarahkan ke /masuk. Tampilkan daftar berita termasuk draf, buat/edit/hapus berita, upload gambar dengan multipart/form-data, daftar pesan masuk terbaru, status sudah dibaca/belum dibaca, aksi tandai sudah dibaca, dan logout.

Tangani access token kedaluwarsa dengan refresh token. Jika refresh gagal, hapus token dari sessionStorage dan arahkan ke login. Tampilkan pesan error yang jelas. Pastikan endpoint dashboard hanya dapat diakses oleh staff di backend; jangan hanya mengandalkan proteksi frontend.

Jalankan npm run build dan uji alur dashboard sejauh memungkinkan. Laporkan apa yang berhasil diuji dan apa yang masih memerlukan akun staf.
```

## 7. Prompt kelima — seed data dan validasi data

```text
Lanjutkan Tahap 4: tinjau dan lengkapi seed_data untuk SD Muhammadiyah 19 Kemlayan.

Gunakan hanya data yang bersumber dan tercatat di CLAUDE.md. Pastikan profil memuat nama, NPSN 20328179, jenis AUM pendidikan, alamat, organisasi induk PDM Kota Surakarta, telepon, dan email hanya jika sumbernya masih relevan.

Jangan masukkan jam operasional, luas tanah, sejarah, visi, misi, kepala sekolah, daftar guru, program Reguler/Tahfidz, fasilitas, jumlah siswa, atau berita jika belum ada sumber dan konfirmasi yang memadai. Untuk data yang belum tersedia, biarkan kosong dan tampilkan empty state.

Buat tabel sumber data di README dengan URL dan tanggal akses. Tandai klaim 1.532 m² sebagai belum terverifikasi karena referensi Kemendikdasmen yang diperiksa mencatat 634 m². Tandai jam operasional sebagai perlu konfirmasi karena direktori yang ditemukan tidak konsisten.

Uji seed_data pada database kosong dan pastikan menjalankannya berulang tidak membuat duplikasi.
```

## 8. Prompt keenam — Docker

```text
Lanjutkan Tahap 5: siapkan Docker sesuai spesifikasi tugas.

Buat backend/Dockerfile memakai Python slim, instal dependensi dari uv.lock, collectstatic, jalankan Gunicorn pada PORT (default 8000), gunakan non-root user, dan WhiteNoise.

Buat frontend/Dockerfile multi-stage untuk build Vite lalu sajikan hasil build dengan nginx. Pastikan nginx memiliki SPA fallback ke index.html.

Buat .dockerignore untuk masing-masing folder dan compose.yaml dengan db PostgreSQL 17, healthcheck, named volume, service api yang menunggu database sehat dan menjalankan migrate sebelum Gunicorn, serta service web di port 3000.

Pastikan media dan database tetap ada setelah docker compose down lalu docker compose up kembali. Uji dari kondisi bersih dengan docker compose up --build. Jangan mengklaim berhasil jika belum menjalankan perintah tersebut.
```

## 9. Prompt ketujuh — audit rubrik dan dokumentasi

```text
Lakukan audit menyeluruh terhadap proyek berdasarkan CLAUDE.md dan rubrik Tugas 2.

Periksa satu per satu:
- model, serializer, validasi, ViewSet, Router, pagination, search/filter, permission, custom permission, throttling, CORS, custom manager, slug unik, seed_data, dan 6 APITestCase;
- Django Admin;
- seluruh halaman publik dan dashboard;
- loading/error/empty state, meta title, form kontak, pagination/search URL, upload gambar, JWT expiry;
- environment variable dan tidak adanya secret di repository;
- Docker dan persistensi database/media;
- README, tabel sumber data, atribusi logo/foto, disclaimer, dan token storage.

Jalankan test backend, npm run build, dan pemeriksaan Docker jika Docker tersedia. Buat tabel audit dengan kolom: persyaratan, status (Selesai/Belum/Butuh data atau izin), bukti file atau hasil perintah, dan tindakan berikutnya.

Perbaiki hal yang bisa diperbaiki tanpa mengarang data atau menggunakan kredensial yang belum saya berikan. Jangan deploy, membeli domain, commit, atau push tanpa instruksi saya.
```

## 10. Prompt kedelapan — persiapan deployment

```text
Buat panduan deployment yang sesuai dengan arsitektur proyek, tanpa mengakses akun atau mengubah konfigurasi cloud saya.

Rekomendasikan frontend Vercel, backend Render atau Railway, PostgreSQL Supabase atau Neon, serta object storage untuk media. Susun daftar environment variable yang harus saya masukkan di masing-masing dashboard, konfigurasi CORS/ALLOWED_HOSTS/CSRF_TRUSTED_ORIGINS, dan langkah menghubungkan domain frontend milik saya sendiri dengan HTTPS.

Sertakan opsi subdomain API dan tabel DNS contoh dengan nilai placeholder yang jelas. Jangan mengarang target CNAME/IP. Jelaskan urutan deploy, migrate, seed, membuat staff user, menguji Swagger, login dashboard, upload gambar, dan memverifikasi pesan kontak. Tandai setiap langkah yang memerlukan tindakan manual saya.
```

## 11. Cara memberi instruksi setelah Claude Code menghasilkan kode

Jangan hanya berkata "lanjut" jika ada error. Berikan output error secara utuh, lalu gunakan pola berikut:

```text
Periksa error berikut dan cari akar masalahnya. Jangan melakukan rewrite besar jika perbaikan kecil cukup.
Sebelum mengubah file, jelaskan penyebab yang paling mungkin dan file yang akan disentuh.
Setelah perbaikan, jalankan ulang perintah yang gagal dan laporkan hasil aktualnya.

[PASTE ERROR DI SINI]
```

## Catatan pengerjaan

- Kerjakan milestone per milestone; jangan meminta Claude membuat semua fitur dalam satu instruksi raksasa.
- Periksa perubahan file dan hasil test sebelum berpindah tahap.
- Simpan foto sekolah hanya setelah izin diperoleh.
- Jangan memasukkan password akun demo, SECRET_KEY, database URL, atau API key ke GitHub.
- Buat commit kecil setelah milestone stabil; jika kerja berdua, masing-masing anggota commit menggunakan akun GitHub sendiri.
