import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  countTraitMarkers,
  factsProblem,
  newSpecimenForm,
  realmPayload,
  realmToForm,
  specimenPayload,
  specimenToForm,
} from "../app/admin/lib/form.ts";
import { parseRealm, parseSpecimen } from "../app/admin/lib/validate.ts";
import { withArtwork } from "../db/queries.ts";
import { SEED_REALMS, SEED_SPECIMENS } from "../db/seed-data.ts";

const row = {
  id: 7,
  realmSlug: "plants",
  slug: "oak",
  name: "Oak",
  scientificName: "Quercus",
  subtitle: "A tree",
  systemCategory: "Trees",
  subGroup: "Broadleaf",
  description: "Tall.",
  accentColor: "#123456",
  archetype: "tree",
  modelConfig: { primaryColor: "#222222", hasMoon: true, pattern: "leaf", imageUrl: "/oak.jpg" },
  facts: [{ label: "Age", value: "200" }],
  hotspots: [{ id: "bark", label: "Bark", latin: "Cortex", detail: "Rough.", position: [0, 1.5, -2], color: "#000000" }],
  traits: ["Tall"],
  deepNote: "Deep.",
  funFact: "Fun.",
  sortOrder: 4,
  translations: {
    id: {
      name: "Ek",
      deepNote: "Dalam.",
      facts: [{ label: "Umur", value: "200" }],
      hotspots: { bark: { label: "Kulit" } },
    },
  },
};

test("saving an untouched specimen keeps every column", () => {
  const result = parseSpecimen(specimenPayload(specimenToForm(row)));
  assert.deepEqual(result.errors, undefined);
  const { id, ...expected } = row;
  assert.deepEqual(result.value, expected);
  assert.equal(specimenPayload(specimenToForm(row)).id, 7);
});

test("fact rows blank in both languages are not sent; translations stay aligned", () => {
  const form = specimenToForm(row);
  form.facts.push({ label: " ", value: "", idLabel: "", idValue: "" });
  form.facts.push({ label: "Height", value: "20 m", idLabel: "", idValue: "" });
  const payload = specimenPayload(form);
  assert.equal(payload.facts.length, 2);
  assert.deepEqual(payload.translations.id.facts, [{ label: "Umur", value: "200" }, { label: "", value: "" }]);
  assert.equal(factsProblem(form), null);
  form.facts.push({ label: "", value: "", idLabel: "Tinggi", idValue: "20 m" });
  assert.match(factsProblem(form), /Fakta 4/);
});

test("a renamed hotspot id takes its translation along", () => {
  const form = specimenToForm(row);
  form.hotspots[0].id = "kulit";
  assert.deepEqual(specimenPayload(form).translations.id.hotspots, { kulit: { label: "Kulit", detail: "" } });
});

test("a new specimen has no id and takes the realm's defaults", () => {
  const form = newSpecimenForm("plants", { sortOrder: 9, archetype: "tree", accentColor: "#abcdef" });
  Object.assign(form, { slug: "elm", name: "Elm", scientificName: "Ulmus", subtitle: "s", systemCategory: "c", description: "d" });
  form.modelConfig.imageUrl = "/elm.jpg";
  const payload = specimenPayload(form);
  assert.equal(payload.id, undefined);
  const result = parseSpecimen(payload);
  assert.equal(result.value.sortOrder, 9);
  assert.equal(result.value.translations, null);
  assert.equal(result.value.modelConfig.primaryColor, "#abcdef");
});

test("every bundled specimen and realm can be saved as loaded", () => {
  for (const [i, s] of SEED_SPECIMENS.entries()) {
    const loaded = specimenToForm(withArtwork({ id: i + 1, ...s, translations: null }));
    assert.deepEqual(parseSpecimen(specimenPayload(loaded)).errors, undefined, s.slug);
  }
  for (const [i, r] of SEED_REALMS.entries()) {
    const loaded = realmToForm({ id: i + 1, ...r, createdAt: new Date(), translations: null });
    assert.deepEqual(parseRealm(realmPayload(loaded)).errors, undefined, r.slug);
  }
});

test("saving a realm keeps its id, order and translations", () => {
  const realm = { id: 3, ...SEED_REALMS[0], sortOrder: 5, createdAt: new Date(), translations: { id: { title: "Judul" } } };
  const payload = realmPayload(realmToForm(realm));
  assert.equal(payload.id, 3);
  const result = parseRealm(payload);
  assert.equal(result.value.sortOrder, 5);
  assert.deepEqual(result.value.translations, { id: { title: "Judul" } });
});

test("trait markers are counted in a bundled animal model", () => {
  const file = Uint8Array.from(readFileSync("public/models/animals/cheetah.glb")).buffer;
  const cheetah = SEED_SPECIMENS.find((s) => s.slug === "cheetah");
  assert.equal(countTraitMarkers(file), cheetah.hotspots.length);
  assert.equal(countTraitMarkers(new ArrayBuffer(4)), null);
});
