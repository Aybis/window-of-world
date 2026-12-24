/**
 * Country facts, built from the `world-countries` open dataset (ODbL) with
 * Indonesian names supplied by the platform's own Intl data.
 */
import raw from "world-countries/countries.json";
import { getCapitalCoords } from "./capital-coords";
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

const REGION_LABEL: Record<string, Localized> = {
  asia: { en: "Asia", id: "Asia" },
  africa: { en: "Africa", id: "Afrika" },
  europe: { en: "Europe", id: "Eropa" },
  "north-america": { en: "North America", id: "Amerika Utara" },
  "south-america": { en: "South America", id: "Amerika Selatan" },
  oceania: { en: "Oceania", id: "Oseania" },
  antarctica: { en: "Antarctica", id: "Antarktika" },
};

function climateWord(lat: number): Localized {
  const a = Math.abs(lat);
  if (a < 23.5) return { en: "tropical", id: "tropis" };
  if (a < 35) return { en: "warm subtropical", id: "subtropis yang hangat" };
  if (a < 60) return { en: "temperate", id: "beriklim sedang" };
  return { en: "polar", id: "kutub yang dingin" };
}

/** Ensures every country/territory has an accurate, kid- and student-friendly bilingual story. */
function synthesizeStory(
  c: Raw,
  regSlug: string,
  name: Localized,
  capital: Localized[],
  languages: Localized[],
  currencies: Localized[],
): AtlasCountry["story"] {
  const reg = REGION_LABEL[regSlug] ?? { en: "the world", id: "dunia" };
  const cap = capital[0];
  const climate = climateWord(c.latlng[0] ?? 0);
  const borders = c.borders?.length ?? 0;
  const isIsland = !c.landlocked && borders === 0;
  const areaEn = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(Math.round(c.area));
  const areaId = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 }).format(Math.round(c.area));

  const placeEn = isIsland
    ? `an island territory in ${c.subregion || reg.en}`
    : c.landlocked
      ? `a landlocked country in ${c.subregion || reg.en}`
      : `a coastal land in ${c.subregion || reg.en}`;
  const placeId = isIsland
    ? `wilayah pulau di ${c.subregion || reg.id}`
    : c.landlocked
      ? `negara tanpa pantai di ${c.subregion || reg.id}`
      : `wilayah berpantai di ${c.subregion || reg.id}`;

  const explorerEn = `${name.en} is ${placeEn} with a ${climate.en} climate.${cap ? ` Its capital is ${cap.en}.` : ""}`;
  const explorerId = `${name.id} adalah ${placeId} yang ${climate.id}.${cap ? ` Ibu kotanya adalah ${cap.id}.` : ""}`;

  const langEn = languages.slice(0, 2).map((l) => l.en).join(" and ");
  const langId = languages.slice(0, 2).map((l) => l.id).join(" dan ");
  const currEn = currencies[0]?.en;
  const currId = currencies[0]?.id;
  const borderEn = isIsland
    ? "It is surrounded by water with no land borders"
    : `It shares land borders with ${borders} ${borders === 1 ? "neighbour" : "neighbours"}`;
  const borderId = isIsland
    ? "Wilayahnya dikelilingi perairan tanpa batas darat"
    : `Wilayahnya berbatasan darat dengan ${borders} negara tetangga`;

  const studentEn = `${name.en} covers about ${areaEn} km² in ${reg.en}${c.subregion ? ` (${c.subregion})` : ""}. ${borderEn}.${langEn ? ` People here speak ${langEn}.` : ""}${currEn ? ` Its currency is the ${currEn}.` : ""}`;
  const studentId = `${name.id} memiliki luas sekitar ${areaId} km² di ${reg.id}${c.subregion ? ` (${c.subregion})` : ""}. ${borderId}.${langId ? ` Bahasa yang digunakan antara lain ${langId}.` : ""}${currId ? ` Mata uangnya adalah ${currId}.` : ""}`;

  return {
    explorer: { en: explorerEn, id: explorerId },
    student: { en: studentEn, id: studentId },
  };
}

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
      const regSlug = regionSlug(c);
      const name: Localized = { en: c.name.common, id: idName(regionNames, c.cca2, c.name.common) };
      const capital: Localized[] = (c.capital ?? []).filter(Boolean).map((en) => ({ en, id: CAPITAL_ID[en] ?? en }));
      const [capitalLat, capitalLon] = getCapitalCoords(c.cca3, c.latlng[0], c.latlng[1]);
      return {
        code: c.cca3,
        iso2: c.cca2,
        numeric: c.ccn3,
        regionSlug: regSlug,
        name,
        officialName: c.name.official,
        capital,
        subregion: c.subregion,
        languages,
        currencies,
        areaKm2: c.area,
        borders: c.borders ?? [],
        lat: c.latlng[0],
        lon: c.latlng[1],
        capitalLat,
        capitalLon,
        landlocked: c.landlocked,
        unMember: c.unMember,
        flag: c.flag,
        story: ATLAS_STORIES[c.cca3] ?? synthesizeStory(c, regSlug, name, capital, languages, currencies),
      };
    })
    .sort((a, b) => REGION_ORDER.indexOf(a.regionSlug) - REGION_ORDER.indexOf(b.regionSlug) || a.name.en.localeCompare(b.name.en));
}
