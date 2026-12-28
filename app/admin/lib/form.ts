// What the admin forms hold, and what they send. An update writes every column,
// so the state carries everything from the row, including what is not shown.
import type { ModelConfig, RealmRow, SpecimenRow, Translation } from "../../../db/schema";

export type RealmFormState = Pick<
  RealmRow,
  | "slug"
  | "title"
  | "subtitle"
  | "description"
  | "groupName"
  | "iconName"
  | "accentColor"
  | "bgTint"
  | "routePath"
  | "renderMode"
> & { id: number; sortOrder: string; tr: Translation };

export type FactRow = { label: string; value: string; idLabel: string; idValue: string };

export type HotspotRow = {
  id: string;
  label: string;
  latin: string;
  detail: string;
  color: string;
  /** Text, so a half-typed "-" or "1." stays as typed. */
  x: string;
  y: string;
  z: string;
  idLabel: string;
  idDetail: string;
};

export type SpecimenFormState = Pick<
  SpecimenRow,
  | "realmSlug"
  | "slug"
  | "name"
  | "scientificName"
  | "subtitle"
  | "systemCategory"
  | "subGroup"
  | "description"
  | "accentColor"
  | "archetype"
  | "deepNote"
  | "funFact"
  | "sortOrder"
> & {
  id?: number;
  modelConfig: ModelConfig;
  tr: Translation;
  facts: FactRow[];
  hotspots: HotspotRow[];
  traits: string[];
};

export const realmToForm = ({ createdAt: _, translations, sortOrder, ...row }: RealmRow): RealmFormState => ({
  ...row,
  sortOrder: String(sortOrder),
  tr: translations?.id ?? {},
});

export const realmPayload = ({ tr, ...form }: RealmFormState) => ({ ...form, translations: { id: tr } });

export function specimenToForm({ translations, facts, hotspots, ...row }: SpecimenRow): SpecimenFormState {
  const tr = translations?.id ?? {};
  const factCount = Math.max(facts.length, tr.facts?.length ?? 0);
  return {
    ...row,
    tr,
    facts: Array.from({ length: factCount }, (_, i) => ({
      label: facts[i]?.label ?? "",
      value: facts[i]?.value ?? "",
      idLabel: tr.facts?.[i]?.label ?? "",
      idValue: tr.facts?.[i]?.value ?? "",
    })),
    hotspots: hotspots.map((spot) => ({
      id: spot.id,
      label: spot.label,
      latin: spot.latin ?? "",
      detail: spot.detail,
      color: spot.color,
      x: String(spot.position[0]),
      y: String(spot.position[1]),
      z: String(spot.position[2]),
      idLabel: tr.hotspots?.[spot.id]?.label ?? "",
      idDetail: tr.hotspots?.[spot.id]?.detail ?? "",
    })),
  };
}

export const newSpecimenForm = (
  realmSlug: string,
  defaults: { sortOrder: number; archetype: string; accentColor: string },
): SpecimenFormState => ({
  realmSlug,
  slug: "",
  name: "",
  scientificName: "",
  subtitle: "",
  systemCategory: "",
  subGroup: "Featured",
  description: "",
  deepNote: "",
  funFact: "",
  ...defaults,
  modelConfig: { primaryColor: "" },
  tr: {},
  facts: [],
  hotspots: [],
  traits: [],
});

const filledFacts = (rows: FactRow[]) =>
  rows.filter((row) => [row.label, row.value, row.idLabel, row.idValue].some((v) => v.trim()));

/** A fact written only in Indonesian would be dropped from the English list. */
export function factsProblem(form: SpecimenFormState): string | null {
  const at = form.facts.findIndex(
    (row) => !row.label.trim() && !row.value.trim() && (row.idLabel.trim() || row.idValue.trim()),
  );
  return at < 0 ? null : `Fakta ${at + 1}: isi juga bahasa Inggrisnya (tab EN)`;
}

export function specimenPayload({ tr, facts, hotspots, ...form }: SpecimenFormState) {
  const rows = filledFacts(facts);
  return {
    ...form,
    facts: rows.map(({ label, value }) => ({ label, value })),
    hotspots: hotspots.map(({ x, y, z, idLabel: _, idDetail: __, ...spot }) => ({ ...spot, position: [x, y, z] })),
    translations: {
      id: {
        ...tr,
        facts: rows.map((row) => ({ label: row.idLabel, value: row.idValue })),
        hotspots: Object.fromEntries(
          hotspots.map((spot) => [spot.id.trim(), { label: spot.idLabel, detail: spot.idDetail }]),
        ),
      },
    },
  };
}

/**
 * How many hotspots an animal model can place (nodes trait_0, trait_1, …); the
 * viewer fails to load an animal with more. Null if this is not a .glb.
 */
export function countTraitMarkers(glb: ArrayBuffer): number | null {
  try {
    const view = new DataView(glb);
    // "glTF", then a first chunk of type "JSON".
    if (view.getUint32(0, true) !== 0x46546c67 || view.getUint32(16, true) !== 0x4e4f534a) return null;
    const json = new TextDecoder().decode(new Uint8Array(glb, 20, view.getUint32(12, true)));
    const names = new Set((JSON.parse(json).nodes ?? []).map((node: { name?: string }) => node.name));
    let count = 0;
    while (names.has(`trait_${count}`)) count++;
    return count;
  } catch {
    return null;
  }
}

/** The line under an Indonesian field. A filled field replaces the text from code. */
export function shownHint(value: string | undefined, shown: string | undefined): string | undefined {
  if (!shown) return undefined;
  return `${value?.trim() ? "Kalau dikosongkan" : "Sekarang tampil"}: ${shown}`;
}

export type NewRealmInput = Record<"title" | "subtitle" | "description" | "groupName" | "accentColor", string>;

/** A very light shade of the accent, for the card background. */
const tint = (hex: string) =>
  `#${[1, 3, 5]
    .map((at) => Math.round(255 - (255 - parseInt(hex.slice(at, at + 2), 16)) * 0.08) || 255)
    .map((n) => n.toString(16).padStart(2, "0"))
    .join("")}`;

/** A new category asks only for what a person knows; the rest follows from it. */
export function newRealmPayload(input: NewRealmInput, sortOrder: number) {
  const slug = input.title
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return {
    ...input,
    slug,
    routePath: `/world/${slug}`,
    iconName: "Sparkles",
    bgTint: tint(input.accentColor),
    renderMode: "procedural",
    sortOrder,
    translations: null,
  };
}
