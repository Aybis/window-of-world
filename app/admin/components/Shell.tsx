// The frame around every signed-in admin page: the worlds down the side.
import Link from "next/link";
import { logout } from "../lib/actions";
import { getServerClient } from "../lib/session";

/** Every world with its specimen count, straight from the database. */
export async function loadWorlds() {
  const client = await getServerClient();
  const [realms, specimens] = await Promise.all([
    client
      .from("realms")
      .select("slug, title, subtitle, accent_color")
      .order("sort_order", { ascending: true })
      .order("id", { ascending: true }),
    client.from("specimens").select("realm_slug"),
  ]);
  const counts = new Map<string, number>();
  for (const { realm_slug } of specimens.data ?? []) counts.set(realm_slug, (counts.get(realm_slug) ?? 0) + 1);
  return {
    error: realms.error ?? specimens.error,
    worlds: (realms.data ?? []).map((realm) => ({ ...realm, count: counts.get(realm.slug) ?? 0 })),
  };
}

export default async function Shell({ active, children }: { active?: string; children: React.ReactNode }) {
  const { worlds } = await loadWorlds();
  return (
    <div className="adm adm-shell">
      <aside className="adm-side">
        <Link href="/admin" className="adm-brand">
          Window of the World
        </Link>
        <nav aria-label="Kategori">
          <ul className="adm-nav">
            {worlds.map((world) => (
              <li key={world.slug}>
                <Link href={`/admin/realms/${world.slug}`} aria-current={world.slug === active ? "page" : undefined}>
                  <span className="adm-dot" style={{ background: world.accent_color }} />
                  <span>{world.title}</span>
                  <span className="adm-count">{world.count}</span>
                </Link>
              </li>
            ))}
            <li>
              <Link href="/admin/realms/new" className="adm-add">
                + Tambah kategori
              </Link>
            </li>
          </ul>
        </nav>
        <form action={logout}>
          <button>Keluar</button>
        </form>
      </aside>
      <main className="adm-main">{children}</main>
    </div>
  );
}
