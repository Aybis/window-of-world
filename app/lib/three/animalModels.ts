import * as THREE from "three";
import type { SpecimenRow } from "@/db/schema";
import { landmarks } from "./animalLandmarks";

export function isAnimal(s: SpecimenRow) {
  return (
    s.realmSlug.includes("animals") ||
    ["chambered-nautilus", "sea-anemone", "moon-jellyfish", "glass-sponge", "coral-reef"].includes(s.slug)
  );
}

type Point = [number, number, number];
type Section = [number, number, number, number, number?];
const tau = Math.PI * 2;

// Swept elliptical cross sections. The local frame follows the spine, so
// the neck, flukes and flippers still have volume viewed from above.
function sculpt() {
  const group = new THREE.Group();
  function sweep(color: string, sections: Section[], axis: Point = [0, 0, 1]) {
    const spine = new THREE.CatmullRomCurve3(
      sections.map(([x, y, z]) => new THREE.Vector3(x, y, z)),
      false,
      "catmullrom",
    );
    const profile = new THREE.CatmullRomCurve3(
      sections.map((s, i) => new THREE.Vector3(i, s[3], s[4] ?? s[3])),
      false,
      "catmullrom",
    );
    const vertices: number[] = [],
      faces: number[] = [];
    const n = (sections.length - 1) * 6,
      sides = 28;
    for (let i = 0; i <= n; i++) {
      const center = spine.getPoint(i / n),
        tangent = spine.getTangent(i / n);
      const u = new THREE.Vector3(...axis).cross(tangent).normalize();
      const v = tangent.clone().cross(u);
      const radius = profile.getPoint(i / n);
      for (let j = 0; j < sides; j++) {
        const t = (tau * j) / sides;
        const p = center
          .clone()
          .addScaledVector(u, Math.max(0, radius.y) * Math.cos(t))
          .addScaledVector(v, Math.max(0, radius.z) * Math.sin(t));
        vertices.push(p.x, p.y, p.z);
        if (!i) continue;
        const a = (i - 1) * sides + j,
          b = (i - 1) * sides + ((j + 1) % sides);
        faces.push(a, b, a + sides, b, b + sides, a + sides);
      }
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(vertices, 3));
    geometry.setIndex(faces);
    geometry.computeVertexNormals();
    const mesh = new THREE.Mesh(
      geometry,
      new THREE.MeshStandardMaterial({ color, roughness: 0.63, side: THREE.DoubleSide }),
    );
    group.add(mesh);
    return mesh;
  }
  function oval(color: string, pos: Point, scale: Point, roll = 0) {
    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(1, 40, 24),
      new THREE.MeshStandardMaterial({ color, roughness: 0.56 }),
    );
    mesh.position.set(...pos);
    mesh.scale.set(...scale);
    mesh.rotation.z = roll;
    group.add(mesh);
  }
  return { group, sweep, oval };
}

function flamingo() {
  const { group, sweep, oval } = sculpt();
  const rose = "#fcbaac",
    leg = "#db847d",
    black = "#312836";
  oval(rose, [-0.1, 0.22, 0], [0.59, 0.32, 0.29], 0.19);
  sweep("#ffc5b1", [
    [0.23, 0.21, 0, 0.19],
    [0.45, 0.26, 0, 0.14],
    [0.54, 0.5, 0, 0.087],
    [0.41, 0.76, 0, 0.071],
    [0.26, 1.01, 0, 0.067],
    [0.28, 1.21, 0, 0.085],
    [0.43, 1.31, 0, 0.113],
  ]);
  oval("#ffd2c1", [0.49, 1.29, 0], [0.18, 0.137, 0.134], -0.34);
  sweep("#ea8b8c", [
    [0.55, 1.27, 0, 0.069],
    [0.68, 1.22, 0, 0.09],
    [0.76, 1.14, 0, 0.079],
    [0.76, 1.06, 0, 0.063],
  ]);
  sweep(black, [
    [0.757, 1.12, 0, 0.078],
    [0.76, 1.035, 0, 0.065],
    [0.73, 0.94, 0, 0.036],
    [0.71, 0.91, 0, 0],
  ]);
  for (const d of [-1, 1]) {
    oval("#f4ba54", [0.55, 1.31, 0.119 * d], [0.031, 0.031, 0.016]);
    oval(black, [0.555, 1.31, 0.13 * d], [0.018, 0.018, 0.013]);
    oval("#fff", [0.56, 1.32, 0.14 * d], [0.006, 0.006, 0.006]);
    oval(black, [-0.51, 0.165, 0.1 * d], [0.31, 0.093, 0.087], 0.32);
    oval("#ff9987", [-0.195, 0.256, 0.157 * d], [0.54, 0.248, 0.174], 0.27);
    for (let row = 0; row < 3; row++) {
      for (let i = 0; i < 8; i++) {
        const x = -0.59 + i * 0.096 + row * 0.024;
        const y = 0.184 + 0.106 * row + i * 0.015 - 0.003 * (i - 4) ** 2;
        const z = 0.16 + 0.146 * Math.sin(((i + 1) * Math.PI) / 10) - 0.026 * row;
        oval(
          ["#ed6456", "#ff9a83", "#ffd1bc"][row],
          [x, y, z * d],
          [0.211, 0.065, 0.045],
          0.49 + 0.05 * row - 0.03 * i,
        );
      }
    }
  }
  sweep(leg, [
    [-0.09, 0.05, -0.085, 0.052],
    [-0.12, -0.57, -0.085, 0.024],
    [-0.12, -0.64, -0.085, 0.039],
    [-0.116, -0.71, -0.085, 0.022],
    [-0.088, -1.38, -0.085, 0.022],
    [-0.065, -1.42, -0.085, 0.024],
  ]);
  sweep(leg, [
    [-0.045, 0.06, 0.115, 0.05],
    [-0.54, -0.147, 0.115, 0.024],
    [-0.59, -0.15, 0.115, 0.033],
    [-0.553, -0.117, 0.115, 0.022],
    [-0.29, 0.09, 0.11, 0.021],
  ]);
  for (let i = -1; i <= 1; i++)
    sweep(
      leg,
      [
        [-0.09, -1.39, -0.085, 0.023],
        [-0.02, -1.438, -0.085 + i * 0.048, 0.018],
        [0.11 - Math.abs(i) * 0.045, -1.45, -0.085 + i * 0.082, 0],
      ],
      [0, 1, 0],
    );
  return {
    group,
    spots: [
      [0.752, 1.13, 0.06],
      [0.087, 0.37, 0.3],
      [-0.57, 0.12, 0.23],
      [-0.12, -0.65, -0.06],
    ] as Point[],
  };
}

function blueWhale() {
  const { group, sweep, oval } = sculpt();
  const blue = "#58758c",
    pale = "#a5bac7",
    seam = "#293e51";
  const body = sweep(blue, [
    [-1.66, 0.01, 0, 0],
    [-1.56, 0.055, 0, 0.099, 0.21],
    [-1.23, 0.091, 0, 0.198, 0.322],
    [-0.89, 0.116, 0, 0.295, 0.367],
    [-0.46, 0.124, 0, 0.373, 0.386],
    [0.05, 0.123, 0, 0.361, 0.34],
    [0.6, 0.093, 0, 0.25, 0.23],
    [1.02, 0.025, 0, 0.149, 0.13],
    [1.33, -0.044, 0, 0.073, 0.084],
    [1.51, -0.06, 0, 0],
  ]);
  const positions = body.geometry.getAttribute("position"),
    colors = [];
  for (let i = 0; i < positions.count; i++) {
    const x = positions.getX(i),
      y = positions.getY(i),
      z = positions.getZ(i);
    const value = 0.5 + 0.5 * Math.sin(47 * x + Math.sin(41 * y)) * Math.cos(39 * z + 44 * y);
    const tint = new THREE.Color(blue).lerp(
      new THREE.Color(pale),
      Math.max(0, Math.min(1, -y * 4)) + 0.22 * value ** 3,
    );
    colors.push(tint.r, tint.g, tint.b);
  }
  body.geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  body.material.color.set("#fff");
  body.material.vertexColors = true;
  sweep(pale, [
    [-1.65, -0.005, 0, 0],
    [-1.48, -0.067, 0, 0.07, 0.24],
    [-1.1, -0.115, 0, 0.122, 0.335],
    [-0.68, -0.161, 0, 0.13, 0.365],
    [-0.15, -0.15, 0, 0.091, 0.29],
    [0.26, -0.106, 0, 0],
  ]);
  sweep(blue, [
    [0.77, 0.198, 0, 0.135, 0.054],
    [0.87, 0.259, 0, 0.067, 0.037],
    [0.923, 0.353, 0, 0],
  ]);
  for (const d of [-1, 1]) {
    oval(seam, [-0.945, 0.074, 0.354 * d], [0.039, 0.024, 0.018]);
    oval("#101c27", [-0.946, 0.076, 0.37 * d], [0.019, 0.018, 0.009]);
    oval("#e5f4fa", [-0.954, 0.081, 0.378 * d], [0.005, 0.005, 0.003]);
    oval(seam, [-0.81, 0.423, 0.049 * d], [0.058, 0.008, 0.017], 0.16);
    sweep(
      seam,
      [
        [-1.65, 0.005, 0, 0.008],
        [-1.56, 0.021, 0.206 * d, 0.011],
        [-1.29, 0.022, 0.308 * d, 0.012],
        [-1.074, 0.003, 0.353 * d, 0.011],
        [-0.89, -0.043, 0.341 * d, 0],
      ],
      [0, 1, 0],
    );
    sweep(
      blue,
      [
        [-0.67, -0.043, 0.29 * d, 0.078, 0.071],
        [-0.51, -0.136, 0.524 * d, 0.126, 0.061],
        [-0.26, -0.235, 0.751 * d, 0.086, 0.036],
        [0.051, -0.277, 0.927 * d, 0],
      ],
      [0, 1, 0],
    );
    sweep(
      blue,
      [
        [1.34, -0.043, 0, 0.147, 0.054],
        [1.39, -0.047, 0.184 * d, 0.199, 0.054],
        [1.47, -0.104, 0.472 * d, 0.131, 0.039],
        [1.669, -0.22, 0.707 * d, 0],
      ],
      [0, 1, 0],
    );
    for (let i = 1; i <= 7; i++) {
      const a = i * 0.195,
        c = Math.cos(a),
        s = Math.sin(a) * d;
      sweep("#778f9f", [
        [-1.54, -0.077, 0.16 * s, 0],
        [-1.4, -0.08 - 0.087 * c, 0.29 * s, 0.005],
        [-1.1, -0.115 - 0.122 * c, 0.335 * s, 0.005],
        [-0.68, -0.161 - 0.13 * c, 0.365 * s, 0.004],
        [-0.15, -0.15 - 0.091 * c, 0.29 * s, 0],
      ]);
    }
  }
  return {
    group,
    spots: [
      [-0.81, 0.42, 0.05],
      [-1.39, 0.02, 0.28],
      [-0.72, -0.24, 0.28],
      [1.48, -0.1, 0.46],
    ] as Point[],
  };
}

export async function animalModel(s: SpecimenRow) {
  if (s.slug === "greater-flamingo") return flamingo();
  if (s.slug === "blue-whale") return blueWhale();
  const image = new Image();
  image.src = s.modelConfig.imageUrl!;
  await image.decode();
  return reconstruct(image, s.slug);
}

// Reconstruct a closed, bilaterally symmetric volume from the studio silhouette.
// Solve -Δh = 4 with h=0 at the outline. For a circular section the solution
// is R²-r², so ±sqrt(h) recovers both hemispheres. Coarse-to-fine relaxation
// keeps thin details without paying for hundreds of full-resolution passes.
function reconstruct(image: HTMLImageElement, slug: string) {
  const n = 224,
    canvas = document.createElement("canvas");
  canvas.width = canvas.height = n;
  const ctx = canvas.getContext("2d")!;
  ctx.drawImage(image, 0, 0, n, n);
  const pixels = ctx.getImageData(0, 0, n, n).data;
  const mask = new Uint8Array(n * n);
  // The studio background is near white. Retain white plumage and translucent
  // wings, but exclude soft gray cast shadows near the feet.
  const light = new Uint8Array(n * n);
  const airborne = ["honeybee", "monarch-butterfly", "luna-moth", "horseshoe-bat", "hummingbird"].includes(
    slug,
  );
  for (let i = n + 1; i < n * n - n - 1; i++) {
    const r = pixels[i * 4],
      g = pixels[i * 4 + 1],
      b = pixels[i * 4 + 2];
    const low = Math.min(r, g, b),
      spread = Math.max(r, g, b) - low;
    const floor = !airborne && i > n * n * 0.74 && spread < 8;
    if (i % n && i % n < n - 1 && low < (floor ? 185 : 249)) light[i] = 1;
  }
  // A majority vote removes isolated JPEG noise. Fill very small interior
  // gaps without closing the spaces between legs and antennae.
  for (let i = n + 1; i < n * n - n - 1; i++) {
    if (!(i % n) || i % n === n - 1) continue;
    const adjacent = light[i - 1] + light[i + 1] + light[i - n] + light[i + n];
    const diagonal = light[i - n - 1] + light[i - n + 1] + light[i + n - 1] + light[i + n + 1];
    if (adjacent + diagonal >= (light[i] ? 3 : 5)) mask[i] = 1;
  }
  const depth = new Float32Array(n * n);
  for (const step of [8, 4, 2, 1]) {
    const stride = n * step;
    for (let pass = 0; pass < 32; pass++) {
      for (let y = step; y < n - step; y += step)
        for (let x = step; x < n - step; x += step) {
          const i = y * n + x;
          if (!mask[i]) continue;
          if (!pass && step < 8) {
            if ((x / step) % 2) depth[i] = (depth[i - step] + depth[i + step]) / 2;
            else if ((y / step) % 2) depth[i] = (depth[i - stride] + depth[i + stride]) / 2;
          }
          const avg = (depth[i - step] + depth[i + step] + depth[i - stride] + depth[i + stride]) / 4;
          depth[i] = Math.max(0, depth[i] + 1.74 * (avg + step * step - depth[i]));
        }
    }
  }
  const pts: number[] = [],
    uv: number[] = [],
    faces: number[] = [];
  const ids = new Int32Array(n * n * 2).fill(-1);
  const winged = ["luna-moth", "monarch-butterfly", "horseshoe-bat", "manta-ray", "indian-peafowl"].includes(
    slug,
  );
  const scale = 3.08 / n;
  function vertex(i: number, side: number) {
    const key = i * 2 + (mask[i] ? side : 0);
    if (ids[key] !== -1) return ids[key];
    const x = i % n,
      y = Math.floor(i / n),
      dx = x / n - 0.5,
      dy = 0.5 - y / n;
    const dz = winged ? 0.19 * Math.abs(dx) : 0;
    const radius = (Math.sqrt(depth[i]) / n) * (winged ? 0.38 : 0.84);
    ids[key] = pts.length / 3;
    pts.push(dx * 3.08, dy * 3.08, (dz + (side ? -radius : radius)) * 3.08);
    uv.push((x + 0.5) / n, 1 - (y + 0.5) / n);
    return ids[key];
  }
  for (let i = 0; i < n * n - n - 1; i++) {
    if (i % n === n - 1) continue;
    for (const [a, b, c] of [
      [i, i + n, i + 1],
      [i + 1, i + n, i + n + 1],
    ]) {
      if (!(mask[a] || mask[b] || mask[c])) continue;
      faces.push(vertex(a, 0), vertex(b, 0), vertex(c, 0), vertex(a, 1), vertex(c, 1), vertex(b, 1));
    }
  }
  if (!faces.length) throw Error("Empty silhouette");
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(faces);
  geo.computeVertexNormals();
  const map = new THREE.Texture(image);
  map.colorSpace = THREE.SRGBColorSpace;
  map.needsUpdate = true;
  const material = new THREE.MeshStandardMaterial({ map, roughness: 0.88, color: 0xd6d8dc });
  const group = new THREE.Group();
  group.add(new THREE.Mesh(geo, material));
  // Snap each landmark to the nearest point on the front surface.
  const spots = (landmarks[slug] ?? []).map(([u, v]): Point => {
    let best = Infinity,
      at = 0;
    for (let i = 0; i < mask.length; i++) {
      if (!mask[i]) continue;
      const d = ((i % n) - (u * n) / 100) ** 2 + (Math.floor(i / n) - (v * n) / 100) ** 2;
      if (d < best) {
        best = d;
        at = i;
      }
    }
    const base = ids[at * 2] * 3;
    return [pts[base], pts[base + 1], pts[base + 2] + 2 * scale];
  });
  return { group, spots };
}
