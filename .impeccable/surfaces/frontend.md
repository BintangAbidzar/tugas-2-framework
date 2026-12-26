---
version: 1
slug: "frontend"
primary_target: "frontend"
related_targets: []
---

# Surface Brief — SD Muhammadiyah 19 Kemlayan (`frontend`)

- **Mode:** Persuade (public school portal) + Read (`/profil`, `/layanan/*`, `/berita/*`) + Operate (`/masuk`, `/kelola`)
- **Audience:** Orang tua/wali murid, masyarakat Kota Surakarta, dan pengurus sekolah.
- **Constraints:** Jangan ubah logika API, loading/error/empty state, routing, validasi form, upload file, maupun teks data sekolah/atribusi footer wajib.

## Direction contract

THESIS: Portal institusi pendidikan Muhammadiyah bertata letak editorial arsip/buletin resmi di atas kertas gading hangat (`#FAF8F5`), menolak tampilan kartu SaaS seragam, gradasi mencolok, dan kotak ikon dekoratif.

OWN-WORLD: Palet Warm Ivory (`#FAF8F5`), Crisp White (`#FFFFFF`), Warm Sand (`#F3EFEA`), Deep Forest Emerald (`#0B4F3A`), Muted Heritage Gold (`#B4833E`), Deep Charcoal Ink (`#1C1917`), dan Stone Secondary (`#57534E`); tipografi **Lora** (display/heading serif), **Plus Jakarta Sans** (body/navigasi), dan **JetBrains Mono** (metadata NPSN, tanggal, nomor urut); sudut tegas `rounded-sm`/`rounded-md`, garis batas `stone-200`/`stone-300`, tanpa bayangan tebal atau glassmorphism.

STORY: Pengunjung langsung menangkap identitas resmi SD Muhammadiyah 19 Kemlayan (NPSN 20328179, Terakreditasi A, Berdiri 1970), menelusuri profil legalitas/pengurus, layanan bernomor, berita utama-samping, jadwal agenda tabel, serta menghubungi sekolah atau mengelola redaksi di `/kelola`.

FIRST VIEWPORT: Strip informasi tipis teratas (`Jl. Bedoyo No. 12, Kemlayan, Surakarta` dan `0271-638969`), header `#FAF8F5` bergaris `border-b border-stone-300`, diikuti hero asimetris 2 kolom (kiri: label monospaced `AUM PENDIDIKAN • NPSN 20328179`, H1 serif besar, ringkasan, CTA solid `#0B4F3A` + tautan bergaris bawah; kanan: bingkai foto utama sekolah berproporsi rapi + caption arsip) dan strip statistik horizontal `divide-x border-y border-stone-300`.

FORM: Editorial Institutional Bulletin — pinned whole (`seed: none (pinned)` — "Redesign tampilan UI di folder `frontend/` agar terlihat seperti website institusi pendidikan resmi yang dirancang secara editorial dan matang... Warm Ivory (#FAF8F5)... Deep Forest Emerald (#0B4F3A)... Muted Heritage Gold (#B4833E)... Lora + Plus Jakarta Sans + JetBrains Mono").

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance.
