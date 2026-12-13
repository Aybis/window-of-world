import { notFound } from "next/navigation";
import { WorldHub } from "../components/WorldHub";
import { getLocale, isLocale } from "../i18n/config";
import { getRealmsOverview } from "@/db/queries";

export const dynamic = "force-dynamic";

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const { realms, source } = await getRealmsOverview();
  return <WorldHub locale={getLocale(locale)} realms={realms} dbSource={source} />;
}
