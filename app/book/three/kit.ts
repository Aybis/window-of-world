/**
 * Scenery shared by the gate, the opening world and every page's stage.
 * Everything is generated: no texture or model downloads for the landscape.
 */
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

export type Quality = "low" | "high";
export type Tick = (t: number, dt: number) => void;

export function rng(seed: number) {
  let s = seed;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) | 0;
    return (s >>> 0) / 4294967296;
  };
}

const lattice = (x: number, y: number, z: number) => {
  const n = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453;
  return n - Math.floor(n);
};
const smooth = (v: number) => v * v * (3 - 2 * v);

/** Value noise in 0..1. */
export function noise(x: number, y: number, z = 0) {
  const ix = Math.floor(x), iy = Math.floor(y), iz = Math.floor(z);
  const fx = smooth(x - ix), fy = smooth(y - iy), fz = smooth(z - iz);
  const mix = THREE.MathUtils.lerp;
  const plane = (k: number) =>
    mix(
      mix(lattice(ix, iy, k), lattice(ix + 1, iy, k), fx),
      mix(lattice(ix, iy + 1, k), lattice(ix + 1, iy + 1, k), fx),
      fy,
    );
  return mix(plane(iz), plane(iz + 1), fz);
}
export const fbm = (x: number, y: number) => noise(x, y) * 0.6 + noise(x * 2.3, y * 2.3, 7) * 0.28 + noise(x * 5, y * 5, 3) * 0.12;

/* ------------------------------------------------------------------ paint */

export function canvasTexture(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void, color = true) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  draw(canvas.getContext("2d")!);
  const map = new THREE.CanvasTexture(canvas);
  if (color) map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}

let softDot: THREE.Texture | null = null;
/** Shared round falloff used for glows, shadows and dust. */
export function dot() {
  return (softDot ??= canvasTexture(64, 64, (c) => {
    const g = c.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.35, "rgba(255,255,255,.55)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, 64, 64);
  }));
}

export function glow(color: THREE.ColorRepresentation, size: number, opacity = 1) {
  const s = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: dot(), color, opacity, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }),
  );
  s.scale.setScalar(size);
  return s;
}

export function blobShadow(w: number, d: number, opacity = 0.42) {
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(w, d),
    new THREE.MeshBasicMaterial({ map: dot(), color: "#10202e", transparent: true, opacity, depthWrite: false }),
  );
  m.rotation.x = -Math.PI / 2;
  m.renderOrder = 1;
  return m;
}

function tint(geo: THREE.BufferGeometry, paint: (p: THREE.Vector3, n: THREE.Vector3, out: THREE.Color) => void) {
  const { position, normal } = geo.attributes;
  const colors = new Float32Array(position.count * 3);
  const p = new THREE.Vector3(), n = new THREE.Vector3(), c = new THREE.Color();
  for (let i = 0; i < position.count; i++) {
    p.fromBufferAttribute(position, i);
    n.fromBufferAttribute(normal, i);
    paint(p, n, c);
    c.toArray(colors, i * 3);
  }
  geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  return geo;
}

/* -------------------------------------------------------------------- sky */

export function sky(top: string, middle: string, bottom: string, radius = 140, bend = 0.55) {
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: {
      a: { value: new THREE.Color(top) },
      b: { value: new THREE.Color(middle) },
      c: { value: new THREE.Color(bottom) },
      bend: { value: bend },
    },
    vertexShader: "varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }",
    fragmentShader: `
      varying vec3 d; uniform vec3 a,b,c; uniform float bend;
      void main(){
        float h = normalize(d).y;
        vec3 col = mix(c, b, smoothstep(-.06, bend*.45, h));
        col = mix(col, a, smoothstep(bend*.35, bend*1.25, h));
        gl_FragColor = vec4(col, 1.);
        #include <colorspace_fragment>
      }`,
  });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(radius, 24, 16), mat);
  mesh.renderOrder = -10;
  mesh.frustumCulled = false;
  return mesh;
}

export function stars(count: number, radius: number, minY = -1, size = 1.1) {
  const r = rng(11);
  const pos = new Float32Array(count * 3), col = new Float32Array(count * 3);
  const v = new THREE.Vector3(), c = new THREE.Color();
  for (let i = 0; i < count; i++) {
    do v.set(r() * 2 - 1, r() * 2 - 1, r() * 2 - 1); while (v.lengthSq() > 1 || v.normalize().y < minY);
    v.multiplyScalar(radius).toArray(pos, i * 3);
    c.setHSL(r() > 0.5 ? 0.6 : 0.12, 0.7, 0.72 + r() * 0.25).multiplyScalar(0.35 + r() ** 3 * 1.2).toArray(col, i * 3);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
  const points = new THREE.Points(
    geo,
    new THREE.PointsMaterial({ map: dot(), size: size * (radius / 60), vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }),
  );
  points.renderOrder = -9;
  points.frustumCulled = false;
  return points;
}

let cloudMap: THREE.Texture | null = null;
export function cloud(width: number, opacity = 0.95, color: THREE.ColorRepresentation = "#ffffff") {
  cloudMap ??= canvasTexture(256, 128, (c) => {
    const r = rng(5);
    const puff = (x: number, y: number, s: number, shade: string, a: number) => {
      const g = c.createRadialGradient(x, y, 0, x, y, s);
      g.addColorStop(0, `rgba(${shade},${a})`);
      g.addColorStop(0.6, `rgba(${shade},${a * 0.55})`);
      g.addColorStop(1, `rgba(${shade},0)`);
      c.fillStyle = g;
      c.fillRect(0, 0, 256, 128);
    };
    for (let i = 0; i < 26; i++) puff(50 + r() * 156, 84 + r() * 12, 14 + r() * 18, "188,208,232", 0.5);
    for (let i = 0; i < 34; i++) {
      const x = 44 + r() * 168;
      const lift = 1 - Math.abs(x - 128) / 100;
      puff(x, 78 - r() * 40 * lift, 12 + r() * 22 * (0.5 + lift), "255,255,255", 0.75);
    }
  });
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: cloudMap, transparent: true, opacity, color, depthWrite: false, fog: false }));
  s.scale.set(width, width / 2, 1);
  return s;
}

/* ------------------------------------------------------------------- land */

export function land(
  w: number,
  d: number,
  segments: number,
  height: (x: number, z: number) => number,
  paint: (x: number, y: number, z: number, slope: number, out: THREE.Color) => void,
) {
  const geo = new THREE.PlaneGeometry(w, d, segments, Math.round((segments * d) / w));
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) pos.setY(i, height(pos.getX(i), pos.getZ(i)));
  geo.computeVertexNormals();
  tint(geo, (p, n, c) => paint(p.x, p.y, p.z, 1 - n.y, c));
  const mesh = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ vertexColors: true }));
  mesh.receiveShadow = true;
  return mesh;
}

export function water(w: number, d: number, deep: string, shallow: string, skyColor: string, opts: { sun?: THREE.Vector3; scale?: number } = {}) {
  const uniforms = {
    t: { value: 0 },
    deep: { value: new THREE.Color(deep) },
    shallow: { value: new THREE.Color(shallow) },
    skyc: { value: new THREE.Color(skyColor) },
    sun: { value: (opts.sun ?? new THREE.Vector3(-0.4, 0.5, -0.7)).clone().normalize() },
    k: { value: opts.scale ?? 1 },
  };
  const mat = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: `
      uniform float t,k; varying vec3 w; varying float h;
      float wave(vec2 p){ return sin(p.x*.7*k+t*1.1)*.5 + sin(p.y*.9*k-t*.9+p.x*.3*k)*.35 + sin((p.x+p.y)*1.7*k+t*1.7)*.15; }
      void main(){ vec4 q = modelMatrix*vec4(position,1.); h = wave(q.xz); q.y += h*.11; w = q.xyz; gl_Position = projectionMatrix*viewMatrix*q; }`,
    fragmentShader: `
      uniform float t,k; uniform vec3 deep,shallow,skyc,sun; varying vec3 w; varying float h;
      void main(){
        vec2 p = w.xz*k;
        float far = exp(-length(cameraPosition-w)*.035);
        vec2 g = vec2(0.);
        // Five crossing swells; the short ones fade out before they shimmer.
        g += vec2(.8,.6)*.10*cos(dot(p,vec2(.8,.6))*1.3+t*1.1);
        g += vec2(-.5,.87)*.10*cos(dot(p,vec2(-.5,.87))*2.1-t*1.4+sin(p.x*.7));
        g += vec2(.97,-.26)*.12*far*cos(dot(p,vec2(.97,-.26))*4.3+t*2.+sin(p.y*1.3));
        g += vec2(-.34,-.94)*.12*far*cos(dot(p,vec2(-.34,-.94))*6.1-t*2.4+sin(p.x*1.9)*1.4);
        g += vec2(.6,-.8)*.10*far*far*cos(dot(p,vec2(.6,-.8))*11.+t*3.1+sin(p.y*3.1)*1.2);
        vec3 n = normalize(vec3(-g.x,1.,-g.y));
        vec3 v = normalize(cameraPosition-w);
        float f = pow(1.-max(dot(n,v),0.),3.);
        vec3 c = mix(deep, shallow, clamp(.5+h*.35+n.x*.9,0.,1.));
        c = mix(c, skyc, clamp(f*.85,0.,.8));
        float s = pow(max(dot(reflect(-sun,n),v),0.),90.);
        c += vec3(1.,.95,.8)*s*1.1;
        c += vec3(.9)*smoothstep(.62,.95,h*.6+n.z*1.9)*.3*far;
        gl_FragColor = vec4(c,1.);
        #include <colorspace_fragment>
      }`,
  });
  const geo = new THREE.PlaneGeometry(w, d, 36, 24);
  geo.rotateX(-Math.PI / 2);
  const mesh = new THREE.Mesh(geo, mat);
  const tick: Tick = (t) => void (uniforms.t.value = t);
  return { mesh, tick };
}

/* ------------------------------------------------------------------ plants */

let leafMap: THREE.Texture | null = null;
/** Left: a spray of leaves. Middle: a needled branch. Last column: solid. */
function leafAtlas() {
  return (leafMap ??= canvasTexture(1088, 512, (c) => {
    const r = rng(12);
    const shade = (v: number) => `hsl(${74 + v * 34} ${18 + v * 14}% ${66 + v * 32}%)`;
    for (let i = 0; i < 95; i++) {
      const a = r() * 6.283, d = Math.sqrt(r()) * 196, size = 30 + r() * 26;
      c.save();
      c.translate(256 + Math.cos(a) * d, 256 + Math.sin(a) * d);
      c.rotate(a + (r() - 0.5) * 2);
      c.fillStyle = shade((i / 95) * 0.6 + r() * 0.4);
      c.beginPath(), c.moveTo(-size, 0), c.quadraticCurveTo(0, -size * 0.72, size, 0), c.quadraticCurveTo(0, size * 0.72, -size, 0), c.fill();
      c.strokeStyle = "rgb(60 80 40 / 0.28)", c.lineWidth = 2.5, c.beginPath(), c.moveTo(-size, 0), c.lineTo(size, 0), c.stroke();
      c.restore();
    }
    c.lineCap = "round";
    const twig = (x: number, y: number, a: number, len: number) => {
      for (let i = 0; i < len / 5; i++) for (const s of [-1, 1]) {
        const px = x + Math.cos(a) * i * 5, py = y + Math.sin(a) * i * 5, b = a + s * (0.75 + r() * 0.35), l = 30 * (1 - (i * 5) / len) + 18;
        c.strokeStyle = shade(r()), c.lineWidth = 5, c.beginPath(), c.moveTo(px, py), c.lineTo(px + Math.cos(b) * l, py + Math.sin(b) * l), c.stroke();
      }
    };
    twig(768, 30, Math.PI / 2, 440);
    for (let i = 0; i < 7; i++) for (const s of [-1, 1]) twig(768, 60 + i * 54, Math.PI / 2 - s * 0.85, 205 - Math.abs(i - 3) * 22);
    c.fillStyle = "#fff", c.fillRect(1026, 0, 62, 512);
  }));
}

/** Points every corner at the solid patch, so bark ignores the leaf picture. */
function solidUv(geo: THREE.BufferGeometry) {
  const n = geo.attributes.position.count;
  geo.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(n * 2).map((_, i) => (i % 2 ? 0.5 : 0.972)), 2));
  return geo;
}

/** One leafy card. `normal` rounds the shading so a crown reads as one mass. */
function card(size: number, tile: 0 | 1) {
  const g = new THREE.PlaneGeometry(size, size).toNonIndexed();
  const uv = g.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setX(i, (tile * 512 + 4 + uv.getX(i) * 504) / 1088);
  return g;
}

/** A crown: a dark core wrapped in leaf cards that face outwards. */
function foliage(r: number, x: number, y: number, z: number, seed: number, dark: string, light: string, squash: number, cards: number) {
  const rand = rng(seed * 97 + 5), out: THREE.BufferGeometry[] = [];
  const core = blob(r * 0.72, seed, 1, 0.3);
  core.scale(1, squash, 1), core.translate(x, y, z);
  out.push(solidUv(tint(core, (_p, n, c) => c.set(dark).multiplyScalar(0.95 + n.y * 0.25))));
  const a = new THREE.Color(dark), b = new THREE.Color(light), n = new THREE.Vector3(), q = new THREE.Quaternion(), m = new THREE.Matrix4(), out3 = new THREE.Vector3(0, 0, 1);
  for (let i = 0; i < cards; i++) {
    const h = 1 - (2 * (i + 0.5)) / cards, a0 = i * 2.399 + seed, k = Math.sqrt(1 - h * h);
    n.set(Math.cos(a0) * k, h, Math.sin(a0) * k);
    const g = card(r * (1.05 + rand() * 0.35), 0);
    g.rotateZ(rand() * 6.28);
    q.setFromUnitVectors(out3, n.clone().add(new THREE.Vector3(rand() - 0.5, rand() - 0.2, rand() - 0.5).multiplyScalar(0.9)).normalize());
    g.applyMatrix4(m.makeRotationFromQuaternion(q));
    g.translate(x + n.x * r * 0.68, y + n.y * r * 0.68 * squash, z + n.z * r * 0.68);
    const normals = g.attributes.normal, lift = THREE.MathUtils.clamp(0.5 + n.y * 0.42 + (rand() - 0.5) * 0.4, 0, 1);
    for (let j = 0; j < normals.count; j++) normals.setXYZ(j, n.x, n.y * 0.8 + 0.35, n.z);
    out.push(tint(g, (_p, _n, c) => c.copy(a).lerp(b, lift)));
  }
  return out;
}

function blob(radius: number, seed: number, detail: number, rough: number) {
  const geo = new THREE.IcosahedronGeometry(radius, detail);
  const pos = geo.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const n = noise(v.x * 2.4 / radius + seed, v.y * 2.4 / radius, v.z * 2.4 / radius + seed);
    v.multiplyScalar(1 - rough / 2 + n * rough);
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  geo.computeVertexNormals();
  return geo;
}

function trunk(h: number, r0: number, r1: number, color: string, lean = 0) {
  const geo = new THREE.CylinderGeometry(r1, r0, h, 7, 3).toNonIndexed();
  geo.translate(0, h / 2, 0);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) pos.setX(i, pos.getX(i) + lean * (pos.getY(i) / h) ** 2);
  geo.computeVertexNormals();
  const base = new THREE.Color(color);
  return tint(geo, (p, _n, c) => c.copy(base).multiplyScalar(0.7 + 0.5 * noise(p.x * 9, p.y * 3, p.z * 9)));
}

function leafy(geo: THREE.BufferGeometry, dark: string, light: string, y0: number, y1: number) {
  const a = new THREE.Color(dark), b = new THREE.Color(light);
  return tint(geo, (p, n, c) => {
    const lift = THREE.MathUtils.clamp((p.y - y0) / (y1 - y0), 0, 1);
    const speckle = noise(p.x * 7, p.y * 7, p.z * 7);
    c.copy(a).lerp(b, THREE.MathUtils.clamp(lift * 0.55 + n.y * 0.2 + speckle * 0.42, 0, 1));
  });
}

/** A curved leaf blade from the origin along +x, drooping by `droop`. */
function frond(length: number, width: number, droop: number, segments = 5) {
  const geo = new THREE.PlaneGeometry(length, width, segments, 2);
  geo.rotateX(-Math.PI / 2);
  geo.translate(length / 2, 0, 0);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const u = pos.getX(i) / length;
    const side = pos.getZ(i) / (width / 2);
    const taper = Math.sin(Math.PI * Math.min(1, 0.12 + u * 0.88)) ** 0.6;
    pos.setZ(i, pos.getZ(i) * taper);
    pos.setY(i, Math.sin(u * 1.5) * length * 0.18 - droop * u * u * length - Math.abs(side) * width * 0.22 * taper);
  }
  geo.computeVertexNormals();
  return geo.toNonIndexed();
}

export type PlantKind = "broad" | "pine" | "palm" | "acacia" | "bush" | "fern" | "grass" | "flower" | "rock" | "cactus" | "coral" | "kelp" | "ice" | "mushroom";

/** Kinds whose crowns are leaf cards. */
const LEAFY = new Set<PlantKind>(["broad", "pine", "acacia", "bush"]);

function plantGeometry(kind: PlantKind): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];
  const crown = (r: number, x: number, y: number, z: number, seed: number, dark: string, light: string, squash = 0.86) =>
    parts.push(...foliage(r, x, y, z, seed, dark, light, squash, r > 0.8 ? 26 : 17));
  if (kind === "broad") {
    parts.push(trunk(1.5, 0.17, 0.09, "#6e4c30"));
    ([[0, 2.25, 0, 0.92], [0.62, 1.85, 0.15, 0.62], [-0.62, 1.9, 0.1, 0.66], [0.1, 1.8, 0.58, 0.6], [-0.1, 1.9, -0.55, 0.6], [0.3, 2.75, -0.1, 0.55]] as const)
      .forEach(([x, y, z, r], i) => crown(r, x, y, z, i * 3.7, "#4c9040", "#b4e673"));
  } else if (kind === "pine") {
    parts.push(trunk(0.9, 0.13, 0.09, "#5d4029"));
    const dark = new THREE.Color("#2f6b43"), light = new THREE.Color("#86bd62");
    const core = new THREE.ConeGeometry(0.42, 2.7, 9).toNonIndexed();
    core.translate(0, 2, 0);
    parts.push(solidUv(tint(core, (_p, _n, c) => c.set("#265a3b"))));
    for (let i = 0; i < 8; i++) {
      const r = 1.02 - i * 0.118, count = Math.round(9 - i * 0.7);
      for (let j = 0; j < count; j++) {
        const a = (j / count) * 6.283 + i * 0.6, g = card(r * 1.25, 1);
        // The branch hangs from the stem: tip outwards, drooping.
        g.translate(0, -r * 0.62, 0), g.rotateX(-0.98 + i * 0.06), g.translate(0, 0.98 + i * 0.36, 0), g.rotateY(a);
        const nr = g.attributes.normal;
        for (let k = 0; k < nr.count; k++) nr.setXYZ(k, Math.sin(a) * 0.7, 0.75, Math.cos(a) * 0.7);
        parts.push(tint(g, (p, _n, c) => c.copy(dark).lerp(light, Math.min(1, Math.hypot(p.x, p.z) / (r * 1.2)) * 0.7 + i * 0.05)));
      }
    }
    const top = card(0.9, 1);
    top.rotateZ(Math.PI), top.scale(0.34, 1, 1), top.translate(0, 3.6, 0);
    const side = top.clone().rotateY(Math.PI / 2);
    for (const g of [top, side]) parts.push(tint(g, (_p, _n, c) => c.copy(light)));
  } else if (kind === "palm") {
    parts.push(trunk(2.9, 0.14, 0.08, "#8d6f4c", 0.55));
    for (let i = 0; i < 9; i++) {
      const g = frond(1.55, 0.42, 0.5 + (i % 3) * 0.14);
      g.rotateY((i / 9) * Math.PI * 2 + (i % 2) * 0.2);
      g.translate(0.55, 2.9, 0);
      parts.push(leafy(g, "#1c6b38", "#9bd95a", 2, 3.2));
    }
    for (let i = 0; i < 3; i++) {
      const g = blob(0.13, i, 1, 0.1);
      g.translate(0.55 + Math.cos(i * 2.1) * 0.16, 2.76, Math.sin(i * 2.1) * 0.16);
      parts.push(leafy(g, "#5d3a1c", "#a8713a", 2.6, 2.9));
    }
  } else if (kind === "acacia") {
    parts.push(trunk(1.9, 0.14, 0.07, "#6a4b30", 0.18));
    ([[0.18, 2.1, 0, 1.05], [0.95, 2, 0.2, 0.66], [-0.65, 1.98, -0.1, 0.7], [0.1, 2.02, 0.6, 0.62]] as const)
      .forEach(([x, y, z, r], i) => crown(r, x, y, z, i * 2.9 + 1, "#7b8f35", "#d3da6a", 0.34));
  } else if (kind === "bush") {
    ([[0, 0.3, 0, 0.48], [0.4, 0.22, 0.1, 0.34], [-0.36, 0.24, 0.12, 0.36]] as const)
      .forEach(([x, y, z, r], i) => crown(r, x, y, z, i * 5.1, "#4a9440", "#b2e56c"));
  } else if (kind === "fern") {
    for (let i = 0; i < 9; i++) {
      const g = frond(0.85, 0.2, 0.42 + (i % 2) * 0.22, 4);
      g.rotateZ(0.55);
      g.rotateY((i / 9) * Math.PI * 2);
      parts.push(leafy(g, "#15603a", "#6cc653", 0, 0.5));
    }
  } else if (kind === "grass") {
    const r = rng(3);
    for (let i = 0; i < 7; i++) {
      const h = 0.2 + r() * 0.24;
      const g = new THREE.BufferGeometry();
      const lean = r() * 0.16;
      g.setAttribute("position", new THREE.BufferAttribute(new Float32Array([-0.022, 0, 0, 0.022, 0, 0, lean, h, 0.02]), 3));
      g.setAttribute("normal", new THREE.BufferAttribute(new Float32Array([0, 1, 0, 0, 1, 0, 0, 1, 0]), 3));
      g.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(6), 2));
      g.rotateY(r() * 6.28);
      g.translate(r() * 0.24 - 0.12, 0, r() * 0.24 - 0.12);
      parts.push(tint(g, (p, _n, c) => c.set("#3f8f3c").lerp(new THREE.Color("#b9e36a"), p.y / 0.44)));
    }
  } else if (kind === "flower") {
    parts.push(trunk(0.42, 0.014, 0.01, "#4d9c45", 0.03));
    for (let i = 0; i < 6; i++) {
      const g = blob(0.075, i, 1, 0.1);
      g.scale(1, 0.4, 1);
      g.translate(0.03 + Math.cos((i / 6) * 6.28) * 0.09, 0.44, Math.sin((i / 6) * 6.28) * 0.09);
      parts.push(tint(g, (_p, _n, c) => c.set("#ffffff")));
    }
    const eye = blob(0.055, 9, 1, 0.1);
    eye.translate(0.03, 0.46, 0);
    parts.push(tint(eye, (_p, _n, c) => c.set("#ffb400")));
  } else if (kind === "rock") {
    const g = blob(0.5, 4, 2, 0.75);
    g.scale(1.15, 0.7, 0.9);
    g.translate(0, 0.16, 0);
    parts.push(tint(g, (p, n, c) => c.set("#77808a").lerp(new THREE.Color("#c4c8c4"), n.y * 0.45 + noise(p.x * 6, p.y * 6, p.z * 6) * 0.4)));
  } else if (kind === "cactus") {
    const limb = (x: number, y: number, h: number, r: number) => {
      const g = new THREE.CapsuleGeometry(r, h, 4, 10).toNonIndexed();
      g.translate(x, y + h / 2, 0);
      parts.push(tint(g, (p, _n, c) => c.set("#2f7a4a").lerp(new THREE.Color("#7fc06a"), 0.5 + 0.5 * Math.sin(Math.atan2(p.z, p.x - x) * 9))));
    };
    limb(0, 0.1, 1.6, 0.2), limb(0.45, 0.75, 0.55, 0.13), limb(-0.42, 0.55, 0.6, 0.13);
  } else if (kind === "coral") {
    const r = rng(8);
    for (let i = 0; i < 16; i++) {
      const g = new THREE.CapsuleGeometry(0.055, 0.35 + r() * 0.5, 3, 6).toNonIndexed();
      g.translate(0, 0.32, 0);
      g.rotateZ((r() - 0.5) * 1.7);
      g.rotateY(r() * 6.28);
      parts.push(tint(g, (p, _n, c) => c.set("#c9c9c9").lerp(new THREE.Color("#ffffff"), Math.min(1, p.y * 1.2))));
    }
  } else if (kind === "kelp") {
    for (let i = 0; i < 9; i++) {
      const g = frond(0.75, 0.17, 0.1, 3);
      g.rotateZ(0.7);
      g.rotateY(i * 2.4);
      g.translate(Math.sin(i) * 0.05, i * 0.42, 0);
      parts.push(leafy(g, "#1f5a3a", "#a9b348", 0, 4));
    }
    parts.push(trunk(4, 0.03, 0.02, "#4a7a3a"));
  } else if (kind === "ice") {
    const g = blob(0.9, 6, 1, 0.7).toNonIndexed();
    g.scale(1.3, 0.85, 1);
    g.translate(0, 0.25, 0);
    g.computeVertexNormals();
    parts.push(tint(g, (p, n, c) => c.set("#8fc6e8").lerp(new THREE.Color("#ffffff"), 0.35 + n.y * 0.5 + p.y * 0.2)));
  } else if (kind === "mushroom") {
    parts.push(trunk(0.32, 0.05, 0.035, "#e8dcc8"));
    const g = new THREE.SphereGeometry(0.2, 12, 6, 0, 6.28, 0, 1.6).toNonIndexed();
    g.scale(1, 0.7, 1);
    g.translate(0, 0.3, 0);
    parts.push(tint(g, (p, _n, c) => c.set("#ffffff").multiplyScalar(0.7 + p.y)));
  }
  const leaves = LEAFY.has(kind);
  for (const p of parts) {
    if (leaves && p.attributes.position.count !== 6) solidUv(p);
    for (const name of Object.keys(p.attributes)) if (!["position", "normal", "color", ...(leaves ? ["uv"] : [])].includes(name)) p.deleteAttribute(name);
  }
  return mergeGeometries(parts.map((p) => (p.index ? p.toNonIndexed() : p)))!;
}

const plantCache = new Map<PlantKind, THREE.BufferGeometry>();
export type Spot = { x: number; y?: number; z: number; s?: number; r?: number; tint?: THREE.ColorRepresentation };

/** Draws every spot in one call. `glowing` keeps colours bright at night. */
export function plants(kind: PlantKind, spots: Spot[], opts: { shadow?: boolean; emissive?: THREE.ColorRepresentation } = {}) {
  let geo = plantCache.get(kind);
  if (!geo) plantCache.set(kind, (geo = plantGeometry(kind)));
  const leaves = LEAFY.has(kind);
  const mat = new THREE.MeshLambertMaterial({
    vertexColors: true,
    side: leaves || ["palm", "fern", "grass", "kelp"].includes(kind) ? THREE.DoubleSide : THREE.FrontSide,
    emissive: opts.emissive ?? "#000000",
    ...(leaves && { map: leafAtlas(), alphaTest: 0.42 }),
  });
  // Both faces of a leaf card share the crown's rounded normal.
  if (leaves) mat.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace("#include <normal_fragment_begin>", "float faceDirection = 1.; vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;");
  };
  const mesh = new THREE.InstancedMesh(geo, mat, spots.length);
  const o = new THREE.Object3D();
  const c = new THREE.Color();
  spots.forEach((s, i) => {
    o.position.set(s.x, s.y ?? 0, s.z);
    o.rotation.y = s.r ?? i * 2.399;
    o.scale.setScalar(s.s ?? 1);
    o.updateMatrix();
    mesh.setMatrixAt(i, o.matrix);
    mesh.setColorAt(i, c.set(s.tint ?? "#ffffff"));
  });
  mesh.castShadow = opts.shadow ?? kind !== "grass";
  mesh.userData.shared = true;
  mesh.computeBoundingSphere();
  return mesh;
}

/** Scatters spots inside a box, skipping anything `reject` refuses. */
export function scatter(count: number, seed: number, box: [x0: number, x1: number, z0: number, z1: number], make: (x: number, z: number, r: () => number) => Spot | null) {
  const r = rng(seed);
  const out: Spot[] = [];
  for (let i = 0; i < count * 6 && out.length < count; i++) {
    const s = make(box[0] + r() * (box[1] - box[0]), box[2] + r() * (box[3] - box[2]), r);
    if (s) out.push({ r: r() * 6.28, ...s });
  }
  return out;
}

/* --------------------------------------------------------------- particles */

/** Motes that rise (bubbles, embers), fall (snow, petals) or hover (fireflies). */
export function motes(count: number, box: THREE.Vector3, color: THREE.ColorRepresentation, size: number, speed: number, additive = true) {
  const r = rng(21);
  const pos = new Float32Array(count * 3);
  const seed = Float32Array.from({ length: count }, () => r() * 6.28);
  for (let i = 0; i < count; i++) {
    pos[i * 3] = (r() - 0.5) * box.x;
    pos[i * 3 + 1] = r() * box.y;
    pos[i * 3 + 2] = (r() - 0.5) * box.z;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.PointsMaterial({
    map: dot(), color, size, transparent: true, depthWrite: false, fog: false,
    blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
  });
  const points = new THREE.Points(geo, mat);
  points.frustumCulled = false;
  const tick: Tick = (t, dt) => {
    for (let i = 0; i < count; i++) {
      let y = pos[i * 3 + 1] + speed * dt * (0.6 + (seed[i] % 1));
      if (y > box.y) y -= box.y;
      if (y < 0) y += box.y;
      pos[i * 3 + 1] = y + (speed ? 0 : Math.sin(t + seed[i]) * dt * 0.25);
      pos[i * 3] += Math.sin(t * 0.8 + seed[i]) * dt * 0.22;
    }
    geo.attributes.position.needsUpdate = true;
    mat.opacity = 0.75 + 0.25 * Math.sin(t * 2.3);
  };
  return { points, tick };
}

/** A rocket or balloon flame: two nested cones that flicker. */
export function flame(length: number, radius: number) {
  const g = new THREE.Group();
  const cone = (l: number, r: number, color: string, opacity: number) => {
    const m = new THREE.Mesh(
      new THREE.ConeGeometry(r, l, 14, 1, true),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false, toneMapped: false }),
    );
    m.rotation.x = Math.PI;
    m.position.y = -l / 2;
    g.add(m);
    return m;
  };
  const outer = cone(length, radius, "#ff7a1a", 0.7);
  const inner = cone(length * 0.62, radius * 0.6, "#fff0b0", 0.95);
  const halo = glow("#ff8a2a", radius * 7, 0.8);
  halo.position.y = -length * 0.18;
  g.add(halo);
  const tick: Tick = (t) => {
    outer.scale.set(1, 0.85 + 0.2 * Math.sin(t * 31) + 0.1 * Math.sin(t * 53), 1);
    outer.position.y = (-length * outer.scale.y) / 2;
    inner.scale.y = 0.9 + 0.14 * Math.sin(t * 41);
    inner.position.y = (-length * 0.62 * inner.scale.y) / 2;
  };
  return { group: g, tick };
}

/* ------------------------------------------------------------------ system */

export function detectQuality(): Quality {
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  const weak = (nav.deviceMemory ?? 8) <= 4 || (nav.hardwareConcurrency ?? 8) <= 4 || nav.connection?.saveData;
  return weak ? "low" : "high";
}

export function hasWebGL() {
  try {
    return Boolean(document.createElement("canvas").getContext("webgl2"));
  } catch {
    return false;
  }
}

/** Reflections picked up from a scene's own sky, so metal matches its place. */
export function skyReflections(renderer: THREE.WebGLRenderer, dome: THREE.Mesh, ground: string) {
  const scene = new THREE.Scene();
  const copy = new THREE.Mesh(dome.geometry, dome.material);
  const floor = new THREE.Mesh(new THREE.CircleGeometry(120, 24), new THREE.MeshBasicMaterial({ color: ground, fog: false }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -8;
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(12, 12, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(7, 6.6, 6), fog: false }));
  lamp.position.set(-40, 70, 50);
  scene.add(copy, floor, lamp);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const target = pmrem.fromScene(scene, 0.03, 1, 200);
  pmrem.dispose();
  floor.geometry.dispose();
  lamp.geometry.dispose();
  return target;
}

export function disposeTree(root: THREE.Object3D) {
  root.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.geometry && !m.material) return;
    if (!m.userData.shared && !(o instanceof THREE.Sprite)) m.geometry?.dispose();
    for (const mat of [m.material].flat()) {
      if (!mat) continue;
      for (const v of Object.values(mat)) if (v instanceof THREE.Texture && v !== softDot && v !== cloudMap && v !== leafMap) v.dispose();
      mat.dispose();
    }
    if (o instanceof THREE.InstancedMesh) o.dispose();
  });
}

/**
 * One canvas, one loop. Pauses off-screen and in hidden tabs, and lowers the
 * pixel ratio when a device cannot keep up.
 */
export class Player {
  readonly renderer: THREE.WebGLRenderer;
  readonly quality = detectQuality();
  private raf = 0;
  private last = 0;
  private time = 0;
  private ratio: number;
  private slow = 0;
  private frames = 0;
  private visible = true;
  private cleanups: Array<() => void> = [];

  constructor(
    private canvas: HTMLCanvasElement,
    private frame: (t: number, dt: number) => void,
    private resize: (w: number, h: number) => void,
  ) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: this.quality === "high", powerPreference: "default", alpha: false });
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.shadowMap.enabled = this.quality === "high";
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.renderer.shadowMap.autoUpdate = false;
    this.ratio = Math.min(devicePixelRatio, this.quality === "high" ? 1.75 : 1);
    const ro = new ResizeObserver(() => this.fit());
    ro.observe(canvas.parentElement!);
    const io = new IntersectionObserver(([e]) => {
      this.visible = e.isIntersecting;
      this.wake();
    });
    io.observe(canvas);
    const onVisibility = () => this.wake();
    document.addEventListener("visibilitychange", onVisibility);
    this.cleanups.push(() => ro.disconnect(), () => io.disconnect(), () => document.removeEventListener("visibilitychange", onVisibility));
  }

  start() {
    this.fit();
    this.wake();
  }

  private fit() {
    const { clientWidth: w, clientHeight: h } = this.canvas.parentElement!;
    if (!w || !h) return;
    this.renderer.setPixelRatio(this.ratio);
    this.renderer.setSize(w, h, false);
    this.resize(w, h);
  }

  private wake() {
    cancelAnimationFrame(this.raf);
    if (!this.visible || document.hidden) return;
    this.last = performance.now();
    this.raf = requestAnimationFrame(this.loop);
  }

  private loop = (now: number) => {
    this.raf = requestAnimationFrame(this.loop);
    const ms = now - this.last;
    this.last = now;
    const dt = Math.min(ms / 1000, 0.05);
    this.time += dt;
    this.frame(this.time, dt);
    // Skip the first second: shaders are still compiling.
    if (++this.frames < 60) return;
    this.slow += ms > 26 ? 1 : -0.5;
    if (this.slow < 0) this.slow = 0;
    if (this.slow > 45 && this.ratio > 0.7) {
      this.ratio = Math.max(0.7, this.ratio * 0.78);
      this.slow = 0;
      this.fit();
    }
  };

  shadowsChanged() {
    this.renderer.shadowMap.needsUpdate = true;
  }

  dispose() {
    cancelAnimationFrame(this.raf);
    this.cleanups.forEach((f) => f());
    this.renderer.dispose();
  }
}
