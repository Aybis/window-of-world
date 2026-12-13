import { asc, eq } from "drizzle-orm";
import { getDb } from "./index";
import { realms, specimens, type RealmRow, type SpecimenRow } from "./schema";
import { SEED_REALMS, SEED_SPECIMENS } from "./seed-data";

export type RealmOverview = RealmRow & {
  specimenCount: number;
  specimenPreviews: Array<{
    slug: string;
    name: string;
    scientificName: string;
    systemCategory: string;
    subGroup: string;
  }>;
};

export type RealmWithSpecimens = {
  realm: RealmRow;
  specimens: SpecimenRow[];
  source: "postgres" | "fallback";
};

function fallbackOverview(): RealmOverview[] {
  return SEED_REALMS.map((r, index) => {
    const items = SEED_SPECIMENS.filter((s) => s.realmSlug === r.slug).sort(
      (a, b) => a.sortOrder - b.sortOrder,
    );
    return {
      id: index + 1,
      ...r,
      createdAt: new Date(),
      specimenCount: items.length,
      specimenPreviews: items.map((s) => ({
        slug: s.slug,
        name: s.name,
        scientificName: s.scientificName,
        systemCategory: s.systemCategory,
        subGroup: s.subGroup,
      })),
    };
  });
}

function fallbackRealm(slug: string): RealmWithSpecimens | null {
  const idx = SEED_REALMS.findIndex((r) => r.slug === slug);
  if (idx === -1) return null;
  const r = SEED_REALMS[idx];
  const items = SEED_SPECIMENS.filter((s) => s.realmSlug === slug).sort(
    (a, b) => a.sortOrder - b.sortOrder,
  );
  return {
    realm: { id: idx + 1, ...r, createdAt: new Date() },
    specimens: items.map((s, i) => ({ id: i + 1, ...s })),
    source: "fallback",
  };
}

export async function getRealmsOverview(): Promise<{ realms: RealmOverview[]; source: "postgres" | "fallback" }> {
  try {
    const db = getDb();
    if (!db) return { realms: fallbackOverview(), source: "fallback" };

    const [realmRows, specimenRows] = await Promise.all([
      db.select().from(realms).orderBy(asc(realms.sortOrder)),
      db
        .select({
          realmSlug: specimens.realmSlug,
          slug: specimens.slug,
          name: specimens.name,
          scientificName: specimens.scientificName,
          systemCategory: specimens.systemCategory,
          subGroup: specimens.subGroup,
          sortOrder: specimens.sortOrder,
        })
        .from(specimens)
        .orderBy(asc(specimens.sortOrder)),
    ]);

    if (!realmRows.length) return { realms: fallbackOverview(), source: "fallback" };

    const byRealm = new Map<string, RealmOverview["specimenPreviews"]>();
    for (const s of specimenRows) {
      const list = byRealm.get(s.realmSlug) ?? [];
      list.push({
        slug: s.slug,
        name: s.name,
        scientificName: s.scientificName,
        systemCategory: s.systemCategory,
        subGroup: s.subGroup,
      });
      byRealm.set(s.realmSlug, list);
    }

    return {
      realms: realmRows.map((r) => {
        const previews = byRealm.get(r.slug) ?? [];
        return {
          ...r,
          specimenCount: previews.length,
          specimenPreviews: previews,
        };
      }),
      source: "postgres",
    };
  } catch {
    return { realms: fallbackOverview(), source: "fallback" };
  }
}

export async function getRealmWithSpecimens(slug: string): Promise<RealmWithSpecimens | null> {
  try {
    const db = getDb();
    if (!db) return fallbackRealm(slug);

    const [realmRow] = await db.select().from(realms).where(eq(realms.slug, slug)).limit(1);
    if (!realmRow) return fallbackRealm(slug);

    const specimenRows = await db
      .select()
      .from(specimens)
      .where(eq(specimens.realmSlug, slug))
      .orderBy(asc(specimens.sortOrder));

    if (!specimenRows.length) return fallbackRealm(slug);
    return { realm: realmRow, specimens: specimenRows, source: "postgres" };
  } catch {
    return fallbackRealm(slug);
  }
}
