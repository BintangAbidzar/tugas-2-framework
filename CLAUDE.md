# CLAUDE.md — Proyek Website SD Muhammadiyah 19 Kemlayan (TIF1336)

## Konteks Proyek & Objek Riil
Website resmi tugas kuliah *Pemrograman Web berbasis Framework (TIF1336)* dengan arsitektur terpisah (Monorepo):
- **Objek:** SD Muhammadiyah 19 Kemlayan (Jenis: `AUM pendidikan`)
- **NPSN:** 20328179
- **Alamat:** Jalan Bedoyo Nomor 12, Kel. Kemlayan, Kec. Serengan, Kota Surakarta, Jawa Tengah
- **Telepon:** 0271638969
- **Email:** sdmuhammadiyah19kemlayan@yahoo.co.id
- **Kepala Sekolah:** Achsani
- **Legalitas & Akreditasi:** Berdiri 1 Januari 1970 (SK E-4/452/1983), Operasional 18 September 2006 (SK 425.1/5804/TK-SD/2006), Akreditasi A (SK 1347/BAN-SM/SK/2021, 8 Desember 2021).

## Aturan Ketat Data & Etika (WAJIB DIPATUHI)
1. **DILARANG MENGARANG DATA:** Jangan membuat data fiktif (berita palsu, nama guru fiktif, atau statistik karangan). Jika data belum diisi dari hasil wawancara sekolah, gunakan teks `"Belum tersedia"` atau kosongkan field opsional.
2. **Privasi Anak & Data Pribadi:** Dilarang menggunakan foto siswa/anak yang wajahnya dapat dikenali tanpa izin tertulis. Dilarang menampilkan nomor HP pribadi atau NIK.
3. **Atribusi Footer Wajib:**
   - Keterangan tugas: `"Website ini dibuat untuk tugas kuliah Pemrograman Web berbasis Framework, bukan website resmi SD Muhammadiyah 19 Kemlayan."`
   - Atribusi logo Muhammadiyah (gunakan SVG/PNG asli Wikimedia Commons tanpa diubah): `"Logo Muhammadiyah: K. H. Siradj Dahlan, vektor oleh Hibensis, via Wikimedia Commons, lisensi CC BY-SA 4.0"`
4. **Keamanan:** Jangan pernah commit `.env`, `SECRET_KEY`, password DB, atau access key storage.

## Struktur Monorepo
```text
├── backend/          # Django 6.x + DRF 3.17+, dikelola dengan uv
├── frontend/         # Next.js (App Router) atau Vite + React Router
├── compose.yaml      # Postgres 17 + API + Web
└── README.md