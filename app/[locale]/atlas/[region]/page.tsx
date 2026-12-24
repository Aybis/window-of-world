import type { Metadata } from "next";
import { CountryArt } from "@/app/atlas/CountryArt";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { getAnimals } from "@/db/animals/queries";
import { REGION_CULTURE } from "@/db/atlas/culture";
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
  const [regions, countries, animals] = await Promise.all([
    getAtlasRegions(),
    getAtlasCountries(),
    getAnimals(),
  ]);
  const region = regions.find((r) => r.slug === slug);
  if (!region) notFound();
  const vis = regionVisual(region.slug);
  const culture = REGION_CULTURE[slug];
  const regionAnimals = animals.filter((a) => a.regions.includes(slug)).slice(0, 12);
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

        {/* Illustrated Region Banner replacing sparse emoji-only box */}
        <div className="atlas-art-banner" data-glow={region.glow}>
          <img
            src={`/atlas/${region.slug}.jpg`}
            alt={region.name[lang]}
            width={640}
            height={420}
            loading="lazy"
          />
          <div className="atlas-art-banner-info">
            <span className="atlas-art-banner-badge">
              {vis.hero} {vis.badge[lang]}
            </span>
            <h3>{region.name[lang]}</h3>
            <p>{region.tagline[lang]}</p>
            <div className="atlas-art-scene-pills" aria-hidden>
              {vis.scene.map((em, idx) => (
                <span key={idx}>{em}</span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Special Wildlife in this Continent/Ocean */}
      {regionAnimals.length > 0 && (
        <section className="bv-section">
          <h2>
            {lang === "id"
              ? `Binatang Spesial di ${region.name[lang]}`
              : `Special Wildlife in ${region.name[lang]}`}
          </h2>
          <p>
            {lang === "id"
              ? `Kenali satwa luar biasa yang tinggal di alam liar ${region.name[lang]}!`
              : `Meet amazing animals that call ${region.name[lang]} home!`}
          </p>
          <div className="atlas-wildlife-grid">
            {regionAnimals.map((a) => (
              <article key={a.slug} className="atlas-wildlife-card">
                <div className="atlas-wildlife-pic">
                  {a.image ? (
                    <img src={a.image} alt={a.name[lang]} width={220} height={220} loading="lazy" />
                  ) : (
                    <span aria-hidden>{a.emoji}</span>
                  )}
                </div>
                <h3>{a.name[lang]}</h3>
                <p>{a.explorer[lang]}</p>
              </article>
            ))}
          </div>
          <div style={{ marginTop: 22 }}>
            <Link href={`/${locale}/animals`} className="bv-button bv-button-small">
              <span>{lang === "id" ? "Lihat Semua 94 Hewan Dunia" : "See All 94 World Animals"}</span>
              <ArrowRight size={15} aria-hidden />
            </Link>
          </div>
        </section>
      )}

      {/* Customs, Culture, Peoples/Tribes & Languages */}
      {culture && (
        <section className="bv-section">
          <h2>
            {lang === "id"
              ? `Adat, Budaya, Suku & Bahasa di ${region.name[lang]}`
              : `Culture, Traditions, Peoples & Languages in ${region.name[lang]}`}
          </h2>
          <p>
            {lang === "id"
              ? "Yuk, kenali tradisi, pakaian, suku bangsa, dan sapaan ramah dari penduduknya!"
              : "Discover traditions, crafts, diverse peoples, and friendly greetings!"}
          </p>

          <div className="atlas-culture-grid">
            {culture.customs.map((item) => (
              <article key={item.title.en} className="atlas-culture-card">
                <span className="atlas-culture-emoji" aria-hidden>{item.emoji}</span>
                <h3>{item.title[lang]}</h3>
                <p>{item.detail[lang]}</p>
              </article>
            ))}
          </div>

          <div className="atlas-sub-block">
            <h3 className="atlas-sub-heading">
              {lang === "id" ? "Suku & Masyarakat Beragam" : "Peoples & Communities"}
            </h3>
            <div className="atlas-peoples-list">
              {culture.peoples.map((p) => (
                <div key={p.name.en} className="atlas-people-chip">
                  <span aria-hidden>{p.emoji}</span>
                  <div>
                    <strong>{p.name[lang]}</strong>
                    <small>{p.detail[lang]}</small>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="atlas-sub-block">
            <h3 className="atlas-sub-heading">
              {lang === "id" ? "Bahasa & Sapaan Ramah" : "Languages & Friendly Greetings"}
            </h3>
            <div className="atlas-greetings-row">
              {culture.languages.map((l) => (
                <div key={l.name.en} className="atlas-greeting-pill">
                  <strong>“{l.greeting}”</strong>
                  <span>{l.name[lang]}</span>
                  <small>{l.meaning[lang]}</small>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Iconic Special Tourism / Landmarks across Countries */}
      {culture && culture.landmarks.length > 0 && (
        <section className="bv-section">
          <h2>
            {lang === "id"
              ? `Wisata Spesial di Negara-Negara ${region.name[lang]}`
              : `Special Places to Visit in ${region.name[lang]}`}
          </h2>
          <p>
            {lang === "id"
              ? "Ketuk tempat wisata untuk langsung membuka halaman negaranya!"
              : "Tap any landmark to open that country's discovery page!"}
          </p>
          <div className="atlas-landmarks-grid">
            {culture.landmarks.map((lm) => {
              const inner = (
                <>
                  <div className="atlas-landmark-top">
                    <span className="atlas-landmark-emoji" aria-hidden>{lm.emoji}</span>
                    <span className="atlas-landmark-country">
                      {lm.countryFlag} {lm.countryName[lang]}
                    </span>
                  </div>
                  <h3>{lm.name[lang]}</h3>
                  <p>{lm.detail[lang]}</p>
                  {lm.countryCode !== "ATA" && (
                    <span className="atlas-landmark-cta">
                      {lang === "id" ? `Jelajahi ${lm.countryName[lang]}` : `Explore ${lm.countryName[lang]}`}
                      <ArrowRight size={14} aria-hidden />
                    </span>
                  )}
                </>
              );
              return lm.countryCode === "ATA" ? (
                <div key={lm.name.en} className="atlas-landmark-card">
                  {inner}
                </div>
              ) : (
                <Link
                  key={lm.name.en}
                  href={`/${locale}/atlas/country/${lm.countryCode.toLowerCase()}`}
                  className="atlas-landmark-card"
                >
                  {inner}
                </Link>
              );
            })}
          </div>
        </section>
      )}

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
