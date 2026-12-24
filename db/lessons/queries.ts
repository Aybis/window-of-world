import { and, eq } from "drizzle-orm";
import { getDb } from "../index";
import { getSupabaseClient } from "../supabase";
import { specimenLessons } from "../schema";
import { buildLessons } from "./index";
import type { Lesson } from "./types";

/** Postgres / Supabase first, bundled content when absent or unseeded. */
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

    const supabase = getSupabaseClient();
    if (supabase) {
      const { data: row, error } = await supabase
        .from("specimen_lessons")
        .select("data")
        .eq("realm_slug", realmSlug)
        .eq("slug", slug)
        .maybeSingle();
      if (!error && row) return (row as { data: Lesson }).data;
    }
  } catch {
    // fall through to bundled content
  }
  return buildLessons().find((l) => l.realmSlug === realmSlug && l.slug === slug)?.data ?? null;
}
