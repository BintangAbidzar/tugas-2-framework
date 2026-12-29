# Vercel dan Supabase

Backend memakai proyek Vercel smamdakra-backend, frontend memakai proyek frontend. Deployment production memerlukan persetujuan pemilik. Tidak ada perubahan cloud dalam perbaikan lokal ini.

Untuk deployment dari monorepo, Root Directory proyek backend harus backend dan frontend harus frontend. Unggah seluruh monorepo dari D:\tugas2. Menjalankan upload dari folder backend sementara Root Directory masih backend menyebabkan kegagalan yang ditemukan dalam log. Alternatif upload subfolder memerlukan pengaturan Root Directory kosong pada proyek terkait. Jangan mencampur kedua cara.

Backend menggunakan deteksi Django native Vercel, manage.py dan config/wsgi.py. Framework frontend adalah Vite, build npm run build, output dist. frontend/vercel.json menangani refresh rute SPA. Vercel mengumpulkan static Django dari STATIC_ROOT saat build.

| Variabel backend | Isi yang diperlukan |
| --- | --- |
| DJANGO_SETTINGS_MODULE | config.production |
| DEBUG | False |
| SECRET_KEY | Kunci rahasia yang sudah disimpan aman di hosting |
| DATABASE_URL | URI dari Supabase Connect, password URL-encoded, SSL aktif |
| ALLOWED_HOSTS | Hostname API yang benar-benar dipasang, dipisah koma, tanpa skema atau wildcard |
| CORS_ALLOWED_ORIGINS | Origin HTTPS frontend aktual |
| CSRF_TRUSTED_ORIGINS | Origin HTTPS admin dan frontend aktual |
| TRUST_HTTPS_PROXY | True untuk Vercel |
| AWS_STORAGE_BUCKET_NAME | Nama bucket yang sudah ada |
| AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY | Kredensial S3 khusus backend dari Supabase |
| AWS_S3_ENDPOINT_URL | Endpoint persis dari Supabase Storage S3 configuration |
| AWS_S3_REGION_NAME | Region persis dari konfigurasi S3 Supabase |
| AWS_QUERYSTRING_AUTH | True untuk URL bertanda tangan |

Frontend hanya memerlukan VITE_API_URL berisi origin API yang benar. Sufiks /api juga dinormalisasi oleh klien. Nilai diterapkan saat build. Jangan memasukkan key storage atau service-role ke VITE_*. Dokumen lama memakai *.vercel.app pada ALLOWED_HOSTS, sintaks tersebut tidak valid untuk Django. Pakai hostname deployment yang spesifik bila perlu menguji domain Vercel.

Domain target tercatat sebagai smamdakra.bintangabidzar.my.id dan api.smamdakra.bintangabidzar.my.id. Pada audit akses HTTP keduanya gagal sebelum menerima respons, sehingga pemasangan domain dan HTTPS belum terverifikasi. Gunakan domain Vercel yang telah dikonfirmasi di dashboard bila domain custom belum tersambung. Jangan mengubah DNS tanpa izin.

Supabase transaction pooler memakai port 6543 sesuai Connect. Settings mempertahankan sslmode dari URI, mematikan prepared statements otomatis dan server-side cursors. Session pooler dan koneksi langsung juga dapat digunakan sesuai ketersediaan jaringan. Jangan memakai file .env.production.local hasil pull yang berisi [SENSITIVE] sebagai kredensial nyata.

Django mengakses PostgreSQL melalui psycopg dan Storage melalui S3. Tidak ada klien Supabase browser dalam alur ini. Jangan menonaktifkan RLS sebagai langkah coba-coba. Bila muncul izin ditolak, periksa role PostgreSQL aplikasi dan akses objek Storage dengan akun yang berwenang. Policy dan tabel produksi belum diaudit.

Referensi resmi berupa [Django Vercel](https://vercel.com/docs/frameworks/full-stack/django), [Supabase pooler](https://supabase.com/kb/troubleshooting/disabling-prepared-statements-qL8lEL) dan [autentikasi S3](https://supabase.com/docs/guides/storage/s3/authentication).
