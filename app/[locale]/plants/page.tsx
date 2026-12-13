import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { WorldRealmExplorer } from "../../components/WorldRealmExplorer";
import { getLocale, isLocale } from "../../i18n/config";
import { getRealmsOverview, getRealmWithSpecimens } from "@/db/queries";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Plants & Botany · Window of the World",
  description:
    "Explore living plant architecture in 3D — leaf cross-sections, angiosperm flowers, vascular root systems, and woody rings.",
};

export default async function PlantsPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ specimen?: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const [{ specimen }, data, overview] = await Promise.all([
    searchParams,
    getRealmWithSpecimens("plants"),
    getRealmsOverview(),
  ]);

  if (!data) notFound();

  return (
    <WorldRealmExplorer
      locale={getLocale(locale)}
      realm={data.realm}
      specimens={data.specimens}
      allRealms={overview.realms.map((r) => ({
        slug: r.slug,
        title: r.title,
        routePath: r.routePath,
        accentColor: r.accentColor,
      }))}
      initialSpecimenSlug={specimen}
      extraLink={{ href: `/${locale}/seeds`, label: "Seeds & Crops" }}
    />
  );
}
