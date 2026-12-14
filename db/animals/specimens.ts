/** Turns the animal list plus its page rows into full specimen pages, lessons and Indonesian names. */
import type { Row } from "../lessons/types";
import type { SeedSpecimen } from "../seed-data";
import { animalSlug, buildAnimals } from "./index";
import { ASIA_AFRICA } from "./pages-asia-africa";
import { EUROPE_AMERICAS } from "./pages-europe-americas";
import { OCEANIA_OCEANS } from "./pages-oceania-oceans";

const PLACE: Record<string, [string, string]> = {
  asia: ["Asia", "Asia"],
  africa: ["Africa", "Afrika"],
  europe: ["Europe", "Eropa"],
  "north-america": ["North America", "Amerika Utara"],
  "south-america": ["South America", "Amerika Selatan"],
  oceania: ["Oceania", "Oseania"],
  antarctica: ["Antarctica", "Antarktika"],
  arctic: ["Arctic", "Arktik"],
  pacific: ["World Oceans", "Samudra Dunia"],
};

export const PLACE_ID: Record<string, string> = Object.fromEntries(Object.values(PLACE));

/** Marker spots on a picture where the animal faces right. */
const SPOT: Record<string, [number, number, number]> = {
  H: [0.95, 0.65, 0.3],
  U: [0.05, 0.75, 0.3],
  F: [0.6, -0.15, 0.3],
  B: [-0.25, 0.15, 0.3],
  L: [0.2, -0.95, 0.3],
  T: [-1.1, -0.15, 0.3],
};

const COLOR: Record<string, string> = {
  forest: "#3f7d55", grassland: "#b4832f", mountain: "#6f7488", wetland: "#3f8578", freshwater: "#3a7ca5",
  desert: "#c0783c", coast: "#4f7fa8", polar: "#6c92b8", ocean: "#2a6f97", reef: "#1f8a86",
};

/** Stands in until public/animals/<scientific-name>.jpg is added and the database is seeded. */
function placeholder(emoji: string) {
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text x='50' y='54' font-size='56' text-anchor='middle' dominant-baseline='middle'>${emoji}</text></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

const pageSlug = (name: string) =>
  name.normalize("NFD").replace(/[̀-ͯ']/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-");

function build() {
  const animals = new Map(buildAnimals().map((a) => [a.scientificName, a]));
  const specimens: SeedSpecimen[] = [];
  const lessons: Record<string, Row> = {};
  const names: Record<string, { name: string; subtitle: string }> = {};

  [...ASIA_AFRICA, ...EUROPE_AMERICAS, ...OCEANIA_OCEANS].forEach((page, index) => {
    const [sci, subtitle, subtitleId, description, facts, parts, deepNote, funFact, qEn, qId, aEn, aId, dEn, dId] = page;
    const animal = animals.get(sci);
    if (!animal) throw new Error(`No animal in the list for ${sci}`);

    const marine =
      ["ocean", "reef"].includes(animal.habitat) ||
      (animal.group === "mammal" && animal.habitat === "polar" && sci !== "Ursus maritimus");
    const realmSlug = marine ? "sea-animals" : ["mammal", "reptile"].includes(animal.group) ? "ground-animals" : "animals";
    const slug = pageSlug(animal.name.en);
    const color = COLOR[animal.habitat];
    const hotspots = parts.split(" / ").map((part, i) => {
      const [code, rest] = [part.slice(0, 1), part.slice(2)];
      const cut = rest.indexOf(": ");
      return { id: `${slug}-${i}`, label: rest.slice(0, cut), detail: rest.slice(cut + 2), position: SPOT[code], color };
    });
    const group = animal.group[0].toUpperCase() + animal.group.slice(1);

    specimens.push({
      realmSlug,
      slug,
      name: animal.name.en,
      scientificName: sci,
      subtitle,
      systemCategory: `${group} · ${animal.habitat[0].toUpperCase()}${animal.habitat.slice(1)}`,
      subGroup: PLACE[animal.regions[0]]?.[0] ?? PLACE.pacific[0],
      description,
      accentColor: color,
      archetype: "creature",
      modelConfig: { primaryColor: color, pattern: "glb", imageUrl: placeholder(animal.emoji) },
      facts: facts.split("; ").map((fact) => {
        const cut = fact.indexOf(": ");
        return { label: fact.slice(0, cut), value: fact.slice(cut + 2) };
      }),
      hotspots,
      traits: hotspots.map((h) => h.label),
      deepNote,
      funFact,
      sortOrder: 20 + index,
    });

    const [a, b, c] = aEn.split("|");
    const [x, y, z] = aId.split("|");
    lessons[slug] = {
      e: [animal.explorer.en, animal.explorer.id],
      q: [qEn, qId],
      a: [[a, x], [b, y], [c, z]],
      d: [dEn, dId],
      s: animal.student.id,
    };
    names[slug] = { name: animal.name.id, subtitle: subtitleId };
  });

  return { specimens, lessons, names };
}

export const { specimens: ANIMAL_SPECIMENS, lessons: ANIMAL_LESSONS, names: ANIMAL_NAMES_ID } = build();

export { animalSlug };
