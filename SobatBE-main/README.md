# SobatBE

Backend terpisah untuk frontend `../Sobatweb`, menggunakan Bun, Hono, TypeScript, MySQL, JWT, bcrypt, dan Zod.

## Requirements

- Bun 1.3+
- MySQL 8+

Production harus memakai user database berprivilege minimum (misalnya `sobatweb_app`), bukan `root`. Jangan membuka port MySQL 3306 ke internet.

- Node/npm untuk frontend

## Setup

```powershell
cd "D:\ngoding (D)\KP\SobatBE"
Copy-Item .env.example .env
bun install
bun run migrate
bun run seed
bun run dev
```

Pastikan MySQL aktif. Migrator membuat database `sobatweb` bila belum ada. Jangan gunakan `migrate:fresh` pada data penting karena command itu menghapus seluruh tabel aplikasi.

Frontend:

```powershell
cd "D:\ngoding (D)\KP\Sobatweb"
npm install
npm run dev
```

API berjalan di `http://localhost:8000`, frontend di `http://localhost:5173`, dan upload disimpan di `storage/uploads` serta dilayani dari `/uploads/*`.

## Default users

- Admin: `superadmin@edusite.id` / `adminsecret`
- Sekolah: `admin@smksobat.sch.id` / `password123`

Credential tersebut hanya untuk development. Seeder production melewati akun default; sediakan provisioning credential terpisah sebelum deployment.

Auth mengembalikan access token 15 menit dan opaque refresh token 7 hari. Gunakan `/api/auth/refresh`, `/logout`, atau `/logout-all` untuk rotasi/revocation. Rate limiter saat ini memakai memory store dan harus diganti store terdistribusi apabila aplikasi dijalankan pada lebih dari satu instance.

## Environment

Isi semua nilai pada `.env`; gunakan secret JWT minimal 32 karakter di luar development. Database password dan JWT secret tidak boleh dikomit untuk deployment.

## Troubleshooting

- `ECONNREFUSED 3306`: aktifkan MySQL/Laragon.
- CORS: cocokkan `FRONTEND_URL` dengan origin Vite.
- Port 8000 dipakai: hentikan service lain atau ubah `PORT` dan `VITE_API_BASE_URL`.
- Upload gagal: periksa MIME, batas 5 MB, dan izin folder `storage/uploads`.

Dokumentasi endpoint: [docs/API.md](docs/API.md).
