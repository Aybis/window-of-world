/**
 * Deterministic GLB Optimization Pipeline for Jendela Dunia.
 *
 * Uses @gltf-transform + Meshoptimizer + Sharp + Draco3D to convert heavy
 * public-domain / CC0 museum and aerospace GLBs into lightweight WebP +
 * Meshopt-compressed assets suitable for low-end mobile devices.
 *
 * Usage:
 *   node scripts/optimize-glb.mjs <input.glb> <output.glb> [options]
 *
 * Options:
 *   --max-tex <px>       Max texture width/height (default: 1024)
 *   --quality <1-100>    WebP quality (default: 80)
 *   --simplify <ratio>   Simplify target ratio when tri count > --min-tris
 *   --min-tris <count>   Only simplify if triangle count exceeds this (default: 35000)
 *   --error <num>        Max geometric error for simplification (default: 0.005)
 *   --skip-simplify      Disable mesh simplification
 *   --inspect            Also print bounding box, size, mesh & material summary
 */

import fs from "node:fs";
import path from "node:path";
import { NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS } from "@gltf-transform/extensions";
import {
  dedup,
  meshopt,
  prune,
  quantize,
  resample,
  simplify,
  textureCompress,
  weld,
} from "@gltf-transform/functions";
import { MeshoptDecoder, MeshoptEncoder, MeshoptSimplifier } from "meshoptimizer";
import draco3d from "draco3dgltf";
import sharp from "sharp";

function parseArgs(argv) {
  const args = argv.slice(2);
  if (args.length < 2) {
    console.error("Usage: node scripts/optimize-glb.mjs <input.glb> <output.glb> [options]");
    process.exit(1);
  }
  const opts = {
    input: args[0],
    output: args[1],
    maxTex: 1024,
    quality: 80,
    simplifyRatio: 0.55,
    minTris: 35000,
    error: 0.005,
    skipSimplify: false,
    inspect: false,
  };
  for (let i = 2; i < args.length; i++) {
    const flag = args[i];
    if (flag === "--max-tex") opts.maxTex = Number(args[++i]);
    else if (flag === "--quality") opts.quality = Number(args[++i]);
    else if (flag === "--simplify") opts.simplifyRatio = Number(args[++i]);
    else if (flag === "--min-tris") opts.minTris = Number(args[++i]);
    else if (flag === "--error") opts.error = Number(args[++i]);
    else if (flag === "--skip-simplify") opts.skipSimplify = true;
    else if (flag === "--inspect") opts.inspect = true;
  }
  return opts;
}

function countTriangles(doc) {
  let tris = 0;
  for (const mesh of doc.getRoot().listMeshes()) {
    for (const prim of mesh.listPrimitives()) {
      const mode = prim.getMode();
      if (mode !== 4) continue; // TRIANGLES only
      const indices = prim.getIndices();
      if (indices) {
        tris += indices.getCount() / 3;
      } else {
        const pos = prim.getAttribute("POSITION");
        if (pos) tris += pos.getCount() / 3;
      }
    }
  }
  return Math.round(tris);
}

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function printSceneBounds(doc) {
  const min = [Infinity, Infinity, Infinity];
  const max = [-Infinity, -Infinity, -Infinity];
  for (const mesh of doc.getRoot().listMeshes()) {
    for (const prim of mesh.listPrimitives()) {
      const pos = prim.getAttribute("POSITION");
      if (!pos) continue;
      const pMin = pos.getMin([0, 0, 0]);
      const pMax = pos.getMax([0, 0, 0]);
      for (let i = 0; i < 3; i++) {
        if (pMin[i] < min[i]) min[i] = pMin[i];
        if (pMax[i] > max[i]) max[i] = pMax[i];
      }
    }
  }
  const meshNames = doc.getRoot().listMeshes().map((m) => m.getName()).filter(Boolean).slice(0, 15);
  console.log("  Mesh names (sample):", meshNames.join(", "));
  console.log("  Textures:", doc.getRoot().listTextures().length);
  console.log("  Materials:", doc.getRoot().listMaterials().length);
  console.log(
    `  Local prim bounds: min=[${min.map((v) => v.toFixed(2)).join(",")}] max=[${max.map((v) => v.toFixed(2)).join(",")}]`,
  );
}

async function main() {
  const opts = parseArgs(process.argv);
  await Promise.all([
    MeshoptDecoder.ready,
    MeshoptEncoder.ready,
    MeshoptSimplifier.ready,
  ]);
  const dracoDecoder = await draco3d.createDecoderModule();

  const io = new NodeIO()
    .registerExtensions(ALL_EXTENSIONS)
    .registerDependencies({
      "draco3d.decoder": dracoDecoder,
      "meshopt.decoder": MeshoptDecoder,
      "meshopt.encoder": MeshoptEncoder,
    });

  const inBytes = fs.statSync(opts.input).size;
  console.log(`\nOptimizing ${path.basename(opts.input)} (${formatBytes(inBytes)}) ...`);
  const doc = await io.read(opts.input);
  // Strip any existing Draco extension after decoding so Meshopt writes cleanly.
  for (const ext of doc.getRoot().listExtensionsUsed()) {
    if (ext.extensionName === "KHR_draco_mesh_compression") {
      ext.dispose();
    }
  }
  const trisBefore = countTriangles(doc);
  console.log(`  Triangles before: ${trisBefore.toLocaleString()}`);
  if (opts.inspect) printSceneBounds(doc);

  const transforms = [
    dedup(),
    prune(),
    resample(),
  ];

  // Texture compression to WebP resized to maxTex
  transforms.push(
    textureCompress({
      encoder: sharp,
      targetFormat: "webp",
      resize: [opts.maxTex, opts.maxTex],
      quality: opts.quality,
    }),
  );

  // Only weld & simplify high-poly meshes
  if (!opts.skipSimplify && trisBefore > opts.minTris) {
    transforms.push(weld());
    transforms.push(
      simplify({
        simplifier: MeshoptSimplifier,
        ratio: opts.simplifyRatio,
        error: opts.error,
        lockBorder: false,
      }),
    );
  }

  transforms.push(quantize());
  transforms.push(meshopt({ encoder: MeshoptEncoder, level: "medium" }));

  await doc.transform(...transforms);

  fs.mkdirSync(path.dirname(opts.output), { recursive: true });
  await io.write(opts.output, doc);

  const outBytes = fs.statSync(opts.output).size;
  const trisAfter = countTriangles(doc);
  const pct = (((inBytes - outBytes) / inBytes) * 100).toFixed(1);
  console.log(`  Triangles after : ${trisAfter.toLocaleString()}`);
  console.log(`  Output          : ${opts.output} (${formatBytes(outBytes)}, -${pct}%)`);
}

main().catch((err) => {
  console.error("Failed to optimize GLB:", err);
  process.exit(1);
});
