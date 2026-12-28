import { logout } from "./lib/actions";
import { requireAdminPage } from "./lib/session";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  await requireAdminPage();

  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-2xl font-bold">Admin</h1>
      <form action={logout} className="mt-4">
        <button className="rounded-md border border-stone-400 px-4 py-2">Keluar</button>
      </form>
    </main>
  );
}
