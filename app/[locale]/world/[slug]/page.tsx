import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { WorldRealmExplorer } from "../../../components/WorldRealmExplorer";
import { getLocale, isLocale } from "../../../i18n/config";
import { indonesianSpecimen } from "../../../i18n/specimens";
import { getWorldUi, localizeRealm } from "../../../i18n/worlds";
import { getRealmsOverview, getRealmWithSpecimens } from "@/db/queries";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const data = await getRealmWithSpecimens(slug);
  if (!data) return {};
  const loc = localizeRealm(data.realm, locale);
  return {
    title: `${loc.title} · Window of the World`,
    description: loc.description,
  };
}

export default async function WorldRealmPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string; slug: string }>;
  searchParams: Promise<{ specimen?: string }>;
}) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();

  if (slug === "anatomy") redirect(`/${locale}/anatomy`);
  if (slug === "seeds") redirect(`/${locale}/seeds`);

  const [{ specimen }, data, overview] = await Promise.all([
    searchParams,
    getRealmWithSpecimens(slug),
    getRealmsOverview(),
  ]);

  if (!data) notFound();

  return (
    <WorldRealmExplorer
      locale={getLocale(locale)}
      realm={data.realm}
      specimens={locale === "id" ? data.specimens.map(indonesianSpecimen) : data.specimens}
      allRealms={overview.realms.map((r) => ({
        slug: r.slug,
        title: r.title,
        routePath: r.routePath,
        accentColor: r.accentColor,
      }))}
      initialSpecimenSlug={specimen}
      extraLink={
        slug === "plants" ? { href: `/${locale}/seeds`, label: getWorldUi(locale).seedsAndCrops } : undefined
      }
    />
  );
}
