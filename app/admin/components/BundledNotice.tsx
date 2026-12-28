// These realms have their own public pages, built from data in the code.
const BUNDLED = ["anatomy", "seeds"];

export default function BundledNotice({ realm }: { realm: string }) {
  if (!BUNDLED.includes(realm)) return null;
  return (
    <p className="mb-4 text-amber-800">
      Halaman publik /{realm} masih memakai data bawaan; editan di sini belum tampil, termasuk file .glb yang diupload.
    </p>
  );
}
