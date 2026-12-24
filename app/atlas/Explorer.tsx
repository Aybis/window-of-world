"use client";

import { useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { CountryArt } from "@/app/atlas/CountryArt";
import Link from "next/link";
import { ArrowRight, Search } from "lucide-react";
import type { AtlasCountry } from "@/db/atlas/types";
import { atlasUi, formatArea, type AtlasLang } from "./ui";

const Globe = dynamic(() => import("./Globe").then((m) => m.Globe), { ssr: false });

/** The globe with search and a live country card. */
export function Explorer({ countries, lang, locale }: { countries: AtlasCountry[]; lang: AtlasLang; locale: string }) {
  const ui = atlasUi(lang);
  const [code, setCode] = useState("IDN");
  const [focus, setFocus] = useState({ lat: -2, lon: 118 });
  const [query, setQuery] = useState("");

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
  const country = countries.find((c) => c.code === code) ?? countries[0];
  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return countries
      .filter((c) =>
        [c.name.en, c.name.id, ...c.capital.flatMap((x) => [x.en, x.id])].some((s) => s.toLowerCase().includes(q)),
      )
      .slice(0, 6);
  }, [countries, query]);

  const select = (next: string, turn: boolean) => {
    const found = countries.find((c) => c.code === next);
    if (!found) return;
    setCode(next);
    if (turn) setFocus({ lat: found.lat, lon: found.lon });
  };

  return (
    <div className="bv-theatre" id="explore">
      <div className="bv-searchbox">
        <label className="bv-search">
          <Search size={20} aria-hidden />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={ui.search} aria-label={ui.search} />
        </label>
        {query.trim() && (
          <ul className="bv-results">
            {matches.length === 0 && <li className="bv-empty">{ui.noMatch}</li>}
            {matches.map((c) => (
              <li key={c.code}>
                <button type="button" onClick={() => { select(c.code, true); setQuery(""); }}>
                  <span aria-hidden>{c.flag}</span> {c.name[lang]}
                  <small>{c.capital[0]?.[lang]}</small>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="bv-globe-stage">
        <Globe
          countries={globeCountries}
          selected={code}
          focus={focus}
          lang={lang}
          onSelect={(next) => select(next, false)}
          label={ui.globeLabel}
          errorText={ui.globeError}
          zoomInLabel={ui.zoomIn}
          zoomOutLabel={ui.zoomOut}
        />
      </div>

      <article className="bv-float bv-float-main" aria-live="polite">
        <CountryArt key={country.code} code={country.code} size={76} />
        <span className="bv-flag" aria-hidden>{country.flag}</span>
        <h3>{country.name[lang]}</h3>
        <p>{country.story?.explorer[lang] ?? (lang === "en" ? country.officialName : null)}</p>
        <Link className="bv-button bv-button-small" href={`/${locale}/atlas/country/${country.code.toLowerCase()}`}>
          {lang === "id" ? `Jelajahi ${country.name[lang]}` : `Explore ${country.name[lang]}`} <ArrowRight size={16} aria-hidden />
        </Link>
      </article>

      <dl className="bv-float bv-float-side">
        <div><dt>{ui.capital}</dt><dd>{country.capital.map((c) => c[lang]).join(", ") || "—"}</dd></div>
        <div><dt>{ui.languages}</dt><dd>{country.languages.slice(0, 3).map((l) => l[lang]).join(", ") || "—"}</dd></div>
        <div><dt>{ui.area}</dt><dd>{formatArea(country.areaKm2, lang)}</dd></div>
      </dl>
      <p className="bv-hint">{ui.globeHint}</p>
    </div>
  );
}
