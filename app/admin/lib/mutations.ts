// The database writes behind the admin actions. They take the signed-in user's
// client, so RLS applies. Callers check the admin first (see guard.ts).
import type { PostgrestError, SupabaseClient } from "@supabase/supabase-js";
import type { RealmRow, SpecimenRow } from "../../../db/schema";
import type { ActionState } from "./guard";
import { parseRealm, parseSpecimen, type Result } from "./validate";

const BAD_DATA: ActionState = { message: "Data formulir tidak valid" };
// RLS hides rows it refuses, so a refused update or delete "succeeds" on nothing.
const NO_ROWS: ActionState = {
  message: "Tidak ada data yang berubah. Data sudah dihapus, atau akun ini tidak punya izin.",
};

const isId = (v: unknown): v is number => Number.isSafeInteger(v) && (v as number) > 0;

function databaseError(error: PostgrestError): ActionState {
  if (error.code === "23505") {
    return { errors: { slug: "Slug sudah dipakai" }, message: "Periksa isian yang ditandai" };
  }
  return { message: error.message };
}

/** `data` must come from a `.select()` so the affected rows can be counted. */
function outcome(
  { data, error }: { data: unknown[] | null; error: PostgrestError | null },
  message: string,
): ActionState {
  if (error) return databaseError(error);
  return data?.length ? { message } : NO_ROWS;
}

const realmColumns = (r: Omit<RealmRow, "id" | "createdAt">) => ({
  slug: r.slug,
  title: r.title,
  subtitle: r.subtitle,
  description: r.description,
  group_name: r.groupName,
  icon_name: r.iconName,
  accent_color: r.accentColor,
  bg_tint: r.bgTint,
  route_path: r.routePath,
  render_mode: r.renderMode,
  sort_order: r.sortOrder,
  translations: r.translations,
});

const specimenColumns = (s: Omit<SpecimenRow, "id">) => ({
  realm_slug: s.realmSlug,
  slug: s.slug,
  name: s.name,
  scientific_name: s.scientificName,
  subtitle: s.subtitle,
  system_category: s.systemCategory,
  sub_group: s.subGroup,
  description: s.description,
  accent_color: s.accentColor,
  archetype: s.archetype,
  model_config: s.modelConfig,
  facts: s.facts,
  hotspots: s.hotspots,
  traits: s.traits,
  deep_note: s.deepNote,
  fun_fact: s.funFact,
  sort_order: s.sortOrder,
  translations: s.translations,
});

/** Inserts when the payload has no id, otherwise updates that row. */
async function save<T>(
  client: SupabaseClient,
  table: "realms" | "specimens",
  data: FormData,
  parse: (input: unknown) => Result<T>,
  columns: (value: T) => Record<string, unknown>,
): Promise<ActionState> {
  let raw: unknown;
  try {
    raw = JSON.parse(String(data.get("payload")));
  } catch {
    return BAD_DATA;
  }
  if (typeof raw !== "object" || raw === null) return BAD_DATA;

  // The parsers return data only, so the record id is read here. A bad id is an
  // error, never a silent second copy of the record.
  const { id } = raw as { id?: unknown };
  const isNew = id === undefined || id === null || id === "";
  if (!isNew && !isId(id)) return BAD_DATA;

  const parsed = parse(raw);
  if (!parsed.ok) return { errors: parsed.errors, message: "Periksa isian yang ditandai" };

  const row = columns(parsed.value);
  const query = isNew ? client.from(table).insert(row) : client.from(table).update(row).eq("id", id);
  return outcome(await query.select("id"), "Tersimpan");
}

export const saveRealmRow = (client: SupabaseClient, data: FormData) =>
  save(client, "realms", data, parseRealm, realmColumns);

export const saveSpecimenRow = (client: SupabaseClient, data: FormData) =>
  save(client, "specimens", data, parseSpecimen, specimenColumns);

export async function deleteSpecimenRow(client: SupabaseClient, id: number): Promise<ActionState> {
  if (!isId(id)) return BAD_DATA;
  return outcome(await client.from("specimens").delete().eq("id", id).select("id"), "Terhapus");
}

/**
 * Moves a specimen one place within its realm. The whole realm is renumbered
 * because new rows all start at sort_order 0, so swapping two values is not enough.
 */
export async function moveSpecimenRow(client: SupabaseClient, id: number, direction: -1 | 1): Promise<ActionState> {
  if (!isId(id) || (direction !== -1 && direction !== 1)) return BAD_DATA;

  const found = await client.from("specimens").select("realm_slug").eq("id", id);
  if (found.error) return databaseError(found.error);
  if (!found.data?.length) return { message: "Specimen tidak ditemukan" };

  const list = await client
    .from("specimens")
    .select("id, sort_order")
    .eq("realm_slug", found.data[0].realm_slug)
    .order("sort_order", { ascending: true })
    .order("id", { ascending: true });
  if (list.error) return databaseError(list.error);

  const rows = [...(list.data as Array<{ id: number; sort_order: number }>)];
  const from = rows.findIndex((row) => row.id === id);
  const to = from + direction;
  if (from < 0 || to < 0 || to >= rows.length) return {};
  [rows[from], rows[to]] = [rows[to], rows[from]];

  for (const [position, row] of rows.entries()) {
    if (row.sort_order === position) continue;
    const update = await client.from("specimens").update({ sort_order: position }).eq("id", row.id).select("id");
    const state = outcome(update, "");
    if (state.message) return state;
  }
  return { message: "Urutan disimpan" };
}
