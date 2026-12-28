// drizzle-kit push would drop the admins table and every policy, and disable RLS,
// because none of them are part of db/schema.ts.
console.error(
  "db:push dinonaktifkan: perintah itu menghapus tabel admins dan semua aturan akses, serta mematikan RLS.\n" +
    "Ubah database dengan menjalankan file di db/sql lewat Supabase SQL Editor.",
);
process.exit(1);
