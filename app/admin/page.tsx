import Link from "next/link";
import Shell, { loadWorlds } from "./components/Shell";
import { requireAdminPage } from "./lib/session";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  await requireAdminPage();
  // Straight from the database: the public queries fall back to bundled data,
  // whose ids are not real rows.
  const { worlds, error } = await loadWorlds();

  return (
    <Shell>
      <div className="adm-head">
        <div>
          <h1>Semua kategori</h1>
          <p>Pilih satu kategori untuk mengubah isinya.</p>
        </div>
        <Link href="/admin/realms/new" className="adm-btn is-primary">
          Tambah kategori
        </Link>
      </div>
      {error && (
        <p role="alert" className="adm-problem">
          {error.message}
        </p>
      )}
      {!error && worlds.length === 0 && <p>Belum ada kategori di database.</p>}
      <ul className="adm-worlds">
        {worlds.map((world) => (
          <li key={world.slug}>
            <Link
              href={`/admin/realms/${world.slug}`}
              className="adm-world"
              style={{ "--world": world.accent_color } as React.CSSProperties}
            >
              <strong>{world.title}</strong>
              <span>{world.subtitle}</span>
              <span>{world.count} specimen</span>
            </Link>
          </li>
        ))}
      </ul>
    </Shell>
  );
}
