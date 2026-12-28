/** The places a subject can stand in. The subject itself is at the origin. */
import * as THREE from "three";
import type { Place } from "../types";
import { canvasTexture, cloud, fbm, flame, glow, land, motes, plants, rng, scatter, sky, stars, water, type PlantKind, type Quality, type Spot, type Tick } from "./kit";

type Rider = { root: THREE.Group; size: THREE.Vector3 };
export type Scenery = {
  group: THREE.Group;
  dome: THREE.Mesh;
  /** Colour under the horizon, used for reflections. */
  floor: string;
  fog: [color: string, near: number, far: number];
  sun: { color: string; power: number; at: [number, number, number] };
  ambient: { sky: string; ground: string; power: number };
  /** True when the subject casts a shadow on the ground. */
  grounded: boolean;
  /** Camera turn around the subject, for things that face +x. */
  yaw: number;
  tick: Tick;
  /** How the subject moves here. */
  ride?: (r: Rider, t: number, dt: number) => void;
};

type Ground = { low: string; high: string; tip?: string; hills: number };
type Grow = [kind: PlantKind, count: number, scale: [number, number], tint?: string[], near?: boolean];
type Recipe = {
  sky: [string, string, string]; bend?: number; fog: [string, number, number];
  sun?: Scenery["sun"]; ambient?: Scenery["ambient"];
  ground?: Ground; grow?: Grow[]; clouds?: number; stars?: number;
  motes?: [count: number, color: string, size: number, speed: number];
};

const DAY: Scenery["sun"] = { color: "#fff0d2", power: 3, at: [-5, 9, 7] };
const SOFT: Scenery["ambient"] = { sky: "#d9ecff", ground: "#8f9a62", power: 1.5 };
const FLOWERS = ["#ff7d9c", "#ffd23f", "#ffffff", "#c79bff"];

const RECIPES: Record<Place, Recipe> = {
  savanna: {
    sky: ["#3f8fd8", "#a9d8ee", "#ffe2a6"], fog: ["#f3dfb2", 22, 80], ground: { low: "#d9b45c", high: "#c79a45", tip: "#e8cf80", hills: 1.6 }, clouds: 3,
    grow: [["acacia", 13, [1.5, 2.3]], ["bush", 14, [0.5, 1], ["#f0dc9a", "#dcd58c"]], ["grass", 420, [1, 2], ["#f3d987", "#dcb85c"], true], ["rock", 7, [0.5, 1.2], ["#e6c9a0"]]],
  },
  forest: {
    sky: ["#3f97cf", "#a5dcd9", "#eaf6c8"], fog: ["#b9dfc0", 13, 52], ground: { low: "#4f9b45", high: "#7dbb4d", tip: "#a7d263", hills: 1.8 },
    motes: [26, "#fff7c9", 0.12, 0.08],
    grow: [["broad", 26, [1.5, 2.7], ["#ffffff", "#dcf0c6", "#cfe8d8"]], ["bush", 16, [0.7, 1.3]], ["fern", 22, [0.7, 1.4], undefined, true], ["flower", 34, [0.7, 1.2], FLOWERS, true], ["grass", 340, [0.8, 1.6], undefined, true], ["rock", 5, [0.4, 0.9]]],
  },
  meadow: {
    sky: ["#3a8fe0", "#9fd9f7", "#fdf1cf"], fog: ["#d3ecdf", 22, 80], ground: { low: "#6fbf4a", high: "#a3d65a", tip: "#c7e577", hills: 2.4 }, clouds: 4,
    motes: [18, "#fffbe0", 0.12, 0.12],
    grow: [["broad", 12, [1.4, 2.2]], ["bush", 9, [0.6, 1.1]], ["flower", 150, [0.8, 1.5], FLOWERS, true], ["grass", 460, [0.8, 1.6], undefined, true]],
  },
  garden: {
    sky: ["#3a8fe0", "#a6def3", "#fff2cf"], fog: ["#d9efd9", 16, 60], ground: { low: "#8a5a38", high: "#7bbf4d", tip: "#b5de68", hills: 1.6 }, clouds: 3,
    motes: [18, "#fffbe0", 0.12, 0.12],
    grow: [["broad", 13, [1.3, 2.1]], ["bush", 14, [0.8, 1.4]], ["fern", 14, [0.7, 1.2], undefined, true], ["flower", 90, [0.8, 1.4], FLOWERS, true], ["grass", 320, [0.8, 1.5], undefined, true]],
  },
  desert: {
    sky: ["#3f94d8", "#b9e0ee", "#ffe6bd"], fog: ["#f6ddb0", 24, 90], ground: { low: "#e4b56e", high: "#f0cd8c", tip: "#f9e2b0", hills: 3.4 }, clouds: 1,
    grow: [["cactus", 13, [0.9, 1.8]], ["rock", 13, [0.5, 1.6], ["#e2a878", "#d99a66"]], ["grass", 70, [1, 1.7], ["#e5cf86"], true]],
  },
  ice: {
    sky: ["#3f86cc", "#b5def2", "#f4fbff"], fog: ["#dff1fa", 18, 70], ground: { low: "#cfe8f6", high: "#ffffff", tip: "#ffffff", hills: 2.6 },
    motes: [70, "#ffffff", 0.11, -0.7], ambient: { sky: "#e8f6ff", ground: "#a8c8e0", power: 1.6 },
    grow: [["ice", 22, [0.8, 3]]],
  },
  night: {
    sky: ["#071530", "#123f5e", "#2f7f83"], bend: 0.6, fog: ["#1b5260", 12, 54], stars: 420,
    sun: { color: "#cfe4ff", power: 2.5, at: [-5, 8, 7] }, ambient: { sky: "#8fc0e8", ground: "#1c3a38", power: 1.25 },
    ground: { low: "#1f5548", high: "#2f7a58", tip: "#3e8f64", hills: 1.6 }, motes: [34, "#d8ff8a", 0.2, 0],
    grow: [["broad", 22, [1.5, 2.6], ["#5d93a0", "#4c8290"]], ["fern", 22, [0.7, 1.4], ["#7fbfae"], true], ["mushroom", 16, [0.9, 2], ["#9dffc8"], true], ["grass", 280, [0.8, 1.5], ["#7ab59a"], true]],
  },
  reef: {
    sky: ["#0a86c0", "#27b7d6", "#0f6f9c"], fog: ["#1f9fc4", 9, 42], ground: { low: "#f0dca6", high: "#e4c98c", tip: "#fbeec6", hills: 1.4 },
    motes: [40, "#e8ffff", 0.09, 0.45], ambient: { sky: "#c9f6ff", ground: "#d8c48a", power: 1.9 }, sun: { color: "#e6fcff", power: 2.5, at: [-2, 10, 5] },
    grow: [["coral", 46, [0.8, 2], ["#ff8a7a", "#ffc05c", "#ff9fce", "#b38cff", "#ff6f61"], true], ["kelp", 11, [0.7, 1.2]], ["rock", 12, [0.6, 1.7], ["#8fb4bf"]]],
  },
  underwater: {
    sky: ["#1fa6dd", "#0c6fae", "#053a6b"], fog: ["#0b67a4", 9, 46], motes: [46, "#e8ffff", 0.09, 0.4],
    ambient: { sky: "#c4f0ff", ground: "#0f5c8f", power: 2 }, sun: { color: "#e2faff", power: 2.7, at: [-2, 10, 5] },
  },
  deep: {
    sky: ["#052a50", "#031b38", "#020f24"], fog: ["#03203f", 8, 34], ground: { low: "#17405a", high: "#0f3149", hills: 1.6 }, motes: [60, "#9ff3ff", 0.08, 0.12],
    ambient: { sky: "#7fc6ee", ground: "#0a2a40", power: 1.5 }, sun: { color: "#cfeeff", power: 2.2, at: [-3, 8, 7] },
    grow: [["rock", 20, [0.6, 2.2], ["#3f6b80"]], ["coral", 12, [0.6, 1.3], ["#5fd6d0", "#8f8cff"]]],
  },
  body: {
    sky: ["#ff9d8c", "#ffc7b5", "#ffe9df"], fog: ["#ffc7b8", 12, 46], motes: [16, "#ffffff", 0.14, 0.12],
    ambient: { sky: "#fff4ee", ground: "#ff9f8f", power: 1.8 }, sun: { color: "#fff1e4", power: 2.6, at: [-4, 7, 8] },
  },
  road: {
    sky: ["#2f86de", "#9fd6f6", "#fff0cf"], fog: ["#d6ecec", 24, 86], ground: { low: "#78c052", high: "#a4d560", hills: 2 }, clouds: 4,
  },
  rail: {
    sky: ["#2f86de", "#a4d8f4", "#ffeec6"], fog: ["#d9ecdf", 24, 86], ground: { low: "#8cc458", high: "#b3d966", hills: 3 }, clouds: 4,
  },
  sea: { sky: ["#2a7fd6", "#94d3f5", "#ffedc8"], fog: ["#bfe4f2", 28, 100], clouds: 5 },
  sky: { sky: ["#1f6fd2", "#6fbdf2", "#d9f1ff"], fog: ["#bfe2f8", 26, 90], ambient: { sky: "#e6f4ff", ground: "#c5dff2", power: 1.7 } },
  launch: { sky: ["#1557b8", "#6fbdf2", "#ffe9c4"], fog: ["#cfe6ee", 28, 100], ground: { low: "#86b85c", high: "#a9cf6c", hills: 1.2 }, clouds: 3 },
  space: {
    sky: ["#0a0826", "#130f3b", "#0a0826"], fog: ["#0a0826", 90, 200], stars: 1100,
    sun: { color: "#fff3df", power: 4, at: [-7, 4, 7] }, ambient: { sky: "#6f7fd8", ground: "#1c1547", power: 0.7 },
  },
  mars: {
    sky: ["#b06a48", "#e2a27a", "#f7d3ae"], fog: ["#e6ae86", 16, 60], ground: { low: "#b5552f", high: "#cf7446", tip: "#e39a68", hills: 2.8 }, motes: [20, "#ffe0c0", 0.09, 0.05],
    ambient: { sky: "#ffe1c9", ground: "#a5512f", power: 1.4 },
    grow: [["rock", 40, [0.25, 1.5], ["#c46a42", "#a85634"], true]],
  },
};

/** Repeats a strip so it can slide past forever. */
function conveyor(width: number, speed: number, make: (offset: number) => THREE.Object3D[]) {
  const group = new THREE.Group();
  for (const o of [...make(0), ...make(width)]) group.add(o);
  return { group, tick: (t: number) => void (group.position.x = -((t * speed) % width)) };
}

/** A little fish in outline, enough for a shoal far away. */
function fishShape() {
  const s = new THREE.Shape();
  s.moveTo(0.3, 0), s.quadraticCurveTo(0.12, 0.15, -0.12, 0.03), s.lineTo(-0.28, 0.13), s.lineTo(-0.23, 0), s.lineTo(-0.28, -0.13), s.lineTo(-0.12, -0.03), s.quadraticCurveTo(0.12, -0.15, 0.3, 0);
  return new THREE.ShapeGeometry(s, 5);
}

const box = (w: number, h: number, d: number, color: string, x: number, y: number, z: number) => {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshLambertMaterial({ color }));
  m.position.set(x, y, z);
  m.receiveShadow = true;
  return m;
};

export function createScenery(place: Place, quality: Quality): Scenery {
  const r = RECIPES[place];
  const small = quality === "low";
  const group = new THREE.Group();
  const ticks: Tick[] = [];
  const dome = sky(...r.sky, 120, r.bend ?? 0.6);
  group.add(dome);
  const out: Scenery = {
    group, dome, floor: r.ground?.low ?? r.sky[2], fog: r.fog, sun: r.sun ?? DAY, ambient: r.ambient ?? SOFT, yaw: 0,
    grounded: Boolean(r.ground), tick: (t, dt) => ticks.forEach((f) => f(t, dt)),
  };
  const moving = place === "road" || place === "rail";
  const height = (x: number, z: number) => {
    const d = Math.hypot(x, z * 1.15);
    const lift = THREE.MathUtils.smoothstep(d, 3.4, 11);
    const back = THREE.MathUtils.smoothstep(-z, 9, 30);
    return lift * (fbm(x * 0.13 + 3, z * 0.13) - 0.42) * 1.3 + back * (r.ground?.hills ?? 0) * (1.2 + fbm(x * 0.09, z * 0.09 + 6) * 2.4);
  };

  if (r.ground) {
    const low = new THREE.Color(r.ground.low), high = new THREE.Color(r.ground.high), tip = new THREE.Color(r.ground.tip ?? r.ground.high);
    const strip = height;
    const h = moving ? (x: number, z: number) => (z < -5 ? strip(x, z) * 0.55 : 0) : height;
    group.add(
      land(96, 60, small ? 54 : 88, h, (x, y, z, slope, c) => {
        const n = fbm(x * 0.45, z * 0.45);
        c.copy(low).lerp(high, n * 1.1).lerp(tip, THREE.MathUtils.clamp(y * 0.22, 0, 0.8)).multiplyScalar(1 - slope * 0.35);
      }),
    );
    group.children.at(-1)!.position.z = 0;
  }

  /** Behind and beside the subject, never between it and the reader. */
  const clear = (x: number, z: number, near: boolean) => (near ? Math.hypot(x, z) > 2.5 && !(z > 1.5 && Math.abs(x) < 2.8) : Math.hypot(x, z) > 5.6 && z < 1.5 - Math.abs(x) * 0.02);
  r.grow?.forEach(([kind, count, [a, b], tints, near], i) => {
    const n = small ? Math.ceil(count * (kind === "grass" ? 0.3 : 0.55)) : count;
    group.add(
      plants(kind, scatter(n, 11 + i * 17, near ? [-13, 13, -13, 4.6] : [-22, 22, -22, 0], (x, z, rand) =>
        clear(x, z, Boolean(near)) ? { x, y: height(x, z) - 0.05, z, s: a + rand() * (b - a), tint: tints?.[Math.floor(rand() * tints.length)] } : null),
      { shadow: kind !== "grass" && kind !== "flower", emissive: kind === "mushroom" && place === "night" ? "#1f8f62" : undefined }),
    );
  });
  if (r.clouds && !["sea"].includes(place)) {
    const rand = rng(5);
    for (let i = 0; i < r.clouds; i++) {
      const c = cloud(7 + rand() * 6, 0.92), x = (i / r.clouds - 0.4) * 44, y = 8.5 + rand() * 6;
      c.position.set(x, y, -34);
      group.add(c);
      ticks.push((t) => void (c.position.x = ((x + 34 + t * (moving ? 0.9 : 0.25)) % 68) - 34));
    }
  }
  if (r.stars) {
    const s = stars(small ? r.stars / 2 : r.stars, 90, place === "space" ? -1 : 0.05, place === "space" ? 0.75 : 0.65);
    group.add(s);
    ticks.push((t) => void (s.rotation.y = t * 0.006));
  }
  if (r.motes) {
    const [count, color, size, speed] = r.motes;
    const m = motes(small ? count / 2 : count, new THREE.Vector3(16, 7, 12), color, size, speed, place !== "ice");
    group.add(m.points);
    ticks.push(m.tick);
  }

  /* ------------------------------------------------------- moving places */
  const slab = (w: number, d: number, color: string, y: number, z = 0) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshLambertMaterial({ color }));
    m.rotation.x = -Math.PI / 2;
    m.position.set(0, y, z);
    m.receiveShadow = true;
    group.add(m);
  };
  const passing = (speed: number, layers: Array<[PlantKind, number, [number, number], [number, number], string[]?]>) => {
    const W = 44;
    const belt = conveyor(W, speed, (dx) =>
      layers.map(([kind, count, [a, b], [z0, z1], tints], i) =>
        plants(kind, scatter(small ? Math.ceil(count * 0.6) : count, 41 + i * 13, [-W / 2, W / 2, z0, z1], (x, z, rand): Spot => ({ x: x + dx, z, y: -0.03, s: a + rand() * (b - a), tint: tints?.[Math.floor(rand() * tints.length)] })), { shadow: false }),
      ),
    );
    group.add(belt.group);
    ticks.push(belt.tick);
  };

  if (place === "road") {
    out.yaw = 0.62;
    slab(96, 5.6, "#e9dfc8", 0.008), slab(96, 4.8, "#59616e", 0.016);
    const lines = conveyor(3, 5.2, (dx) => [box(1.3, 0.01, 0.12, "#ffffff", dx - 12, 0.026, 1.5)]);
    lines.group.clear();
    for (let i = -12; i < 13; i++) for (const z of [1.75, -1.75]) lines.group.add(box(1.4, 0.012, 0.11, "#ffffff", i * 3, 0.026, z));
    group.add(lines.group);
    ticks.push(lines.tick);
    passing(5.2, [["broad", 9, [1.4, 2.1], [-9.5, -4.4]], ["bush", 9, [0.7, 1.2], [-4.6, -3.5]], ["flower", 34, [0.9, 1.4], [-3.9, -3], FLOWERS], ["grass", 110, [0.8, 1.3], [3, 4]]]);
    out.ride = ({ root }, t) => void (root.position.y = 0.02 + Math.abs(Math.sin(t * 9)) * 0.012);
  } else if (place === "rail") {
    out.yaw = 0.62;
    slab(96, 2.6, "#a99a86", 0.008);
    const ties = conveyor(1, 7, () => []);
    for (let i = -26; i < 27; i++) ties.group.add(box(0.26, 0.06, 1.7, "#6b4c33", i, 0.03, 0));
    group.add(ties.group, box(96, 0.09, 0.07, "#c8ced6", 0, 0.09, 0.5), box(96, 0.09, 0.07, "#c8ced6", 0, 0.09, -0.5));
    ticks.push(ties.tick);
    passing(7, [["pine", 9, [1.3, 2.1], [-10, -4]], ["bush", 9, [0.7, 1.2], [-4, -2.6]], ["flower", 34, [0.9, 1.4], [-3, -1.8], FLOWERS], ["grass", 110, [0.8, 1.3], [2, 3.6]]]);
    out.ride = ({ root }, t) => void (root.position.y = 0.13 + Math.sin(t * 13) * 0.006);
  } else if (place === "sea") {
    out.yaw = 0.5;
    const sea = water(170, 170, "#0a6fa8", "#35c5d6", "#c7ecf8", { scale: 0.75 });
    group.add(sea.mesh);
    ticks.push((t, dt) => (sea.tick(t, dt), void 0));
    const isle = plants("palm", [{ x: -9, z: -17, y: 0.5, s: 1.5 }, { x: -10.6, z: -18, y: 0.4, s: 1.2, r: 2 }, { x: -7.6, z: -18.6, y: 0.4, s: 1.1, r: 4 }]);
    const sand = new THREE.Mesh(new THREE.SphereGeometry(4.2, 24, 12), new THREE.MeshLambertMaterial({ color: "#f3dda6" }));
    sand.scale.set(1, 0.17, 0.7), sand.position.set(-9, -0.05, -17.6);
    group.add(isle, sand);
    const belt = conveyor(60, 0.7, (dx) => [0, 1, 2].map((i) => { const c = cloud(9 + i * 2); c.position.set(-20 + i * 20 + dx, 7 + i * 2.2, -40); return c; }));
    group.add(belt.group), ticks.push(belt.tick);
    const wake = [0, 1, 2, 3, 4].map((i) => { const c = cloud(1.4, 0.7); c.position.set(-1.5 - i * 0.5, 0.05, 0.25 - (i % 2) * 0.5); c.scale.y = 0.3; group.add(c); return c; });
    ticks.push((t) => wake.forEach((c, i) => void ((c.material as THREE.SpriteMaterial).opacity = 0.35 + 0.3 * Math.sin(t * 2 + i))));
    out.ride = ({ root, size }, t) => {
      root.position.y = -size.y * 0.06 - 0.05 + Math.sin(t * 1.1) * 0.05;
      root.rotation.z = Math.sin(t * 0.9) * 0.03;
      root.rotation.x = Math.sin(t * 0.7 + 1) * 0.025;
    };
  } else if (place === "sky") {
    out.yaw = 0.5;
    const rand = rng(9);
    const flock = Array.from({ length: small ? 9 : 16 }, (_, i) => {
      const near = i % 5 === 0, c = cloud(near ? 3 : 5 + rand() * 6, near ? 0.6 : 0.95);
      c.position.set(rand() * 60 - 30, near ? -1.6 - rand() * 1.6 : rand() * 17 - 7, near ? 3 : -9 - rand() * 24);
      group.add(c);
      return { c, v: near ? 5 : 1.4 + 26 / (6 - c.position.z) };
    });
    ticks.push((_t, dt) => flock.forEach(({ c, v }) => void (c.position.x = c.position.x < -32 ? 32 : c.position.x - v * dt)));
    out.ride = ({ root }, t) => {
      root.position.y = Math.sin(t * 0.8) * 0.14;
      root.rotation.x = Math.sin(t * 0.6) * 0.05;
      root.rotation.z = 0.04 + Math.sin(t * 0.5) * 0.03;
    };
  } else if (place === "underwater" || place === "reef" || place === "deep") {
    if (place === "underwater") {
      const map = canvasTexture(64, 256, (c) => {
        const across = c.createLinearGradient(0, 0, 64, 0), down = c.createLinearGradient(0, 0, 0, 256);
        across.addColorStop(0, "#000"), across.addColorStop(0.5, "#fff"), across.addColorStop(1, "#000");
        down.addColorStop(0, "#fff"), down.addColorStop(1, "#000");
        c.fillStyle = across, c.fillRect(0, 0, 64, 256), c.globalCompositeOperation = "multiply", c.fillStyle = down, c.fillRect(0, 0, 64, 256);
      });
      const beam = new THREE.MeshBasicMaterial({ map, color: "#bdf1ff", transparent: true, opacity: 0.3, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
      for (let i = 0; i < 6; i++) {
        const m = new THREE.Mesh(new THREE.PlaneGeometry(1.6 + (i % 3) * 1.1, 17), beam);
        m.position.set(-8 + i * 3.4, 4.5, -8 - (i % 3) * 2), m.rotation.z = 0.26;
        group.add(m);
        ticks.push((t) => void (m.rotation.z = 0.26 + Math.sin(t * 0.3 + i) * 0.05));
      }
    }
    // A shoal in the distance keeps the water alive.
    const fish = new THREE.InstancedMesh(fishShape(), new THREE.MeshLambertMaterial({ color: { deep: "#3f8fb5", reef: "#ffcf4a" }[place as string] ?? "#8fd0ea", side: THREE.DoubleSide }), 26);
    const o = new THREE.Object3D(), seeds = Array.from({ length: 26 }, rng(14));
    ticks.push((t) => {
      seeds.forEach((s, i) => {
        o.position.set(((t * 0.9 + s * 4 + 13) % 26) - 13, 3.6 + Math.sin(t * 0.9 + s * 9) * 0.35 + (i % 6) * 0.3, -8 - (i % 5) * 0.6 + s);
        o.position.x += (i % 7) * 0.42 - 1.4, o.updateMatrix(), fish.setMatrixAt(i, o.matrix);
      });
      fish.instanceMatrix.needsUpdate = true;
    });
    fish.frustumCulled = false;
    group.add(fish);
  } else if (place === "launch") {
    out.yaw = 0.25;
    const pad = new THREE.Group();
    const steel = "#c8443a";
    pad.add(box(5, 0.24, 4, "#b9bec6", 0, -0.12, 0), box(0.5, 4, 0.5, steel, -1.35, 2, -0.6), box(0.9, 0.1, 0.12, steel, -0.85, 2.3, -0.5), box(0.9, 0.1, 0.12, steel, -0.85, 1.2, -0.5), box(0.12, 1, 0.12, "#eeeeee", -1.35, 4.4, -0.6));
    pad.traverse((c) => void (c.castShadow = true));
    group.add(pad);
    const ground = group.children.filter((c) => c !== dome && !(c instanceof THREE.Sprite));
    const f = flame(1.5, 0.26);
    group.add(f.group);
    const puffs = Array.from({ length: 12 }, () => { const c = cloud(1.6, 0); group.add(c); return c; });
    const high = Array.from({ length: 8 }, (_, i) => { const c = cloud(5 + (i % 3) * 2, 0); c.position.set(((i * 7) % 20) - 10, i * 4, -8 - (i % 4) * 3); group.add(c); return c; });
    const night = stars(500, 85, -1, 0.7);
    (night.material as THREE.Material).opacity = 0;
    group.add(night);
    let clock = 0;
    // Stand, ignite, climb, then sail among clouds before starting over.
    out.ride = ({ root }, t, dt) => {
      clock = (clock + dt) % 26;
      const lit = clock > 2.2, u = Math.max(0, clock - 3.4), climb = u ** 2 * 1.5;
      const shake = lit && u < 2.5 ? 0.02 : 0.004;
      root.position.set(Math.sin(t * 61) * shake, 0.02 + Math.min(0.5, climb * 0.2), Math.cos(t * 53) * shake);
      ground.forEach((g) => { g.position.y = (g.userData.y ??= g.position.y) - climb; g.visible = climb < 46; });
      f.group.visible = lit;
      f.group.position.copy(root.position);
      f.group.scale.setScalar(lit ? Math.min(1, (clock - 2.2) * 1.4) + 0.001 : 0.001);
      puffs.forEach((c, i) => {
        const age = (clock * 0.9 + i / 12) % 1, m = c.material as THREE.SpriteMaterial;
        const side = (i % 2 ? 1 : -1) * (0.4 + (i % 5) * 0.35);
        if (u < 3) c.position.set(side * age * 4, 0.1 - climb + age * 0.7, 0.4 - (i % 3) * 0.6);
        else c.position.set(side * 0.35 * (1 + age), -1.6 - age * 6, -0.2);
        c.scale.setScalar(1 + age * 2.6);
        m.opacity = lit ? (1 - age) * 0.85 : 0;
      });
      const up = THREE.MathUtils.smoothstep(u, 2.5, 5);
      high.forEach((c, i) => {
        c.position.y -= dt * (6 + (i % 3) * 2) * up;
        if (c.position.y < -9) c.position.y = 16;
        (c.material as THREE.SpriteMaterial).opacity = up * 0.9 * (1 - THREE.MathUtils.smoothstep(u, 14, 20));
      });
      (night.material as THREE.Material).opacity = THREE.MathUtils.smoothstep(u, 13, 20);
      dark.value = THREE.MathUtils.smoothstep(u, 10, 20) * (clock > 25 ? 26 - clock : 1);
    };
    const dark = { value: 0 };
    const shade = new THREE.Mesh(new THREE.SphereGeometry(100, 20, 12), new THREE.ShaderMaterial({
      side: THREE.BackSide, transparent: true, depthWrite: false, uniforms: { a: dark },
      vertexShader: "void main(){ gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }",
      fragmentShader: "uniform float a; void main(){ gl_FragColor = vec4(.02,.02,.09,a); }",
    }));
    shade.renderOrder = -1;
    group.add(shade);
    ticks.push(f.tick);
  } else if (place === "body") {
    const cell = new THREE.LatheGeometry([[0.001, 0.05], [0.12, 0.06], [0.24, 0.12], [0.32, 0.09], [0.35, 0], [0.32, -0.09], [0.24, -0.12], [0.12, -0.06], [0.001, -0.05]].map(([a, b]) => new THREE.Vector2(a, b)), 20);
    const n = small ? 16 : 30;
    const cells = new THREE.InstancedMesh(cell, new THREE.MeshLambertMaterial({ color: "#e8524a" }), n);
    const o = new THREE.Object3D(), rand = rng(3), s = Array.from({ length: n }, () => [rand(), rand(), rand()]);
    ticks.push((t) => {
      s.forEach(([a, b, c], i) => {
        const x = ((a * 30 + t * (0.5 + c * 0.5)) % 30) - 15;
        o.position.set(x, b * 9 - 2 + Math.sin(t * 0.7 + a * 9) * 0.3, -4 - c * 9);
        o.rotation.set(t * 0.4 + a * 6, t * 0.3 + b * 6, 0), o.scale.setScalar(0.8 + c), o.updateMatrix(), cells.setMatrixAt(i, o.matrix);
      });
      cells.instanceMatrix.needsUpdate = true;
    });
    cells.frustumCulled = false;
    group.add(cells);
  } else if (place === "space") {
    for (const [color, x, y, s] of [["#5a3fd6", -18, 6, 46], ["#b03f9e", 20, -8, 38], ["#2f6fd6", 6, 16, 34]] as const) {
      const g = glow(color, s, 0.3);
      g.position.set(x, y, -50);
      group.add(g);
    }
  } else if (place === "night") {
    const moon = new THREE.Mesh(new THREE.CircleGeometry(2.4, 40), new THREE.MeshBasicMaterial({ color: "#fdf6d8", fog: false }));
    moon.position.set(7, 14, -44);
    const halo = glow("#cfe6ff", 17, 0.5);
    halo.position.copy(moon.position);
    group.add(halo, moon);
  }
  return out;
}
