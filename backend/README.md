# JalanKita Backend (Express + PostgreSQL)

Backend REST API modular untuk aplikasi JalanKita dengan penyimpanan persisten di PostgreSQL.

## Struktur Folder
- `src/config/constants.js` : pengaturan `cfg`, kategori, dan status
- `src/db/pool.js` : koneksi `pg.Pool` memakai `DATABASE_URL` dan inisialisasi `schema.sql`
- `src/middleware/auth.js` : validasi token sesi petugas
- `src/services/retention.js` : worker pembersihan retensi foto 30 hari dan pencatatan audit
- `src/routes/public.js` : endpoint publik (`GET /api/reports`, `POST /api/reports`, `DELETE /api/contributions/:key`)
- `src/routes/admin.js` : endpoint petugas (2FA, antrean, ubah status, log audit, retensi)
- `tests/api.test.js` : pengujian unit dengan `node --test`

## Cara Menjalankan
1. Buat database PostgreSQL bernama `jalankita`:
   ```sql
   CREATE DATABASE jalankita;
   ```
2. Salin `.env.example` menjadi `.env` dan sesuaikan `DATABASE_URL`:
   ```env
   DATABASE_URL=postgresql://postgres:postgres@localhost:5432/jalankita
   ```
3. Pasang dependensi, jalankan pengujian, lalu nyalakan server:
   ```bash
   npm install
   npm test
   npm start
   ```
