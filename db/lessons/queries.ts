import { and, eq } from "drizzle-orm";
import { getDb } from "../index";
import { specimenLessons } from "../schema";
import { buildLessons } from "./index";
import type { Lesson } from "./types";

/** Postgres first, bundled content when the database is absent or unseeded. */
export async function getLesson(realmSlug: string, slug: string): Promise<Lesson | null> {
  try {
    const db = getDb();
    if (db) {
      const [row] = await db
        .select()
        .from(specimenLessons)
        .where(and(eq(specimenLessons.realmSlug, realmSlug), eq(specimenLessons.slug, slug)))
        .limit(1);
      if (row) return row.data;
    }
  } catch {
    // fall through to bundled content
  }
  return buildLessons().find((l) => l.realmSlug === realmSlug && l.slug === slug)?.data ?? null;
}
