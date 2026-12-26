# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
- **Orang tua / wali murid dan masyarakat Surakarta**: mencari informasi resmi sekolah (profil, legalitas NPSN/akreditasi, layanan pendidikan, berita pengumuman, agenda kegiatan, dan saluran kontak).
- **Pengurus / staf sekolah**: mengelola publikasi berita (draf/terbit, gambar sampul) dan menindaklanjuti pesan masuk melalui dashboard redaksi terautentikasi (`/masuk`, `/kelola`).

## Product Purpose
Portal informasi institusi pendidikan dasar **SD Muhammadiyah 19 Kemlayan** (Kota Surakarta) yang dibangun sebagai proyek tugas kuliah *Pemrograman Web berbasis Framework (TIF1336)* dengan arsitektur terpisah (Django REST API + Vite/React/TypeScript SPA).

## Positioning
Website institusi pendidikan Muhammadiyah yang menyajikan profil legalitas resmi, berita, layanan, dan agenda sekolah secara jujur dan terverifikasi tanpa data atau klaim fiktif.

## Operating Context
- Data bersumber langsung dari backend Django (`/api/profil/`, `/api/pengurus/`, `/api/layanan/`, `/api/berita/`, `/api/agenda/`, `/api/tautan/`, `/api/pesan/`, `/api/auth/token/`, `/api/kelola/*`).
- Dibangun untuk akses publik desktop maupun ponsel (orang tua/masyarakat) serta operasional staf pengurus sekolah.

## Capabilities and Constraints
- **Dilarang mengarang data**: berita fiktif, nama guru fiktif, visi/misi karangan, atau statistik buatan tidak boleh ditambahkan; gunakan `"Belum tersedia"` atau kosongkan field opsional bila data belum diisi.
- **Privasi anak dan data pribadi**: dilarang menampilkan foto siswa/anak yang wajahnya dapat dikenali tanpa izin tertulis, nomor HP pribadi, atau NIK.
- **Atribusi footer wajib (verbatim)**:
  - `"Website ini dibuat untuk tugas kuliah Pemrograman Web berbasis Framework, bukan website resmi SD Muhammadiyah 19 Kemlayan."`
  - `"Logo Muhammadiyah: K. H. Siradj Dahlan, vektor oleh Hibensis, via Wikimedia Commons, lisensi CC BY-SA 4.0"`
- Pertahankan seluruh logika integrasi API, state loading/error/empty, routing, validasi form, dan upload gambar (`multipart/form-data`, maks. 4 MB).

## Brand Commitments
- **Objek**: SD Muhammadiyah 19 Kemlayan (`AUM pendidikan`), NPSN `20328179`.
- **Organisasi Induk**: Majelis Dikdasmen Pimpinan Daerah Muhammadiyah (PDM) Kota Surakarta.
- **Alamat**: Jalan Bedoyo Nomor 12, Kel. Kemlayan, Kec. Serengan, Kota Surakarta, Jawa Tengah.
- **Telepon / Email**: `0271638969` / `sdmuhammadiyah19kemlayan@yahoo.co.id`.
- **Logo**: `/logo-muhammadiyah.svg` (SVG asli Wikimedia Commons tanpa modifikasi bentuk/warna).
- **Sistem Visual Pinned**: Editorial institusi pendidikan resmi — Warm Ivory (`#FAF8F5`), Crisp White (`#FFFFFF`), Warm Sand (`#F3EFEA`), Deep Forest Emerald (`#0B4F3A`), Muted Heritage Gold (`#B4833E`), Deep Charcoal Ink (`#1C1917`), Secondary (`#57534E`); tipografi **Lora** + **Plus Jakarta Sans** + **JetBrains Mono**; sudut tegas (`rounded-sm`/`rounded-md`), border tipis `stone-200`/`300`, tanpa gradasi mencolok, glassmorphism, bayangan tebal, atau kotak ikon dekoratif.

## Evidence on Hand
- Data resmi sekolah pada `CLAUDE.md` (NPSN `20328179`, SK Pendirian 1970, SK Operasional 2006, Akreditasi A BAN-SM 2021, Kepala Sekolah Achsani) dan logo resmi `frontend/public/logo-muhammadiyah.svg`.
- Konten dinamis layanan, berita, dan agenda diisi melalui CMS/API (menampilkan state kosong yang jujur saat belum ada data terbit).

## Product Principles
1. Kejujuran data di atas hiasan: hanya fakta terverifikasi atau status `"Belum tersedia"`.
2. Keterbacaan editorial: tata letak terstruktur seperti buletin/jurnal resmi institusi, bukan template SaaS.
3. Kestabilan fungsi: seluruh alur API, autentikasi JWT, validasi, dan state UI tetap andal di setiap perangkat.
