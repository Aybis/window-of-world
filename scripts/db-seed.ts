import { existsSync, readFileSync } from "node:fs";
import { sql } from "drizzle-orm";
import { getDb } from "../db";
import { realms, specimens } from "../db/schema";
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

  for (const specimen of SEED_SPECIMENS) {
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

  console.log(`Seeded ${SEED_REALMS.length} realms and ${SEED_SPECIMENS.length} specimens.`);
  process.exit(0);
}

main().catch((error) => {
  console.error("Failed to seed database:", error);
  process.exit(1);
});
