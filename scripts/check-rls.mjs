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
  problems.push(`TEMBUS: tabel realms menerima baris "${NAME}". Hapus baris itu dan kebijakan tulis yang lama.`);
} else if (insert.error.code !== "42501") {
  problems.push(`TIDAK PASTI: insert ke realms gagal bukan karena RLS: ${insert.error.message}`);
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
console.log("AMAN: tanpa login, insert ke realms dan upload ke bucket media ditolak.");
