import { asc } from "drizzle-orm";
import { getDb } from "../index";
import { atlasAnimals } from "../schema";
import { buildAnimals } from "./index";
import type { Animal } from "./types";

/** Postgres first; the bundled list when it is unreachable or not seeded. */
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
  } catch {
    // fall through to bundled content
  }
  return buildAnimals();
}
