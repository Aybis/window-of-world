import Link from "next/link";
import { notFound } from "next/navigation";
import { mapSupabaseRealm, type SupabaseRealmRow } from "../../../../db/queries";
import BundledNotice from "../../components/BundledNotice";
import RealmForm from "../../components/RealmForm";
import SpecimenList from "../../components/SpecimenList";
import { shownRealm } from "../../lib/shown";
import { getServerClient, requireAdminPage } from "../../lib/session";

export const dynamic = "force-dynamic";

export default async function RealmPage({ params }: { params: Promise<{ slug: string }> }) {
  await requireAdminPage();
  const { slug } = await params;
  const client = await getServerClient();
  const [realm, specimens] = await Promise.all([
    client.from("realms").select("*").eq("slug", slug).maybeSingle(),
    client
      .from("specimens")
      .select("id, slug, name")
      .eq("realm_slug", slug)
      // The order moveSpecimen uses.
      .order("sort_order", { ascending: true })
      .order("id", { ascending: true }),
  ]);
  const error = realm.error ?? specimens.error;
  if (error) throw new Error(error.message);
  if (!realm.data) notFound();
  const row = mapSupabaseRealm(realm.data as SupabaseRealmRow);

  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <Link href="/admin" className="underline">
        ← Semua realm
      </Link>
      <h1 className="my-4 text-2xl font-bold">{row.title}</h1>
      <BundledNotice realm={slug} />
      <RealmForm key={row.id} realm={row} shown={shownRealm(row)} />

      <section className="mt-10">
        <div className="mb-2 flex items-center justify-between gap-4">
          <h2 className="text-xl font-bold">Specimen</h2>
          <Link href={`/admin/specimens/new?realm=${slug}`} className="underline">
            Tambah specimen
          </Link>
        </div>
        <SpecimenList specimens={specimens.data ?? []} />
      </section>
    </main>
  );
}
