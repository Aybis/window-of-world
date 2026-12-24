import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { SEED_REALMS } from "../db/seed-data.ts";
import { getRealmWithSpecimens } from "../db/queries.ts";
import { indonesianSpecimen } from "../app/i18n/specimens.ts";
import { isAnimal, parseAnimal } from "../app/lib/three/animalModels.ts";
import { Box3, Vector3 } from "three";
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
// A boundary edge with no opposing triangle leaves a visible hole when rotating.
function checkAnimalSurface(geometry, slug) {
  const { position, normal, color, uv } = geometry.attributes;
  assert.equal(normal.count, position.count, slug);
  assert.equal(color.count, position.count, slug);
  if (uv) {
    assert.equal(uv.count, position.count, slug);
    assert.ok(uv.array.every(Number.isFinite), slug);
  }
  const indices = geometry.index.array;
  const edges = new Set();
  for (let i = 0; i < indices.length; i += 3) {
    for (let j = 0; j < 3; j++) {
      const a = indices[i + j];
      const b = indices[i + (j + 1) % 3];
      const key = Math.min(a, b) * position.count + Math.max(a, b);
      if (!edges.delete(key)) edges.add(key);
    }
  }
  assert.equal(edges.size, 0, slug + " has open edges");
}

test("Bundled art, 3D landmarks and audio cover the animal catalogue", async () => {
  const animals = items.filter(isAnimal);
  for (const s of items) {
    assert.ok(existsSync("public" + s.modelConfig.imageUrl), s.slug);
    if (!isAnimal(s)) continue;
    const file = readFileSync("public/models/animals/" + s.slug + ".glb");
    const { group, spots: points } = await parseAnimal(s, Uint8Array.from(file).buffer);
    group.rotation.y = 0;
    const size = new Box3().setFromObject(group, true).getSize(new Vector3()).toArray();
    assert.ok(size.every((v) => v > 0.1) && Math.abs(Math.max(...size) - 3.05) < 0.01, s.slug);
    const mesh = group.getObjectByProperty("isMesh", true);
    assert.ok(mesh.geometry.attributes.position.count > 1000 && mesh.geometry.attributes.color, s.slug);
    assert.equal(mesh.geometry.attributes.color.itemSize, 4, s.slug);
    checkAnimalSurface(mesh.geometry, s.slug);
    for (const node of ["camera", "uvScale", "uvOffset"]) assert.ok(group.getObjectByName(node), s.slug);
    assert.equal(points.length, s.hotspots.length, s.slug);
    assert.ok(points.flat().every(Number.isFinite), s.slug);
  }
  for (const [slug, credit] of Object.entries(credits)) {
    assert.ok(
      animals.some((s) => s.slug === slug),
      slug,
    );
    assert.ok(credit.page && (credit.license || credit.stream), slug);
    if (credit.stream) {
      const hosts = {
        walrus: "www.fisheries.noaa.gov",
        "weddell-seal": "www.fisheries.noaa.gov",
        platypus: "nre.tas.gov.au",
        "nile-crocodile": "exploresound.org",
        "aye-aye": "resourcespace.naturalis.nl",
      };
      const url = new URL(credit.stream);
      assert.equal(url.protocol, "https:");
      assert.equal(url.host, hosts[slug], slug);
      assert.match(url.pathname, /\.(mp3|wav)$/);
      if (url.host === "www.fisheries.noaa.gov") assert.ok(url.pathname.startsWith("/s3/"));
      assert.ok(credit.by && credit.provider, slug);
      continue;
    }
    if (credit.license.startsWith("CC BY")) assert.ok(credit.by && credit.link, slug);
    if (credit.name.startsWith("TSA:")) {
      const source = new URL(credit.page);
      assert.equal(source.hostname, "suche.tierstimmenarchiv.de");
      assert.equal(source.searchParams.get("unique_identifier"), credit.name);
      assert.ok(credit.caption.id && credit.caption.en, slug);
      assert.equal(credit.original, true, slug);
    }
    const audio = readFileSync("public/calls/" + slug + "." + (credit.extension ?? "mp3"));
    assert.ok(audio.length > 4000, slug);
    assert.ok(
      ["RIFF", "ID3"].some((h) => audio.subarray(0, h.length).toString() === h) || audio[0] === 0xff,
      slug,
    );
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

test("Planet surface maps and extra layers are available offline", () => {
  const files = [
    "sun",
    "mercury",
    "venus_atmosphere",
    "earth_daymap",
    "earth_clouds",
    "moon",
    "mars",
    "jupiter",
    "saturn",
    "uranus",
    "neptune",
    "pluto",
  ].map((s) => s + ".jpg");
  for (const name of [...files, "saturn_ring_alpha.png"])
    assert.ok(readFileSync("public/worlds/planets/maps/" + name).length > 10000, name);
});
