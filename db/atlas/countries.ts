/**
 * Country facts, built from the `world-countries` open dataset (ODbL) with
 * Indonesian names supplied by the platform's own Intl data.
 */
import raw from "world-countries/countries.json";
import { ATLAS_STORIES } from "./stories";
import type { AtlasCountry, Localized } from "./types";

type Raw = {
  name: { common: string; official: string };
  cca2: string;
  cca3: string;
  ccn3: string;
  unMember: boolean;
  currencies: Record<string, { name: string }> | unknown[];
  capital: string[];
  region: string;
  subregion: string;
  languages: Record<string, string>;
  latlng: [number, number];
  landlocked: boolean;
  borders: string[];
  area: number;
  flag: string;
};

/** Capitals whose Indonesian spelling differs from the English one. */
const CAPITAL_ID: Record<string, string> = {
  Cairo: "Kairo", Moscow: "Moskwa", Rome: "Roma", Athens: "Athena", Vienna: "Wina",
  Brussels: "Brussel", Lisbon: "Lisboa", Warsaw: "Warsawa", Prague: "Praha", Copenhagen: "Kopenhagen",
  Riyadh: "Riyadh", Damascus: "Damaskus", Baghdad: "Bagdad", Tehran: "Teheran", Algiers: "Aljir",
  Havana: "Havana", "Mexico City": "Kota Meksiko", Singapore: "Singapura", "New Delhi": "New Delhi",
  Bern: "Bern", Beirut: "Beirut", Jerusalem: "Yerusalem",
};

const REGION_ORDER = ["asia", "africa", "europe", "north-america", "south-america", "oceania", "antarctica"];

function regionSlug(c: Raw): string {
  if (c.region === "Americas") return c.subregion === "South America" ? "south-america" : "north-america";
  if (c.region === "Antarctic") return "antarctica";
  return c.region.toLowerCase();
}

const displayNames = (type: "region" | "language" | "currency") => new Intl.DisplayNames(["id"], { type, fallback: "none" });
const regionNames = displayNames("region");
const languageNames = displayNames("language");
const currencyNames = displayNames("currency");

function idName(names: Intl.DisplayNames, code: string, fallback: string): string {
  try {
    return names.of(code) ?? fallback;
  } catch {
    return fallback;
  }
}

export function buildAtlasCountries(): AtlasCountry[] {
  return (raw as unknown as Raw[])
    .map((c): AtlasCountry => {
      const languages: Localized[] = Object.entries(c.languages ?? {}).map(([code, en]) => ({
        en,
        id: idName(languageNames, code, en),
      }));
      const currencies: Localized[] = Array.isArray(c.currencies)
        ? []
        : Object.entries(c.currencies ?? {}).map(([code, v]) => ({
            en: `${v.name} (${code})`,
            id: `${idName(currencyNames, code, v.name)} (${code})`,
          }));
      return {
        code: c.cca3,
        iso2: c.cca2,
        numeric: c.ccn3,
        regionSlug: regionSlug(c),
        name: { en: c.name.common, id: idName(regionNames, c.cca2, c.name.common) },
        officialName: c.name.official,
        capital: (c.capital ?? []).filter(Boolean).map((en) => ({ en, id: CAPITAL_ID[en] ?? en })),
        subregion: c.subregion,
        languages,
        currencies,
        areaKm2: c.area,
        borders: c.borders ?? [],
        lat: c.latlng[0],
        lon: c.latlng[1],
        landlocked: c.landlocked,
        unMember: c.unMember,
        flag: c.flag,
        story: ATLAS_STORIES[c.cca3] ?? null,
      };
    })
    .sort((a, b) => REGION_ORDER.indexOf(a.regionSlug) - REGION_ORDER.indexOf(b.regionSlug) || a.name.en.localeCompare(b.name.en));
}
