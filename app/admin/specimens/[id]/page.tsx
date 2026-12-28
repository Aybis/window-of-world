import Link from "next/link";
import { notFound } from "next/navigation";
import { mapSupabaseSpecimen, withArtwork, type SupabaseSpecimenRow } from "../../../../db/queries";
import BundledNotice from "../../components/BundledNotice";
import SpecimenForm from "../../components/SpecimenForm";
import { newSpecimenForm, specimenToForm, type SpecimenFormState } from "../../lib/form";
import { shownSpecimen, type ShownSpecimen } from "../../lib/shown";
import { getServerClient, requireAdminPage } from "../../lib/session";

export const dynamic = "force-dynamic";

/** `/admin/specimens/new?realm=<slug>` creates; a number edits. */
export default async function SpecimenPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ realm?: string | string[] }>;
}) {
  await requireAdminPage();
  const [{ id }, { realm }] = await Promise.all([params, searchParams]);
  const client = await getServerClient();
  let form: SpecimenFormState;
  let shown: ShownSpecimen | undefined;

  if (id === "new") {
    if (typeof realm !== "string") notFound();
    const [owner, siblings] = await Promise.all([
      client.from("realms").select("accent_color").eq("slug", realm).maybeSingle(),
      client.from("specimens").select("sort_order, archetype").eq("realm_slug", realm).order("sort_order"),
    ]);
    const error = owner.error ?? siblings.error;
    if (error) throw new Error(error.message);
    if (!owner.data) notFound();
    const last = siblings.data?.at(-1);
    form = newSpecimenForm(realm, {
      sortOrder: last ? last.sort_order + 1 : 0,
      archetype: last?.archetype ?? "",
      accentColor: owner.data.accent_color,
    });
  } else {
    if (!/^[1-9]\d{0,9}$/.test(id)) notFound();
    const { data, error } = await client.from("specimens").select("*").eq("id", Number(id)).maybeSingle();
    if (error) throw new Error(error.message);
    if (!data) notFound();
    // Bundled rows have no stored picture; the public page fills it in the same way.
    const row = withArtwork(mapSupabaseSpecimen(data as SupabaseSpecimenRow));
    form = specimenToForm(row);
    shown = shownSpecimen(row);
  }

  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <Link href={`/admin/realms/${form.realmSlug}`} className="underline">
        ← Kembali ke realm
      </Link>
      <h1 className="my-4 text-2xl font-bold">{id === "new" ? "Specimen baru" : form.name}</h1>
      <BundledNotice realm={form.realmSlug} />
      <SpecimenForm key={id} initial={form} shown={shown} />
    </main>
  );
}
