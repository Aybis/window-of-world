import type { Metadata } from "next";
import { CountryArt } from "@/app/atlas/CountryArt";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getAtlasCountries, getAtlasRegions } from "@/db/atlas/queries";
import { FACT_EMOJI, regionVisual } from "../../../atlas/emoji";
import { Quiz, RegionLesson } from "../../../atlas/Learn";
import { RegionGlobe } from "../../../atlas/RegionGlobe";
import { AtlasFooter, AtlasNav } from "../../../atlas/Shell";
import { atlasLang, atlasUi } from "../../../atlas/ui";
import { isLocale } from "../../../i18n/config";
import "../../../atlas/atlas.css";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ locale: string; region: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, region: slug } = await params;
  const lang = atlasLang(locale);
  const region = (await getAtlasRegions()).find((r) => r.slug === slug);
  return region ? { title: `${region.name[lang]} · ${atlasUi(lang).navAtlas}`, description: region.tagline[lang] } : {};
}

export default async function RegionPage({ params }: Props) {
  const { locale, region: slug } = await params;
  if (!isLocale(locale)) notFound();
  const lang = atlasLang(locale);
  const ui = atlasUi(lang);
  const [regions, countries] = await Promise.all([getAtlasRegions(), getAtlasCountries()]);
  const region = regions.find((r) => r.slug === slug);
  if (!region) notFound();
  const vis = regionVisual(region.slug);
  const members = countries
    .filter((c) => c.regionSlug === slug)
    .sort((a, b) => a.name[lang].localeCompare(b.name[lang]));

  return (
    <main className="bv">
      <header className="bv-hero bv-hero-short">
        <div className="bv-rays" aria-hidden />
        <AtlasNav lang={lang} locale={locale} path={`/atlas/${slug}`} />
        <h1>{region.name[lang]}</h1>
        <p>{region.tagline[lang]}</p>
        <div className="bv-globe-stage">
          <RegionGlobe
            countries={countries.map((c) => ({
              code: c.code,
              numeric: c.numeric,
              name: c.name[lang],
              regionSlug: c.regionSlug,
              lat: c.lat,
              lon: c.lon,
              capital: c.capital[0]?.[lang],
              capitalLat: c.capitalLat,
              capitalLon: c.capitalLon,
              areaKm2: c.areaKm2,
              flag: c.flag,
            }))}
            focus={{ lat: region.lat, lon: region.lon }}
            region={region.kind === "continent" ? slug : undefined}
            locale={locale}
            lang={lang}
          />
        </div>
      </header>

      <section className="bv-section bv-narrow">
        <RegionLesson region={region} lang={lang} />
      </section>

      <section className="bv-section">
        <h2>{ui.facts}</h2>
        <dl className="bv-facts">
          {region.facts.map((f) => (
            <div key={f.label.en}>
              <dt>
                <span className="bv-fact-icon" aria-hidden>{FACT_EMOJI[f.label.en] ?? "🌍"}</span>{" "}
                {f.label[lang]}
              </dt>
              <dd>{f.value[lang]}</dd>
            </div>
          ))}
        </dl>
        <div className="bv-art-wide bv-art-wide-emoji" data-glow={region.glow} aria-hidden>
          <span className="bv-art-hero">{vis.hero}</span>
          <div className="bv-art-scene">
            {vis.scene.map((em, idx) => (
              <span key={idx}>{em}</span>
            ))}
          </div>
          <small className="bv-art-caption">{vis.badge[lang]}</small>
        </div>
      </section>

      <section className="bv-section">
        <h2>{ui.highlights}</h2>
        <div className="bv-grid bv-grid-3">
          {region.highlights.map((h, i) => (
            <article key={h.title.en} className="bv-card bv-card-level" data-glow={["peach", "mint", "pink"][i % 3]}>
              <h3>{h.title[lang]}</h3>
              <p>{h.detail[lang]}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="bv-section bv-narrow">
        <h2>{ui.quiz}</h2>
        <Quiz questions={region.quiz} lang={lang} />
      </section>

      {members.length > 0 && (
        <section className="bv-section">
          <h2>{ui.countries}</h2>
          <p>{members.length}</p>
          <ul className="bv-countries">
            {members.map((c) => (
              <li key={c.code}>
                <Link href={`/${locale}/atlas/country/${c.code.toLowerCase()}`}>
                  <CountryArt code={c.code} size={48} />
                  <span aria-hidden>{c.flag}</span> {c.name[lang]}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
      <AtlasFooter lang={lang} />
    </main>
  );
}
