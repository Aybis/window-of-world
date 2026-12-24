import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Compass } from "lucide-react";
import { getAtlasCountries, getAtlasRegions } from "@/db/atlas/queries";
import { AtlasBook } from "../../atlas/AtlasBook";
import { AtlasFooter } from "../../atlas/Shell";
import { atlasLang, atlasUi } from "../../atlas/ui";
import { isLocale } from "../../i18n/config";
import "../../atlas/atlas.css";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const ui = atlasUi(atlasLang((await params).locale));
  return { title: ui.metaTitle, description: ui.metaDescription };
}

export default async function AtlasHome({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const lang = atlasLang(locale);
  const ui = atlasUi(lang);
  const [regions, countries] = await Promise.all([getAtlasRegions(), getAtlasCountries()]);

  return (
    <main className="app-shell world-explorer">
      <header className="topbar">
        <div className="topbar-left">
          <Link href={`/${locale}?open=1`} className="hub-back-pill" title={ui.navWorlds}>
            <ArrowLeft size={14} aria-hidden />
            <span>{ui.navWorlds}</span>
          </Link>
          <span className="brand" style={{ cursor: "default" }}>
            <strong style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
              <Compass size={20} style={{ color: "#2c7964" }} aria-hidden />
              {ui.navAtlas}
            </strong>
          </span>
        </div>

        <div className="lang-toggle" style={{ marginInlineStart: "auto" }} role="group" aria-label="Language">
          <Link href="/en/atlas" className={lang === "en" ? "active" : ""}>EN</Link>
          <Link href="/id/atlas" className={lang === "id" ? "active" : ""}>ID</Link>
        </div>
      </header>

      <AtlasBook regions={regions} countries={countries} lang={lang} locale={locale} />

      <AtlasFooter lang={lang} />
    </main>
  );
}
