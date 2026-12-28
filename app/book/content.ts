import { cache } from "react";
import credits from "@/public/calls/credits.json";
import { organStructures } from "../lib/anatomy-data";
import { getDictionary } from "../i18n/dictionaries";
import { indonesianSpecimen } from "../i18n/specimens";
import { localizeSeed } from "../plants/data/seeds-id";
import { SEEDS } from "../plants/data";
import { buildLessons } from "@/db/lessons";
import type { Lesson } from "@/db/lessons/types";
import { getRealmWithSpecimens } from "@/db/queries";
import type { SpecimenRow } from "@/db/schema";
import type { Chapter } from "./chapters";
import { BOOK_CHAPTERS } from "./chapters";
import { ERAS } from "./eras";
import { FLAT, GLOWING, placeOf, SWIMMERS } from "./places";
import { SIMPLE } from "./simple";
import { PLANET_EARTHS, SIZE_METRES } from "./sizes";
import type { Era, Lang, ModelRef, Picture, Size, Text, Thing } from "./types";

type Credit = { name: string; by?: string; page: string; license?: string; link?: string; extension?: string; stream?: string; provider?: string; caption?: Text };
const CREDITS = credits as Record<string, Credit>;
const lessons = new Map(buildLessons().map((l) => [`${l.realmSlug}/${l.slug}`, l.data]));

export const langOf = (locale: string): Lang => (locale === "id" ? "id" : "en");

/** Catalogue sub-groups gathered into shelves a child can name. */
const SHELF: Record<string, Text> = {
  "Birds (Aves)": { en: "Birds & small friends", id: "Burung & teman kecil" }, Amphibians: { en: "Birds & small friends", id: "Burung & teman kecil" },
  Insects: { en: "Birds & small friends", id: "Burung & teman kecil" }, Reptiles: { en: "Birds & small friends", id: "Burung & teman kecil" },
  Asia: { en: "Asia", id: "Asia" }, Africa: { en: "Africa", id: "Afrika" }, Europe: { en: "Europe", id: "Eropa" },
  "North America": { en: "North America", id: "Amerika Utara" }, "South America": { en: "South America", id: "Amerika Selatan" }, Oceania: { en: "Australia & islands", id: "Australia & pulau-pulau" },
  Arctic: { en: "Lands of ice", id: "Negeri es" }, Antarctica: { en: "Lands of ice", id: "Negeri es" },
  "Savanna Megafauna": { en: "Africa", id: "Afrika" }, "Apex Land Predators": { en: "Asia", id: "Asia" }, "Armored & Scaled": { en: "Asia", id: "Asia" },
  "Land Transport": { en: "On land", id: "Di darat" }, "Water Transport": { en: "On water", id: "Di air" }, "Air Transport": { en: "In the air", id: "Di udara" }, Aerospace: { en: "In space", id: "Di antariksa" },
};
const REALM_SHELF: Record<string, Text> = {
  "sea-animals": { en: "Swimmers", id: "Para perenang" }, "sea-life": { en: "Gardens under the sea", id: "Taman bawah laut" },
  "night-animals": { en: "Night animals", id: "Hewan malam" }, "night-life": { en: "Things that glow", id: "Yang bercahaya" },
  planets: { en: "Sun and planets", id: "Matahari dan planet" }, astrology: { en: "Pictures in the stars", id: "Gambar di antara bintang" },
  seeds: { en: "Seeds waking up", id: "Biji yang bangun" }, plants: { en: "Leaves, roots and flowers", id: "Daun, akar, dan bunga" },
  fruits: { en: "Fruit basket", id: "Keranjang buah" }, anatomy: { en: "Inside your body", id: "Di dalam tubuhmu" },
};
const SHELF_OF: Record<string, string> = { cheetah: "Africa", "bengal-tiger": "Asia", "red-kangaroo": "Oceania", "star-nosed-mole": "North America", "reticulated-giraffe": "Africa", "african-elephant": "Africa" };

const ICONS: Array<[RegExp, string]> = [
  [/berat|weight|kg/i, "weight"], [/makan|mangsa|diet|food|prey|eats|nutri/i, "food"],
  [/anak|bayi|hamil|gestation|calf|cub|young|baby|egg|telur|litter/i, "baby"], [/cepat|speed|lompat|jump|leap|range|jangkauan|jarak/i, "speed"],
  [/suhu|temperature/i, "heat"], [/umur|age|life|rotasi|revolusi|rotation|orbit|day|year|perkecambahan|germination|dekade|sejarah|milestone|first|pertama|waktu|time|observ|pengamatan/i, "time"],
  [/habitat|asal|origin|sebaran|sarang|native|home|nest|lokasi|location|depth|kedalaman|found/i, "home"],
  [/panjang|tinggi|diameter|length|height|size|ukuran|bentang|wingspan|span/i, "ruler"], [/penemu|invent|penghuni|awak|crew|kapasitas|capacity/i, "people"],
  [/tenaga|power|energi|energy|vitamin/i, "power"], [/bintang|star|galaksi|nebula|cahaya|light/i, "star"],
];
const iconOf = (label: string, value: string) => ICONS.find(([re]) => re.test(label))?.[1] ?? ICONS.find(([re]) => re.test(value))?.[1] ?? "spark";

/** Facts that need school physics first. */
const HARD = /\bHz\b|newton|hukum|\blaw\b|spektral|spectral|magnitud|deklinasi|declination|asensio|ascension|sistolik|systolic|g\/cm|zooxan|karbonat|carbonate|dikotil|monokotil|dicot|monocot|drupa|drupe|kotiledon|cotyledon|nitrogen|karoten|carotene|escape velocity|kecepatan lepas|klorofil|chlorophyll|xilem|xylem/i;
/** Plain, short facts with a picture of their own come first. */
const rank = (f: { icon: string; value: string }) => Number(f.icon === "spark") + Number(f.value.length > 30) * 2;

function modelOf(s: SpecimenRow): ModelRef {
  const { realmSlug: realm, slug, modelConfig: m, hotspots } = s;
  const at = hotspots.map((h) => h.position);
  if (realm === "vehicles") return { kind: "vehicle", slug, pins: hotspots.map((h) => h.id) };
  if (realm === "fruits") return { kind: "fruit", slug, pins: hotspots.map((h) => h.id) };
  if (realm === "planets") return { kind: "planet", slug, pins: at };
  if (realm === "astrology") return { kind: "constellation", slug, pins: at, stars: m.stars ?? [], lines: m.edges ?? [] };
  if (!FLAT.has(slug)) return { kind: "animal", slug, pins: hotspots.length, swims: SWIMMERS.has(slug) };
  return { kind: "picture", slug, pins: hotspots, glows: GLOWING.has(slug) };
}

function sizeOf(realm: string, slug: string, lang: Lang): Size | null {
  if (realm === "planets") {
    const ratio = PLANET_EARTHS[slug];
    if (!ratio) return null;
    const times = ratio.toLocaleString(lang === "id" ? "id-ID" : "en-GB");
    const label =
      ratio > 1.5
        ? { en: `${times} Earths fit side by side across it.`, id: `${times} Bumi muat berjajar di lebarnya.` }
        : { en: "It is smaller than our Earth.", id: "Ukurannya lebih kecil dari Bumi kita." };
    return { label: label[lang], beside: "earth", ratio };
  }
  const m = SIZE_METRES[slug];
  if (!m) return null;
  const n = (v: number) => v.toLocaleString(lang === "id" ? "id-ID" : "en-GB", { maximumFractionDigits: 1 });
  const label = m >= 1 ? { en: `About ${n(m)} metres`, id: `Kira-kira ${n(m)} meter` } : { en: `About ${n(m * 100)} centimetres`, id: `Kira-kira ${n(m * 100)} sentimeter` };
  return { label: label[lang], beside: "child", ratio: m / 1.1 };
}

function callOf(slug: string, lang: Lang): Thing["call"] {
  const c = CREDITS[slug];
  if (!c) return null;
  return {
    src: c.stream ?? `/calls/${slug}.${c.extension ?? "mp3"}`,
    caption: c.caption?.[lang] ?? "",
    credit: [c.by, c.license ?? c.provider].filter(Boolean).join(" · "),
    link: c.page,
  };
}

const quizOf = (l: Lesson, lang: Lang): Thing["quiz"] => {
  const q = l.quiz[0];
  return { question: q.question[lang], options: q.options.map((o) => ({ text: o[lang] })), answer: q.answer };
};

const erasOf = (slug: string, lang: Lang): Era[] =>
  (ERAS[slug] ?? []).map(([year, model, place, name, line]) => ({
    year: typeof year === "string" ? year : year[lang], name: name[lang], line: line[lang], place,
    model: { kind: "vehicle", slug: model, pins: [] }, thumb: `/book/thumb/${model}.webp`,
  }));

/** One subject as a storybook page. */
function page(row: SpecimenRow, lang: Lang): Thing {
  const s = lang === "id" ? indonesianSpecimen(row) : row;
  const lesson = lessons.get(`${row.realmSlug}/${row.slug}`)!;
  const shelfKey = SHELF_OF[row.slug] ?? row.subGroup;
  const shelf = REALM_SHELF[row.realmSlug] ?? SHELF[shelfKey] ?? { en: row.subGroup, id: row.subGroup };
  const facts = s.facts
    .map((f) => ({ icon: iconOf(f.label, f.value), label: f.label, value: f.value }))
    .filter((f) => !HARD.test(`${f.label} ${f.value}`))
    .sort((a, b) => rank(a) - rank(b));
  return {
    slug: row.slug,
    name: s.name,
    latin: row.realmSlug === "vehicles" ? "" : s.scientificName,
    group: shelf[lang],
    hook: lesson.explorer[lang],
    story: s.description === lesson.explorer[lang] ? "" : s.description,
    fun: s.funFact === lesson.explorer[lang] ? s.deepNote : s.funFact,
    facts: facts.slice(0, 4),
    closer: SIMPLE[row.slug]
      ? SIMPLE[row.slug].map(([en, id, enLine, idLine]) => (lang === "id" ? { label: id, detail: idLine } : { label: en, detail: enLine }))
      : s.hotspots.map((h) => ({ label: h.label, detail: h.detail })),
    model: modelOf(row),
    place: placeOf(row.realmSlug, row.slug),
    thumb: `/book/thumb/${row.slug}.webp`,
    pictures: [],
    eras: erasOf(row.slug, lang),
    stages: [],
    size: sizeOf(row.realmSlug, row.slug, lang),
    call: callOf(row.slug, lang),
    quiz: quizOf(lesson, lang),
  };
}

async function organs(lang: Lang): Promise<Thing[]> {
  const { organs: words } = await getDictionary(lang);
  const say = (en: string, id: string) => (lang === "id" ? id : en);
  return organStructures.map((o) => {
    const w = words[o.id];
    const lesson = lessons.get(`anatomy/${o.id}`)!;
    const picture = (file: string, caption: string): Picture => ({ src: `/anatomy/${o.id}/${file}.webp`, caption });
    return {
      slug: o.id, name: w.name, latin: o.scientificName, group: REALM_SHELF.anatomy[lang],
      hook: lesson.explorer[lang], story: w.description, fun: w.funFact,
      facts: [
        { icon: "ruler", label: say("Size", "Ukuran"), value: w.size },
        { icon: "home", label: say("Where", "Letak"), value: w.location },
        { icon: "power", label: say("Its job", "Tugasnya"), value: w.function },
        { icon: "time", label: say("Every day", "Setiap hari"), value: w.dailyFact },
      ],
      closer: o.hotspots.map((h) => ({ label: w.hotspots[h.id].label, detail: w.hotspots[h.id].detail })),
      model: { kind: "organ", slug: o.id, pins: o.hotspots.map((h) => h.position) },
      place: "body", thumb: `/book/thumb/${o.id}.webp`,
      pictures: [picture("location", say("Where is it?", "Di mana letaknya?")), picture("microscopic", say("Under a microscope", "Dilihat dengan mikroskop")), picture("compare", w.comparison)],
      eras: [], stages: [], size: null, call: null, quiz: quizOf(lesson, lang),
    };
  });
}

function crops(lang: Lang): Thing[] {
  const say = (en: string, id: string) => (lang === "id" ? id : en);
  return SEEDS.map((raw) => {
    const s = localizeSeed(raw, lang);
    const lesson = lessons.get(`seeds/${s.id}`)!;
    const picture = (file: string, caption: string): Picture => ({ src: `/seeds/${s.id}/${file}.webp`, caption });
    const ref = (view: "whole" | "germinating"): ModelRef => ({ kind: "crop", slug: s.id, view });
    return {
      slug: s.id, name: s.commonName, latin: s.scientificName, group: REALM_SHELF.seeds[lang],
      hook: lesson.explorer[lang], story: s.germination.body, fun: s.uses.body,
      facts: s.facts.map((f) => ({ icon: iconOf(f.label, f.value), label: f.label, value: f.value })),
      closer: s.germination.stages.map((g) => ({ label: g.label, detail: g.detail })),
      model: ref("germinating"), place: "garden", thumb: `/book/thumb/${s.id}-germinating.webp`,
      pictures: [picture("plant", say("All grown up", "Setelah besar")), picture("germination", say("Growing day by day", "Tumbuh hari demi hari")), picture("uses", say("What it becomes", "Bisa jadi apa saja"))],
      eras: [],
      stages: [
        { name: say("Asleep", "Masih tidur"), model: ref("whole"), thumb: `/book/thumb/${s.id}-whole.webp` },
        { name: say("Waking up", "Mulai bangun"), model: ref("germinating"), thumb: `/book/thumb/${s.id}-germinating.webp` },
      ],
      size: null, call: null, quiz: quizOf(lesson, lang),
    };
  });
}

export const getThings = cache(async (chapter: Chapter, lang: Lang): Promise<Thing[]> => {
  const parts = await Promise.all(
    chapter.realms.map(async (realm) => {
      if (realm === "anatomy") return organs(lang);
      if (realm === "seeds") return crops(lang);
      const data = await getRealmWithSpecimens(realm);
      return (data?.specimens ?? [])
        .filter((s) => lessons.has(`${realm}/${s.slug}`))
        .map((s) => page(s, lang));
    }),
  );
  // Keep each shelf together, in the order its first member appears.
  const things = parts.flat();
  const order = [...new Set(things.map((t) => t.group))];
  return things.sort((a, b) => order.indexOf(a.group) - order.indexOf(b.group));
});

/** Names for the clickable things in the opening world. */
export const getNames = cache(async (lang: Lang) => {
  const all = await Promise.all(BOOK_CHAPTERS.map(async (c) => (await getThings(c, lang)).map((t) => [`${c.slug}/${t.slug}`, t.name] as const)));
  return Object.fromEntries(all.flat());
});
