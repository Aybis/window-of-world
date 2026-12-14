import { asc, eq } from "drizzle-orm";
import { getDb } from "../index";
import { atlasCountries, atlasRegions } from "../schema";
import { buildAtlasCountries } from "./countries";
import { ATLAS_REGIONS } from "./regions";
import type { AtlasCountry, AtlasRegion } from "./types";

/**
 * Atlas reads. Postgres is the source when it is reachable and seeded; otherwise
 * the bundled content is served so the atlas still works.
 */
export async function getAtlasRegions(): Promise<AtlasRegion[]> {
  try {
    const db = getDb();
    if (db) {
      const rows = await db.select().from(atlasRegions).orderBy(asc(atlasRegions.sortOrder));
      if (rows.length) return rows.map((r) => r.data);
    }
  } catch {
    // fall through to bundled content
  }
  return ATLAS_REGIONS;
}

export async function getAtlasCountries(): Promise<AtlasCountry[]> {
  try {
    const db = getDb();
    if (db) {
      const rows = await db.select().from(atlasCountries).orderBy(asc(atlasCountries.sortOrder));
      if (rows.length) return rows.map((r) => r.data);
    }
  } catch {
    // fall through to bundled content
  }
  return buildAtlasCountries();
}

export async function getAtlasCountry(code: string): Promise<AtlasCountry | null> {
  const key = code.toUpperCase();
  try {
    const db = getDb();
    if (db) {
      const [row] = await db.select().from(atlasCountries).where(eq(atlasCountries.code, key)).limit(1);
      if (row) return row.data;
    }
  } catch {
    // fall through to bundled content
  }
  return buildAtlasCountries().find((c) => c.code === key) ?? null;
}
