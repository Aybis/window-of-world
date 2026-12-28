import Link from "next/link";
import { logout } from "./lib/actions";
import { getServerClient, requireAdminPage } from "./lib/session";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  await requireAdminPage();
  // Straight from the database: the public queries fall back to bundled data,
  // whose ids are not real rows.
  const client = await getServerClient();
  const { data, error } = await client
    .from("realms")
    .select("slug, title")
    .order("sort_order", { ascending: true })
    .order("id", { ascending: true });

  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-bold">Admin</h1>
        <form action={logout}>
          <button className="rounded-md border border-stone-400 px-4 py-2">Keluar</button>
        </form>
      </div>
      {error && (
        <p role="alert" className="mt-4 text-red-700">
          {error.message}
        </p>
      )}
      {data?.length === 0 && <p className="mt-4">Belum ada realm di database.</p>}
      <ul className="mt-4 divide-y divide-stone-300">
        {data?.map((realm) => (
          <li key={realm.slug} className="py-2">
            <Link href={`/admin/realms/${realm.slug}`} className="underline">
              {realm.title} <span className="text-stone-500">({realm.slug})</span>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
