// Checks a file by its first bytes (names and MIME types can lie) and stores it
// in the public "media" bucket. RLS and the bucket's size limit are the real guard.
import type { SupabaseClient } from "@supabase/supabase-js";

export type FileKind = "image" | "model";

export const MAX_BYTES = 20 * 1024 * 1024;

const ascii = (bytes: Uint8Array, from: number, to: number) => String.fromCharCode(...bytes.slice(from, to));

async function inspect(file: Blob, kind: FileKind): Promise<{ ext: string; type: string } | { error: string }> {
  if (file.size > MAX_BYTES) return { error: "Ukuran file melebihi 20 MB" };
  const head = new Uint8Array(await file.slice(0, 12).arrayBuffer());

  if (kind === "model") {
    const view = new DataView(head.buffer);
    if (head.length < 12 || ascii(head, 0, 4) !== "glTF" || view.getUint32(4, true) !== 2) {
      return { error: "Bukan file .glb (glTF 2.0)" };
    }
    // The header states the file's length, so a cut-off export is caught here.
    if (view.getUint32(8, true) !== file.size) return { error: "File .glb rusak atau terpotong" };
    return { ext: "glb", type: "model/gltf-binary" };
  }

  if (ascii(head, 0, 8) === "\x89PNG\r\n\x1a\n") return { ext: "png", type: "image/png" };
  if (head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff) return { ext: "jpg", type: "image/jpeg" };
  if (ascii(head, 0, 4) === "RIFF" && ascii(head, 8, 12) === "WEBP") return { ext: "webp", type: "image/webp" };
  return { error: "Gambar harus PNG, JPEG, atau WebP" };
}

/** The error text for a file that must not be uploaded, or null. */
export async function checkFile(file: Blob, kind: FileKind): Promise<string | null> {
  const found = await inspect(file, kind);
  return "error" in found ? found.error : null;
}

const SLUG = /^[a-z0-9-]+$/;

/** Always a new file name, so a cache never serves the old file. */
export async function uploadFile(
  client: SupabaseClient,
  file: Blob,
  kind: FileKind,
  realm: string,
  slug: string,
  now = Date.now(),
): Promise<{ url: string; error?: never } | { error: string; url?: never }> {
  if (!SLUG.test(realm) || !SLUG.test(slug)) {
    return { error: "Isi slug dulu (huruf kecil, angka, tanda hubung)" };
  }
  const found = await inspect(file, kind);
  if ("error" in found) return found;

  const bucket = client.storage.from("media");
  const path = `${realm}/${slug}-${now}.${found.ext}`;
  // storage-js sends a Blob as multipart and ignores the contentType option, so the
  // type must be on the Blob itself (a picked .glb usually has none).
  const typed = file.slice(0, file.size, found.type);
  const { error } = await bucket.upload(path, typed, { cacheControl: "31536000" });
  if (error) {
    const { data } = await client.auth.getUser();
    return { error: data.user ? `Upload gagal: ${error.message}` : "Silakan masuk lagi" };
  }
  return { url: bucket.getPublicUrl(path).data.publicUrl };
}
