# SMAMDAKRA

Portal SMA Muhammadiyah Darul Arqom Karanganyar menggunakan React/Vite, Django REST Framework, PostgreSQL dan penyimpanan gambar kompatibel S3. Hosting yang tercatat saat audit adalah dua proyek Vercel dengan Supabase sebagai database dan Storage.

Lihat [laporan perbaikan](docs/REPAIR_REPORT.md) dan [konfigurasi hosting](docs/VERCEL_SUPABASE_ENV.md). Production belum diverifikasi pulih dan belum dideploy ulang.

Untuk development, jalankan docker compose up --build dari root. Frontend tersedia pada localhost:3000 dan backend pada localhost:8000. Perintah ini menginisialisasi database lokal bila kosong. Volume yang sudah ada dipertahankan. Backend lokal langsung dapat dijalankan dengan uv sync --frozen lalu uv run python manage.py runserver. Frontend memakai npm ci lalu npm run dev.

Pemeriksaan lokal memakai npm run lint dan npm run build dalam frontend, serta python manage.py check, python manage.py makemigrations --check --dry-run dan python manage.py test dalam backend. Jangan memuat environment produksi ketika menjalankan tes lokal.

Environment contoh berada di backend/.env.example dan frontend/.env.example. Rahasia serta folder .vercel dikecualikan dari Git. Django menggunakan config.settings untuk lokal dan config.production untuk hosting. File hasil pull Vercel yang berisi [SENSITIVE] tidak dapat dipakai sebagai kredensial database.
