# Progres pemulihan SMAMDAKRA

Audit diteruskan dari branch master, commit b9a6529. Konfigurasi aktual sudah berubah menjadi Vercel dan Supabase. Persiapan AWS dari percakapan lama tidak diterapkan pada perbaikan ini.

Penyebab build terbaru telah dibuktikan dari log Vercel berupa Root Directory backend tidak ditemukan. Perbaikan aman lokal sudah dilakukan untuk opsi database/SSL/pooler, settings production, signed URL, normalisasi API dan isolasi Docker. Dataset berita/agenda dipulihkan dari salinan lokal sebelumnya. Seed singleton diperbaiki.

Frontend lint selesai dengan dua warning UI lama, type check dan build berhasil. Django check dan pemeriksaan migration berhasil tanpa perubahan schema. Seluruh 17 tes lokal dan 17 tes dalam container terisolasi lulus. Build image backend/frontend Docker berhasil. Pemeriksaan config.production dengan environment uji lulus untuk SSL, pooler, redirect dan allowed host. check --deploy menyisakan W005/W021 karena HSTS subdomain dan preload tidak diaktifkan.

Belum ada deploy ulang, perubahan env hosting, DNS, policy, migration atau data produksi. Detail tindakan selanjutnya ada di docs/REPAIR_REPORT.md.

Deployment ulang Vercel telah disetujui dan kedua proyek READY. Domain aktif memakai Vercel, DNS custom tidak diubah. API produksi merespons tetapi konten sekolah masih kosong. Seed sudah disetujui dan menunggu akses Supabase untuk backup. Lihat docs/REPAIR_REPORT.md.
