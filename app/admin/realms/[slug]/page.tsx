import Link from "next/link";
import { notFound } from "next/navigation";
import { mapSupabaseRealm, mapSupabaseSpecimen, withArtwork, type SupabaseRealmRow, type SupabaseSpecimenRow } from "../../../../db/queries";
import BundledNotice from "../../components/BundledNotice";
import RealmForm from "../../components/RealmForm";
import Shell from "../../components/Shell";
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
      .select("*")
      .eq("realm_slug", slug)
      // The order moveSpecimen uses.
      .order("sort_order", { ascending: true })
      .order("id", { ascending: true }),
  ]);
  const error = realm.error ?? specimens.error;
  if (error) throw new Error(error.message);
  if (!realm.data) notFound();
  const row = mapSupabaseRealm(realm.data as SupabaseRealmRow);

  const list = (specimens.data ?? []).map((data) => {
    const { id, name, slug, modelConfig } = withArtwork(mapSupabaseSpecimen(data as SupabaseSpecimenRow));
    return { id, name, slug, imageUrl: modelConfig.imageUrl };
  });

  return (
    <Shell active={slug}>
      <div className="adm-head">
        <div>
          <h1>{row.title}</h1>
          <p>{row.subtitle}</p>
        </div>
        <Link href={`/admin/specimens/new?realm=${slug}`} className="adm-btn is-primary">
          Tambah specimen
        </Link>
      </div>
      <div className="adm-stack">
        <BundledNotice realm={slug} />
        <section className="adm-panel">
          <h2>Specimen</h2>
          <SpecimenList specimens={list} />
        </section>
        <h2>Pengaturan kategori</h2>
        <RealmForm key={row.id} realm={row} shown={shownRealm(row)} />
      </div>
    </Shell>
  );
}
