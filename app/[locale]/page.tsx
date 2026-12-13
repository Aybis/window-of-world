import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { WorldHub } from "../components/WorldHub";
import { getLocale, isLocale } from "../i18n/config";
import { getWorldUi } from "../i18n/worlds";
import { getRealmsOverview } from "@/db/queries";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const ui = getWorldUi(locale);
  return {
    title: ui.metaTitle,
    description: ui.metaDescription,
  };
}

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const { realms, source } = await getRealmsOverview();
  return <WorldHub locale={getLocale(locale)} realms={realms} dbSource={source} />;
}
