/** The land behind the gate: one picture that shows what the whole book holds. */
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { SceneItem } from "../scene-items";
import { blobShadow, cloud, disposeTree, fbm, flame, glow, land, motes, plants, scatter, sky, skyReflections, stars, water, type Quality, type Tick } from "./kit";
import { buildModel, type Built } from "./models";

const SEA = -0.55;

type Actor = { item: SceneItem; root: THREE.Group; built: Built; tick?: Tick; pop: number; centre: THREE.Vector3; radius: number; hop: number };
export type ScreenSpot = { id: string; x: number; y: number; r: number; depth: number; shown: boolean };

export function createWorld(renderer: THREE.WebGLRenderer, quality: Quality, items: SceneItem[]) {
  const small = quality === "low";
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, 1, 0.5, 260);
  const ticks: Tick[] = [];
  const actors: Actor[] = [];
  let tall = innerHeight > innerWidth;
  /** Portrait squeezes the same land sideways instead of building another. */
  let sx = tall ? 0.46 : 1;
  let stage = new THREE.Group();
  let gone = false;

  const dome = sky("#1b3f9c", "#54b4f3", "#ffe9c4", 150, 0.72);
  scene.add(dome);
  const reflections = skyReflections(renderer, dome, "#7fae5a");
  scene.environment = reflections.texture;
  scene.environmentIntensity = 0.55;
  scene.fog = new THREE.Fog("#cfe6f2", 34, 120);
  const night = stars(small ? 160 : 380, 110, 0.3, 0.75);
  scene.add(night);
  scene.add(new THREE.HemisphereLight("#cfe8ff", "#8a9a55", 1.55));
  const sun = new THREE.DirectionalLight("#fff0cf", 3);
  sun.position.set(-14, 20, 15);
  if (!small) {
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, { left: -20, right: 20, top: 16, bottom: -14, near: 1, far: 60 });
    sun.shadow.bias = -0.0015;
    sun.shadow.normalBias = 0.04;
  }
  scene.add(sun, sun.target);

  const shore = (z: number) => 3.9 + Math.sin(z * 0.42) * 0.9 + Math.max(0, z - 5) * 0.12 - Math.max(0, -z - 4) * 0.25;
  const height = (wx: number, z: number) => {
    const x = wx / sx;
    const plain = fbm(x * 0.14 + 9, z * 0.14) * 1.1 - 0.42;
    const flat = 1 - Math.exp(-(((x + 3) / 9) ** 2) - ((z + 2) / 8) ** 2) * 0.85;
    const hills = THREE.MathUtils.smoothstep(-z, 9.5, 24) * (3 + fbm(x * 0.11, z * 0.1 + 4) * 7) * THREE.MathUtils.smoothstep(9 - x, 0, 12);
    const out = THREE.MathUtils.smoothstep(x, shore(z) - 0.7, shore(z) + 2.2);
    return plain * flat * (1 - out) + hills * (1 - out) - out * 1.9;
  };

  function buildLand() {
    stage = new THREE.Group();
    const grass = new THREE.Color("#6fbf4a"), lush = new THREE.Color("#3f9a45"), sun1 = new THREE.Color("#b9dc62"), sand = new THREE.Color("#f3dda6"), far = new THREE.Color("#6f9fc4");
    stage.add(
      land(74 * sx + (tall ? 16 : 0), 62, small ? 70 : 120, height, (x, y, z, slope, c) => {
        const n = fbm(x * 0.4, z * 0.4);
        c.copy(grass).lerp(n > 0.5 ? sun1 : lush, Math.abs(n - 0.5) * 1.7);
        c.lerp(sand, THREE.MathUtils.smoothstep(0.02 - y, 0, 0.42));
        c.lerp(far, THREE.MathUtils.smoothstep(-z, 12, 31) * 0.72);
        c.multiplyScalar(1 - slope * 0.3);
      }),
    );
    const sea = water(120, 90, "#0a6fa8", "#3fd0d8", "#bfe9f7", { sun: new THREE.Vector3(-0.5, 0.55, -0.65), scale: 0.9 });
    sea.mesh.position.set(20 * sx, SEA, -14);
    stage.add(sea.mesh);
    ticks.push(sea.tick);

    // A volcano on the skyline, with a wisp of steam.
    const cone = new THREE.LatheGeometry([[9.5, 0], [5.6, 2.6], [2.9, 5.6], [1.35, 8.4], [0.95, 8.7], [0.6, 8.3]].map(([a, b]) => new THREE.Vector2(a, b)), 40);
    const cp = cone.attributes.position, colors = new Float32Array(cp.count * 3), cc = new THREE.Color();
    for (let i = 0; i < cp.count; i++) {
      const a = Math.atan2(cp.getZ(i), cp.getX(i)), k = 1 + 0.09 * Math.sin(a * 9) + 0.05 * Math.sin(a * 17);
      cp.setX(i, cp.getX(i) * k), cp.setZ(i, cp.getZ(i) * k);
      cc.set("#5d9a8c").lerp(new THREE.Color("#7d86b8"), cp.getY(i) / 8.7).multiplyScalar(0.94 + 0.08 * Math.sin(a * 9)).toArray(colors, i * 3);
    }
    cone.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    cone.computeVertexNormals();
    const volcano = new THREE.Mesh(cone, new THREE.MeshLambertMaterial({ vertexColors: true }));
    volcano.position.set(-8.5 * sx, 0.4, -34);
    volcano.scale.x = tall ? 0.62 : 1;
    const steam = cloud(5, 0.75);
    steam.position.set(-8 * sx, 10.3, -34);
    stage.add(volcano, steam);

    // Roads and rails follow the land.
    const ribbon = (points: THREE.Vector3[], width: number, color: string, lift: number, closed: boolean) => {
      const curve = new THREE.CatmullRomCurve3(points, closed);
      const n = 90, pos: number[] = [], idx: number[] = [];
      for (let i = 0; i <= n; i++) {
        const p = curve.getPointAt(i / n), d = curve.getTangentAt(i / n), nx = -d.z, nz = d.x;
        for (const s of [-1, 1]) {
          const x = p.x + nx * s * width, z = p.z + nz * s * width;
          pos.push(x, Math.max(height(x, z), height(p.x, p.z)) + lift, z);
        }
        if (i < n) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
      g.setIndex(idx);
      g.computeVertexNormals();
      const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color, side: THREE.DoubleSide }));
      m.receiveShadow = true;
      stage.add(m);
      return curve;
    };
    const loop = Array.from({ length: 12 }, (_, i) => {
      const a = (i / 12) * Math.PI * 2;
      return new THREE.Vector3((-3.3 + Math.cos(a) * 5.4) * sx, 0, -3.6 + Math.sin(a) * 2.7);
    });
    ribbon(loop, 0.62, "#efe2c0", 0.03, true);
    roadCurve = ribbon(loop, 0.5, "#59616e", 0.055, true);

    const wall = new THREE.MeshLambertMaterial({ color: "#e9e2d2" });
    const deck: THREE.BufferGeometry[] = [];
    const from = -30, to = 5.6;
    for (let x = from; x <= to; x += 2.6) {
      const g = new THREE.BoxGeometry(0.5, 3.4, 0.7);
      g.translate(x * sx, 0.1, -9.6);
      deck.push(g);
    }
    const beam = new THREE.BoxGeometry((to - from + 34) * sx, 0.24, 1.1);
    beam.translate(((from + to + 34) / 2) * sx, 1.85, -9.6);
    deck.push(beam);
    for (let x = to; x < 34; x += 4) {
      const g = new THREE.BoxGeometry(0.5, 4.6, 0.7);
      g.translate(x * sx, -0.4, -9.6);
      deck.push(g);
    }
    const viaduct = new THREE.Mesh(mergeGeometries(deck)!, wall);
    viaduct.castShadow = viaduct.receiveShadow = true;
    stage.add(viaduct);

    // A village inside the ring road.
    const houses: Array<[number, number, string, number]> = [[-5.3, -4.2, "#e4573d", 0.4], [-3.4, -3.2, "#f0a22e", -0.3], [-1.5, -4.3, "#3f8fd6", 0.2], [-3.6, -5, "#d9476f", 0]];
    houses.forEach(([x, z, roofColor, yaw]) => {
      const g = new THREE.Group();
      const body = new THREE.Mesh(new THREE.BoxGeometry(1, 0.72, 0.8), new THREE.MeshLambertMaterial({ color: "#fff5e2" }));
      body.position.y = 0.36;
      const roof = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.92, 0.66, 4, 1), new THREE.MeshLambertMaterial({ color: roofColor, flatShading: true }));
      roof.rotation.y = Math.PI / 4, roof.scale.set(1, 1, 0.9), roof.position.y = 1.04;
      const door = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.4, 0.04), new THREE.MeshLambertMaterial({ color: "#7a4a2a" }));
      door.position.set(0, 0.2, 0.41);
      const pane = new THREE.MeshLambertMaterial({ color: "#8fd3f0", emissive: "#2a5566" });
      for (const s of [-0.31, 0.31]) {
        const w = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.2, 0.04), pane);
        w.position.set(s, 0.42, 0.41), g.add(w);
      }
      g.add(body, roof, door);
      g.traverse((o) => void (o.castShadow = true));
      const k = tall ? 0.72 : 0.95;
      g.position.set(x * sx, height(x * sx, z), z), g.rotation.y = yaw, g.scale.setScalar(k);
      stage.add(g);
    });

    const dry = (x: number, z: number) => x / sx < shore(z) - 0.9;
    const onRoad = (x: number, z: number) => {
      const d = Math.hypot((x / sx + 3.3) / 5.4, (z + 3.6) / 2.7);
      return d < 1.32;
    };
    const taken = (x: number, z: number, pad: number) => items.some((it) => { const p = tall ? it.tall : it.wide; return p[1] < 3 && Math.hypot(p[0] - x, p[2] - z) < pad * Math.max(0.5, it.scale) && !it.moves; });
    const spot = (x: number, z: number, s: number, tintColor?: string) => ({ x, y: height(x, z) - 0.05, z, s, tint: tintColor });
    const k = tall ? 0.8 : 1;
    const greens = ["#ffffff", "#e2f5c8", "#d2ecd8", "#fff0c0"];
    stage.add(
      plants("broad", scatter(small ? 22 : 40, 31, [-24 * sx, 3 * sx, -20, -10.8], (x, z, r) => (dry(x, z) ? spot(x, z, (0.8 + r() * 0.7) * k, greens[(r() * 4) | 0]) : null))),
      plants("pine", scatter(small ? 14 : 30, 47, [-26 * sx, 1 * sx, -25, -13], (x, z, r) => (dry(x, z) ? spot(x, z, (0.9 + r() * 0.7) * k) : null))),
      plants("broad", scatter(tall ? 3 : 9, 77, [-18 * sx, -9.5 * sx, -7, 3.4], (x, z, r) => (!onRoad(x, z) && !taken(x, z, 1.5) ? spot(x, z, (0.95 + r() * 0.5) * k, greens[(r() * 4) | 0]) : null))),
      plants("palm", (tall ? [[1.55, -6.6], [1.35, 0.2]] : [[2.7, -6.8], [3.4, -1.2], [2.3, -0.2], [-14.6, 7.8]]).map(([x, z], i) => ({ ...spot(x, z, (0.95 + (i % 2) * 0.25) * k), r: i * 1.9 + 0.4 }))),
      plants("bush", scatter(small ? 16 : 30, 13, [-16 * sx, 3.4 * sx, -7.6, 9.4], (x, z, r) => (dry(x, z) && !onRoad(x, z) && !taken(x, z, 1.5) ? spot(x, z, (0.5 + r() * 0.5) * k, greens[(r() * 4) | 0]) : null))),
      plants("fern", scatter(small ? 10 : 22, 17, [-15 * sx, 2 * sx, 3, 10.4], (x, z, r) => (dry(x, z) && !taken(x, z, 1.2) ? spot(x, z, 0.5 + r() * 0.5) : null))),
      plants("rock", scatter(9, 5, [2 * sx, 6 * sx, -3, 10], (x, z, r) => (Math.abs(x / sx - shore(z)) < 1.2 && !taken(x, z, 1.4) ? spot(x, z, 0.3 + r() * 0.5) : null))),
      plants("flower", scatter(small ? 60 : 170, 23, [-15 * sx, 3.2 * sx, 0.4, 10.8], (x, z, r) => (dry(x, z) ? spot(x, z, 0.62 + r() * 0.5, ["#ff6f91", "#ffd23f", "#ffffff", "#c79bff", "#ff9d5c"][(r() * 5) | 0]) : null)), { shadow: false }),
      plants("grass", scatter(small ? 200 : 900, 29, [-16 * sx, 3.4 * sx, -0.4, 11.6], (x, z, r) => (dry(x, z) ? spot(x, z, 0.6 + r() * 0.8) : null))),
    );

    /* furniture that belongs to single subjects */
    for (const it of items) {
      const [x, y, z] = tall ? it.tall : it.wide;
      const g = height(x, z);
      if (it.id === "body/heart") {
        const marble = new THREE.MeshStandardMaterial({ color: "#f6efe6", roughness: 0.4 });
        const base = new THREE.Mesh(new THREE.LatheGeometry([[0.001, 0], [0.62, 0], [0.62, 0.14], [0.46, 0.22], [0.36, 0.5], [0.36, 0.9], [0.5, 1.04], [0.58, 1.14], [0.58, 1.22], [0.001, 1.22]].map(([a, b]) => new THREE.Vector2(a, b)), 32), marble);
        base.position.set(x, g, z), base.castShadow = base.receiveShadow = true;
        const bell = new THREE.Mesh(
          new THREE.LatheGeometry([[0.54, 0], [0.54, 0.78], [0.46, 1.08], [0.26, 1.28], [0.001, 1.34]].map(([a, b]) => new THREE.Vector2(a, b)), 32),
          new THREE.MeshStandardMaterial({ color: "#eaf8ff", transparent: true, opacity: 0.16, roughness: 0.04, metalness: 0.1, depthWrite: false, side: THREE.DoubleSide, envMapIntensity: 2.4 }),
        );
        bell.position.set(x, g + 1.22, z), bell.renderOrder = 4;
        const halo = glow("#ff8f7a", 3, 0.45);
        halo.position.set(x, g + 1.75, z - 0.3);
        stage.add(base, bell, halo);
      } else if (it.id === "atlas") {
        const brass = new THREE.MeshStandardMaterial({ color: "#d9a03a", metalness: 0.85, roughness: 0.25 });
        const arc = new THREE.Mesh(new THREE.TorusGeometry(0.8, 0.045, 10, 48, Math.PI * 1.15), brass);
        arc.position.set(x, g + y + 0.675, z), arc.rotation.z = -Math.PI * 0.9 + 0.1;
        const foot = new THREE.Mesh(new THREE.LatheGeometry([[0.001, 0], [0.62, 0], [0.6, 0.08], [0.22, 0.18], [0.07, 0.34], [0.07, 0.6], [0.001, 0.62]].map(([a, b]) => new THREE.Vector2(a, b)), 32), brass);
        foot.position.set(x, g, z), foot.castShadow = arc.castShadow = true;
        stage.add(arc, foot);
      } else if (it.id === "fruits/pineapple") {
        const weave = new THREE.MeshLambertMaterial({ color: "#c58b4a", side: THREE.DoubleSide });
        const mat = new THREE.Mesh(new THREE.LatheGeometry([[0.001, 0.1], [0.95, 0.1], [1.25, 0.34], [1.32, 0.34], [1, 0.03], [0.001, 0.03]].map(([a, b]) => new THREE.Vector2(a, b)), 28), weave);
        mat.position.set(x + (tall ? 0.25 : 0.42), g + 0.02, z + 0.25), mat.scale.set(1, 1, 0.78), mat.castShadow = mat.receiveShadow = true;
        if (tall) mat.scale.multiplyScalar(0.86);
        stage.add(mat);
      } else if (it.id === "night/barn-owl") {
        const bark = new THREE.MeshLambertMaterial({ color: "#5d4630" });
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.46, y - g + 0.25, 10), bark);
        post.position.set(x, (y + g) / 2 - 0.1, z), post.castShadow = true;
        stage.add(post, plants("mushroom", [0, 1, 2, 3, 4].map((i) => ({ x: x + Math.cos(i * 1.4) * 0.72, y: height(x + Math.cos(i * 1.4) * 0.72, z + 0.5) - 0.02, z: z + 0.5 + Math.sin(i * 1.4) * 0.25, s: 0.9 + (i % 3) * 0.4, tint: "#a9ffd0" })), { emissive: "#1f8f62" }));
      } else if (it.id === "vehicles/rocket") {
        const trail = [0, 1, 2, 3, 4, 5].map((i) => {
          const c = cloud(1.5 + i * 0.62, 0.92 - i * 0.05);
          c.position.set(x - 0.05 * i, y - 1.2 - i * 0.98, z - 0.2 - i * 0.05);
          c.scale.y = c.scale.x * 0.72;
          return c;
        });
        stage.add(...trail);
      }
    }

    const heaven: Array<[number, number, number, number]> = tall
      ? [[-4.4, 12, -20, 6], [5.4, 14.6, -24, 6.6], [2.2, 7, -28, 7], [-6.8, 15.6, -26, 5]]
      : [[-14.5, 8.6, -24, 8.5], [-1.6, 12.6, -26, 7.5], [14.5, 8.8, -26, 10], [7, 11.6, -28, 7], [19, 12.6, -28, 8]];
    heaven.forEach(([x, y, z, w], i) => {
      const c = cloud(w);
      c.position.set(x, y, z);
      stage.add(c);
      if (i < 3) ticks.push((t) => void (c.position.x = x + Math.sin(t * 0.06 + i * 2) * 1.6));
    });
    const pollen = motes(small ? 14 : 30, new THREE.Vector3(24 * sx, 6, 10), "#fff6c4", 0.13, 0.1);
    pollen.points.position.set(-3 * sx, 0.4, 5);
    stage.add(pollen.points);
    ticks.push(pollen.tick);
    scene.add(stage);
  }

  let roadCurve: THREE.CatmullRomCurve3;
  buildLand();

  /* ------------------------------------------------------------- subjects */

  function stageActor(a: Actor) {
    const { item, root, built } = a;
    const [x, y, z] = tall ? item.tall : item.wide;
    const air = y > 3;
    const g = air || item.moves === "breach" || item.moves === "leap" || item.moves === "sail" ? 0 : height(x, z);
    const inner = built.group;
    const s = item.scale * (tall && !air ? 0.86 : 1);
    inner.scale.setScalar(s);
    inner.userData.rest = s;
    root.position.set(x, g + y, z);
    root.rotation.set(0, item.yaw ?? 0, 0);
    a.centre.set(0, (built.size.y * s) / 2, 0);
    a.radius = (Math.max(built.size.x, built.size.y) * s) / 2;
    root.children.filter((c) => c !== inner).forEach((c) => (root.remove(c), disposeTree(c)));

    switch (item.moves) {
      case "drive":
        a.tick = (t) => {
          const u = (t * 0.032) % 1, p = roadCurve.getPointAt(u), d = roadCurve.getTangentAt(u);
          root.position.set(p.x, height(p.x, p.z) + 0.07, p.z);
          root.rotation.y = Math.atan2(-d.z, d.x);
        };
        break;
      case "rail":
        inner.rotation.y = 0;
        a.tick = (t) => {
          const span = 60 * sx;
          root.position.set(-span * 0.62 + ((t * 3.1 + span * 0.42) % span), 1.98, -9.6);
          root.rotation.y = 0;
        };
        break;
      case "fly":
        a.tick = (t) => {
          root.position.set(x + Math.sin(t * 0.16) * 2.6 * sx, y + Math.sin(t * 0.7) * 0.18, z);
          root.rotation.set(Math.cos(t * 0.16) * -0.1, item.yaw ?? 0, 0.13);
        };
        break;
      case "launch": {
        root.rotation.z = -0.16;
        const f = flame(1.5, 0.24);
        f.group.position.y = 0.05;
        root.add(f.group);
        a.tick = (t, dt) => {
          f.tick(t, dt);
          root.position.set(x + Math.sin(t * 0.5) * 0.08, y + Math.sin(t * 0.8) * 0.3, z);
        };
        break;
      }
      case "float":
        a.tick = (t) => {
          root.position.set(x + Math.sin(t * 0.22) * 0.7, y + Math.sin(t * 0.42) * 0.4, z);
          root.rotation.y = t * 0.08;
        };
        break;
      case "breach": {
        for (let i = 0; i < 6; i++) {
          const foam = cloud(1.5, 0.8);
          foam.position.set(-2.2 + i * 0.85, 0.85 + (i % 2) * 0.12, 0.7), foam.scale.y = 0.42;
          root.add(foam);
        }
        a.tick = (t) => {
          root.position.set(x + Math.sin(t * 0.35) * 0.5, -1.35 + Math.sin(t * 0.62) * 0.4, z);
          root.rotation.z = -0.34 - Math.sin(t * 0.62 + 0.9) * 0.1;
        };
        break;
      }
      case "leap":
        a.tick = (t) => {
          const u = (t * 0.42) % 2.1, k = Math.min(u, 1);
          root.position.set(x - 0.9 + k * 1.8, SEA - 1.1 + Math.sin(k * Math.PI) * 2.1, z);
          root.rotation.z = Math.cos(k * Math.PI) * 0.8;
        };
        break;
      case "sail":
        a.tick = (t) => {
          root.position.y = SEA + 0.02 + Math.sin(t * 0.9) * 0.07;
          root.rotation.z = Math.sin(t * 0.7) * 0.03;
        };
        break;
      case "flutter":
        a.tick = (t) => {
          root.position.set(x + Math.sin(t * 0.7) * 0.9, y + Math.sin(t * 1.9) * 0.3, z + Math.cos(t * 0.5) * 0.4);
          root.rotation.y = Math.sin(t * 0.7) * 0.5;
          inner.scale.x = s * (0.45 + 0.55 * Math.abs(Math.cos(t * 9)));
        };
        break;
      default:
        a.tick = undefined;
        if (!air && !["body/heart", "atlas", "night/barn-owl"].includes(item.id)) {
          const shade = blobShadow(built.size.x * s * 1.25, Math.max(1, built.size.z * s * 1.9), small ? 0.55 : 0.32);
          shade.position.y = 0.05;
          root.add(shade);
        }
    }
    if (item.id.startsWith("space/")) inner.traverse((o) => { if (o instanceof THREE.Mesh && "fog" in o.material) o.material.fog = false; });
  }

  async function load(onEach: (id: string) => void) {
    const queue = items.filter((i) => !(small && i.extra));
    const worker = async () => {
      for (let item = queue.shift(); item && !gone; item = queue.shift()) {
        try {
          const built = await buildModel(item.model, quality);
          if (gone) return built.dispose();
          const root = new THREE.Group();
          root.add(built.group);
          scene.add(root);
          const a: Actor = { item, root, built, pop: 0, centre: new THREE.Vector3(), radius: 1, hop: 0 };
          stageActor(a);
          actors.push(a);
          renderer.shadowMap.needsUpdate = true;
          onEach(item.id);
        } catch (error) {
          console.warn("skipped", item.id, error);
        }
      }
    };
    await Promise.all([worker(), worker(), worker()]);
  }

  /* --------------------------------------------------------------- camera */

  const home = new THREE.Vector3(), aim = new THREE.Vector3(), v = new THREE.Vector3(), w = new THREE.Vector3();
  let width = 1, screenH = 1;
  let zoom: { actor: Actor; k: number } | null = null;

  function resize(nw: number, nh: number) {
    width = nw, screenH = nh;
    const portrait = nw / nh < 0.82;
    if (portrait !== tall) {
      tall = portrait;
      sx = tall ? 0.46 : 1;
      ticks.length = 0;
      scene.remove(stage);
      disposeTree(stage);
      buildLand();
      actors.forEach(stageActor);
      renderer.shadowMap.needsUpdate = true;
    }
    camera.aspect = nw / nh;
    if (tall) {
      camera.fov = 50;
      const need = 5.9 / (Math.tan((camera.fov * Math.PI) / 360) * camera.aspect);
      home.set(0, 9.6, Math.max(22, need + 4));
      aim.set(0, 7.1, 0);
    } else {
      camera.fov = 36;
      const need = 15.4 / (Math.tan((camera.fov * Math.PI) / 360) * camera.aspect);
      home.set(0, 6.2, THREE.MathUtils.clamp(need + 1, 23, 34));
      aim.set(0, 5.5, 0);
    }
    camera.updateProjectionMatrix();
  }

  return {
    scene,
    camera,
    load,
    resize,
    hop(id: string) {
      const a = actors.find((x) => x.item.id === id);
      if (a) a.hop = 1;
    },
    zoomTo(id: string) {
      const actor = actors.find((x) => x.item.id === id);
      if (actor) zoom = { actor, k: 0 };
      return Boolean(actor);
    },
    /** `enter` runs 0..1 while the visitor walks through the gate. */
    update(t: number, dt: number, enter: number, look: { x: number; y: number }) {
      ticks.forEach((f) => f(t, dt));
      night.rotation.y = t * 0.004;
      for (const a of actors) {
        a.built.tick?.(t, dt);
        a.tick?.(t, dt);
        if (a.pop < 1) {
          a.pop = Math.min(1, a.pop + dt * 1.5);
          const e = 1 - (1 - a.pop) ** 3;
          a.root.scale.setScalar(Math.max(0.001, e * (1 + 0.18 * Math.sin(a.pop * Math.PI))));
        } else if (a.hop > 0) {
          a.hop = Math.max(0, a.hop - dt * 1.25);
          const b = Math.abs(Math.sin(a.hop * Math.PI * 2)) * a.hop;
          a.root.scale.set(1 - b * 0.05, 1 + b * 0.12, 1 - b * 0.05);
        }
      }
      const e = 1 - (1 - enter) ** 2;
      camera.position.set(home.x + look.x * (tall ? 0.5 : 1.3), home.y - (1 - e) * 2.6 + look.y * 0.4, home.z + (1 - e) * 9);
      w.copy(aim).setY(aim.y - (1 - e) * 0.8);
      if (zoom) {
        zoom.k = Math.min(1, zoom.k + dt * 1.35);
        const z = zoom.k * zoom.k * (3 - 2 * zoom.k);
        zoom.actor.root.localToWorld(v.copy(zoom.actor.centre));
        w.lerp(v, z);
        const near = v.clone().add(new THREE.Vector3(0, zoom.actor.radius * 0.3, zoom.actor.radius * 3.2));
        camera.position.lerp(near, z);
      }
      camera.lookAt(w);
    },
    /** Where each subject is on screen, for the real links laid over it. */
    spots(): ScreenSpot[] {
      return actors.map((a) => {
        a.root.localToWorld(v.copy(a.centre));
        const depth = v.distanceTo(camera.position);
        const r = ((a.radius * 0.92) / (depth * Math.tan((camera.fov * Math.PI) / 360))) * (screenH / 2);
        v.project(camera);
        const x = ((v.x + 1) / 2) * width, y = ((1 - v.y) / 2) * screenH;
        return { id: a.item.id, x, y, r, depth, shown: a.pop > 0.5 && v.z < 1 && x > -r && x < width + r && y > -r && y < screenH + r };
      });
    },
    dispose() {
      gone = true;
      actors.forEach((a) => a.built.dispose());
      disposeTree(scene);
      reflections.dispose();
    },
  };
}
