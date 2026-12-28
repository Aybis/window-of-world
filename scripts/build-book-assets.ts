/**
 * Builds the light assets the storybook loads, from the full-size originals:
 *
 *   public/book/models/<slug>.glb   simplified mesh (meshopt)
 *   public/book/art/<slug>.webp     the surface photo, or a pop-up cutout
 *   public/book/thumb/<slug>.webp   transparent thumbnail
 *
 * Run `npm run book:assets`. It forks one worker per spare core. Thumbnails of
 * procedural models come from `scripts/book-thumbs.ts`, which needs a browser.
 */
import { fork } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdir, stat, writeFile } from "node:fs/promises";
import { cpus } from "node:os";
import { fileURLToPath } from "node:url";
import { Logger, NodeIO, type Document } from "@gltf-transform/core";
import { ALL_EXTENSIONS } from "@gltf-transform/extensions";
import { dequantize, meshopt, simplify, textureCompress, weld } from "@gltf-transform/functions";
// @ts-expect-error The package ships no types.
import draco3d from "draco3dgltf";
import { MeshoptDecoder, MeshoptEncoder, MeshoptSimplifier } from "meshoptimizer";
import sharp from "sharp";
import { organStructures } from "../app/lib/anatomy-data";
import { SEED_SPECIMENS } from "../db/seed-data";
import { animalSlug } from "../db/animals";

type Job =
  | { kind: "mesh"; slug: string; src: string; triangles: number; keep?: boolean }
  | { kind: "art"; slug: string; src: string; size: number }
  | { kind: "cutout"; slug: string; src: string; sizes: { art?: number; thumb: number } }
  | { kind: "map"; slug: string; src: string; width: number };

const OUT = "public/book";
const CROPS = ["maize", "wheat", "rice", "bean", "sunflower", "pea", "soybean", "cotton"];

function jobs(): Job[] {
  const list: Job[] = [];
  for (const s of SEED_SPECIMENS) {
    const glb = `public/models/animals/${s.slug}.glb`;
    const own = `public/worlds/${s.realmSlug}/${s.slug}.jpg`;
    const shared = `public/animals/${animalSlug(s.scientificName)}.jpg`;
    if (["fruits", "vehicles", "planets", "anatomy", "seeds"].includes(s.realmSlug)) continue;
    const photo = existsSync(own) ? own : shared;
    if (existsSync(glb)) {
      list.push({ kind: "mesh", slug: s.slug, src: glb, triangles: 16000, keep: true });
      list.push({ kind: "art", slug: s.slug, src: photo, size: 640 });
      list.push({ kind: "cutout", slug: s.slug, src: photo, sizes: { thumb: 240 } });
    } else {
      list.push({ kind: "cutout", slug: s.slug, src: photo, sizes: { art: 768, thumb: 240 } });
    }
  }
  for (const organ of organStructures) {
    list.push({ kind: "mesh", slug: organ.id, src: `public${organ.model}`, triangles: 24000 });
  }
  for (const crop of CROPS) {
    for (const view of ["germinating", "whole"]) {
      list.push({ kind: "mesh", slug: `${crop}-${view}`, src: `public/seeds/${crop}/${crop}-${view}.glb`, triangles: 14000 });
    }
  }
  for (const map of ["sun", "mercury", "venus_atmosphere", "earth_daymap", "earth_clouds", "moon", "mars", "jupiter", "saturn", "uranus", "neptune", "pluto"]) {
    list.push({ kind: "map", slug: map, src: `public/worlds/planets/maps/${map}.jpg`, width: 1024 });
  }
  return list;
}

let io: NodeIO;
async function gltf() {
  if (io) return io;
  await Promise.all([MeshoptDecoder.ready, MeshoptEncoder.ready, MeshoptSimplifier.ready]);
  io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({
    "draco3d.decoder": await draco3d.createDecoderModule(),
    "meshopt.decoder": MeshoptDecoder,
    "meshopt.encoder": MeshoptEncoder,
  });
  return io;
}

function triangles(doc: Document) {
  let count = 0;
  for (const mesh of doc.getRoot().listMeshes())
    for (const prim of mesh.listPrimitives())
      count += (prim.getIndices() ?? prim.getAttribute("POSITION")!).getCount() / 3;
  return count;
}

async function runMesh(job: Extract<Job, { kind: "mesh" }>) {
  const reader = await gltf();
  const doc = (await reader.read(job.src)).setLogger(new Logger(Logger.Verbosity.WARN));
  for (const mesh of doc.getRoot().listMeshes())
    for (const prim of mesh.listPrimitives())
      for (const name of prim.listSemantics()) if (name.startsWith("_") || name === "TANGENT") prim.setAttribute(name, null);
  for (const ext of doc.getRoot().listExtensionsUsed())
    if (/draco|volume|transmission/i.test(ext.extensionName)) ext.dispose();
  // The sources are quantized; simplifying in those integers would flatten the body.
  await doc.transform(dequantize(), weld());
  // One pass can stop at the error limit, so relax it until the budget is met.
  for (const error of [0.004, 0.015, 0.05]) {
    const ratio = job.triangles / triangles(doc);
    if (ratio >= 0.95) break;
    await doc.transform(simplify({ simplifier: MeshoptSimplifier, ratio, error }));
  }
  if (!job.keep)
    await doc.transform(textureCompress({ encoder: sharp, targetFormat: "webp", resize: [768, 768], quality: 78 }));
  await doc.transform(meshopt({ encoder: MeshoptEncoder, level: "medium" }));
  await writeFile(`${OUT}/models/${job.slug}.glb`, await reader.writeBinary(doc));
}

/**
 * Clears the studio white that touches the border, plus large white patches
 * closed in by the subject, and feathers the edge. Art lit against black becomes
 * a round window instead.
 */
async function cutout(src: string, size: number, soft = false) {
  const { data, info } = await sharp(src).resize(size, size, { fit: "inside" }).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info;
  const light = (p: number) => Math.min(data[p * 4], data[p * 4 + 1], data[p * 4 + 2]);
  const corners = [0, w - 1, (h - 1) * w, h * w - 1].map(light);
  // Some pictures carry a thin pale frame, so look a little further in.
  const inset = [[0.1, 0.1], [0.9, 0.1], [0.5, 0.08], [0.92, 0.5]].map(([x, y]) => light(Math.floor(y * h) * w + Math.floor(x * w)));
  if (Math.max(...inset) < 90) {
    // Night scenes keep their dark and become a round window with a soft rim.
    for (let p = 0; p < w * h; p++) {
      const x = ((p % w) / w) * 2 - 1, y = (Math.floor(p / w) / h) * 2 - 1;
      data[p * 4 + 3] = Math.round(255 * Math.min(1, Math.max(0, (0.9 - Math.hypot(x, y)) * 18)));
    }
  }
  else if (Math.min(...corners) > 225) {
    const outside = new Uint8Array(w * h);
    /** A studio shadow: pale and without colour. */
    const shade = (p: number) => light(p) > 150 && Math.max(data[p * 4], data[p * 4 + 1], data[p * 4 + 2]) - light(p) < 13;
    const stack: number[] = [];
    const visit = (p: number) => {
      if (outside[p] || (light(p) < 232 && !(soft && shade(p)))) return;
      outside[p] = 1;
      stack.push(p);
    };
    for (let x = 0; x < w; x++) visit(x), visit((h - 1) * w + x);
    for (let y = 0; y < h; y++) visit(y * w), visit(y * w + w - 1);
    const flood = () => {
      const seen: number[] = [];
      while (stack.length) {
        const p = stack.pop()!;
        seen.push(p);
        const x = p % w;
        if (x > 0) visit(p - 1);
        if (x < w - 1) visit(p + 1);
        if (p >= w) visit(p - w);
        if (p < w * (h - 1)) visit(p + w);
      }
      return seen;
    };
    flood();
    // Gaps between roots or leaves are near pure white and larger than a glint.
    const kept = new Uint8Array(w * h);
    for (let p = 0; p < w * h; p++) {
      if (outside[p] || kept[p] || !(light(p) >= 250 || (soft && light(p) > 200 && shade(p)))) continue;
      visit(p);
      const patch = flood();
      if (patch.length < (w * h) / (soft ? 16000 : 6000)) for (const q of patch) (outside[q] = 0), (kept[q] = 1);
    }
    for (let p = 0; p < w * h; p++) {
      if (outside[p]) {
        data[p * 4 + 3] = 0;
        continue;
      }
      const x = p % w;
      const edge = (x > 0 && outside[p - 1]) || (x < w - 1 && outside[p + 1]) || outside[p - w] || outside[p + w];
      if (edge) data[p * 4 + 3] = Math.round(255 * Math.min(1, Math.max(0.25, (255 - light(p)) / 90)));
    }
  }
  return sharp(data, { raw: { width: w, height: h, channels: 4 } });
}

async function run(job: Job) {
  if (job.kind === "mesh") return runMesh(job);
  if (job.kind === "art")
    return sharp(job.src).resize(job.size, job.size, { fit: "inside" }).webp({ quality: 74 }).toFile(`${OUT}/art/${job.slug}.webp`);
  if (job.kind === "map")
    return sharp(job.src).resize(job.width).webp({ quality: 72 }).toFile(`${OUT}/art/map-${job.slug}.webp`);
  const { art, thumb } = job.sizes;
  if (art) await sharp(await (await cutout(job.src, art, job.slug !== "hydrothermal-vent")).png().toBuffer()).trim({ threshold: 1 }).webp({ quality: 78 }).toFile(`${OUT}/art/${job.slug}.webp`);
  await sharp(await (await cutout(job.src, thumb * 2, Boolean(art) && job.slug !== "hydrothermal-vent")).png().toBuffer()).trim({ threshold: 1 }).resize(thumb, thumb, { fit: "inside" }).webp({ quality: 74 }).toFile(`${OUT}/thumb/${job.slug}.webp`);
}

const all = jobs();
const shard = process.argv[2];
if (shard === undefined) {
  for (const dir of ["models", "art", "thumb"]) await mkdir(`${OUT}/${dir}`, { recursive: true });
  const workers = Math.max(1, cpus().length - 3);
  const codes = await Promise.all(
    Array.from({ length: workers }, (_, i) =>
      new Promise<number>((done) =>
        fork(fileURLToPath(import.meta.url), [`${i}/${workers}`], { execArgv: process.execArgv }).on("exit", (code) => done(code ?? 1)),
      ),
    ),
  );
  let bytes = 0;
  for (const job of all) if (job.kind === "mesh") bytes += (await stat(`${OUT}/models/${job.slug}.glb`).catch(() => ({ size: 0 }))).size;
  console.log(`${all.length} jobs, ${Math.round(bytes / 1024 / 1024)} MB of meshes`);
  process.exitCode = Math.max(...codes);
} else {
  const [index, count] = shard.split("/").map(Number);
  for (const job of all.filter((_, i) => i % count === index)) {
    try {
      await run(job);
    } catch (error) {
      console.error(job.kind, job.slug, error);
      process.exitCode = 1;
    }
  }
}
