import { test } from "node:test";
import assert from "node:assert/strict";
import { checkFile, uploadFile, MAX_BYTES } from "../app/admin/lib/upload.ts";

const PNG = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const JPEG = [0xff, 0xd8, 0xff, 0xe0];
const WEBP = [...Buffer.from("RIFF\0\0\0\0WEBPVP8 ")];
const blob = (bytes, size = bytes.length) => {
  const data = new Uint8Array(size);
  data.set(bytes);
  return new Blob([data]);
};
// A GLB header: magic, version 2, total length.
const glb = (size = 24, version = 2, length = size) => {
  const data = new Uint8Array(size);
  data.set(Buffer.from("glTF"));
  const view = new DataView(data.buffer);
  view.setUint32(4, version, true);
  view.setUint32(8, length, true);
  return new Blob([data]);
};

test("a file over 20 MB is refused", async () => {
  assert.equal(await checkFile(blob(PNG, MAX_BYTES), "image"), null);
  assert.match(await checkFile(blob(PNG, MAX_BYTES + 1), "image"), /20 MB/);
  assert.match(await checkFile(glb(MAX_BYTES + 1), "model"), /20 MB/);
});

test("images are recognised by their first bytes", async () => {
  for (const magic of [PNG, JPEG, WEBP]) assert.equal(await checkFile(blob(magic, 32), "image"), null);
  const svg = new Blob(['<svg xmlns="http://www.w3.org/2000/svg"/>'], { type: "image/png" });
  assert.match(await checkFile(svg, "image"), /PNG, JPEG, atau WebP/);
  assert.match(await checkFile(new Blob([]), "image"), /PNG, JPEG, atau WebP/);
  assert.match(await checkFile(glb(), "image"), /PNG, JPEG, atau WebP/);
});

test("a model must be a whole glTF 2 binary", async () => {
  assert.equal(await checkFile(glb(), "model"), null);
  assert.match(await checkFile(blob(PNG, 32), "model"), /\.glb/);
  assert.match(await checkFile(new Blob(["glT"]), "model"), /\.glb/);
  assert.match(await checkFile(glb(24, 1), "model"), /\.glb/);
  assert.match(await checkFile(glb(24, 2, 4000), "model"), /rusak/);
});

function fake({ error = null, user = { id: "1" } } = {}) {
  const calls = [];
  return {
    calls,
    auth: { getUser: async () => ({ data: { user }, error: null }) },
    storage: {
      from: (bucket) => ({
        upload: async (path, file, options) => (calls.push({ bucket, path, options, type: file.type }), { error }),
        getPublicUrl: (path) => ({ data: { publicUrl: `https://x.test/${bucket}/${path}` } }),
      }),
    },
  };
}

test("upload names a new file from realm, slug and time, by its real type", async () => {
  const client = fake();
  const first = await uploadFile(client, blob(JPEG, 32), "image", "plants", "oak", 111);
  assert.deepEqual(first, { url: "https://x.test/media/plants/oak-111.jpg" });
  assert.equal(client.calls[0].bucket, "media");
  // storage-js sends a Blob as multipart, so its own type is what gets stored.
  assert.equal(client.calls[0].type, "image/jpeg");
  const model = await uploadFile(client, glb(), "model", "plants", "oak", 222);
  assert.equal(model.url, "https://x.test/media/plants/oak-222.glb");
  assert.equal(client.calls[1].type, "model/gltf-binary");
});

test("upload sends nothing for a bad file or slug, and explains a refusal", async () => {
  const client = fake();
  assert.ok((await uploadFile(client, blob([1, 2, 3]), "image", "plants", "oak")).error);
  assert.match((await uploadFile(client, blob(PNG, 32), "image", "plants", "")).error, /slug/i);
  assert.match((await uploadFile(client, blob(PNG, 32), "image", "plants", "../x")).error, /slug/i);
  assert.equal(client.calls.length, 0);

  const refused = { error: { message: "new row violates row-level security policy" } };
  assert.match((await uploadFile(fake(refused), blob(PNG, 32), "image", "plants", "oak")).error, /row-level/);
  const expired = fake({ ...refused, user: null });
  assert.equal((await uploadFile(expired, blob(PNG, 32), "image", "plants", "oak")).error, "Silakan masuk lagi");
});
