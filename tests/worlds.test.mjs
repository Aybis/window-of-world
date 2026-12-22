import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { SEED_REALMS } from "../db/seed-data.ts";
import { getRealmWithSpecimens } from "../db/queries.ts";
import { indonesianSpecimen } from "../app/i18n/specimens.ts";
import { isAnimal, animalModel } from "../app/lib/three/animalModels.ts";
import { landmarks } from "../app/lib/three/animalLandmarks.ts";
import { soundProfile } from "../app/lib/animalAudio.ts";

const credits = JSON.parse(readFileSync("public/calls/credits.json", "utf8"));
const realms = await Promise.all(
  SEED_REALMS.filter((x) => !["anatomy", "seeds"].includes(x.slug)).map((r) => getRealmWithSpecimens(r.slug)),
);
const items = realms.flatMap((r) => r.specimens);
test("Indonesian entries include localized educational copy and preserve hotspot IDs", () => {
  for (const s of items) {
    const id = indonesianSpecimen(s);
    for (const key of ["description", "deepNote", "funFact", "systemCategory"]) {
      assert.ok(id[key], s.slug);
      assert.notEqual(id[key], s[key], s.slug + " " + key);
    }
    assert.ok(id.facts.length >= 4, s.slug);
    for (const f of id.facts) assert.ok(f.label && f.value, s.slug);
    assert.deepEqual(
      id.hotspots.map((h) => h.id),
      s.hotspots.map((h) => h.id),
    );
    id.hotspots.forEach((h, i) => {
      assert.ok(h.label && h.detail, s.slug);
      assert.notEqual(h.detail, s.hotspots[i].detail, s.slug);
    });
    assert.deepEqual(
      id.traits,
      id.hotspots.map((h) => h.label),
    );
  }
});
test("Bundled art, 3D landmarks and audio cover the animal catalogue", async () => {
  const animals = items.filter(isAnimal);
  for (const s of items) {
    assert.ok(existsSync("public" + s.modelConfig.imageUrl), s.slug);
    if (!isAnimal(s)) continue;
    const points = landmarks[s.slug] ?? (await animalModel(s)).spots;
    assert.equal(points.length, s.hotspots.length, s.slug);
    assert.ok(points.flat().every(Number.isFinite), s.slug);
    if (!credits[s.slug]) assert.ok(soundProfile(s), s.slug);
  }
  for (const [slug, credit] of Object.entries(credits)) {
    assert.ok(
      animals.some((s) => s.slug === slug),
      slug,
    );
    assert.ok(credit.page && credit.license, slug);
    if (credit.license.startsWith("CC BY")) assert.ok(credit.by && credit.link, slug);
    assert.ok(existsSync("public/calls/" + slug + ".mp3"), slug);
  }
  console.log(
    items.length,
    "entries,",
    animals.length,
    "animal pages,",
    Object.keys(credits).length,
    "recordings",
  );
});
