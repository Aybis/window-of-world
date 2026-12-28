import { test } from "node:test";
import assert from "node:assert/strict";
import { getRealmsOverview, getRealmWithSpecimens } from "../db/queries.ts";
import { indonesianSpecimen, localizePreview } from "../app/i18n/specimens.ts";
import { localizeRealm, localizeSpecimenName, localizeSpecimenSubtitle } from "../app/i18n/worlds.ts";

delete process.env.DATABASE_URL;
delete process.env.NEXT_PUBLIC_SUPABASE_URL;

const cheetah = (await getRealmWithSpecimens("ground-animals")).specimens.find((s) => s.slug === "cheetah");
const bundled = indonesianSpecimen(cheetah);
const withId = (id, s = cheetah) => ({ ...s, translations: { id } });

test("database name beats the bundled dictionary", () => {
  const s = withId({ name: "Nama Baru", subtitle: "Judul Baru" });
  assert.equal(indonesianSpecimen(s).name, "Nama Baru");
  assert.equal(indonesianSpecimen(s).subtitle, "Judul Baru");
  assert.equal(localizePreview(s).name, "Nama Baru");
  assert.equal(localizeSpecimenName(s.slug, s.name, "id", s.translations), "Nama Baru");
  assert.equal(localizeSpecimenSubtitle(s.slug, s.subtitle, "id", s.translations), "Judul Baru");
});

test("empty strings and empty facts fall back to the bundled text", () => {
  const s = withId({
    name: "",
    subtitle: "  ",
    description: "",
    facts: [],
    hotspots: { [cheetah.hotspots[0].id]: { label: "", detail: "" } },
  });
  assert.deepEqual(indonesianSpecimen(s), { ...bundled, translations: s.translations });
  assert.equal(localizePreview(s).name, cheetah.name);
  assert.equal(localizeSpecimenName(s.slug, s.name, "id", s.translations), "Citah");
  assert.equal(localizeSpecimenSubtitle(s.slug, s.subtitle, "id", s.translations), bundled.subtitle);
  const half = withId({ facts: [{ label: "Berat", value: "" }] });
  assert.deepEqual(indonesianSpecimen(half).facts, bundled.facts);
});

test("a specimen with no bundled entry shows its database translation", () => {
  const spot = cheetah.hotspots[0].id;
  const s = withId(
    { name: "Benda Baru", description: "Uraian", hotspots: { [spot]: { label: "Titik" } } },
    { ...cheetah, slug: "brand-new" },
  );
  const out = indonesianSpecimen(s);
  assert.equal(out.name, "Benda Baru");
  assert.equal(out.description, "Uraian");
  assert.equal(out.deepNote, cheetah.deepNote);
  assert.equal(out.hotspots[0].label, "Titik");
  assert.equal(out.hotspots[0].detail, cheetah.hotspots[0].detail);
  assert.equal(out.traits[0], "Titik");
  assert.equal(localizePreview(s).name, "Benda Baru");
  assert.equal(localizeSpecimenName(s.slug, s.name, "id", s.translations), "Benda Baru");
});

test("a hotspot label override keeps the bundled detail", () => {
  const spot = cheetah.hotspots[0].id;
  const out = indonesianSpecimen(withId({ hotspots: { [spot]: { label: "Label Baru" } } }));
  assert.equal(out.hotspots[0].label, "Label Baru");
  assert.equal(out.hotspots[0].detail, bundled.hotspots[0].detail);
  assert.equal(out.traits[0], "Label Baru");
});

test("English ignores Indonesian translations", () => {
  const t = { id: { name: "Nama Baru", subtitle: "Judul", title: "Judul Dunia" } };
  assert.equal(localizeSpecimenName("cheetah", "Cheetah", "en", t), "Cheetah");
  assert.equal(localizeSpecimenSubtitle("cheetah", "Fast", "en", t), "Fast");
  const realm = { slug: "plants", title: "Plants", subtitle: "s", description: "d", groupName: "g", translations: t };
  assert.equal(localizeRealm(realm, "en").title, "Plants");
});

test("database realm text beats the bundled one, field by field", () => {
  const realm = { slug: "plants", title: "Plants", subtitle: "s", description: "d", groupName: "g" };
  const base = localizeRealm(realm, "id");
  const out = localizeRealm({ ...realm, translations: { id: { title: "Kebun", subtitle: "" } } }, "id");
  assert.equal(out.title, "Kebun");
  assert.equal(out.subtitle, base.subtitle);
  assert.equal(out.description, base.description);
});

const realmRow = {
  id: 1,
  slug: "kosong",
  title: "Kosong",
  subtitle: "s",
  description: "d",
  group_name: "g",
  created_at: "2026-01-01T00:00:00Z",
  translations: null,
};
const preview = {
  realm_slug: "kosong",
  slug: "x",
  name: "X",
  scientific_name: "X",
  system_category: "c",
  sub_group: "g",
  translations: { id: { name: "Eks" } },
};

function stubSupabase(specimenRows, overviewRows = []) {
  process.env.NEXT_PUBLIC_SUPABASE_URL = "http://localhost:1";
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = "stub";
  globalThis.__wowSupabase = {
    from(table) {
      let columns = "";
      const query = {
        select(c) {
          columns = c;
          return query;
        },
        eq: () => query,
        maybeSingle: async () => ({ data: realmRow, error: null }),
        order: async () => {
          if (table === "realms") return { data: [realmRow], error: null };
          if (columns === "*") return { data: specimenRows, error: null };
          // Return only the requested columns, like PostgREST does.
          const keys = columns.split(",").map((k) => k.trim());
          const data = overviewRows.map((row) => Object.fromEntries(keys.map((k) => [k, row[k]])));
          return { data, error: null };
        },
      };
      return query;
    },
  };
}

test("Supabase: an existing realm with no specimens stays empty", async () => {
  stubSupabase([]);
  const data = await getRealmWithSpecimens("kosong");
  assert.equal(data?.realm.title, "Kosong");
  assert.deepEqual(data.specimens, []);
  assert.equal(data.source, "postgres");
});

test("Supabase: overview previews carry translations", async () => {
  stubSupabase([], [preview]);
  const { realms } = await getRealmsOverview();
  assert.deepEqual(realms[0].specimenPreviews[0].translations, preview.translations);
});

test("Postgres: an existing realm with no specimens stays empty, previews carry translations", async () => {
  process.env.DATABASE_URL = "postgres://localhost:1/stub";
  const realm = { slug: "kosong", title: "Kosong" };
  let specimenRows = [];
  globalThis.__wowSql = {};
  globalThis.__wowDb = {
    select(fields) {
      return {
        from() {
          const result = () => {
            if (fields) return specimenRows.map((r) => Object.fromEntries(Object.keys(fields).map((k) => [k, r[k]])));
            return [realm];
          };
          return {
            where: () => ({ limit: async () => [realm], orderBy: async () => specimenRows }),
            orderBy: async () => result(),
          };
        },
      };
    },
  };
  const data = await getRealmWithSpecimens("kosong");
  assert.equal(data?.realm.title, "Kosong");
  assert.deepEqual(data.specimens, []);

  specimenRows = [{ realmSlug: "kosong", slug: "x", translations: { id: { name: "Eks" } } }];
  const { realms } = await getRealmsOverview();
  assert.deepEqual(realms[0].specimenPreviews[0].translations, { id: { name: "Eks" } });
});
