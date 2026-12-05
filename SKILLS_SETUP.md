# Panduan konfigurasi Skills Claude Code — SD Muhammadiyah 19 Kemlayan

## Struktur yang diharapkan

```text
website-sdm19-kemlayan/
├── .claude/
│   ├── settings.json
│   └── skills/
│       ├── <skill-anda-1>/
│       │   └── SKILL.md
│       ├── <skill-anda-2>/
│       │   └── SKILL.md
│       └── README.md
├── backend/
├── frontend/
├── CLAUDE.md
└── PROMPTS_CLAUDE_CODE_SDM19.md
```

**Penting:** Salin berkas konfigurasi ini ke root repository Anda dan gabungkan folder `.claude/skills/` dengan folder Skills yang sudah ada. Jangan menimpa folder Skills asli dengan folder contoh dari paket ini.

## Peran tiap berkas

- `CLAUDE.md`: aturan proyek yang selalu berlaku, spesifikasi tugas, data sekolah yang boleh digunakan, dan kebijakan pemilihan Skills.
- `.claude/skills/<nama>/SKILL.md`: prosedur khusus yang dimuat saat skill relevan dipakai.
- `.claude/settings.json`: pengaturan proyek bersama. Paket ini menolak akses langsung Read/Edit/Write ke beberapa file `.env` rahasia melalui tool file Claude Code. Ini bukan pengganti `.gitignore`, dan bukan jaminan bahwa proses shell tidak dapat membaca file tersebut. Jangan pernah menampilkan atau meng-commit secret.
- `PROMPTS_CLAUDE_CODE_SDM19.md`: prompt bertahap untuk implementasi.

## Langkah di Windows

Jalankan dari root repository di PowerShell:

```powershell
Get-ChildItem .claude\skills -Directory
Get-ChildItem .claude\skills -Recurse -Filter SKILL.md
```

Lalu mulai Claude Code:

```powershell
claude
```

Di dalam Claude Code:

```text
/skills
```

Pastikan Skills proyek Anda muncul. Jika ada Skill baru yang belum tampil:

```text
/reload-skills
```

Jalankan audit awal dengan prompt audit Skills pada `PROMPTS_CLAUDE_CODE_SDM19.md`. Bila ingin memeriksa konfigurasi/instruksi secara menyeluruh, gunakan `/doctor` atau `/doctor prompt-audit` jika versi Claude Code Anda mendukung subperintah tersebut.

## Standar metadata setiap Skill

Minimal:

```yaml
---
name: nama-skill
 description: Kapan skill ini harus digunakan dan pekerjaan apa yang dibantu.
---
```

Contoh YAML valid (tanpa spasi di depan `description`):

```yaml
---
name: backend-drf
description: Gunakan saat membuat atau mengubah model, serializer, ViewSet, permission, autentikasi, dan endpoint Django REST Framework.
---
```

Description harus spesifik, tidak hanya berbunyi "membantu coding". Nama folder sebaiknya singkat, huruf kecil, dan memakai tanda hubung. Hindari dua Skills dengan nama yang sama.

## Tambahkan ke `.gitignore` proyek

Gabungkan baris berikut dengan `.gitignore` yang sudah ada (jangan menimpa aturan lama):

```gitignore
# Environment secrets
.env
.env.local
.env.*.local
backend/.env
backend/.env.local
frontend/.env
frontend/.env.local

# Claude Code personal settings
**/.claude/settings.local.json
```

Jangan mengabaikan `.env.example`; berkas contoh tanpa nilai rahasia harus tetap dapat di-commit.

## Kebijakan penggunaan

1. Cocokkan tugas dengan deskripsi Skill, bukan nama folder saja.
2. Panggil Skill yang relevan secara eksplisit bila prosedurnya penting; Claude juga dapat memilih skill secara otomatis berdasarkan deskripsi.
3. Skills dapat digabung, misalnya backend + database + testing untuk endpoint API.
4. Jangan memuat semua referensi Skill yang tidak relevan.
5. Jangan izinkan Skill menimpa ketentuan tugas, validitas data sekolah, privasi, atau keamanan.
6. Jangan biarkan Skill melakukan deployment, commit, push, penghapusan data, atau perubahan destruktif tanpa instruksi eksplisit.
7. Setelah Skill digunakan, verifikasi hasil melalui test/build/lint atau pemeriksaan manual.

## Catatan kompatibilitas

Skills proyek dikenali dari `.claude/skills/<nama-skill>/SKILL.md`. Skill yang disimpan hanya di direktori personal `~/.claude/skills/` bersifat personal untuk mesin tersebut; untuk kolaborasi kelompok dan repository, simpan Skills yang ingin dibagikan di `.claude/skills/` proyek dan commit bersama kode.
