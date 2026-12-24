/**
 * Builds the three-level lesson for every specimen. English student text reuses
 * the existing catalogue descriptions so the two never drift apart.
 */
import { organs as organsEn } from "../../app/i18n/organs/en";
import { organs as organsId } from "../../app/i18n/organs/id";
import { SEEDS as SEED_CROPS } from "../../app/plants/data";
import { SEED_SPECIMENS } from "../seed-data";
import { ANIMAL_LESSONS } from "../animals/specimens";
import { FRUIT_LESSONS } from "../fruits-data";
import { VEHICLE_LESSONS } from "../vehicles-data";
import type { Localized } from "../atlas/types";
import { ANATOMY } from "./anatomy";
import { NIGHT } from "./night";
import { OCEAN } from "./ocean";
import { PLANTS } from "./plants";
import { SEEDS } from "./seeds";
import { SPACE } from "./space";
import type { Lesson, Pair, Row } from "./types";
import { WILDLIFE } from "./wildlife";

const t = ([en, id]: Pair): Localized => ({ en, id });

const ACTIVITY: Record<string, Pair> = {
  anatomy: ["Ask learners to point to where this organ sits in their own body, then draw it and label one job it does.", "Minta peserta didik menunjuk letak organ ini di tubuhnya, lalu menggambarnya dan menuliskan satu tugasnya."],
  seeds: ["Sprout real seeds in clear cups with wet cotton. Sketch them every day for a week.", "Semaikan biji di gelas bening berkapas basah. Gambar perubahannya setiap hari selama seminggu."],
  plants: ["Go outside, find a real example, and sketch it with three labels.", "Keluar kelas, cari contoh nyata, lalu gambar dengan tiga label."],
  planets: ["Make a scale model in the school yard: one step for each unit of distance from the Sun.", "Buat model berskala di halaman sekolah: satu langkah untuk tiap satuan jarak dari Matahari."],
  astrology: ["Draw the star pattern on black paper, poke holes and hold it to the light.", "Gambar pola bintang pada kertas hitam, lubangi, lalu arahkan ke cahaya."],
  animals: ["Make a fact card: where it lives, what it eats, and one adaptation.", "Buat kartu fakta: tempat hidup, makanan, dan satu adaptasinya."],
  "ground-animals": ["Compare this animal's size with a person using chalk on the floor.", "Bandingkan ukuran hewan ini dengan manusia memakai kapur di lantai."],
  "sea-animals": ["Draw the ocean in layers and place this animal at the depth where it lives.", "Gambar lapisan laut dan letakkan hewan ini di kedalaman tempat hidupnya."],
  "sea-life": ["Build a food web around it with string and name cards.", "Buat jaring makanan di sekitarnya memakai benang dan kartu nama."],
  "night-animals": ["Blindfold a volunteer and find a partner by sound only. Discuss night senses.", "Tutup mata seorang relawan lalu cari temannya lewat suara. Bahas indra malam."],
  "night-life": ["Keep a week-long night journal of what you can see and hear outside.", "Catat selama seminggu apa yang terlihat dan terdengar di luar pada malam hari."],
  fruits: ["Slice a local fruit with an adult, sketch its outside and inside layers, and count or draw its seeds.", "Belah satu buah lokal bersama orang dewasa, gambar lapisan luar dan dalamnya, lalu hitung atau gambar bijinya."],
  vehicles: ["Spot three different vehicles on your street or in the sky and compare what pushes each one forward.", "Amati tiga kendaraan berbeda di jalan atau di langit lalu bandingkan apa yang mendorong masing-masing melaju."],
};

function lesson(realm: string, index: number, row: Row, student: Localized): Lesson {
  const [right, first, second] = row.a.map(t);
  // Rotate where the right answer sits so it is not always first.
  const answer = index % 3;
  const options = [first, second];
  options.splice(answer, 0, right);
  return {
    explorer: t(row.e),
    student,
    discussion: t(row.d),
    activity: t(ACTIVITY[realm]),
    quiz: [{ question: t(row.q), options, answer, explain: right }],
  };
}

export function buildLessons(): Array<{ realmSlug: string; slug: string; data: Lesson }> {
  const out: Array<{ realmSlug: string; slug: string; data: Lesson }> = [];

  Object.entries(ANATOMY).forEach(([slug, row], i) => {
    const en = organsEn[slug as keyof typeof organsEn];
    const id = organsId[slug as keyof typeof organsId];
    const student = { en: `${en.description} ${en.funFact}`, id: `${id.description} ${id.funFact}` };
    out.push({ realmSlug: "anatomy", slug, data: lesson("anatomy", i, row, student) });
  });

  Object.entries(SEEDS).forEach(([slug, row], i) => {
    const crop = SEED_CROPS.find((s) => s.id === slug);
    if (!crop) return;
    const student = { en: crop.description.join(" "), id: row.s ?? crop.description.join(" ") };
    out.push({ realmSlug: "seeds", slug, data: lesson("seeds", i, row, student) });
  });

  const rows: Record<string, Row> = {
    ...PLANTS,
    ...SPACE,
    ...WILDLIFE,
    ...OCEAN,
    ...NIGHT,
    ...ANIMAL_LESSONS,
    ...FRUIT_LESSONS,
    ...VEHICLE_LESSONS,
  };
  SEED_SPECIMENS.forEach((specimen, i) => {
    const row = rows[specimen.slug];
    if (!row || specimen.realmSlug === "anatomy" || specimen.realmSlug === "seeds") return;
    const student = { en: specimen.description, id: row.s ?? specimen.description };
    out.push({ realmSlug: specimen.realmSlug, slug: specimen.slug, data: lesson(specimen.realmSlug, i, row, student) });
  });

  return out;
}
