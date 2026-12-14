import type { AtlasCountry, AtlasRegion, Localized, QuizQuestion } from "@/db/atlas/types";
import type { AtlasLang } from "./ui";

export type RegionVisual = {
  hero: string;
  scene: [string, string, string, string];
  badge: Localized;
};

/** Zero-KB emoji scenes for every continent and ocean card & banner. */
export const REGION_EMOJI: Record<string, RegionVisual> = {
  asia: {
    hero: "🏔️",
    scene: ["🐼", "🏯", "🌸", "🌋"],
    badge: { en: "Peaks · Monsoons · Islands", id: "Puncak · Muson · Kepulauan" },
  },
  africa: {
    hero: "🦁",
    scene: ["🏜️", "🦒", "🌴", "🌍"],
    badge: { en: "Savannas · Sahara · Rift Valley", id: "Sabana · Sahara · Lembah Celah" },
  },
  europe: {
    hero: "🏰",
    scene: ["🚆", "⛰️", "🏛️", "🚲"],
    badge: { en: "Alps · Fjords · Historic Cities", id: "Alpen · Fjord · Kota Bersejarah" },
  },
  "north-america": {
    hero: "🗽",
    scene: ["🍁", "🏜️", "🦬", "🏔️"],
    badge: { en: "Canyons · Great Lakes · Islands", id: "Ngarai · Danau Besar · Pulau" },
  },
  "south-america": {
    hero: "🦜",
    scene: ["🌿", "⛰️", "🦙", "🌎"],
    badge: { en: "Amazon · Andes · Glaciers", id: "Amazon · Andes · Gletser" },
  },
  oceania: {
    hero: "🦘",
    scene: ["🪸", "🏝️", "🥝", "🐋"],
    badge: { en: "Reefs · Outback · Pacific Isles", id: "Terumbu · Pedalaman · Pulau Pasifik" },
  },
  antarctica: {
    hero: "🐧",
    scene: ["🧊", "❄️", "🦭", "🌌"],
    badge: { en: "Ice Sheet · Penguins · Aurora", id: "Lapisan Es · Penguin · Aurora" },
  },
  pacific: {
    hero: "🐋",
    scene: ["🌊", "🌋", "🏝️", "🐠"],
    badge: { en: "Ring of Fire · Mariana Trench", id: "Cincin Api · Palung Mariana" },
  },
  atlantic: {
    hero: "⛵",
    scene: ["🌊", "🦈", "🧊", "🧭"],
    badge: { en: "Mid-Atlantic Ridge · Gulf Stream", id: "Punggungan Atlantik · Arus Teluk" },
  },
  indian: {
    hero: "🐢",
    scene: ["🌊", "🪸", "🌴", "⛵"],
    badge: { en: "Warm Seas · Monsoon Trade", id: "Laut Hangat · Jalur Muson" },
  },
  southern: {
    hero: "🧊",
    scene: ["🌊", "🐧", "🐋", "❄️"],
    badge: { en: "Circumpolar Current · Krill", id: "Arus Sirkumpolar · Kril" },
  },
  arctic: {
    hero: "🐻‍❄️",
    scene: ["🧊", "❄️", "🦭", "🌌"],
    badge: { en: "Sea Ice · Midnight Sun", id: "Es Laut · Matahari Tengah Malam" },
  },
};

export const DEFAULT_REGION_VISUAL: RegionVisual = {
  hero: "🌍",
  scene: ["🗺️", "🌊", "⛰️", "🌿"],
  badge: { en: "World Geography", id: "Geografi Dunia" },
};

export function regionVisual(slug: string): RegionVisual {
  return REGION_EMOJI[slug] ?? DEFAULT_REGION_VISUAL;
}

/** Emoji icons for region and country key-fact cards. */
export const FACT_EMOJI: Record<string, string> = {
  Area: "📐",
  "People (approx.)": "👥",
  "Highest point": "🏔️",
  "Longest river": "🏞️",
  "Deepest point": "🕳️",
  Capital: "🏛️",
  Languages: "🗣️",
  Currency: "💱",
  Coastline: "🌊",
  Subregion: "🗺️",
  Location: "🧭",
};

export function climateBadge(lat: number, lang: AtlasLang): { emoji: string; label: string } {
  const absLat = Math.abs(lat);
  if (absLat < 23.5) {
    return { emoji: "🌴", label: lang === "id" ? "Zona Tropis" : "Tropical Zone" };
  }
  if (absLat < 35) {
    return { emoji: "☀️", label: lang === "id" ? "Zona Subtropis" : "Subtropical Zone" };
  }
  if (absLat < 60) {
    return { emoji: "🍂", label: lang === "id" ? "Zona Sedang" : "Temperate Zone" };
  }
  return { emoji: "❄️", label: lang === "id" ? "Zona Kutub" : "Polar Zone" };
}

export function formatCoords(lat: number, lon: number): string {
  const ns = lat >= 0 ? "N" : "S";
  const ew = lon >= 0 ? "E" : "W";
  return `${Math.abs(lat).toFixed(1)}°${ns}, ${Math.abs(lon).toFixed(1)}°${ew}`;
}

/** Simple deterministic hash so every country's quiz option order is stable across renders. */
function hashCode(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Builds a 3-question interactive bilingual geography quiz for any of the 250 countries. */
export function buildCountryQuiz(
  country: AtlasCountry,
  countries: AtlasCountry[],
  regions: AtlasRegion[],
): QuizQuestion[] {
  const questions: QuizQuestion[] = [];
  const seed = hashCode(country.code);
  const continents = regions.filter((r) => r.kind === "continent");
  const myRegion = continents.find((r) => r.slug === country.regionSlug);

  // Q1: Capital city (if the country has one)
  const cap = country.capital[0];
  if (cap) {
    const pool = countries
      .filter((c) => c.code !== country.code && c.capital[0] && c.capital[0].en !== cap.en)
      .sort((a, b) => Number(b.regionSlug === country.regionSlug) - Number(a.regionSlug === country.regionSlug));
    const d1 = pool[seed % Math.max(1, Math.min(pool.length, 18))]?.capital[0] ?? { en: "Nairobi", id: "Nairobi" };
    const d2 = pool[(seed + 7) % Math.max(1, Math.min(pool.length, 28))]?.capital[0] ?? { en: "Lisbon", id: "Lisboa" };
    const rawOpts: Localized[] = [cap, d1, d2.en === d1.en ? { en: "Ottawa", id: "Ottawa" } : d2];
    const shift = seed % 3;
    const options = [rawOpts[(3 - shift) % 3], rawOpts[(4 - shift) % 3], rawOpts[(5 - shift) % 3]];
    const answer = shift;
    questions.push({
      question: {
        en: `🏛️ What is the capital of ${country.name.en}?`,
        id: `🏛️ Apa ibu kota ${country.name.id}?`,
      },
      options,
      answer,
      explain: {
        en: `${cap.en} is the capital of ${country.name.en}.`,
        id: `${cap.id} adalah ibu kota ${country.name.id}.`,
      },
    });
  }

  // Q2: Continent / Region
  if (myRegion) {
    const others = continents.filter((r) => r.slug !== myRegion.slug);
    const o1 = others[seed % others.length];
    const o2 = others[(seed + 2) % others.length];
    const rawOpts: Localized[] = [myRegion.name, o1.name, o2.name];
    const shift = (seed + 1) % 3;
    const options = [rawOpts[(3 - shift) % 3], rawOpts[(4 - shift) % 3], rawOpts[(5 - shift) % 3]];
    questions.push({
      question: {
        en: `🗺️ Which continent or region is ${country.name.en} part of?`,
        id: `🗺️ ${country.name.id} berada di benua atau kawasan mana?`,
      },
      options,
      answer: shift,
      explain: {
        en: `${country.name.en} is located in ${myRegion.name.en}${country.subregion ? ` (${country.subregion})` : ""}.`,
        id: `${country.name.id} terletak di ${myRegion.name.id}${country.subregion ? ` (${country.subregion})` : ""}.`,
      },
    });
  }

  // Q3: Coastline & island/landlocked geography
  const isIslandLike = !country.landlocked && country.borders.length === 0;
  const correctIdx = country.landlocked ? 0 : isIslandLike ? 1 : 2;
  questions.push({
    question: {
      en: `🌊 Which best describes ${country.name.en}'s borders and coastline?`,
      id: `🌊 Pernyataan mana yang paling tepat tentang batas dan pantai ${country.name.id}?`,
    },
    options: [
      { en: "⛰️ Landlocked (no ocean coast)", id: "⛰️ Tidak berpantai (terkurung daratan)" },
      { en: "🏝️ Surrounded by water (no land borders)", id: "🏝️ Dikelilingi air (tanpa batas darat)" },
      { en: "🌊 Has both a coastline and land neighbours", id: "🌊 Memiliki garis pantai dan tetangga darat" },
    ],
    answer: correctIdx,
    explain: country.landlocked
      ? {
          en: `${country.name.en} is landlocked and borders ${country.borders.length} land neighbour(s).`,
          id: `${country.name.id} tidak berpantai dan berbatasan darat dengan ${country.borders.length} negara.`,
        }
      : isIslandLike
        ? {
            en: `${country.name.en} has a coastline and no land borders.`,
            id: `${country.name.id} memiliki garis pantai dan tidak punya perbatasan darat.`,
          }
        : {
            en: `${country.name.en} has a coastline and shares land borders with ${country.borders.length} neighbour(s).`,
            id: `${country.name.id} memiliki garis pantai dan berbagi batas darat dengan ${country.borders.length} negara.`,
          },
  });

  return questions;
}
