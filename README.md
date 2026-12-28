# Window of the World

Interactive 3D Natural Science, Wildlife, Geography, and Cosmos Atlas built with **Next.js 16**, **React 19**, **Three.js**, **Supabase**, and **Redux Toolkit**.

## Prerequisites

- Node.js `>=22.13.0`

## Quick Start

```bash
npm install
cp .env.example .env.local
# Fill in NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
# (and optional DATABASE_URL for Drizzle seeding & server-side bookmarks/notes)
npm run dev
```

## Architecture

- **Frontend:** Next.js App Router (`app/[locale]/`) with English (`en`) and Indonesian (`id`) localization and interactive 3D scenes powered by Three.js & GSAP.
- **State Management:** Redux Toolkit (`app/store/`) with typed hooks (`useAppDispatch`, `useAppSelector`) and four slices:
  - `hub` — World Hub search, category filter, and directory modal state.
  - `study` — Bookmarks, study notes, and per-realm sidebar preferences (syncing with `/api/bookmarks`, `/api/notes`, and `localStorage`).
  - `preferences` — Explorer / Student / Teacher learning level across Geography Atlas and Specimen Lessons.
  - `seeds` — 3D Seeds & Crop Science atlas viewer, annotations, and practice mode state.
- **Database:** Supabase PostgreSQL (`db/`) with Drizzle schema (`db/schema.ts`), Row Level Security enabled on all `public` tables, and automatic read queries via `@supabase/supabase-js` (`db/supabase.ts`) or direct Postgres (`DATABASE_URL`).

## Learning Content

- **Specimen lessons:** Three-level lessons (Explorer, Student, Teacher) with quizzes in English and Indonesian live in `db/lessons/`, seeded into `specimen_lessons`, and served via `/api/lessons`.
- **Geography atlas:** Interactive 3D globe at `/[locale]/atlas` backed by `atlas_regions` and `atlas_countries` (`db/atlas/`), with country facts from `world-countries` and borders from `world-atlas`.
- **Animals of the World:** Species guide at `/[locale]/animals` backed by `atlas_animals` (`db/animals/`).

## Useful Commands

- `npm run dev` — Start the Next.js development server
- `npm run build` — Build for production
- `npm test` — Build and run automated tests (`tests/*.test.mjs`)
- `npm run lint` — Run ESLint
- `npm run db:seed` — Seed catalog tables into Postgres (hanya baris yang belum ada). Perubahan schema lewat file di `db/sql/`; `npm run db:push` dinonaktifkan.

## Menyiapkan CMS

Lakukan semua langkah ini **sebelum** deploy. Kalau app di-deploy sebelum SQL dijalankan, situs diam-diam menampilkan data bawaan dari code, bukan isi database.

0. **Hanya untuk database kosong** (project Supabase baru): di **SQL Editor** jalankan `db/sql/2026-12-28-baseline.sql` untuk membuat tabel, lalu isi `DATABASE_URL` di `.env.local` dan jalankan `npm run db:seed`. File ini hanya membuat tabel yang belum ada; tabel, RLS, dan kebijakan yang sudah ada tidak diubah, jadi project lama boleh melewati langkah ini.
1. Buka Supabase dashboard → **SQL Editor**, jalankan isi `db/sql/2026-12-28-cms.sql` (aman dijalankan ulang). File ini menghapus semua kebijakan lama pada `realms`, `specimens`, dan `admins`, lalu membuatnya lagi; untuk bucket `media` ada kebijakan pembatas (`media restrict ...`) yang mengalahkan sisa kebijakan lama. Periksa daftar di hasil akhirnya hanya untuk `realms`, `specimens`, `admins`, dan bucket `media` (kolom `qual` dan `with_check`). Kebijakan tabel atau bucket lain jangan dihapus.
2. Buat akun admin di **Authentication → Users → Add user** (email dan password). Centang **Auto Confirm User**, kalau tidak akun itu belum bisa dipakai masuk.
3. Salin **User UID** akun itu, lalu jalankan di SQL Editor:
   ```sql
   insert into admins (user_id) values ('USER-UID');
   ```
4. Matikan pendaftaran umum: **Authentication → Sign In / Providers → Allow new users to sign up** → off.
5. Jalankan `node scripts/check-rls.mjs`. Script ini mencoba insert, update, dan upload tanpa login (delete hanya pada baris ujinya sendiri, kalau ada). Hasilnya harus `AMAN`. Kalau `TEMBUS`, `TIDAK PASTI`, atau `GAGAL BACA`, jangan deploy dulu. Catatan "ditolak oleh hak akses tabel" berarti tulisan itu memang tertutup, tetapi oleh hak akses, bukan RLS.
6. Buka `/admin/login`, masuk dengan akun admin, simpan satu editan kecil, lalu muat ulang halaman publiknya dan pastikan perubahannya tampil. `check-rls` hanya menguji pengunjung tanpa login, jadi langkah ini yang membuktikan admin bisa menyimpan. Halaman `/anatomy` dan `/seeds` masih memakai data bawaan, jadi coba di dunia lain.


### Seed tidak lagi menimpa

`npm run db:seed` hanya mengisi baris yang belum ada, jadi editan admin tetap aman. Untuk mengganti isi database dengan data dari code (editan hilang):

```bash
npm run db:seed -- --overwrite
```

`db/sql/seed-fruits-and-vehicles.sql` **juga menimpa** baris yang sudah ada (`ON CONFLICT DO UPDATE`). Jangan jalankan lagi kalau buah atau kendaraan sudah diedit.

### `npm run db:push` dinonaktifkan

Aturan akses dan tabel `admins` tidak ada di schema Drizzle, sehingga `drizzle-kit push` akan **menghapus tabel `admins` dan semua kebijakannya serta mematikan RLS**, kadang tanpa bertanya. Jangan jalankan `npx drizzle-kit push` langsung. Kalau terlanjur, jalankan lagi SQL-nya, ulangi langkah 3, lalu `node scripts/check-rls.mjs`.
