import { asc, eq } from "drizzle-orm";
import { getDb } from "./index";
import { getSupabaseClient } from "./supabase";
import { realms, specimens, type ModelConfig, type RealmRow, type SpecimenFact, type SpecimenHotspot, type SpecimenRow } from "./schema";
import { SEED_REALMS, SEED_SPECIMENS } from "./seed-data";

import { animalSlug } from "./animals";

type SupabaseRealmRow = {
  id: number;
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  group_name: string;
  icon_name: string;
  accent_color: string;
  bg_tint: string;
  route_path: string;
  render_mode: string;
  sort_order: number;
  created_at: string;
};

type SupabaseSpecimenRow = {
  id: number;
  realm_slug: string;
  slug: string;
  name: string;
  scientific_name: string;
  subtitle: string;
  system_category: string;
  sub_group: string;
  description: string;
  accent_color: string;
  archetype: string;
  model_config: ModelConfig;
  facts: SpecimenFact[];
  hotspots: SpecimenHotspot[];
  traits: string[];
  deep_note: string;
  fun_fact: string;
  sort_order: number;
};

function mapSupabaseRealm(r: SupabaseRealmRow): RealmRow {
  return {
    id: r.id,
    slug: r.slug,
    title: r.title,
    subtitle: r.subtitle,
    description: r.description,
    groupName: r.group_name,
    iconName: r.icon_name,
    accentColor: r.accent_color,
    bgTint: r.bg_tint,
    routePath: r.route_path,
    renderMode: r.render_mode,
    sortOrder: r.sort_order,
    createdAt: new Date(r.created_at),
  };
}

function mapSupabaseSpecimen(s: SupabaseSpecimenRow): SpecimenRow {
  return {
    id: s.id,
    realmSlug: s.realm_slug,
    slug: s.slug,
    name: s.name,
    scientificName: s.scientific_name,
    subtitle: s.subtitle,
    systemCategory: s.system_category,
    subGroup: s.sub_group,
    description: s.description,
    accentColor: s.accent_color,
    archetype: s.archetype,
    modelConfig: s.model_config,
    facts: s.facts,
    hotspots: s.hotspots,
    traits: s.traits,
    deepNote: s.deep_note,
    funFact: s.fun_fact,
    sortOrder: s.sort_order,
  };
}

// Resolve bundled artwork even when Postgres is offline or predates the images.
const studioScenes = new Set([
  "african-elephant",
  "aurora-borealis",
  "barn-owl",
  "bengal-tiger",
  "bioluminescent-bay",
  "blue-whale",
  "chambered-nautilus",
  "coral-reef",
  "emperor-penguin",
  "fennec-fox",
  "ghost-fungus",
  "giant-kelp",
  "giant-pacific-octopus",
  "great-white-shark",
  "honeybee",
  "horseshoe-bat",
  "komodo-dragon",
  "mangrove-roots",
  "manta-ray",
  "night-water-lily",
  "peregrine-falcon",
  "philippine-tarsier",
  "poison-dart-frog",
  "queen-of-night",
  "sunda-pangolin",
]);

function withArtwork(row: SpecimenRow): SpecimenRow {
  const { realmSlug, slug, modelConfig } = row;
  if (realmSlug === "anatomy" || realmSlug === "seeds") return row;
  if (modelConfig.imageUrl && !modelConfig.imageUrl.startsWith("data:")) return row;
  if (realmSlug === "fruits" || realmSlug === "vehicles") {
    return { ...row, modelConfig: { ...modelConfig, imageUrl: `/worlds/${realmSlug}/${slug}.svg` } };
  }
  const imageUrl = ["plants", "planets", "astrology"].includes(realmSlug) || studioScenes.has(slug)
    ? `/worlds/${realmSlug}/${slug}.jpg`
    : `/animals/${animalSlug(row.scientificName)}.jpg`;
  return { ...row, modelConfig: { ...modelConfig, imageUrl } };
}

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
    specimens: items.map((s, i) => withArtwork({ id: i + 1, ...s })),
    source: "fallback",
  };
}

function mergeMissingSeedPreviews(
  realmSlug: string,
  previews: RealmOverview["specimenPreviews"],
): RealmOverview["specimenPreviews"] {
  const existing = new Set(previews.map((p) => p.slug));
  const missing = SEED_SPECIMENS.filter((s) => s.realmSlug === realmSlug && !existing.has(s.slug)).map((s) => ({
    slug: s.slug,
    name: s.name,
    scientificName: s.scientificName,
    systemCategory: s.systemCategory,
    subGroup: s.subGroup,
  }));
  return missing.length ? [...previews, ...missing] : previews;
}

function mergeMissingSeedSpecimens(slug: string, rows: SpecimenRow[]): SpecimenRow[] {
  const existing = new Set(rows.map((r) => r.slug));
  const missing = SEED_SPECIMENS.filter((s) => s.realmSlug === slug && !existing.has(s.slug)).map((s, idx) =>
    withArtwork({ id: 9000 + idx, ...s }),
  );
  if (!missing.length) return rows;
  return [...rows, ...missing].sort((a, b) => a.sortOrder - b.sortOrder);
}

export async function getRealmsOverview(): Promise<{ realms: RealmOverview[]; source: "postgres" | "fallback" }> {
  try {
    const db = getDb();
    if (db) {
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

      if (realmRows.length) {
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
            const previews = mergeMissingSeedPreviews(r.slug, byRealm.get(r.slug) ?? []);
            return {
              ...r,
              specimenCount: previews.length,
              specimenPreviews: previews,
            };
          }),
          source: "postgres",
        };
      }
    }

    const supabase = getSupabaseClient();
    if (supabase) {
      const [realmRes, specimenRes] = await Promise.all([
        supabase.from("realms").select("*").order("sort_order", { ascending: true }),
        supabase
          .from("specimens")
          .select("realm_slug, slug, name, scientific_name, system_category, sub_group, sort_order")
          .order("sort_order", { ascending: true }),
      ]);

      if (!realmRes.error && !specimenRes.error && realmRes.data?.length) {
        const byRealm = new Map<string, RealmOverview["specimenPreviews"]>();
        for (const s of specimenRes.data as Array<{
          realm_slug: string;
          slug: string;
          name: string;
          scientific_name: string;
          system_category: string;
          sub_group: string;
        }>) {
          const list = byRealm.get(s.realm_slug) ?? [];
          list.push({
            slug: s.slug,
            name: s.name,
            scientificName: s.scientific_name,
            systemCategory: s.system_category,
            subGroup: s.sub_group,
          });
          byRealm.set(s.realm_slug, list);
        }

        return {
          realms: (realmRes.data as SupabaseRealmRow[]).map((r) => {
            const mapped = mapSupabaseRealm(r);
            const previews = mergeMissingSeedPreviews(mapped.slug, byRealm.get(mapped.slug) ?? []);
            return {
              ...mapped,
              specimenCount: previews.length,
              specimenPreviews: previews,
            };
          }),
          source: "postgres",
        };
      }
    }

    return { realms: fallbackOverview(), source: "fallback" };
  } catch {
    return { realms: fallbackOverview(), source: "fallback" };
  }
}

export async function getRealmWithSpecimens(slug: string): Promise<RealmWithSpecimens | null> {
  try {
    const db = getDb();
    if (db) {
      const [realmRow] = await db.select().from(realms).where(eq(realms.slug, slug)).limit(1);
      if (realmRow) {
        const specimenRows = await db
          .select()
          .from(specimens)
          .where(eq(specimens.realmSlug, slug))
          .orderBy(asc(specimens.sortOrder));

        if (specimenRows.length) {
          return {
            realm: realmRow,
            specimens: mergeMissingSeedSpecimens(slug, specimenRows.map(withArtwork)),
            source: "postgres",
          };
        }
      }
    }

    const supabase = getSupabaseClient();
    if (supabase) {
      const [realmRes, specimenRes] = await Promise.all([
        supabase.from("realms").select("*").eq("slug", slug).maybeSingle(),
        supabase.from("specimens").select("*").eq("realm_slug", slug).order("sort_order", { ascending: true }),
      ]);

      if (!realmRes.error && !specimenRes.error && realmRes.data && specimenRes.data?.length) {
        return {
          realm: mapSupabaseRealm(realmRes.data as SupabaseRealmRow),
          specimens: mergeMissingSeedSpecimens(
            slug,
            (specimenRes.data as SupabaseSpecimenRow[]).map((row) => withArtwork(mapSupabaseSpecimen(row))),
          ),
          source: "postgres",
        };
      }
    }

    return fallbackRealm(slug);
  } catch {
    return fallbackRealm(slug);
  }
}
