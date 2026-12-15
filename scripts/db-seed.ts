import { existsSync, readFileSync } from "node:fs";
import { sql } from "drizzle-orm";
import { getDb } from "../db";
import { atlasAnimals, atlasCountries, atlasRegions, realms, specimenLessons, specimens } from "../db/schema";
import { animalSlug, buildAnimals } from "../db/animals";
import { buildLessons } from "../db/lessons";
import { buildAtlasCountries } from "../db/atlas/countries";
import { ATLAS_REGIONS } from "../db/atlas/regions";
import { SEED_REALMS, SEED_SPECIMENS } from "../db/seed-data";

function loadEnvLocal() {
  if (!existsSync(".env.local")) return;
  for (const rawLine of readFileSync(".env.local", "utf8").split("\n")) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#") || !line.includes("=")) continue;
    const eqIndex = line.indexOf("=");
    const key = line.slice(0, eqIndex).trim();
    const value = line.slice(eqIndex + 1).trim().replace(/^["']|["']$/g, "");
    process.env[key] ??= value;
  }
}

/** A picture dropped in public/animals/<scientific-name>.jpg (or png, webp). */
function pictureFor(slug: string): string | null {
  const ext = ["jpg", "png", "webp"].find((e) => existsSync(`public/animals/${slug}.${e}`));
  return ext ? `/animals/${slug}.${ext}` : null;
}

/** A picture dropped in public/worlds/<realm>/<slug>.jpg (or png, webp). */
function worldPictureFor(realmSlug: string, slug: string): string | null {
  const ext = ["jpg", "png", "webp"].find((e) => existsSync(`public/worlds/${realmSlug}/${slug}.${e}`));
  return ext ? `/worlds/${realmSlug}/${slug}.${ext}` : null;
}

const ANIMAL_REALMS = ["animals", "ground-animals", "sea-animals", "sea-life", "night-animals", "night-life"];

async function main() {
  loadEnvLocal();
  const db = getDb();
  if (!db) throw new Error("DATABASE_URL is missing and fallback failed.");

  for (const realm of SEED_REALMS) {
    await db
      .insert(realms)
      .values(realm)
      .onConflictDoUpdate({
        target: realms.slug,
        set: {
          title: sql`excluded.title`,
          subtitle: sql`excluded.subtitle`,
          description: sql`excluded.description`,
          groupName: sql`excluded.group_name`,
          iconName: sql`excluded.icon_name`,
          accentColor: sql`excluded.accent_color`,
          bgTint: sql`excluded.bg_tint`,
          routePath: sql`excluded.route_path`,
          renderMode: sql`excluded.render_mode`,
          sortOrder: sql`excluded.sort_order`,
        },
      });
  }

  for (const seed of SEED_SPECIMENS) {
    const needsPicture = !seed.modelConfig.imageUrl || seed.modelConfig.imageUrl.startsWith("data:");
    const picture = needsPicture
      ? (worldPictureFor(seed.realmSlug, seed.slug) ??
        (ANIMAL_REALMS.includes(seed.realmSlug) ? pictureFor(animalSlug(seed.scientificName)) : null))
      : null;
    const specimen = picture ? { ...seed, modelConfig: { ...seed.modelConfig, imageUrl: picture } } : seed;
    await db
      .insert(specimens)
      .values(specimen)
      .onConflictDoUpdate({
        target: [specimens.realmSlug, specimens.slug],
        set: {
          name: sql`excluded.name`,
          scientificName: sql`excluded.scientific_name`,
          subtitle: sql`excluded.subtitle`,
          systemCategory: sql`excluded.system_category`,
          subGroup: sql`excluded.sub_group`,
          description: sql`excluded.description`,
          accentColor: sql`excluded.accent_color`,
          archetype: sql`excluded.archetype`,
          modelConfig: sql`excluded.model_config`,
          facts: sql`excluded.facts`,
          hotspots: sql`excluded.hotspots`,
          traits: sql`excluded.traits`,
          deepNote: sql`excluded.deep_note`,
          funFact: sql`excluded.fun_fact`,
          sortOrder: sql`excluded.sort_order`,
        },
      });
  }

  for (const region of ATLAS_REGIONS) {
    const row = { slug: region.slug, kind: region.kind, sortOrder: region.sortOrder, data: region };
    await db.insert(atlasRegions).values(row).onConflictDoUpdate({ target: atlasRegions.slug, set: row });
  }

  const countries = buildAtlasCountries();
  for (const [sortOrder, country] of countries.entries()) {
    const row = { code: country.code, regionSlug: country.regionSlug, sortOrder, data: country };
    await db.insert(atlasCountries).values(row).onConflictDoUpdate({ target: atlasCountries.code, set: row });
  }

  const animals = buildAnimals();
  for (const [sortOrder, animal] of animals.entries()) {
    const data = { ...animal, image: pictureFor(animal.slug) ?? animal.image };
    const row = { slug: animal.slug, sortOrder, data };
    await db.insert(atlasAnimals).values(row).onConflictDoUpdate({ target: atlasAnimals.slug, set: row });
  }
  console.log(`Seeded ${animals.length} animals.`);

  const lessons = buildLessons();
  for (const row of lessons) {
    await db
      .insert(specimenLessons)
      .values(row)
      .onConflictDoUpdate({ target: [specimenLessons.realmSlug, specimenLessons.slug], set: { data: row.data } });
  }

  console.log(`Seeded ${lessons.length} specimen lessons.`);
  console.log(`Seeded ${ATLAS_REGIONS.length} atlas regions and ${countries.length} countries.`);
  console.log(`Seeded ${SEED_REALMS.length} realms and ${SEED_SPECIMENS.length} specimens.`);
  process.exit(0);
}

main().catch((error) => {
  console.error("Failed to seed database:", error);
  process.exit(1);
});
