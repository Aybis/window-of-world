import type { Metadata } from "next";
import { CountryArt } from "@/app/atlas/CountryArt";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getAtlasCountries, getAtlasCountry, getAtlasRegions } from "@/db/atlas/queries";
import { buildCountryQuiz, climateBadge, formatCoords, regionVisual } from "../../../../atlas/emoji";
import { CountryStory, Quiz } from "../../../../atlas/Learn";
import { RegionGlobe } from "../../../../atlas/RegionGlobe";
import { AtlasFooter, AtlasNav } from "../../../../atlas/Shell";
import { atlasLang, atlasUi, formatArea } from "../../../../atlas/ui";
import { isLocale } from "../../../../i18n/config";
import "../../../../atlas/atlas.css";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ locale: string; code: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, code } = await params;
  const lang = atlasLang(locale);
  const country = await getAtlasCountry(code);
  return country ? { title: `${country.name[lang]} · ${atlasUi(lang).navAtlas}` } : {};
}

export default async function CountryPage({ params }: Props) {
  const { locale, code } = await params;
  if (!isLocale(locale)) notFound();
  const lang = atlasLang(locale);
  const ui = atlasUi(lang);
  const [country, countries, regions] = await Promise.all([getAtlasCountry(code), getAtlasCountries(), getAtlasRegions()]);
  if (!country) notFound();
  const region = regions.find((r) => r.slug === country.regionSlug);
  const regionVis = regionVisual(country.regionSlug);
  const climate = climateBadge(country.lat, lang);
  const neighbours = countries.filter((c) => country.borders.includes(c.code));
  const quizQuestions = buildCountryQuiz(country, countries, regions);
  const list = (items: Array<{ en: string; id: string }>) => items.map((i) => i[lang]).join(", ") || "—";
  const facts: Array<[string, string, string]> = [
    ["🏛️", ui.capital, list(country.capital)],
    ["🗣️", ui.languages, list(country.languages)],
    ["💱", ui.currency, list(country.currencies)],
    ["📐", ui.area, formatArea(country.areaKm2, lang)],
    [country.landlocked ? "⛰️" : "🌊", ui.coast, country.landlocked ? ui.landlocked : ui.hasCoast],
    ["🧭", lang === "id" ? "Koordinat" : "Coordinates", formatCoords(country.lat, country.lon)],
  ];

  return (
    <main className="bv">
      <header className="bv-hero bv-hero-short">
        <div className="bv-rays" aria-hidden />
        <AtlasNav lang={lang} locale={locale} path={`/atlas/country/${code.toLowerCase()}`} />
        <div className="bv-country-hero">
          <CountryArt code={country.code} size={212} />
          <span aria-hidden>{country.flag}</span>
        </div>
        <h1>{country.name[lang]}</h1>
        <p>
          {[lang === "en" ? country.officialName : null, country.unMember ? null : ui.notUn].filter(Boolean).join(" · ")}
        </p>
        <div className="bv-country-badges">
          {region && <span>{regionVis.hero} {region.name[lang]}</span>}
          {country.subregion && <span>🗺️ {country.subregion}</span>}
          <span>{climate.emoji} {climate.label}</span>
          <span>{country.landlocked ? "⛰️" : country.borders.length === 0 ? "🏝️" : "🌊"} {country.landlocked ? ui.landlocked : country.borders.length === 0 ? (lang === "id" ? "Pulau / Kepulauan" : "Island / Maritime") : ui.hasCoast}</span>
        </div>
        {region && (
          <Link className="bv-button" href={`/${locale}/atlas/${region.slug}`}>
            <ArrowLeft size={20} aria-hidden /> {region.name[lang]}
          </Link>
        )}
        <div className="bv-globe-stage">
          <RegionGlobe
            key={country.code}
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
            focus={{ lat: country.lat, lon: country.lon }}
            selected={country.code}
            locale={locale}
            lang={lang}
          />
        </div>
      </header>

      <section className="bv-section bv-narrow">
        {country.story ? <CountryStory story={country.story} lang={lang} /> : <p className="bv-lead">{ui.noStory}</p>}
      </section>

      <section className="bv-section">
        <h2>{ui.facts}</h2>
        <dl className="bv-facts">
          {facts.map(([emoji, label, value]) => (
            <div key={label}>
              <dt><span className="bv-fact-icon" aria-hidden>{emoji}</span> {label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="bv-section bv-narrow">
        <h2>{ui.quiz}</h2>
        <Quiz questions={quizQuestions} lang={lang} />
      </section>

      <section className="bv-section">
        <h2>{ui.neighbours}</h2>
        {neighbours.length === 0 && <p>{ui.noNeighbours}</p>}
        <ul className="bv-countries">
          {neighbours.map((c) => (
            <li key={c.code}>
              <Link href={`/${locale}/atlas/country/${c.code.toLowerCase()}`}>
                <span aria-hidden>{c.flag}</span> {c.name[lang]}
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <AtlasFooter lang={lang} />
    </main>
  );
}
