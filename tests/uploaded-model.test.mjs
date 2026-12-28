import { test } from "node:test";
import assert from "node:assert/strict";
import { Box3, BoxGeometry, Group, Mesh, MeshStandardMaterial, Object3D, Texture, Vector3 } from "three";
import { loadUploadedModel, normalizeModel } from "../app/lib/three/uploadedModel.ts";
import { isInteractive3DSpecimen } from "../app/lib/three/interactiveModels.ts";

const specimen = (over = {}) => ({
  slug: "thing",
  archetype: "plant",
  modelConfig: { primaryColor: "#fff", modelUrl: "https://files.test/thing.glb" },
  hotspots: [
    { id: "a", position: [1, 2, 3] },
    { id: "b", position: [3, 2, 1] },
  ],
  ...over,
});

/** A real .glb: one triangle 10 units wide, plus empties with the given names. */
function glb(names, { mesh = true } = {}) {
  const vertices = Buffer.from(new Float32Array([0, 0, 0, 10, 0, 0, 0, 2, 0]).buffer);
  const nodes = [
    ...(mesh ? [{ name: "body", mesh: 0 }] : []),
    ...names.map((name) => ({ name, translation: [10, 0, 0] })),
  ];
  let json = JSON.stringify({
    asset: { version: "2.0" },
    scene: 0,
    scenes: [{ nodes: nodes.map((_, i) => i) }],
    nodes,
    materials: [{}],
    meshes: [{ primitives: [{ attributes: { POSITION: 0 }, material: 0 }] }],
    buffers: [{ byteLength: vertices.length }],
    bufferViews: [{ buffer: 0, byteLength: vertices.length }],
    accessors: [{ bufferView: 0, componentType: 5126, count: 3, type: "VEC3", min: [0, 0, 0], max: [10, 2, 0] }],
  });
  json = json.padEnd(Math.ceil(json.length / 4) * 4, " ");
  const header = (a, b) => {
    const out = Buffer.alloc(8);
    out.writeUInt32LE(a, 0);
    out.writeUInt32LE(b, 4);
    return out;
  };
  const length = 12 + 8 + json.length + 8 + vertices.length;
  return Buffer.concat([
    Buffer.from("glTF"),
    header(2, length),
    header(json.length, 0x4e4f534a),
    Buffer.from(json),
    header(vertices.length, 0x004e4942),
    vertices,
  ]);
}

async function withFile(t, body, status = 200) {
  t.mock.method(globalThis, "fetch", async () => new Response(body, { status }));
}

const span = (object) => {
  object.updateMatrixWorld(true);
  const size = new Box3().setFromObject(object).getSize(new Vector3());
  return Math.max(size.x, size.y, size.z);
};

test("a 10-unit box normalizes to the target span, with hs: anchors as spots", () => {
  const raw = new Group();
  raw.add(new Mesh(new BoxGeometry(10, 2, 2), new MeshStandardMaterial()));
  const anchor = new Object3D();
  anchor.name = "hs:a";
  anchor.position.set(5, 0, 0);
  raw.add(anchor);

  const { group, spots } = normalizeModel(raw, specimen(), 3.2);

  assert.ok(Math.abs(span(group) - 3.2) < 1e-6, String(span(group)));
  assert.ok(Math.abs(spots[0][0] - 1.6) < 1e-6, String(spots[0]));
  assert.equal(spots[1], undefined);
});

test("a loaded .glb keeps its hs: anchors although three renames the nodes", async (t) => {
  await withFile(t, glb(["hs:a"]));
  const { group, spots } = await loadUploadedModel(specimen());

  assert.equal(group.getObjectByName("hs:a"), undefined, "the loader strips ':' from names");
  assert.ok(Math.abs(spots[0][0] - 1.6) < 1e-6, String(spots[0]));
  assert.equal(spots[1], undefined);
  assert.ok(Math.abs(span(group) - 3.2) < 1e-6);
});

test("fruit models get the smaller fruit span", async (t) => {
  await withFile(t, glb([]));
  const { group } = await loadUploadedModel(specimen({ archetype: "fruit" }));
  assert.ok(Math.abs(span(group) - 2.55) < 1e-6);
});

test("dispose frees geometries, materials and textures of a loaded model", async (t) => {
  await withFile(t, glb([]));
  const { group, dispose } = await loadUploadedModel(specimen());
  let mesh;
  group.traverse((o) => { if (o.isMesh) mesh = o; });
  mesh.material.map = new Texture();
  const freed = [];
  for (const [name, item] of [["geometry", mesh.geometry], ["material", mesh.material], ["texture", mesh.material.map]]) {
    item.addEventListener("dispose", () => freed.push(name));
  }
  dispose();
  assert.deepEqual(freed.sort(), ["geometry", "material", "texture"]);
});

test("a missing, broken or empty file rejects so the viewer can show the image", async (t) => {
  await withFile(t, "nope", 404);
  await assert.rejects(loadUploadedModel(specimen()));
  await withFile(t, "not a glb at all");
  await assert.rejects(loadUploadedModel(specimen()));
  await withFile(t, glb(["hs:a"], { mesh: false }));
  await assert.rejects(loadUploadedModel(specimen()));
});

test("an uploaded model counts as 3D for any specimen", () => {
  assert.equal(isInteractive3DSpecimen(specimen()), true);
  assert.equal(isInteractive3DSpecimen(specimen({ modelConfig: { primaryColor: "#fff" } })), false);
});
