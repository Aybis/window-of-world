# Rancangan CMS "Window of the World"

Status: menunggu persetujuan.

## Tujuan

Menambah dan mengubah konten app tanpa edit code. Pemakainya satu orang (pemilik
app). Perubahan yang disimpan langsung tayang.

## Di luar cakupan

- Banyak akun, peran, draf, persetujuan, riwayat versi.
- Membuat model 3D. Itu proyek terpisah (app pembuat aset 3D); CMS hanya
  menerima file `.glb` yang sudah jadi.
- Mengubah tampilan halaman publik.

Gagal kalau: orang lain bisa mengubah data, atau editan hilang/tidak tampil.

## Kondisi sekarang

- Halaman publik membaca Postgres/Supabase, dan memakai data bawaan di code
  kalau database kosong atau tidak bisa dihubungi.
- Teks specimen berbahasa Indonesia **ditimpa dari code** (`app/i18n/specimens.ts`),
  apa pun isi database.
- `npm run db:seed` **menimpa** isi database dengan data dari code.
- Data organ anatomy ada di code (`app/lib/anatomy-data.ts` dan
  `app/i18n/organs/*.ts`, 12 bahasa).
- Belum ada login.

## Pendekatan yang dipertimbangkan

| Pendekatan | Untung | Rugi |
|---|---|---|
| **A. `/admin` di app ini (dipilih)** | Memakai tipe data dan komponen yang ada; satu deploy | Halaman form dibuat sendiri |
| B. CMS jadi (Payload, Directus) | Form otomatis | Server/skema tambahan; data `jsonb` yang ada tetap perlu editor khusus |
| C. Supabase Table Editor saja | Tanpa kode | Mengedit JSON mentah; bahasa Indonesia tetap tertimpa |

A dipilih karena permintaannya menambah CMS ke app ini.

## Keputusan

Dari pemilik: CMS ada di app ini; satu akun admin; langsung tayang.

Usulan (bisa diubah):

1. **Login** Supabase Auth, email dan password. Akun dibuat pemilik sendiri di
   dashboard Supabase. Pendaftaran umum dimatikan.
2. **Keamanan** dijaga database: tabel `admins(user_id)`, dan aturan RLS yang
   hanya mengizinkan insert/update/delete untuk akun di tabel itu. Publik tetap
   hanya bisa membaca. Setiap aksi simpan juga memeriksa sesi di server, tanpa
   bergantung pada middleware. Tidak ada service key di app.
3. **Tulis data** lewat Supabase client memakai sesi admin, bukan lewat
   `DATABASE_URL` (koneksi langsung melewati RLS).
4. **Terjemahan**: kolom `translations` (jsonb) pada `realms` dan `specimens`.
   Halaman publik memakai isi database dulu, lalu terjemahan di code sebagai
   cadangan. CMS mengedit Inggris dan Indonesia.
5. **Seed** hanya mengisi baris yang belum ada. Menimpa butuh flag `--overwrite`.
6. **File** (gambar, `.glb`) diupload ke Supabase Storage, bucket baca-publik,
   tulis hanya admin. Batas 20 MB per file.
7. **Model 3D**: field baru `modelConfig.modelUrl`. Kalau terisi, viewer memuat
   file itu; kalau kosong, model dari code dipakai seperti sekarang.
8. **Hapus** selalu minta konfirmasi. Item bawaan yang dihapus tidak akan diisi
   ulang kecuali `db:seed` dijalankan lagi.

Dua hal lain yang ikut dibereskan di tahap 1:

- Realm yang semua specimen-nya dihapus sekarang akan menampilkan lagi data
  bawaan. Kalau database terhubung, realm kosong harus tampil kosong.
- Specimen baru: viewer 3D harus mengenali `modelUrl` walau slug-nya tidak punya
  model dari code, dan gambar wajib diisi (jalur gambar tebakan bisa tidak ada).

## Tahapan

Tiap tahap bisa dipakai sendiri. Rencana kerja dibuat per tahap.

1. **Fondasi + katalog**: login, `/admin`, realm dan specimen (teks EN/ID, fakta,
   hotspot, traits, urutan), upload gambar dan `.glb`, perubahan seed.
2. **Atlas, hewan, pelajaran**: termasuk soal kuis di pelajaran.
3. **Anatomy**: pindahkan organ dan 12 bahasanya ke database, lalu editor.

## Layar tahap 1

- `/admin/login`
- `/admin`: daftar realm
- `/admin/realms/[slug]`: edit realm, daftar specimen, tambah/urutkan/hapus
- `/admin/specimens/[id]`: form bertab EN / ID; fakta dan hotspot berupa baris
  yang bisa ditambah; posisi hotspot diisi angka x, y, z; upload file

Form menolak field wajib yang kosong dan slug ganda, dan menampilkan pesan error
dari database apa adanya.

## Cara mengecek

- Tanpa login, permintaan tulis ke Supabase ditolak (diuji langsung).
- Ubah teks EN dan ID di CMS, keduanya tampil di halaman publik.
- Jalankan `db:seed` sesudahnya, editan tetap ada.
- Halaman publik tetap jalan saat database tidak dikonfigurasi.

## Yang belum diketahui

- Project Supabase yang dipakai app (`ktsy…`) tidak ada di akun Supabase yang
  tersambung ke Claude. Skema dan aturan RLS-nya **belum diperiksa**; README
  menyebut RLS aktif. Perubahan skema akan disiapkan sebagai file SQL untuk
  dijalankan pemilik, kecuali akses diberikan.
- Target deploy: ada `vercel.json`, tetapi komentar di `next.config.ts` menyebut
  Cloudflare/vinext. Perlu dipastikan sebelum tahap 1.

## Diserahkan ke pembuat

Susunan komponen form, gaya tampilan admin (sederhana), dan paket sesi
(`@supabase/ssr` diusulkan).
