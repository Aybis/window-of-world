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
import { filled, SPECIMEN_ID } from "./worlds";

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
// share one dictionary. Database text wins over the bundled one, field by field.
// Preserve scientific names and all interaction IDs.
type Preview = Pick<SpecimenRow, "slug" | "systemCategory" | "scientificName"> &
  Partial<Pick<SpecimenRow, "name" | "subGroup" | "translations">>;

export function localizePreview<T extends Preview>(s: T): T {
  const entry = entries[s.slug];
  const t = filled(s.translations?.id);
  return {
    ...s,
    ...(entry && {
      systemCategory: entry.systemCategory,
      scientificName: entry.scientificName ?? s.scientificName,
    }),
    ...filled({
      name: t.name,
      scientificName: t.scientificName,
      systemCategory: t.systemCategory,
      subGroup: t.subGroup,
    }),
  };
}

function bundledSpecimen(s: SpecimenRow): SpecimenRow {
  const entry = entries[s.slug],
    lesson = lessons[s.slug];
  if (!entry || !lesson) return s;
  const hotspots = s.hotspots.map((h) => ({ ...h, ...entry.hotspots[h.id] }));
  return {
    ...s,
    systemCategory: entry.systemCategory,
    scientificName: entry.scientificName ?? s.scientificName,
    ...SPECIMEN_ID[s.slug],
    description: entry.description ?? lesson.s ?? lesson.e[1],
    deepNote: entry.deepNote,
    funFact: entry.funFact ?? lesson.e[1],
    facts: entry.facts,
    hotspots,
    traits: hotspots.map((h) => h.label),
  };
}

export function indonesianSpecimen(s: SpecimenRow): SpecimenRow {
  const base = bundledSpecimen(s);
  if (!s.translations?.id) return base;
  const { facts, hotspots: spots, ...text } = filled(s.translations.id);
  const hotspots = base.hotspots.map((h) => ({ ...h, ...filled(spots?.[h.id]) }));
  const relabelled = base.hotspots.some((h, i) => h.label !== hotspots[i].label);
  return {
    ...base,
    ...text,
    // A half-filled fact would render as a blank cell, so the list is all or nothing.
    facts: facts?.length && facts.every((f) => f.label?.trim() && f.value?.trim()) ? facts : base.facts,
    hotspots,
    traits: relabelled ? hotspots.map((h) => h.label) : base.traits,
  };
}
