# VARIABEL LINGKUNGAN PRODUKSI (VERCEL + SUPABASE)

## Backend Django (Project Vercel: backend)
- `DJANGO_SETTINGS_MODULE`: `config.production`
- `DEBUG`: `False`
- `SECRET_KEY`: (Kunci rahasia Django minimal 50 karakter)
- `DATABASE_URL`: `postgresql://postgres.xxxx:[PASSWORD]@aws-0-[region].pooler.supabase.com:6543/postgres?sslmode=require` (Gunakan Supabase Transaction Pooler port 6543)
- `ALLOWED_HOSTS`: `api.smamdakra.bintangabidzar.my.id,*.vercel.app`
- `CORS_ALLOWED_ORIGINS`: `https://smamdakra.bintangabidzar.my.id`
- `CSRF_TRUSTED_ORIGINS`: `https://smamdakra.bintangabidzar.my.id,https://api.smamdakra.bintangabidzar.my.id`
- `TRUST_HTTPS_PROXY`: `True`

### Supabase Storage (S3-Compatible)
- `AWS_STORAGE_BUCKET_NAME`: (Nama bucket di Supabase Storage, misal: `smamdakra-media`)
- `AWS_ACCESS_KEY_ID`: (S3 Access Key dari Supabase Project Settings -> Storage -> S3 Credentials)
- `AWS_SECRET_ACCESS_KEY`: (S3 Secret Key dari Supabase)
- `AWS_S3_ENDPOINT_URL`: `https://[project-ref].supabase.co/storage/v1/s3`
- `AWS_S3_REGION_NAME`: `ap-southeast-1` (atau region Supabase Anda, misal `ap-southeast-1` / `us-east-1`)

## Frontend React + Vite (Project Vercel: frontend)
- `VITE_API_URL`: `https://api.smamdakra.bintangabidzar.my.id`
