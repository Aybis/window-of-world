"use client";

import { useMemo, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { ArrowRight, Compass, Globe as GlobeIcon, MapPin, Search, X } from "lucide-react";
import type { AtlasCountry, AtlasRegion } from "@/db/atlas/types";
import { getCountryDiscovery } from "@/db/atlas/culture";
import { CountryArt } from "./CountryArt";
import { regionVisual } from "./emoji";
import { atlasUi, formatArea, type AtlasLang } from "./ui";

const Globe = dynamic(() => import("./Globe").then((m) => m.Globe), { ssr: false });
const ZOOM_CONTINENT = 4.1;
const ZOOM_COUNTRY = 2.55;
const ZOOM_CAPITAL = 1.62;

const CONTINENT_LEGEND: Array<{ slug: string; color: string; en: string; id: string }> = [
  { slug: "asia", color: "#f2c6b4", en: "Asia", id: "Asia" },
  { slug: "africa", color: "#f4dca6", en: "Africa", id: "Afrika" },
  { slug: "europe", color: "#cfc8fa", en: "Europe", id: "Eropa" },
  { slug: "north-america", color: "#f2c3e6", en: "N. America", id: "Amerika Utara" },
  { slug: "south-america", color: "#b4e3c3", en: "S. America", id: "Amerika Selatan" },
  { slug: "oceania", color: "#a9e2e4", en: "Oceania", id: "Oseania" },
  { slug: "antarctica", color: "#ffffff", en: "Antarctica", id: "Antarktika" },
];

export function AtlasBook({
  regions,
  countries,
  lang,
  locale,
}: {
  regions: AtlasRegion[];
  countries: AtlasCountry[];
  lang: AtlasLang;
  locale: string;
}) {
  const ui = atlasUi(lang);

  const [selectedCode, setSelectedCode] = useState("IDN");
  const [focus, setFocus] = useState<{ lat: number; lon: number; seq?: number }>({ lat: -2, lon: 118, seq: 0 });
  const [zoomTarget, setZoomTarget] = useState<{ z: number; seq: number }>({ z: ZOOM_CONTINENT, seq: 0 });
  const [activeRegionSlug, setActiveRegionSlug] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [gazetteerRegion, setGazetteerRegion] = useState("ALL");
  const [gazetteerLetter, setGazetteerLetter] = useState("ALL");

  const globeCountries = useMemo(
    () =>
      countries.map((c) => ({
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
      })),
    [countries, lang],
  );

  const country = countries.find((c) => c.code === selectedCode) ?? countries[0];
  const countryDiscovery = useMemo(() => getCountryDiscovery(country), [country]);
  const activeRegion = regions.find((r) => r.slug === activeRegionSlug) ?? null;
  const countryRegion = regions.find((r) => r.slug === country.regionSlug) ?? null;

  const regionTopCountries = useMemo(() => {
    if (!activeRegion || activeRegion.kind !== "continent") return [];
    return countries
      .filter((c) => c.regionSlug === activeRegion.slug)
      .sort((a, b) => b.areaKm2 - a.areaKm2)
      .slice(0, 8);
  }, [activeRegion, countries]);

  const continents = useMemo(() => regions.filter((r) => r.kind === "continent"), [regions]);
  const oceans = useMemo(() => regions.filter((r) => r.kind === "ocean"), [regions]);

  const searchMatches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return countries
      .filter((c) =>
        [c.name.en, c.name.id, ...c.capital.flatMap((x) => [x.en, x.id])].some((s) =>
          s.toLowerCase().includes(q),
        ),
      )
      .slice(0, 7);
  }, [countries, query]);

  const selectCountry = (code: string, rotate: boolean, zoomZ?: number) => {
    const found = countries.find((c) => c.code === code);
    if (!found) return;
    setSelectedCode(code);
    setActiveRegionSlug(null);
    if (rotate) {
      setFocus((prev) => ({ lat: found.lat, lon: found.lon, seq: (prev.seq ?? 0) + 1 }));
    }
    if (zoomZ !== undefined) {
      setZoomTarget((prev) => ({ z: zoomZ, seq: prev.seq + 1 }));
    }
  };

  const focusCapital = (target: AtlasCountry) => {
    setSelectedCode(target.code);
    setActiveRegionSlug(null);
    setFocus((prev) => ({ lat: target.capitalLat, lon: target.capitalLon, seq: (prev.seq ?? 0) + 1 }));
    setZoomTarget((prev) => ({ z: ZOOM_CAPITAL, seq: prev.seq + 1 }));
  };

  const focusRegion = (region: AtlasRegion) => {
    setActiveRegionSlug(region.slug);
    setFocus((prev) => ({ lat: region.lat, lon: region.lon, seq: (prev.seq ?? 0) + 1 }));
    setZoomTarget((prev) => ({ z: region.kind === "continent" ? ZOOM_COUNTRY : 3.2, seq: prev.seq + 1 }));
  };

  const showWholeWorld = () => {
    setActiveRegionSlug(null);
    setZoomTarget((prev) => ({ z: ZOOM_CONTINENT, seq: prev.seq + 1 }));
  };

  const alphabet = useMemo(() => {
    const letters = new Set<string>();
    for (const c of countries) {
      const ch = c.name[lang].trim().charAt(0).toUpperCase();
      if (ch >= "A" && ch <= "Z") letters.add(ch);
    }
    return Array.from(letters).sort();
  }, [countries, lang]);

  const gazetteerCountries = useMemo(() => {
    return countries
      .filter((c) => {
        if (gazetteerRegion !== "ALL" && c.regionSlug !== gazetteerRegion) return false;
        if (gazetteerLetter !== "ALL") {
          const ch = c.name[lang].trim().charAt(0).toUpperCase();
          if (ch !== gazetteerLetter) return false;
        }
        return true;
      })
      .sort((a, b) => a.name[lang].localeCompare(b.name[lang], lang));
  }, [countries, gazetteerRegion, gazetteerLetter, lang]);

  return (
    <div className="atlas-classic">
      {/* ====================================================================
          1. MAIN CARTOGRAPHIC WORLD ATLAS PLATE (3D GLOBE + SEARCH + LEGEND)
         ==================================================================== */}
      <section className="atlas-plate-frame" aria-label={ui.heroTitle}>
        <div className="atlas-plate-inner">
          <div className="atlas-plate-top">
            <div className="atlas-plate-title">
              <span className="atlas-kicker">
                <Compass size={14} aria-hidden />{" "}
                {lang === "id"
                  ? "ATLAS DUNIA · 7 BENUA · 5 SAMUDRA · 250 NEGARA"
                  : "WORLD ATLAS · 7 CONTINENTS · 5 OCEANS · 250 COUNTRIES"}
              </span>
              <h1>{ui.heroTitle}</h1>
              <p>{ui.heroSupport}</p>
            </div>

            {/* Country / Capital Search */}
            <div className="atlas-search-wrap">
              <label className="bv-search">
                <Search size={18} aria-hidden />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={ui.search}
                  aria-label={ui.search}
                />
                {query && (
                  <button
                    type="button"
                    className="atlas-search-clear"
                    onClick={() => setQuery("")}
                    aria-label="Clear search"
                  >
                    <X size={14} />
                  </button>
                )}
              </label>
              {query.trim() && (
                <ul className="bv-results">
                  {searchMatches.length === 0 && <li className="bv-empty">{ui.noMatch}</li>}
                  {searchMatches.map((c) => (
                    <li key={c.code}>
                      <button
                        type="button"
                        onClick={() => {
                          selectCountry(c.code, true, 1.78);
                          setQuery("");
                        }}
                      >
                        <span aria-hidden>{c.flag}</span> {c.name[lang]}
                        <small>{c.capital[0]?.[lang]}</small>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          {/* Quick Map Jump Bar: Continents & Oceans (rotates the 3D Globe!) */}
          <div className="atlas-jump-bar" role="group" aria-label={lang === "id" ? "Lompat ke wilayah peta" : "Jump to map region"}>
            <button
              type="button"
              className={`atlas-jump-pill ${activeRegionSlug === null ? "active" : ""}`}
              onClick={showWholeWorld}
            >
              🌍 {lang === "id" ? "Seluruh Dunia" : "Whole World"}
            </button>
            {regions.map((r) => (
              <button
                key={r.slug}
                type="button"
                className={`atlas-jump-pill ${activeRegionSlug === r.slug ? "active" : ""}`}
                onClick={() => focusRegion(r)}
              >
                <span aria-hidden>{regionVisual(r.slug).hero}</span> {r.name[lang]}
              </button>
            ))}
          </div>

          {/* Centerpiece Interactive Atlas Globe + Cartographic Side Plates */}
          <div className="atlas-globe-layout">
            {/* Left Plate: Selected Country or Region Summary */}
            <aside className="atlas-info-card" aria-live="polite">
              {activeRegion ? (
                <>
                  <nav className="atlas-drill-crumbs" aria-label={lang === "id" ? "Hierarki peta" : "Map hierarchy"}>
                    <button type="button" onClick={showWholeWorld}>
                      {lang === "id" ? "Dunia" : "World"}
                    </button>
                    <span aria-hidden>›</span>
                    <strong>{activeRegion.name[lang]}</strong>
                  </nav>
                  <span className="atlas-card-kicker">
                    {activeRegion.kind === "ocean" ? ui.oceans : ui.continents}
                  </span>
                  <div className="atlas-region-head">
                    <span className="atlas-region-emoji" aria-hidden>
                      {regionVisual(activeRegion.slug).hero}
                    </span>
                    <div>
                      <h2>{activeRegion.name[lang]}</h2>
                      <em>{activeRegion.tagline[lang]}</em>
                    </div>
                  </div>
                  <p className="atlas-card-story">{activeRegion.explorer[lang]}</p>
                  {regionTopCountries.length > 0 && (
                    <div className="atlas-region-picks">
                      <span className="atlas-picks-label">
                        {lang === "id" ? "Pilih Negara:" : "Pick a Country:"}
                      </span>
                      <div className="atlas-picks-row">
                        {regionTopCountries.map((rc) => (
                          <button
                            key={rc.code}
                            type="button"
                            onClick={() => selectCountry(rc.code, true, ZOOM_COUNTRY)}
                          >
                            <span aria-hidden>{rc.flag}</span> {rc.name[lang]}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                  <dl className="atlas-mini-facts">
                    {activeRegion.facts.slice(0, 3).map((f) => (
                      <div key={f.label.en}>
                        <dt>{f.label[lang]}</dt>
                        <dd>{f.value[lang]}</dd>
                      </div>
                    ))}
                  </dl>
                  <Link
                    href={`/${locale}/atlas/${activeRegion.slug}`}
                    className="bv-button bv-button-small atlas-card-cta"
                  >
                    <span>
                      {lang === "id" ? `Buka Peta ${activeRegion.name[lang]}` : `Open ${activeRegion.name[lang]} Plate`}
                    </span>
                    <ArrowRight size={15} aria-hidden />
                  </Link>
                </>
              ) : (
                <>
                  <nav className="atlas-drill-crumbs" aria-label={lang === "id" ? "Hierarki peta" : "Map hierarchy"}>
                    {countryRegion && (
                      <>
                        <button type="button" onClick={() => focusRegion(countryRegion)}>
                          {countryRegion.name[lang]}
                        </button>
                        <span aria-hidden>›</span>
                      </>
                    )}
                    <button type="button" onClick={() => selectCountry(country.code, true, ZOOM_COUNTRY)}>
                      {country.name[lang]}
                    </button>
                    {country.capital[0] && (
                      <>
                        <span aria-hidden>›</span>
                        <button
                          type="button"
                          className="is-capital"
                          onClick={() => focusCapital(country)}
                        >
                          ★ {country.capital[0][lang]}
                        </button>
                      </>
                    )}
                  </nav>
                  <span className="atlas-card-kicker">
                    <MapPin size={12} aria-hidden />{" "}
                    {lang === "id" ? "Negara Terpilih di Peta" : "Selected Country on Globe"}
                  </span>
                  <div className="atlas-country-head">
                    <CountryArt key={country.code} code={country.code} size={68} />
                    <div>
                      <span className="atlas-flag" aria-hidden>{country.flag}</span>
                      <h2>{country.name[lang]}</h2>
                    </div>
                  </div>
                  <p className="atlas-card-story">
                    {country.story?.explorer[lang] ?? country.officialName}
                  </p>
                  {countryDiscovery.attractions[0] && (
                    <div className="atlas-card-teaser">
                      <span aria-hidden>{countryDiscovery.attractions[0].emoji}</span>
                      <span>
                        <strong>{countryDiscovery.attractions[0].name[lang]}</strong>
                        <small> · “{countryDiscovery.greeting.word}”</small>
                      </span>
                    </div>
                  )}
                  <dl className="atlas-mini-facts">
                    <div>
                      <dt>{ui.capital}</dt>
                      <dd>
                        {country.capital[0] ? (
                          <button
                            type="button"
                            className="atlas-capital-link"
                            onClick={() => focusCapital(country)}
                          >
                            ★ {country.capital.map((c) => c[lang]).join(", ")}
                          </button>
                        ) : (
                          "—"
                        )}
                      </dd>
                    </div>
                    <div>
                      <dt>{ui.languages}</dt>
                      <dd>{country.languages.slice(0, 2).map((l) => l[lang]).join(", ") || "—"}</dd>
                    </div>
                    <div>
                      <dt>{ui.area}</dt>
                      <dd>{formatArea(country.areaKm2, lang)}</dd>
                    </div>
                    <div>
                      <dt>{ui.coast}</dt>
                      <dd>{country.landlocked ? ui.landlocked : ui.hasCoast}</dd>
                    </div>
                  </dl>
                  <Link
                    href={`/${locale}/atlas/country/${country.code.toLowerCase()}`}
                    className="bv-button bv-button-small atlas-card-cta"
                  >
                    <span>
                      {lang === "id" ? `Buka Halaman ${country.name[lang]}` : `Explore ${country.name[lang]}`}
                    </span>
                    <ArrowRight size={15} aria-hidden />
                  </Link>
                </>
              )}
            </aside>

            {/* Center: Big Interactive 3D Globe */}
            <div className="atlas-globe-center">
              <div className="atlas-globe-box">
                <Globe
                  countries={globeCountries}
                  selected={activeRegion ? null : selectedCode}
                  focus={focus}
                  zoomTarget={zoomTarget}
                  lang={lang}
                  highlightRegion={
                    activeRegion && activeRegion.kind === "continent" ? activeRegion.slug : undefined
                  }
                  onSelect={(next) => selectCountry(next, false)}
                  onSelectRegion={(slug) => {
                    const found = regions.find((r) => r.slug === slug);
                    if (found) focusRegion(found);
                  }}
                  label={ui.globeLabel}
                  errorText={ui.globeError}
                  zoomInLabel={ui.zoomIn}
                  zoomOutLabel={ui.zoomOut}
                />
              </div>
              <p className="atlas-globe-hint">
                {lang === "id"
                  ? "Geser untuk memutar · gulir atau klik tingkat zoom: Benua → Negara → ★ Ibu Kota"
                  : "Drag to turn · scroll or click zoom tier: Continents → Countries → ★ Capitals"}
              </p>
            </div>
          </div>

          {/* Classic Atlas Map Color Key / Legend */}
          <div className="atlas-legend" aria-label={lang === "id" ? "Legenda warna benua" : "Continent map legend"}>
            <span className="atlas-legend-title">
              <GlobeIcon size={13} aria-hidden />{" "}
              {lang === "id" ? "Legenda Peta:" : "Map Legend:"}
            </span>
            {CONTINENT_LEGEND.map((item) => (
              <button
                key={item.slug}
                type="button"
                className={`atlas-legend-item ${activeRegionSlug === item.slug ? "active" : ""}`}
                onClick={() => {
                  const found = regions.find((r) => r.slug === item.slug);
                  if (found) focusRegion(found);
                }}
              >
                <i style={{ background: item.color }} aria-hidden />
                <span>{item[lang]}</span>
              </button>
            ))}
            <span className="atlas-legend-item static">
              <i style={{ background: "#d2e5ff" }} aria-hidden />
              <span>{lang === "id" ? "Samudra" : "Oceans"}</span>
            </span>
          </div>
        </div>
      </section>

      {/* ====================================================================
          2. SEVEN CONTINENTS ATLAS PLATES
         ==================================================================== */}
      <section className="atlas-chapter-section">
        <header className="atlas-section-head">
          <h2>{ui.continents}</h2>
          <p>{ui.continentsSupport}</p>
        </header>

        <div className="atlas-plate-grid">
          {continents.map((region) => {
            const vis = regionVisual(region.slug);
            return (
              <Link
                key={region.slug}
                href={`/${locale}/atlas/${region.slug}`}
                className="atlas-region-plate"
              >
                <div className="atlas-region-thumb">
                  <img
                    src={`/atlas/${region.slug}.jpg`}
                    alt={region.name[lang]}
                    width={420}
                    height={260}
                    loading="lazy"
                  />
                  <span className="atlas-plate-badge">{vis.hero} {vis.badge[lang]}</span>
                </div>
                <div className="atlas-region-body">
                  <h3>{region.name[lang]}</h3>
                  <p>{region.tagline[lang]}</p>
                  <div className="atlas-region-facts-row">
                    {region.facts.slice(0, 2).map((f) => (
                      <span key={f.label.en}>
                        <small>{f.label[lang]}</small>
                        <strong>{f.value[lang]}</strong>
                      </span>
                    ))}
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* ====================================================================
          3. FIVE OCEANS ATLAS PLATES
         ==================================================================== */}
      <section className="atlas-chapter-section">
        <header className="atlas-section-head">
          <h2>{ui.oceans}</h2>
          <p>{ui.oceansSupport}</p>
        </header>

        <div className="atlas-plate-grid atlas-oceans-grid">
          {oceans.map((region) => {
            const vis = regionVisual(region.slug);
            return (
              <Link
                key={region.slug}
                href={`/${locale}/atlas/${region.slug}`}
                className="atlas-region-plate ocean"
              >
                <div className="atlas-region-thumb">
                  <img
                    src={`/atlas/${region.slug}.jpg`}
                    alt={region.name[lang]}
                    width={420}
                    height={260}
                    loading="lazy"
                  />
                  <span className="atlas-plate-badge">{vis.hero} {vis.badge[lang]}</span>
                </div>
                <div className="atlas-region-body">
                  <h3>{region.name[lang]}</h3>
                  <p>{region.tagline[lang]}</p>
                  <div className="atlas-region-facts-row">
                    {region.facts.slice(0, 2).map((f) => (
                      <span key={f.label.en}>
                        <small>{f.label[lang]}</small>
                        <strong>{f.value[lang]}</strong>
                      </span>
                    ))}
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* ====================================================================
          4. CLASSIC ATLAS GAZETTEER (A–Z WORLD COUNTRIES INDEX)
         ==================================================================== */}
      <section className="atlas-chapter-section atlas-gazetteer-section">
        <header className="atlas-section-head">
          <h2>{lang === "id" ? "Indeks Negara Dunia (A–Z)" : "World Countries Index (A–Z)"}</h2>
          <p>
            {lang === "id"
              ? "Pilih benua atau huruf awal untuk membuka halaman negara mana saja dari 250 negara & wilayah."
              : "Filter by continent or letter to jump straight into any of the 250 countries and territories."}
          </p>
        </header>

        <div className="atlas-gazetteer-controls">
          <div className="atlas-gazetteer-regions">
            <button
              type="button"
              className={gazetteerRegion === "ALL" ? "active" : ""}
              onClick={() => setGazetteerRegion("ALL")}
            >
              {lang === "id" ? `Semua (${countries.length})` : `All (${countries.length})`}
            </button>
            {continents.map((c) => (
              <button
                key={c.slug}
                type="button"
                className={gazetteerRegion === c.slug ? "active" : ""}
                onClick={() => setGazetteerRegion(c.slug)}
              >
                {c.name[lang]}
              </button>
            ))}
          </div>

          <div className="atlas-gazetteer-letters" role="group" aria-label="Alphabet index">
            <button
              type="button"
              className={gazetteerLetter === "ALL" ? "active" : ""}
              onClick={() => setGazetteerLetter("ALL")}
            >
              A–Z
            </button>
            {alphabet.map((letter) => (
              <button
                key={letter}
                type="button"
                className={gazetteerLetter === letter ? "active" : ""}
                onClick={() => setGazetteerLetter(letter)}
              >
                {letter}
              </button>
            ))}
          </div>
        </div>

        <ul className="atlas-gazetteer-grid">
          {gazetteerCountries.map((c) => (
            <li key={c.code}>
              <Link href={`/${locale}/atlas/country/${c.code.toLowerCase()}`}>
                <span className="gaz-flag" aria-hidden>{c.flag}</span>
                <span className="gaz-names">
                  <strong>{c.name[lang]}</strong>
                  <small>{c.capital[0]?.[lang] ?? c.subregion}</small>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
