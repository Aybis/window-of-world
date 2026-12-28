/**
 * Photographs the storybook's 3D models with a transparent background.
 *
 *   node --import tsx scripts/book-thumbs.ts [slug ...]
 *
 * Needs a local Chrome. Flat subjects keep the cutout from build-book-assets.ts.
 */
import { readFile } from "node:fs/promises";
import path from "node:path";
import { build } from "esbuild";
import { chromium } from "playwright-core";
import sharp from "sharp";
import { BOOK_CHAPTERS } from "../app/book/chapters";
import { getThings } from "../app/book/content";
import type { ModelRef } from "../app/book/types";

const ROOT = path.resolve(import.meta.dirname, "..");
const only = new Set(process.argv.slice(2));

const jobs = new Map<string, ModelRef>();
const add = (thumb: string, model: ModelRef) => {
  const name = path.basename(thumb, ".webp");
  if (model.kind !== "picture" && (!only.size || only.has(name))) jobs.set(name, model);
};
for (const chapter of BOOK_CHAPTERS)
  for (const t of await getThings(chapter, "en")) {
    add(t.thumb, t.model);
    t.eras.forEach((e) => add(e.thumb, e.model));
    t.stages.forEach((s) => add(s.thumb, s.model));
  }

const entry = `
  import * as THREE from "three";
  import { buildModel } from "./app/book/three/models";
  import { sky, skyReflections } from "./app/book/three/kit";
  const canvas = document.querySelector("canvas");
  const r = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, preserveDrawingBuffer: true });
  r.setSize(480, 480, false); r.setClearColor(0, 0);
  r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.12;
  const env = skyReflections(r, sky("#7fb4ee", "#dcefff", "#fff6e6"), "#c9c2b4").texture;
  const WIDE = { vehicle: 0.62, animal: 0.12, fruit: 0.3, organ: 0.2, crop: 0.2, planet: 0, constellation: 0 };
  window.shoot = async (ref) => {
    const m = await buildModel(ref, "high");
    const scene = new THREE.Scene(); scene.environment = env; scene.environmentIntensity = 0.65;
    scene.add(new THREE.HemisphereLight("#eaf4ff", "#b7a98f", 1.4));
    const sun = new THREE.DirectionalLight("#fff3dc", 2.6); sun.position.set(-4, 7, 6); scene.add(sun);
    scene.add(m.group); m.tick?.(1, 0.016);
    // Night-sky pictures need their night; glows would leave a square behind.
    r.setClearColor("#120e38", ref.kind === "constellation" ? 1 : 0);
    if (ref.kind === "planet") m.group.traverse((o) => { if (o.isSprite) o.visible = false; });
    const c = new THREE.Vector3(0, m.size.y / 2, 0), cam = new THREE.PerspectiveCamera(22, 1, 0.1, 60), yaw = WIDE[ref.kind] ?? 0.2;
    cam.position.set(Math.sin(yaw), 0.2, Math.cos(yaw)).normalize().multiplyScalar(12).add(c); cam.lookAt(c); cam.updateMatrixWorld();
    // Fill the square with the subject's outline as this camera sees it.
    const v = new THREE.Vector3(); let e = 0;
    m.group.updateMatrixWorld(true);
    m.group.traverse((o) => { if (!o.isMesh || (o.material?.blending === THREE.AdditiveBlending && ref.kind !== "constellation")) return; const p = o.geometry.attributes.position, s = Math.max(1, (p.count / 1500) | 0);
      for (let i = 0; i < p.count; i += s) { v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld).project(cam); e = Math.max(e, Math.abs(v.x), Math.abs(v.y)); } });
    if (e > 0 && Number.isFinite(e)) cam.zoom = 0.94 / e;
    cam.updateProjectionMatrix(); r.render(scene, cam);
    const url = canvas.toDataURL("image/png"); m.dispose(); return url;
  };`;
const { outputFiles } = await build({ stdin: { contents: entry, resolveDir: ROOT, loader: "ts" }, bundle: true, format: "iife", write: false, minify: true, logLevel: "error" });

const browser = await chromium.launch({ channel: "chrome", args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"] });
let bytes = 0;
const blank: string[] = [];
const queue = [...jobs];

async function photographer() {
  const page = await browser.newPage();
  page.on("console", (m) => m.type() === "error" && console.error(m.text()));
  page.on("pageerror", (e) => console.error(e.message));
  await page.route("http://book.localhost/**", async (route) => {
    const { pathname } = new URL(route.request().url());
    if (pathname === "/") return route.fulfill({ contentType: "text/html", body: "<canvas width=480 height=480></canvas>" });
    const file = path.join(ROOT, "public", path.normalize(pathname));
    await readFile(file).then((body) => route.fulfill({ body }), () => route.fulfill({ status: 404 }));
  });
  await page.goto("http://book.localhost/");
  await page.addScriptTag({ content: outputFiles[0].text });
  for (let job = queue.shift(); job; job = queue.shift()) {
    const [name, ref] = job;
    try {
      const url = await page.evaluate((r) => (window as unknown as { shoot: (r: unknown) => Promise<string> }).shoot(r), ref);
      const png = Buffer.from(url.split(",")[1], "base64");
      const { channels } = await sharp(png).stats();
      if (channels[3].mean < 3) { blank.push(name); continue; }
      bytes += (await sharp(png).resize(260).webp({ quality: 80, alphaQuality: 85, effort: 5 }).toFile(path.join(ROOT, `public/book/thumb/${name}.webp`))).size;
    } catch (error) {
      blank.push(`${name}: ${(error as Error).message.split("\n")[0]}`);
    }
  }
}
await Promise.all([photographer(), photographer(), photographer()]);
await browser.close();
console.log(`${jobs.size - blank.length} thumbnails, ${(bytes / 1024).toFixed(0)} KB`);
if (blank.length) console.log("failed:", blank.join(", ")), (process.exitCode = 1);
