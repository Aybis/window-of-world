// Checks what the admin forms send before it reaches the database. Returns data
// only: the caller reads the record id from the raw payload itself.
import type {
  ModelConfig,
  RealmRow,
  SpecimenFact,
  SpecimenHotspot,
  SpecimenRow,
  Translation,
  Translations,
} from "../../../db/schema";

export type Result<T> = { ok: true; value: T } | { ok: false; errors: Record<string, string> };

type Errors = Record<string, string>;
type Input = Record<string, unknown>;

/** Realms whose specimens have no pictures. */
const NO_IMAGE_REALMS = ["anatomy", "seeds"];

const TRANSLATED_TEXT = [
  "title",
  "subtitle",
  "description",
  "name",
  "scientificName",
  "systemCategory",
  "subGroup",
  "deepNote",
  "funFact",
] as const;

const isObject = (v: unknown): v is Input => typeof v === "object" && v !== null && !Array.isArray(v);
const object = (v: unknown): Input => (isObject(v) ? v : {});
const text = (v: unknown): string => (typeof v === "string" ? v.trim() : "");
const isBlank = (...values: string[]) => values.every((v) => !v);

function required<K extends string>(input: Input, keys: readonly K[], errors: Errors): Record<K, string> {
  return Object.fromEntries(
    keys.map((key) => {
      const value = text(input[key]);
      if (!value) errors[key] = "Wajib diisi";
      return [key, value];
    }),
  ) as Record<K, string>;
}

function checkSlug(key: string, value: string, errors: Errors) {
  if (value && !/^[a-z0-9-]+$/.test(value)) errors[key] = "Hanya huruf kecil, angka, dan tanda hubung (-)";
}

function sortOrder(v: unknown, errors: Errors): number {
  const n = Number(v ?? 0); // an empty string becomes 0, the column default
  if (!Number.isSafeInteger(n)) errors.sortOrder = "Urutan harus bilangan bulat";
  return n;
}

const fact = (row: unknown): SpecimenFact => ({ label: text(object(row).label), value: text(object(row).value) });
const isBlankFact = (row: SpecimenFact) => isBlank(row.label, row.value);

/** A path on this site. "//host" and "/\\host" leave the site, so they are refused. */
const isSitePath = (v: string) => /^\/(?![\/\\])/.test(v);

function translations(v: unknown, errors: Errors): Translations | null {
  if (v === null || v === undefined) return null;
  if (!isObject(v) || (v.id !== undefined && v.id !== null && !isObject(v.id))) {
    errors.translations = "Format terjemahan tidak valid";
    return null;
  }
  const source = object(v.id);
  const id: Translation = {};
  for (const key of TRANSLATED_TEXT) {
    if (text(source[key])) id[key] = text(source[key]);
  }

  // Blank rows are kept: the public page falls back until every fact is translated.
  const facts = (Array.isArray(source.facts) ? source.facts : []).map(fact);
  if (!facts.every(isBlankFact)) id.facts = facts;

  const hotspots = Object.entries(object(source.hotspots)).flatMap(([spot, row]) => {
    const label = text(object(row).label);
    const detail = text(object(row).detail);
    if (isBlank(label, detail)) return [];
    return [[spot, { ...(label && { label }), ...(detail && { detail }) }]];
  });
  if (hotspots.length) id.hotspots = Object.fromEntries(hotspots);

  return Object.keys(id).length ? { id } : null;
}

function facts(v: unknown, errors: Errors): SpecimenFact[] {
  // A missing list is an error, so a broken payload never wipes saved rows.
  if (!Array.isArray(v)) {
    errors.facts = "Daftar fakta tidak valid";
    return [];
  }
  const rows = v
    .map(fact)
    .filter((row) => !isBlankFact(row));
  if (rows.some((row) => !row.label || !row.value)) errors.facts = "Setiap fakta perlu label dan nilai";
  return rows;
}

function traits(v: unknown, errors: Errors): string[] {
  if (!Array.isArray(v)) {
    errors.traits = "Daftar ciri tidak valid";
    return [];
  }
  return v.map(text).filter(Boolean);
}

// Number("") is 0, so blank strings are refused before converting.
const coordinate = (v: unknown): number =>
  typeof v === "number" ? v : text(v) ? Number(text(v)) : NaN;

function hotspots(v: unknown, errors: Errors): SpecimenHotspot[] {
  if (!Array.isArray(v)) {
    errors.hotspots = "Daftar hotspot tidak valid";
    return [];
  }
  const seen = new Set<string>();
  return v.map((row, index) => {
    const source = object(row);
    const spot = {
      id: text(source.id),
      label: text(source.label),
      detail: text(source.detail),
      color: text(source.color),
    };
    const latin = text(source.latin);
    const raw = Array.isArray(source.position) ? source.position : [];
    const position = raw.map(coordinate) as [number, number, number];

    const fail = (message: string) => (errors.hotspots = `Hotspot ${index + 1}: ${message}`);
    if (Object.values(spot).some((value) => !value)) fail("Kode, label, keterangan, dan warna wajib diisi");
    else if (position.length !== 3 || !position.every(Number.isFinite)) fail("posisi x, y, z harus angka");
    else if (seen.has(spot.id)) fail(`Kode "${spot.id}" sudah dipakai`);
    seen.add(spot.id);

    return { ...spot, ...(latin && { latin }), position };
  });
}

/** Keeps keys the form does not show, so saving never loses them. */
function modelConfig(input: Input, realmSlug: string, accentColor: string, errors: Errors): ModelConfig {
  if (!isObject(input.modelConfig)) {
    errors.modelConfig = "Pengaturan model tidak valid";
    return {} as ModelConfig;
  }
  const config: Input = { ...input.modelConfig };
  for (const key of ["imageUrl", "modelUrl"]) {
    const value = text(config[key]);
    const dataImage = key === "imageUrl" && value.startsWith("data:image/");
    const wrongType = config[key] !== undefined && config[key] !== null && typeof config[key] !== "string";
    if (wrongType || (value && !isSitePath(value) && !value.startsWith("https://") && !dataImage)) {
      errors[key] = "Alamat harus diawali / atau https://";
    }
    if (value) config[key] = value;
    else delete config[key];
  }
  config.primaryColor = text(config.primaryColor) || accentColor;
  if (!config.imageUrl && !NO_IMAGE_REALMS.includes(realmSlug)) errors.imageUrl = "Gambar wajib diisi";
  return config as ModelConfig;
}

function result<T>(value: T, errors: Errors): Result<T> {
  return Object.keys(errors).length ? { ok: false, errors } : { ok: true, value };
}

export function parseRealm(input: unknown): Result<Omit<RealmRow, "id" | "createdAt">> {
  const source = object(input);
  const errors: Errors = {};
  const fields = required(
    source,
    ["slug", "title", "subtitle", "description", "groupName", "iconName", "accentColor", "bgTint", "routePath", "renderMode"],
    errors,
  );
  checkSlug("slug", fields.slug, errors);
  if (fields.slug === "new") errors.slug = "Nama ini dipakai sistem, pilih yang lain";
  if (fields.routePath && !/^\/(?!\/)[a-z0-9\-/]*$/.test(fields.routePath)) {
    errors.routePath = "Harus diawali /, hanya huruf kecil, angka, tanda hubung, dan /";
  }
  if (fields.renderMode && !["glb", "procedural"].includes(fields.renderMode)) {
    errors.renderMode = "Pilih glb atau procedural";
  }
  return result(
    {
      ...fields,
      sortOrder: sortOrder(source.sortOrder, errors),
      translations: translations(source.translations, errors),
    },
    errors,
  );
}

export function parseSpecimen(input: unknown): Result<Omit<SpecimenRow, "id">> {
  const source = object(input);
  const errors: Errors = {};
  const fields = required(
    source,
    ["realmSlug", "slug", "name", "scientificName", "subtitle", "systemCategory", "description", "accentColor", "archetype"],
    errors,
  );
  checkSlug("realmSlug", fields.realmSlug, errors);
  checkSlug("slug", fields.slug, errors);
  return result(
    {
      ...fields,
      subGroup: text(source.subGroup) || "Featured",
      deepNote: text(source.deepNote),
      funFact: text(source.funFact),
      modelConfig: modelConfig(source, fields.realmSlug, fields.accentColor, errors),
      facts: facts(source.facts, errors),
      hotspots: hotspots(source.hotspots, errors),
      traits: traits(source.traits, errors),
      sortOrder: sortOrder(source.sortOrder, errors),
      translations: translations(source.translations, errors),
    },
    errors,
  );
}
