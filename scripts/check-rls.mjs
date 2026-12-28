// Confirms that a visitor holding only the publishable key cannot write.
// Usage: node scripts/check-rls.mjs
import { existsSync, readFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";

const NAME = "__rls_check__";
const FILE = `${NAME}.txt`;

if (existsSync(".env.local")) {
  for (const line of readFileSync(".env.local", "utf8").split("\n")) {
    const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (match) process.env[match[1]] ??= match[2].replace(/^["']|["']$/g, "");
  }
}

const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
const key =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim() ||
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
if (!url || !key) {
  console.error("GAGAL: NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY belum diisi.");
  process.exit(1);
}

const supabase = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
const problems = [];
// Writes stopped by a missing table grant. They are blocked, but RLS never ran.
const byGrant = [];

/** True when the refusal proves nothing about RLS; records why. */
function judge(action, error) {
  if (/permission denied for (table|sequence)/i.test(error.message)) byGrant.push(action);
  else if (error.code !== "42501") problems.push(`TIDAK PASTI: ${action} pada realms gagal bukan karena RLS: ${error.message}`);
  else return false;
  return true;
}

// The public pages read these two without a login.
for (const table of ["realms", "specimens"]) {
  const read = await supabase.from(table).select("slug").limit(1);
  if (read.error) {
    problems.push(`GAGAL BACA: pengunjung tidak bisa membaca ${table}: ${read.error.message}. Jalankan lagi file SQL CMS.`);
  }
}

// Delete is only ever tried on the check's own row, so note whether one exists.
const ownRow = () => supabase.from("realms").select("slug, title").eq("slug", NAME);

// Only an explicit row-level-security refusal counts. Any other error (network,
// missing table or bucket, duplicate row) does not prove that writing is blocked.
const insert = await supabase.from("realms").insert({
  slug: NAME,
  title: NAME,
  subtitle: NAME,
  description: NAME,
  group_name: NAME,
  icon_name: NAME,
  accent_color: "#000000",
  bg_tint: "#000000",
  route_path: NAME,
  render_mode: NAME,
});
if (!insert.error) {
  problems.push(`TEMBUS: tabel realms menerima baris "${NAME}". Hapus baris itu jika masih ada, lalu jalankan lagi file SQL CMS.`);
} else {
  judge("insert", insert.error);
}

// A blocked update or delete "succeeds" with 0 rows, so count the rows returned.
// The update writes a title back unchanged, so real data survives if it gets through.
const own = (await ownRow()).data ?? [];
const target = own[0] ?? (await supabase.from("realms").select("slug, title").limit(1)).data?.[0];
if (!target) {
  problems.push("TIDAK PASTI: update tidak bisa diuji karena tidak ada baris di realms yang terbaca.");
} else {
  const update = await supabase.from("realms").update({ title: target.title }).eq("slug", target.slug).select("slug");
  if (update.data?.length) {
    problems.push("TEMBUS: update pada tabel realms diterima. Jalankan lagi file SQL CMS.");
  } else if (update.error) {
    judge("update", update.error);
  }
}

if (own.length) {
  const removal = await supabase.from("realms").delete().eq("slug", NAME).select("slug");
  if (removal.data?.length) {
    problems.push("TEMBUS: delete pada tabel realms diterima. Jalankan lagi file SQL CMS.");
  } else if (removal.error) {
    judge("delete", removal.error);
  }
}

const upload = await supabase.storage.from("media").upload(FILE, new Blob([NAME], { type: "text/plain" }));
if (!upload.error) {
  problems.push(`TEMBUS: bucket media menerima file "${FILE}". Hapus file itu dan kebijakan tulis yang lama.`);
} else if (!/row-level security/i.test(upload.error.message)) {
  problems.push(`TIDAK PASTI: upload ke bucket media gagal bukan karena RLS: ${upload.error.message}`);
}

if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}
const tried = (own.length ? ["insert", "update", "delete"] : ["insert", "update"]).filter((a) => !byGrant.includes(a));
const refused = tried.length ? `${tried.join(", ")} pada realms dan upload ke bucket media` : "upload ke bucket media";
console.log(`AMAN: tanpa login, ${refused} ditolak oleh RLS.`);
if (byGrant.length) {
  console.log(
    `Catatan: ${byGrant.join(", ")} pada realms ditolak oleh hak akses tabel, bukan RLS. ` +
      "Tulisan tanpa login tetap tertutup, tetapi RLS untuk itu belum teruji.",
  );
}
if (!own.length) {
  console.log(`Catatan: delete tidak diuji, karena tidak ada baris "${NAME}" dan baris asli tidak boleh dipertaruhkan.`);
}
