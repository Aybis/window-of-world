import type { SpecimenFact, SpecimenRow } from "@/db/schema";
import { ANIMAL_LESSONS } from "@/db/animals/specimens";
import { FRUIT_LESSONS, FRUITS_ID_CATALOGUE } from "@/db/fruits-data";
import { VEHICLE_LESSONS, VEHICLES_ID_CATALOGUE } from "@/db/vehicles-data";
import { WILDLIFE } from "@/db/lessons/wildlife";
import { PLANTS } from "@/db/lessons/plants";
import { SPACE } from "@/db/lessons/space";
import { OCEAN } from "@/db/lessons/ocean";
import { NIGHT } from "@/db/lessons/night";
import type { Row } from "@/db/lessons/types";
import catalogue from "./specimens-id.json";
import { SPECIMEN_ID } from "./worlds";

type Entry = {
  systemCategory: string;
  scientificName?: string;
  description?: string;
  funFact?: string;
  facts: SpecimenFact[];
  hotspots: Record<string, { label: string; detail: string }>;
  deepNote: string;
};

const entries: Record<string, Entry> = {
  ...catalogue,
  ...FRUITS_ID_CATALOGUE,
  ...VEHICLES_ID_CATALOGUE,
};
const lessons: Record<string, Row> = {
  ...PLANTS,
  ...SPACE,
  ...WILDLIFE,
  ...OCEAN,
  ...NIGHT,
  ...ANIMAL_LESSONS,
  ...FRUIT_LESSONS,
  ...VEHICLE_LESSONS,
};

// Apply translations after the query so Postgres and the bundled catalogue
// share one dictionary. Preserve scientific names and all interaction IDs.
export function localizePreview<T extends Pick<SpecimenRow, "slug" | "systemCategory" | "scientificName">>(
  s: T,
): T {
  const entry = entries[s.slug];
  return entry
    ? { ...s, systemCategory: entry.systemCategory, scientificName: entry.scientificName ?? s.scientificName }
    : s;
}

export function indonesianSpecimen(s: SpecimenRow): SpecimenRow {
  const entry = entries[s.slug],
    lesson = lessons[s.slug];
  if (!entry || !lesson) return s;
  const hotspots = s.hotspots.map((h) => ({ ...h, ...entry.hotspots[h.id] }));
  return {
    ...localizePreview(s),
    ...SPECIMEN_ID[s.slug],
    description: entry.description ?? lesson.s ?? lesson.e[1],
    deepNote: entry.deepNote,
    funFact: entry.funFact ?? lesson.e[1],
    facts: entry.facts,
    hotspots,
    traits: hotspots.map((h) => h.label),
  };
}
