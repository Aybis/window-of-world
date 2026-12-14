import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowDown, ArrowRight } from "lucide-react";
import { getAtlasCountries, getAtlasRegions } from "@/db/atlas/queries";
import type { AtlasRegion } from "@/db/atlas/types";
import { regionVisual } from "../../atlas/emoji";
import { Explorer } from "../../atlas/Explorer";
import { AtlasFooter, AtlasNav } from "../../atlas/Shell";
import { atlasLang, atlasUi, type AtlasLang } from "../../atlas/ui";
import { isLocale } from "../../i18n/config";
import "../../atlas/atlas.css";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const ui = atlasUi(atlasLang((await params).locale));
  return { title: ui.metaTitle, description: ui.metaDescription };
}

function RegionCard({ region, lang, locale }: { region: AtlasRegion; lang: AtlasLang; locale: string }) {
  const vis = regionVisual(region.slug);
  return (
    <Link href={`/${locale}/atlas/${region.slug}`} className="bv-card" data-glow={region.glow}>
      <h3>{region.name[lang]}</h3>
      <p>{region.tagline[lang]}</p>
      <div className="bv-art bv-art-emoji" aria-hidden>
        <span className="bv-art-hero">{vis.hero}</span>
        <div className="bv-art-scene">
          {vis.scene.map((em, idx) => (
            <span key={idx}>{em}</span>
          ))}
        </div>
        <small className="bv-art-caption">{vis.badge[lang]}</small>
      </div>
      <span className="bv-card-arrow" aria-hidden><ArrowRight size={20} /></span>
    </Link>
  );
}

export default async function AtlasHome({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const lang = atlasLang(locale);
  const ui = atlasUi(lang);
  const [regions, countries] = await Promise.all([getAtlasRegions(), getAtlasCountries()]);

  return (
    <main className="bv">
      <header className="bv-hero">
        <div className="bv-rays" aria-hidden />
        <AtlasNav lang={lang} locale={locale} path="/atlas" />
        <h1>{ui.heroTitle}</h1>
        <p>{ui.heroSupport}</p>
        <a className="bv-button" href="#explore"><ArrowDown size={20} aria-hidden /> {ui.start}</a>
        <Explorer countries={countries} lang={lang} locale={locale} />
      </header>

      <section className="bv-section">
        <h2>{ui.continents}</h2>
        <p>{ui.continentsSupport}</p>
        <div className="bv-grid">
          {regions.filter((r) => r.kind === "continent").map((r) => (
            <RegionCard key={r.slug} region={r} lang={lang} locale={locale} />
          ))}
        </div>
      </section>

      <section className="bv-section bv-dark">
        <h2>{ui.levels}</h2>
        <p>{ui.levelsSupport}</p>
        <div className="bv-grid bv-grid-3">
          {(["explorer", "student", "teacher"] as const).map((level, i) => (
            <div key={level} className="bv-card bv-card-level" data-glow={["mint", "lilac", "peach"][i]}>
              <small>{ui[`${level}For`]}</small>
              <h3>{ui[level]}</h3>
              <p>{ui[`${level}Text`]}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bv-section">
        <h2>{ui.oceans}</h2>
        <p>{ui.oceansSupport}</p>
        <div className="bv-grid">
          {regions.filter((r) => r.kind === "ocean").map((r) => (
            <RegionCard key={r.slug} region={r} lang={lang} locale={locale} />
          ))}
        </div>
      </section>

      <section className="bv-section bv-closing">
        <h2>{ui.closing}</h2>
        <p>{ui.closingSupport}</p>
        <Link className="bv-button" href={`/${locale}`}>{ui.navWorlds} <ArrowRight size={20} aria-hidden /></Link>
      </section>
      <AtlasFooter lang={lang} />
    </main>
  );
}
