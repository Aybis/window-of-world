import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PlantApp from "../../plants/PlantApp";
import { getLocale, isLocale } from "../../i18n/config";

export const metadata: Metadata = {
  title: "Window of the World — Plant & Seed Science",
  description:
    "Explore staple crops and seed anatomy in interactive 3D — from whole seeds and longitudinal sections to germination.",
};

export default async function PlantsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return <PlantApp locale={getLocale(locale)} />;
}
