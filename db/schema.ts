import type { Animal } from "./animals/types";
import type { Lesson } from "./lessons/types";
import type { AtlasCountry, AtlasRegion } from "./atlas/types";
import { index, integer, jsonb, pgTable, serial, text, timestamp, uniqueIndex } from "drizzle-orm/pg-core";

export type SpecimenFact = {
  label: string;
  value: string;
};

export type SpecimenHotspot = {
  id: string;
  label: string;
  latin?: string;
  detail: string;
  position: [number, number, number];
  color: string;
};

export type ModelConfig = {
  primaryColor: string;
  secondaryColor?: string;
  accentColor?: string;
  emissiveColor?: string;
  ringColor?: string;
  hasRings?: boolean;
  ringTilt?: number;
  hasMoon?: boolean;
  moonColor?: string;
  atmosphereColor?: string;
  pattern?:
    | "earth"
    | "mars"
    | "jupiter"
    | "saturn"
    | "neptune"
    | "sun"
    | "mercury"
    | "venus"
    | "uranus"
    | "pluto"
    | "constellation"
    | "leaf"
    | "flower"
    | "root"
    | "stem"
    | "cell"
    | "fern"
    | "pinecone"
    | "moss"
    | "flytrap"
    | "whale"
    | "shark"
    | "octopus"
    | "ray"
    | "turtle"
    | "coral"
    | "kelp"
    | "nautilus"
    | "vent"
    | "jellyfish"
    | "anemone"
    | "owl"
    | "bat"
    | "tarsier"
    | "fox"
    | "snake"
    | "elephant"
    | "tiger"
    | "dragon"
    | "pangolin"
    | "giraffe"
    | "falcon"
    | "frog"
    | "bee"
    | "butterfly"
    | "penguin"
    | "dinoflagellate"
    | "cactus"
    | "firefly"
    | "mushroom"
    | "aurora"
    | "fruit-3d"
    | "vehicle-3d"
    | "glb";
  stars?: Array<{ id: string; x: number; y: number; z: number; size: number; color: string }>;
  edges?: Array<[number, number]>;
  darkStage?: boolean;
  detailRoute?: string;
  imageUrl?: string;
  /** Uploaded .glb file; takes the place of the model built in code. */
  modelUrl?: string;
};

export type Translation = {
  title?: string;
  subtitle?: string;
  description?: string;
  name?: string;
  scientificName?: string;
  systemCategory?: string;
  subGroup?: string;
  deepNote?: string;
  funFact?: string;
  facts?: SpecimenFact[];
  hotspots?: Record<string, { label?: string; detail?: string }>;
};

/** Database text per language; English lives in the row's own columns. */
export type Translations = { id?: Translation };

export const realms = pgTable("realms", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  subtitle: text("subtitle").notNull(),
  description: text("description").notNull(),
  groupName: text("group_name").notNull(),
  iconName: text("icon_name").notNull(),
  accentColor: text("accent_color").notNull(),
  bgTint: text("bg_tint").notNull(),
  routePath: text("route_path").notNull(),
  renderMode: text("render_mode").notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  translations: jsonb("translations").$type<Translations>(),
});

export const specimens = pgTable(
  "specimens",
  {
    id: serial("id").primaryKey(),
    realmSlug: text("realm_slug")
      .notNull()
      .references(() => realms.slug, { onDelete: "cascade" }),
    slug: text("slug").notNull(),
    name: text("name").notNull(),
    scientificName: text("scientific_name").notNull(),
    subtitle: text("subtitle").notNull(),
    systemCategory: text("system_category").notNull(),
    subGroup: text("sub_group").notNull().default("Featured"),
    description: text("description").notNull(),
    accentColor: text("accent_color").notNull(),
    archetype: text("archetype").notNull(),
    modelConfig: jsonb("model_config").$type<ModelConfig>().notNull(),
    facts: jsonb("facts").$type<SpecimenFact[]>().notNull(),
    hotspots: jsonb("hotspots").$type<SpecimenHotspot[]>().notNull(),
    traits: jsonb("traits").$type<string[]>().notNull(),
    deepNote: text("deep_note").notNull(),
    funFact: text("fun_fact").notNull(),
    sortOrder: integer("sort_order").notNull().default(0),
    translations: jsonb("translations").$type<Translations>(),
  },
  (table) => [uniqueIndex("specimens_realm_slug_idx").on(table.realmSlug, table.slug)],
);

export const userBookmarks = pgTable(
  "user_bookmarks",
  {
    id: serial("id").primaryKey(),
    clientId: text("client_id").notNull(),
    realmSlug: text("realm_slug").notNull(),
    specimenSlug: text("specimen_slug").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [uniqueIndex("user_bookmarks_unique_idx").on(table.clientId, table.realmSlug, table.specimenSlug)],
);

export const userNotes = pgTable(
  "user_notes",
  {
    id: serial("id").primaryKey(),
    clientId: text("client_id").notNull(),
    realmSlug: text("realm_slug").notNull(),
    specimenSlug: text("specimen_slug").notNull(),
    content: text("content").notNull().default(""),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [uniqueIndex("user_notes_unique_idx").on(table.clientId, table.realmSlug, table.specimenSlug)],
);

export const atlasRegions = pgTable("atlas_regions", {
  slug: text("slug").primaryKey(),
  kind: text("kind").notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
  data: jsonb("data").$type<AtlasRegion>().notNull(),
});

export const atlasCountries = pgTable(
  "atlas_countries",
  {
    code: text("code").primaryKey(),
    regionSlug: text("region_slug")
      .notNull()
      .references(() => atlasRegions.slug, { onDelete: "cascade" }),
    sortOrder: integer("sort_order").notNull().default(0),
    data: jsonb("data").$type<AtlasCountry>().notNull(),
  },
  (table) => [index("atlas_countries_region_slug_idx").on(table.regionSlug)],
);

export const atlasAnimals = pgTable("atlas_animals", {
  slug: text("slug").primaryKey(),
  sortOrder: integer("sort_order").notNull().default(0),
  data: jsonb("data").$type<Animal>().notNull(),
});

export const specimenLessons = pgTable(
  "specimen_lessons",
  {
    id: serial("id").primaryKey(),
    realmSlug: text("realm_slug").notNull(),
    slug: text("slug").notNull(),
    data: jsonb("data").$type<Lesson>().notNull(),
  },
  (table) => [uniqueIndex("specimen_lessons_realm_slug_idx").on(table.realmSlug, table.slug)],
);

export type RealmRow = typeof realms.$inferSelect;
export type SpecimenRow = typeof specimens.$inferSelect;
