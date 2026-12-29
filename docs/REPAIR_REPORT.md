# Hasil audit perbaikan deployment

Log deployment backend terbaru fde8m7pjm berstatus ERROR karena Root Directory backend tidak ditemukan dalam upload. Deployment sebelumnya ekt9bn2t9 juga ERROR, sedangkan irel02p6u READY. Status READY tidak membuktikan endpoint dan koneksi database sehat. Frontend terbaru rfalamab6 READY.

Bukti repository menunjukkan OPTIONS database ditimpa sehingga sslmode dari URI hilang, modul config.production yang disebut dokumentasi tidak ada, signed URL storage dimatikan, dan frontend menggandakan /api bila env menyertakan sufiks itu. Keempatnya diperbaiki secara lokal. Root directory hosting belum diubah.

Tes juga membuktikan news.json dan agendas.json hilang serta penggantian profil lama melanggar validasi singleton. Dua dataset dipulihkan dari salinan .local/clean-check, dan seed diperbaiki memakai instance profil yang telah dimuat. Tidak ada perubahan skema atau data produksi.

Berkas perubahan mencakup backend/config/settings.py, backend/config/production.py, backend/sekolah/management/commands/seed_smamdakra.py, dua dataset, compose.yaml, frontend/src/lib/api.ts, backend/.env.example, backend/.gitignore dan dokumentasi ini. Perubahan .gitignore pengguna tetap dipertahankan.

Nilai rahasia hosting tidak tersedia dalam file lokal karena disamarkan. Koneksi DB, migration produksi, policy RLS, bucket, unggahan dan autentikasi produksi belum diverifikasi. Tidak ada klaim bahwa production sudah pulih. Tidak ada credential baru yang ditambahkan ke Git.

Sebelum deployment, verifikasi Root Directory dan nama environment dalam VERCEL_SUPABASE_ENV.md. Perubahan root/build dapat memengaruhi deployment berikutnya. Aktivasi config.production mewajibkan environment lengkap. Signed URL mengubah alamat media menjadi sementara dan perlu dimuat ulang setelah kedaluwarsa. Perbaikan ini tidak memerlukan migration baru.

Setelah mendapatkan persetujuan, deployment dari root monorepo dapat dilakukan bergantian dengan perintah berikut. Perintah link memilih proyek yang sudah ada. Pastikan Root Directory backend/frontend di dashboard cocok terlebih dahulu.

```powershell
Set-Location D:\tugas2
vercel link --project smamdakra-backend
vercel --prod
vercel link --project frontend
vercel --prod
```

Jika gagal, pilih deployment terakhir yang telah diverifikasi di dashboard Vercel untuk rollback. Simpan konfigurasi env sebelumnya secara aman. Jangan menjalankan seed atau migrate pada produksi sebagai bagian perbaikan ini. Jika audit lanjutan membuktikan migration tertinggal, ambil backup Supabase yang terverifikasi dan tinjau rencana migration beserta kompatibilitas kode rollback sebelum meminta persetujuan khusus.


Hasil verifikasi aktual berupa 17/17 tes Django lokal dan 17/17 dalam container terisolasi, Django check tanpa isu, pemeriksaan migration tanpa perubahan, serta build image backend/frontend berhasil. Frontend lint selesai dengan dua warning lama pada ContentDialog.tsx dan Layout.tsx. TypeScript dan build produksi berhasil. Pemeriksaan settings production menggunakan data uji tanpa koneksi Supabase lulus, dengan warning W005/W021 HSTS subdomain/preload. Tidak ada pengujian tulis pada produksi.

Nama environment untuk ditinjau pada hosting adalah DJANGO_SETTINGS_MODULE, DEBUG, SECRET_KEY, DATABASE_URL, ALLOWED_HOSTS, CORS_ALLOWED_ORIGINS, CSRF_TRUSTED_ORIGINS, TRUST_HTTPS_PROXY, AWS_STORAGE_BUCKET_NAME, AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY, AWS_S3_ENDPOINT_URL, AWS_S3_REGION_NAME, AWS_QUERYSTRING_AUTH dan VITE_API_URL. Nilai rahasia tidak dicantumkan.


## Deployment ulang disetujui dan dijalankan

Kedua deployment production baru berstatus READY. Backend cbwswzkvc dipasang pada https://smamdakra-backend.vercel.app dan frontend 6riskkyjx pada https://frontend-weld-theta-84.vercel.app. Root Directory backend tetap backend, frontend diselaraskan menjadi frontend. Upload dilakukan dari root monorepo dengan pilihan proyek eksplisit. .vercelignore mengecualikan environment, data lokal, backup dan berkas kerja dari upload.

Environment production backend diselaraskan untuk config.production, DEBUG=False, proxy HTTPS, ALLOWED_HOSTS, CORS dan CSRF sesuai hostname Vercel. Nilai domain yang sebelumnya berbagi target preview mengikuti pembaruan variabel tersebut. SECRET_KEY, DATABASE_URL dan kredensial Storage tidak diganti. Frontend memperoleh VITE_API_URL ke origin backend aktif. Tidak ada DNS yang diubah.

Endpoint root backend, Swagger, skema OpenAPI, login admin dan koleksi publik merespons 200. Endpoint kelola tanpa token merespons 401. CORS mengizinkan origin frontend aktif. Profil merespons 404 dengan pesan Profil sekolah belum tersedia. Enam koleksi yang diperiksa berisi nol konten. Ini belum membuktikan seluruh database kosong, karena data private dan tabel lain tidak diperiksa melalui API publik.

Playwright memeriksa beranda, layanan, berita, masuk dan pengalihan kelola pada 1440/390 piksel. Tidak ada pageerror atau overflow horizontal, dan seluruh permintaan API mengarah ke backend yang benar. Data kosong menghalangi verifikasi tampilan lengkap sekolah. Login staf menggunakan akun nyata dan unggahan Storage belum diuji.

Pemilik menyetujui pemeriksaan tujuan, backup dan seed data awal dalam persetujuan terpisah. Belum ada penulisan data karena autentikasi Supabase CLI diperlukan. Terminal login sudah dibuka. Tidak ada migration yang dijalankan.
