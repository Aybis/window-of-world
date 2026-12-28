// The Indonesian text the public page shows from code when the database has none.
// Server only: it pulls in the whole bundled catalogue.
import type { RealmRow, SpecimenRow } from "../../../db/schema";
import { indonesianSpecimen } from "../../i18n/specimens";
import { localizeRealm, localizeSpecimenName, localizeSpecimenSubtitle, localizeSubGroup } from "../../i18n/worlds";

export function shownRealm(row: RealmRow) {
  const { title, subtitle, description } = localizeRealm({ ...row, translations: null }, "id");
  return { title, subtitle, description };
}

export function shownSpecimen(row: SpecimenRow) {
  const s = indonesianSpecimen({ ...row, translations: null });
  return {
    name: localizeSpecimenName(s.slug, s.name, "id"),
    scientificName: s.scientificName,
    subtitle: localizeSpecimenSubtitle(s.slug, s.subtitle, "id"),
    systemCategory: s.systemCategory,
    subGroup: localizeSubGroup(s.subGroup, "id"),
    description: s.description,
    deepNote: s.deepNote,
    funFact: s.funFact,
    facts: s.facts,
    hotspots: Object.fromEntries(s.hotspots.map(({ id, label, detail }) => [id, { label, detail }])),
  };
}

export type ShownRealm = ReturnType<typeof shownRealm>;
export type ShownSpecimen = ReturnType<typeof shownSpecimen>;
