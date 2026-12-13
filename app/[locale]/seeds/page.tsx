import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PlantApp from "../../plants/PlantApp";
import { getLocale, isLocale } from "../../i18n/config";

export const metadata: Metadata = {
  title: "Window of the World — Seeds & Crop Science",
  description:
    "Explore 8 staple crop seeds in interactive 3D — across whole seeds, longitudinal sections, and germination stages.",
};

export default async function SeedsPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ seed?: string; specimen?: string }>;
}) {
  const [{ locale }, { seed, specimen }] = await Promise.all([params, searchParams]);
  if (!isLocale(locale)) notFound();
  return <PlantApp locale={getLocale(locale)} initialSeedId={seed ?? specimen} />;
}
