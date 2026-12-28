import { test } from "node:test";
import assert from "node:assert/strict";
import { parseRealm, parseSpecimen } from "../app/admin/lib/validate.ts";
import { SEED_REALMS, SEED_SPECIMENS } from "../db/seed-data.ts";

const realm = (over = {}) => ({ ...SEED_REALMS[2], ...over });
const specimen = (over = {}) => ({ ...structuredClone(SEED_SPECIMENS.find((s) => s.slug === "leaf-section")), ...over });
const errorsOf = (result) => {
  assert.equal(result.ok, false);
  return result.errors;
};
const valueOf = (result) => {
  assert.deepEqual(result.errors, undefined);
  return result.value;
};
const spot = (over = {}) => ({ id: "a", label: "A", detail: "d", position: [0, 0, 0], color: "#fff", ...over });

test("empty required text is rejected under its field name", () => {
  assert.ok(errorsOf(parseSpecimen(specimen({ name: "  " }))).name);
  assert.ok(errorsOf(parseRealm(realm({ title: "" }))).title);
  assert.ok(errorsOf(parseRealm(null)).slug);
  assert.ok(errorsOf(parseSpecimen("x")).name);
});

test("slug allows only a-z, 0-9 and dashes", () => {
  assert.ok(errorsOf(parseSpecimen(specimen({ slug: "Jet Baru" }))).slug);
  assert.ok(errorsOf(parseRealm(realm({ slug: "Jet Baru" }))).slug);
});

test("imageUrl is required, except for anatomy and seeds", () => {
  const modelConfig = { primaryColor: "#fff", imageUrl: "" };
  assert.ok(errorsOf(parseSpecimen(specimen({ modelConfig }))).imageUrl);
  for (const realmSlug of ["anatomy", "seeds"]) {
    const value = valueOf(parseSpecimen(specimen({ realmSlug, modelConfig })));
    assert.equal("imageUrl" in value.modelConfig, false);
  }
});

test("bad hotspots are rejected", () => {
  for (const hotspots of [
    [spot({ position: ["1", "x", "0"] })],
    [spot({ position: ["1", "", "0"] })],
    [spot({ position: [1, 2] })],
    [spot(), spot()],
    [spot({ label: "" })],
    "x",
  ]) {
    assert.ok(errorsOf(parseSpecimen(specimen({ hotspots }))).hotspots, JSON.stringify(hotspots));
  }
});

test("valid input round-trips, numbers converted and unknown keys dropped", () => {
  const value = valueOf(
    parseSpecimen(
      specimen({
        id: 7,
        extra: true,
        sortOrder: "3",
        hotspots: [spot({ position: ["1", "-0.5", "0"], junk: 1 })],
        facts: [{ label: "L", value: "V", junk: 1 }, { label: "", value: " " }],
        traits: ["x", " "],
      }),
    ),
  );
  assert.equal("id" in value, false);
  assert.equal("extra" in value, false);
  assert.equal(value.sortOrder, 3);
  assert.deepEqual(value.hotspots, [spot({ position: [1, -0.5, 0] })]);
  assert.deepEqual(value.facts, [{ label: "L", value: "V" }]);
  assert.deepEqual(value.traits, ["x"]);
  assert.equal(value.translations, null);

  const r = valueOf(parseRealm(realm({ id: 1, createdAt: "now", sortOrder: "4" })));
  assert.deepEqual(r, { ...SEED_REALMS[2], sortOrder: 4, translations: null });
});

test("half-filled rows, bad sort order and bad render mode are rejected", () => {
  assert.ok(errorsOf(parseSpecimen(specimen({ facts: [{ label: "L", value: "" }] }))).facts);
  assert.ok(errorsOf(parseSpecimen(specimen({ facts: undefined }))).facts);
  assert.ok(errorsOf(parseSpecimen(specimen({ traits: undefined }))).traits);
  assert.ok(errorsOf(parseSpecimen(specimen({ sortOrder: "1.5" }))).sortOrder);
  assert.ok(errorsOf(parseRealm(realm({ renderMode: "flat" }))).renderMode);
});

test("modelConfig keys the form does not show are preserved", () => {
  const modelConfig = { imageUrl: "/a.jpg", pattern: "leaf", hasRings: true, ringTilt: 0.4, modelUrl: "" };
  const value = valueOf(parseSpecimen(specimen({ modelConfig, accentColor: "#123456" })));
  assert.deepEqual(value.modelConfig, {
    imageUrl: "/a.jpg",
    pattern: "leaf",
    hasRings: true,
    ringTilt: 0.4,
    primaryColor: "#123456",
  });
});

test("translations.id keeps its shape and drops unknown keys and blank text", () => {
  const translations = {
    en: { name: "no" },
    id: {
      name: "Daun",
      subtitle: " ",
      junk: "x",
      facts: [{ label: "Berat", value: "", junk: 1 }, { label: "", value: "" }],
      hotspots: { a: { label: "Kulit", detail: "", junk: 1 }, b: { label: "" } },
    },
  };
  assert.deepEqual(valueOf(parseSpecimen(specimen({ translations }))).translations, {
    id: { name: "Daun", facts: [{ label: "Berat", value: "" }, { label: "", value: "" }], hotspots: { a: { label: "Kulit" } } },
  });
  assert.deepEqual(valueOf(parseRealm(realm({ translations: { id: { title: "Tumbuhan" } } }))).translations, {
    id: { title: "Tumbuhan" },
  });
  assert.equal(valueOf(parseSpecimen(specimen({ translations: { id: { name: "" } } }))).translations, null);
  assert.ok(errorsOf(parseSpecimen(specimen({ translations: { id: "x" } }))).translations);
});

test("a partly translated fact list keeps every row, so the page falls back", () => {
  const facts = [{ label: "Berat", value: "1 kg" }, { label: "", value: "" }];
  const id = (rows) => valueOf(parseSpecimen(specimen({ translations: { id: { facts: rows } } }))).translations;
  assert.deepEqual(id(facts), { id: { facts } });
  assert.equal(id([{ label: " ", value: "" }, {}]), null);
});

test("routePath must be a site path", () => {
  for (const routePath of ["https://x.com", "//x.com", "javascript:alert(1)", "world", "/World", "/a b"]) {
    assert.ok(errorsOf(parseRealm(realm({ routePath }))).routePath, routePath);
  }
  valueOf(parseRealm(realm({ routePath: "/world/night-life" })));
});

test("image and model URLs are limited to safe forms", () => {
  const config = (over) => specimen({ modelConfig: { primaryColor: "#fff", imageUrl: "/a.jpg", ...over } });
  for (const url of ["//x.com/a", "/\\x.com/a", "http://x.com/a", "javascript:alert(1)", "a.jpg", "data:text/html,x", 5]) {
    assert.ok(errorsOf(parseSpecimen(config({ imageUrl: url }))).imageUrl, String(url));
    assert.ok(errorsOf(parseSpecimen(config({ modelUrl: url }))).modelUrl, String(url));
  }
  for (const url of ["/a.jpg", "https://x.com/a.jpg", "data:image/png;base64,AA=="]) {
    valueOf(parseSpecimen(config({ imageUrl: url })));
  }
  valueOf(parseSpecimen(config({ modelUrl: "https://x.com/a.glb" })));
  assert.ok(errorsOf(parseSpecimen(config({ modelUrl: "data:image/png;base64,AA==" }))).modelUrl);
});

test("a missing or non-object modelConfig is an error", () => {
  for (const modelConfig of [undefined, null, "x", []]) {
    assert.ok(errorsOf(parseSpecimen(specimen({ modelConfig }))).modelConfig, String(modelConfig));
  }
});

test("every seed realm and every seed specimen with an image passes", () => {
  for (const r of SEED_REALMS) valueOf(parseRealm(r));
  const checked = SEED_SPECIMENS.filter(
    (s) => ["anatomy", "seeds"].includes(s.realmSlug) || s.modelConfig.imageUrl,
  );
  assert.ok(checked.length > 17);
  for (const s of checked) {
    const result = parseSpecimen(s);
    assert.equal(result.ok, true, `${s.realmSlug}/${s.slug} ${JSON.stringify(result.errors)}`);
  }
});

test("hotspot messages use the field's on-screen name, Kode", () => {
  const messageFor = (hotspots) => errorsOf(parseSpecimen(specimen({ hotspots }))).hotspots;
  assert.equal(messageFor([spot({ id: "" })]), "Hotspot 1: Kode, label, keterangan, dan warna wajib diisi");
  assert.equal(messageFor([spot(), spot()]), 'Hotspot 2: Kode "a" sudah dipakai');
});
