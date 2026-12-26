# Website SD Muhammadiyah 19 Kemlayan (TIF1336)

Proyek monorepo tugas kuliah **Pemrograman Web berbasis Framework (TIF1336)** dengan arsitektur terpisah (*decoupled*) menggunakan **Django 6.x + Django REST Framework 3.17+** di sisi backend dan **Vite + React + TypeScript + Tailwind CSS** di sisi frontend.

> **Keterangan Tugas Kuliah:** Website ini dibuat untuk tugas kuliah Pemrograman Web berbasis Framework, bukan website resmi SD Muhammadiyah 19 Kemlayan.

---

## 1. Identitas Kelompok

| No | Nama Lengkap | NIM | Peran |
| -- | ------------ | --- | ----- |
| 1 | `[Isi Nama Anggota 1]` | `[Isi NIM 1]` | `[Backend / Frontend / DevOps]` |
| 2 | `[Isi Nama Anggota 2]` | `[Isi NIM 2]` | `[Backend / Frontend / Dokumentasi]` |
| 3 | `[Isi Nama Anggota 3]` | `[Isi NIM 3]` | `[Backend / Frontend / Pengujian]` |

---

## 2. Profil Objek & Sumber Data Riil

- **Nama:** SD Muhammadiyah 19 Kemlayan (`SD Muh 19 Kemlayan`)
- **Jenis:** `AUM pendidikan`
- **Organisasi Induk:** Majelis Dikdasmen Pimpinan Daerah Muhammadiyah (PDM) Kota Surakarta
- **NPSN:** `20328179`
- **Alamat:** Jalan Bedoyo Nomor 12, Kel. Kemlayan, Kec. Serengan, Kota Surakarta, Jawa Tengah
- **Telepon:** `0271638969`
- **Email:** `sdmuhammadiyah19kemlayan@yahoo.co.id`
- **Kepala Sekolah:** Achsani
- **Operator Sekolah:** Rachmat Hidayat, S.Pd.
- **Legalitas & Akreditasi:**
  - Berdiri: 1 Januari 1970 (`SK E-4/452/1983`)
  - Izin Operasional: 18 September 2006 (`SK 425.1/5804/TK-SD/2006`)
  - Akreditasi: **A** (`SK 1347/BAN-SM/SK/2021`, tanggal 8 Desember 2021)

### Tabel Sumber Data Riil

| Data | Sumber | Tanggal Diambil | Status Izin |
| ---- | ------ | --------------- | ----------- |
| Identitas, NPSN (`20328179`), Kepala Sekolah, Operator, SK Pendirian, SK Operasional, Akreditasi A | Data Pokok Pendidikan (Dapodik) Kemendikdasmen & data resmi publik sekolah | 2026-12-06 | Data publik resmi untuk keperluan akademik |
| Alamat, telepon (`0271638969`), email sekolah | Profil resmi sekolah pada Dapodik Kemendikdasmen | 2026-12-06 | Data kontak institusi publik |
| Tautan PP Muhammadiyah, PDM Kota Surakarta, Dapodik | Portal resmi masing-masing lembaga | 2026-12-06 | Tautan publik |
| Logo Muhammadiyah (`logo-muhammadiyah.svg`) | Wikimedia Commons (`File:Muhammadiyah.svg`, K. H. Siradj Dahlan, vektor oleh Hibensis) | 2026-12-06 | Lisensi CC BY-SA 4.0 |
| Visi, misi, jam layanan, foto kegiatan/layanan/berita | Belum tersedia (menunggu hasil wawancara resmi sekolah) | — | Diisi `"Belum tersedia"` hingga diperoleh izin tertulis |

---

## 3. Arsitektur Sistem

```mermaid
flowchart LR
    U[Pengguna / Pengurus] -->|HTTP / HTTPS| W[Frontend React + Vite<br/>Nginx :3000 / Vercel]
    W -->|REST API JSON + JWT Bearer| A[Backend Django 6 + DRF<br/>Gunicorn + WhiteNoise :8000]
    A -->|SQL| D[(PostgreSQL 17 / SQLite)]
    A -->|Media Upload| M[(Volume / S3-R2 Storage)]
```

### Struktur Monorepo

```text
├── backend/          # Django 6.x + DRF 3.17+, dikelola dengan uv
├── frontend/         # Vite + React + TypeScript + Tailwind CSS
├── compose.yaml      # PostgreSQL 17 + API + Web
├── .gitignore
└── README.md
```

---

## 4. Panduan Menjalankan Proyek

### A. Menjalankan Secara Lokal (Tanpa Docker)

1. **Backend (`backend/`)**

   ```bash
   cd backend
   cp .env.example .env
   uv sync
   uv run python manage.py migrate
   uv run python manage.py seed_data
   uv run python manage.py createsuperuser   # opsional, untuk akses /masuk dan /admin
   uv run python manage.py runserver
   ```

   API aktif di `http://localhost:8000/api/` dan dokumentasi Swagger di `http://localhost:8000/api/docs/`.

   Menjalankan unit test backend:

   ```bash
   cd backend
   uv run python manage.py test
   ```

2. **Frontend (`frontend/`)**

   ```bash
   cd frontend
   cp .env.example .env
   npm install
   npm run dev
   ```

   Aplikasi frontend aktif di `http://localhost:5173`.

### B. Menjalankan dengan Docker Compose

Dari root repositori:

```bash
docker compose up --build
```

Layanan yang berjalan:
- **Web (Frontend Nginx):** `http://localhost:3000`
- **API (Django Gunicorn):** `http://localhost:8000` (`http://localhost:8000/api/docs/`)
- **DB (PostgreSQL 17):** port internal `5432`

Untuk menghentikan dan menghapus kontainer:

```bash
docker compose down
```

---

## 5. Keamanan Penyimpanan Token JWT di Frontend

Pada aplikasi SPA ini, *access token* dan *refresh token* JWT disimpan di `localStorage` melalui `frontend/src/lib/api.ts`:

- **Risiko XSS (*Cross-Site Scripting*):** Setiap skrip JavaScript yang berjalan di origin yang sama dapat membaca `localStorage`. Untuk meminimalkan risiko, frontend tidak menggunakan `dangerouslySetInnerHTML`, hanya merender teks ter-escape oleh React, dan tidak menyematkan skrip pihak ketiga yang tidak terpercaya. Pada skenario produksi berkeamanan tinggi, arsitektur dapat ditingkatkan dengan *HttpOnly + Secure + SameSite cookie* dari backend.
- **Penanganan Kedaluwarsa Token:**
  - `ACCESS_TOKEN_LIFETIME` disetel 60 menit dan `REFRESH_TOKEN_LIFETIME` 7 hari.
  - Saat `authFetch` menerima respons `401 Unauthorized`, klien otomatis mencoba memperbarui *access token* sekali melalui `POST /api/auth/token/refresh/`.
  - Jika *refresh token* juga kedaluwarsa/tidak valid (`401`), seluruh token dihapus (`clearTokens()`) dan pengguna otomatis diarahkan ke `/masuk`.

---

## 6. Daftar Environment Variable

### Backend (`backend/.env.example`)

| Variabel | Keterangan | Contoh Nilai Lokal |
| -------- | ---------- | ------------------ |
| `SECRET_KEY` | Kunci rahasia Django (wajib acak di produksi) | `ganti-dengan-secret-key-acak` |
| `DEBUG` | Mode debug (`False` di produksi) | `True` |
| `ALLOWED_HOSTS` | Daftar host diizinkan (dipisah koma) | `localhost,127.0.0.1` |
| `CSRF_TRUSTED_ORIGINS` | Origin tepercaya untuk CSRF | `http://localhost:3000,http://localhost:5173` |
| `CORS_ALLOWED_ORIGINS` | Origin frontend yang diizinkan CORS | `http://localhost:3000,http://localhost:5173` |
| `DATABASE_URL` | URI PostgreSQL (kosong = SQLite lokal) | `postgres://user:pass@host:5432/db` |
| `AWS_STORAGE_BUCKET_NAME` | Nama bucket S3/R2 (opsional, kosong = lokal) | `` |
| `AWS_ACCESS_KEY_ID` | Access key storage S3/R2 (opsional) | `` |
| `AWS_SECRET_ACCESS_KEY` | Secret key storage S3/R2 (opsional) | `` |
| `AWS_S3_ENDPOINT_URL` | Endpoint URL S3/R2 (opsional) | `` |
| `AWS_S3_REGION_NAME` | Region storage S3/R2 | `auto` |
| `AWS_S3_CUSTOM_DOMAIN` | Custom domain CDN media (opsional) | `` |

### Frontend (`frontend/.env.example`)

| Variabel | Keterangan | Contoh Nilai Lokal |
| -------- | ---------- | ------------------ |
| `VITE_API_URL` | Base URL backend API | `http://localhost:8000` |

---

## 7. Template URL Produksi & DNS Record (Deployment)

| Komponen | Platform | URL Produksi (Template) |
| -------- | -------- | ----------------------- |
| Frontend (`web`) | Vercel | `https://sdmuh19kemlayan.my.id` |
| Backend (`api`) | Render / Railway | `https://api.sdmuh19kemlayan.my.id` |
| Database (`db`) | Neon / Supabase PostgreSQL | Managed PostgreSQL via `DATABASE_URL` |
| Object Storage (`media`) | Cloudflare R2 / S3 | `https://media.sdmuh19kemlayan.my.id` |

### Contoh DNS Record

| Tipe | Nama / Host | Target / Value | Keterangan |
| ---- | ----------- | -------------- | ---------- |
| `A` | `@` | `76.76.21.21` | Mengarah ke Vercel (Apex domain) |
| `CNAME` | `www` | `cname.vercel-dns.com` | Subdomain `www` ke Vercel |
| `CNAME` | `api` | `<host-backend>.onrender.com` | Subdomain API ke Render/Railway |
| `CNAME` | `media` | `<public-bucket-domain>` | Opsional jika memakai custom domain R2 |

---

## 8. Atribusi

Logo Muhammadiyah: K. H. Siradj Dahlan, vektor oleh Hibensis, via Wikimedia Commons, lisensi CC BY-SA 4.0.
