import { asc } from "drizzle-orm";
import { getDb } from "../index";
import { getSupabaseClient } from "../supabase";
import { atlasAnimals } from "../schema";
import { buildAnimals } from "./index";
import type { Animal } from "./types";

/** Postgres / Supabase first; the bundled list when unreachable or not seeded. */
export async function getAnimals(): Promise<Animal[]> {
  try {
    const db = getDb();
    if (db) {
      const rows = await db.select().from(atlasAnimals).orderBy(asc(atlasAnimals.sortOrder));
      if (rows.length) {
        const pictures = new Map(buildAnimals().map((a) => [a.slug, a.image]));
        return rows.map(({ data }) => ({ ...data, image: data.image ?? pictures.get(data.slug) ?? null }));
      }
    }

    const supabase = getSupabaseClient();
    if (supabase) {
      const { data: rows, error } = await supabase
        .from("atlas_animals")
        .select("data")
        .order("sort_order", { ascending: true });
      if (!error && rows?.length) {
        const pictures = new Map(buildAnimals().map((a) => [a.slug, a.image]));
        return (rows as Array<{ data: Animal }>).map(({ data }) => ({
          ...data,
          image: data.image ?? pictures.get(data.slug) ?? null,
        }));
      }
    }
  } catch {
    // fall through to bundled content
  }
  return buildAnimals();
}
