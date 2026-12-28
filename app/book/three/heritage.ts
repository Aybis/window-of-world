/** The ancestors of today's vehicles, built from simple parts. Fronts face +x. */
import * as THREE from "three";
import { TransportMaterials } from "../../transport/three/materials";
import { enableShadows, hullGeometry, rod, tube, type BuiltVehicle, type VehicleBuilder } from "../../transport/three/models/helpers";

type V3 = [number, number, number];

/** Small builder so each vehicle below reads as a parts list. */
function kit() {
  const mats = new TransportMaterials();
  const group = new THREE.Group();
  const wheels: THREE.Object3D[] = [];
  const add = <T extends THREE.Object3D>(o: T, at: V3 = [0, 0, 0], turn: V3 = [0, 0, 0], parent: THREE.Object3D = group) => {
    o.position.set(...at);
    o.rotation.set(...turn);
    parent.add(o);
    return o;
  };
  const box = (s: V3, m: THREE.Material, at: V3, turn?: V3) => add(new THREE.Mesh(new THREE.BoxGeometry(...s), m), at, turn);
  const cyl = (r0: number, r1: number, h: number, m: THREE.Material, at: V3, turn?: V3, sides = 24) =>
    add(new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, sides), m), at, turn);
  const ball = (r: number, m: THREE.Material, at: V3, scale: V3 = [1, 1, 1]) => {
    const o = add(new THREE.Mesh(new THREE.SphereGeometry(r, 28, 18), m), at);
    o.scale.set(...scale);
    return o;
  };
  const bar = (a: V3, b: V3, r: number, m: THREE.Material) => group.add(rod(a, b, r, m, 8));
  const pipe = (points: V3[], r: number, m: THREE.Material) => group.add(tube(points, r, m, 22, 8));
  /** Side silhouette in x/y, pulled across z. */
  const slab = (points: Array<[number, number]>, depth: number, m: THREE.Material, bevel = 0.05, z = 0) => {
    const shape = new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y)));
    const geo = new THREE.ExtrudeGeometry(shape, { depth: depth - bevel * 2, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 4, curveSegments: 10 });
    geo.translate(0, 0, -depth / 2 + bevel);
    return add(new THREE.Mesh(geo, m), [0, 0, z]);
  };
  const spline = (points: Array<[number, number]>, n = 48) =>
    new THREE.CatmullRomCurve3(points.map(([x, y]) => new THREE.Vector3(x, y, 0)), true, "catmullrom", 0.4).getPoints(n).map((p) => [p.x, p.y] as [number, number]);
  const wheel = (r: number, at: V3, spokes: number, rim: THREE.Material, tyre: THREE.Material = mats.rubber, thick = 0.035) => {
    const w = new THREE.Group();
    w.add(new THREE.Mesh(new THREE.TorusGeometry(r - thick, thick, 10, 40), tyre));
    w.add(new THREE.Mesh(new THREE.TorusGeometry(r - thick * 2.1, thick * 0.55, 8, 40), rim));
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.13, r * 0.13, 0.12, 14), rim);
    hub.rotation.x = Math.PI / 2;
    w.add(hub);
    for (let i = 0; i < spokes; i++) {
      const a = (i / spokes) * Math.PI * 2;
      w.add(rod([0, 0, 0], [Math.cos(a) * (r - thick), Math.sin(a) * (r - thick), 0], Math.max(0.008, thick * 0.32), rim, 6));
    }
    wheels.push(w);
    return add(w, at);
  };
  const done = (update?: BuiltVehicle["update"]): BuiltVehicle => {
    enableShadows(group);
    return {
      group,
      materials: mats,
      update: (t, dt, moving) => {
        if (moving) for (const w of wheels) w.rotation.z -= dt * 5;
        update?.(t, dt, moving);
      },
    };
  };
  return { mats, group, add, box, cyl, ball, bar, pipe, slab, spline, wheel, done };
}

const benz: VehicleBuilder = () => {
  const { mats, box, cyl, bar, pipe, wheel, done } = kit();
  const steel = mats.metal("#5b6068", 0.45), wood = mats.matte("#5a3118", 0.5), brass = mats.metal("#c99a3f", 0.28), leather = mats.matte("#231814", 0.55);
  for (const z of [-0.62, 0.62]) wheel(0.66, [-0.62, 0.66, z], 24, steel, mats.rubber, 0.026);
  wheel(0.44, [1.12, 0.44, 0], 18, steel, mats.rubber, 0.024);
  bar([-0.62, 0.66, -0.62], [-0.62, 0.66, 0.62], 0.035, steel);
  for (const z of [-0.3, 0.3]) pipe([[-1.15, 0.66, z], [-0.3, 0.62, z], [0.6, 0.62, z * 0.8], [1.02, 0.95, z * 0.2]], 0.032, steel);
  bar([1.12, 0.44, 0.07], [1.04, 1.02, 0], 0.024, steel);
  bar([1.12, 0.44, -0.07], [1.04, 1.02, 0], 0.024, steel);
  bar([1.04, 0.98, 0], [0.92, 1.36, 0], 0.022, steel);
  bar([0.92, 1.36, 0], [0.7, 1.4, 0], 0.028, wood);
  box([0.86, 0.06, 0.84], wood, [0.32, 0.7, 0]);
  box([0.56, 0.16, 0.94], leather, [-0.12, 1.08, 0]);
  box([0.13, 0.46, 0.94], leather, [-0.42, 1.32, 0], [0, 0, 0.2]);
  for (const z of [-0.46, 0.46]) pipe([[-0.42, 1.42, z], [-0.1, 1.36, z], [0.12, 1.12, z]], 0.026, wood);
  cyl(0.15, 0.15, 0.62, steel, [-0.95, 0.86, 0], [0, 0, Math.PI / 2]);
  cyl(0.42, 0.42, 0.05, steel, [-0.95, 0.56, 0.02], [0, 0, 0], 36);
  cyl(0.11, 0.11, 0.5, brass, [-0.86, 1.16, 0.18]);
  box([0.3, 0.32, 0.5], mats.paint("#2d4b3c", 0.4, 0.2), [-0.78, 1.04, -0.12]);
  return done();
};

const modelT: VehicleBuilder = () => {
  const { mats, box, cyl, bar, pipe, wheel, done } = kit();
  const black = mats.paint("#15171c", 0.22, 0.35), brass = mats.metal("#d9a441", 0.2), wood = mats.matte("#8a5a2c", 0.6), canvas = mats.fabric("#23211f");
  for (const x of [-0.98, 0.98]) for (const z of [-0.6, 0.6]) wheel(0.46, [x, 0.46, z], 12, wood, mats.rubber, 0.055);
  bar([-0.98, 0.46, -0.6], [-0.98, 0.46, 0.6], 0.035, black);
  bar([0.98, 0.46, -0.6], [0.98, 0.46, 0.6], 0.03, black);
  box([2.5, 0.09, 0.62], black, [0, 0.62, 0]);
  box([0.78, 0.5, 0.56], black, [0.84, 0.92, 0]);
  cyl(0.28, 0.28, 0.78, black, [0.84, 1.12, 0], [0, 0, Math.PI / 2]);
  box([0.09, 0.66, 0.6], brass, [1.26, 0.98, 0]);
  box([0.03, 0.5, 0.46], mats.matte("#111", 0.8), [1.31, 0.97, 0]);
  for (const z of [-0.36, 0.36]) {
    cyl(0.13, 0.1, 0.14, brass, [1.3, 1.02, z], [0, 0, -Math.PI / 2]);
    cyl(0.11, 0.11, 0.02, mats.emissive("#fff3c4", 0.7), [1.38, 1.02, z], [0, 0, -Math.PI / 2]);
  }
  box([0.95, 0.5, 0.94], black, [-0.72, 0.94, 0]);
  box([0.6, 0.44, 0.94], black, [0.12, 0.9, 0]);
  box([0.46, 0.14, 0.82], mats.matte("#3a2418", 0.5), [0.02, 1.16, 0]);
  box([0.12, 0.42, 0.82], mats.matte("#3a2418", 0.5), [-0.24, 1.34, 0], [0, 0, 0.12]);
  box([0.5, 0.14, 0.82], mats.matte("#3a2418", 0.5), [-0.82, 1.18, 0]);
  box([0.12, 0.44, 0.82], mats.matte("#3a2418", 0.5), [-1.12, 1.36, 0], [0, 0, 0.12]);
  box([1.86, 0.06, 1.04], canvas, [-0.36, 2.02, 0]);
  box([0.05, 0.34, 1.02], canvas, [-1.28, 1.88, 0], [0, 0, -0.12]);
  for (const z of [-0.48, 0.48]) {
    bar([0.42, 1.2, z], [0.48, 2, z], 0.018, brass);
    bar([-0.3, 1.2, z], [-0.3, 2, z], 0.018, black);
    bar([-1.18, 1.2, z], [-1.24, 2, z], 0.018, black);
    for (const s of [-1, 1]) pipe([[s * 0.98 - 0.52, 0.62, z * 1.24], [s * 0.98 - 0.3, 0.96, z * 1.24], [s * 0.98 + 0.12, 1, z * 1.24], [s * 0.98 + 0.5, 0.72, z * 1.24]], 0.05, black);
    box([1, 0.05, 0.2], black, [0, 0.55, z * 1.24]);
  }
  box([0.02, 0.5, 0.94], mats.glass, [0.45, 1.5, 0], [0, 0, -0.08]);
  bar([0.42, 1.1, 0.2], [0.18, 1.46, 0.2], 0.018, black);
  const steer = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.016, 8, 24), wood);
  steer.position.set(0.18, 1.46, 0.2);
  steer.rotation.set(0, Math.PI / 2, 0.6);
  return { ...done(), ...{} };
};

/** Shared proportions for the two closed cars. */
function saloon(profile: Array<[number, number]>, cabin: Array<[number, number]>, color: string, opts: { chrome: boolean; r: number; ax: [number, number]; lampY: number; width: number }) {
  const { mats, box, cyl, slab, spline, ball, wheel, done } = kit();
  const paint = mats.paint(color, 0.24, 0.3), chrome = mats.chrome, dark = mats.matte("#15181d", 0.7);
  const { width: w, r, ax, lampY } = opts;
  slab(spline(profile), w, paint, 0.13);
  slab(spline(cabin), w * 0.84, mats.darkGlass, 0.09);
  const roof = cabin.map(([x, y]) => [x * 0.93 + 0.0, y] as [number, number]).filter(([, y]) => y > Math.max(...cabin.map((c) => c[1])) - 0.16);
  const xs = roof.map(([x]) => x), top = Math.max(...cabin.map((c) => c[1]));
  box([Math.max(...xs) - Math.min(...xs) + 0.2, 0.06, w * 0.76], paint, [(Math.max(...xs) + Math.min(...xs)) / 2, top + 0.02, 0]);
  for (const z of [-1, 1]) {
    box([0.07, top - lampY - 0.1, 0.03], paint, [(cabin[0][0] + cabin[1][0]) / 2 + 0.55, (top + lampY) / 2 + 0.08, z * w * 0.425]);
    for (const x of ax) {
      cyl(r * 1.17, r * 1.17, 0.12, dark, [x, r, z * (w / 2 - 0.08)], [Math.PI / 2, 0, 0], 30);
      wheel(r, [x, r, z * (w / 2 - 0.02)], opts.chrome ? 0 : 10, chrome, mats.rubber, r * 0.24);
      cyl(r * 0.52, r * 0.56, 0.08, opts.chrome ? chrome : mats.metal("#aeb6c0", 0.3), [x, r, z * (w / 2 + 0.015)], [Math.PI / 2, 0, 0]);
      if (opts.chrome) cyl(r * 0.72, r * 0.72, 0.05, mats.matte("#f3efe4", 0.6), [x, r, z * (w / 2 + 0.005)], [Math.PI / 2, 0, 0]);
    }
    ball(opts.chrome ? 0.13 : 0.1, mats.emissive("#fff6d8", 0.55), [profile[1][0] - 0.06, lampY, z * w * 0.34], opts.chrome ? [0.6, 1, 1] : [0.6, 0.75, 1.5]);
    ball(0.075, mats.emissive("#d3202a", 0.5), [profile[0][0] + 0.03, lampY, z * w * 0.36], [0.5, 1, 1.1]);
    box([0.16, 0.025, 0.03], chrome, [0.05, lampY + 0.09, z * (w / 2 + 0.005)]);
  }
  for (const [x, s] of [[profile[1][0] + 0.02, 1], [profile[0][0] - 0.02, -1]] as const) {
    box([0.09, opts.chrome ? 0.09 : 0.16, w * 0.94], opts.chrome ? chrome : dark, [x, r * 0.95, 0]);
    if (s === 1) box([0.03, 0.16, w * 0.42], opts.chrome ? chrome : dark, [x - 0.02, r * 0.95 + 0.17, 0]);
  }
  // The exhaust is the part an electric car no longer has.
  cyl(0.035, 0.035, 0.2, chrome, [profile[0][0] - 0.02, r * 0.62, w * 0.3], [0, 0, Math.PI / 2]);
  return done();
}

const classicCar: VehicleBuilder = () =>
  saloon(
    [[-1.72, 0.62], [1.68, 0.6], [1.72, 0.82], [1.2, 1.04], [0.6, 1.08], [-0.6, 1.1], [-1.3, 1.02], [-1.74, 0.82], [-1.6, 0.4], [0, 0.34], [1.55, 0.38]],
    [[-1.05, 1], [0.78, 1], [0.38, 1.5], [-0.1, 1.62], [-0.62, 1.56]],
    "#2ca6a4", { chrome: true, r: 0.36, ax: [-1.05, 1.08], lampY: 0.84, width: 1.36 },
  );
const petrolCar: VehicleBuilder = () =>
  saloon(
    [[-1.66, 0.6], [1.68, 0.56], [1.66, 0.76], [1.05, 0.96], [0.5, 1], [-0.9, 1.06], [-1.6, 1.02], [-1.7, 0.8], [-1.6, 0.32], [0, 0.28], [1.6, 0.32]],
    [[-1.5, 0.98], [0.9, 0.94], [0.32, 1.4], [-0.3, 1.5], [-1.2, 1.44]],
    "#2f62d9", { chrome: false, r: 0.35, ax: [-1.04, 1.06], lampY: 0.78, width: 1.4 },
  );

const draisine: VehicleBuilder = () => {
  const { mats, box, bar, pipe, wheel, done } = kit();
  const wood = mats.matte("#8a5a30", 0.6), iron = mats.metal("#3d3f45", 0.5);
  for (const x of [-0.78, 0.78]) wheel(0.52, [x, 0.52, 0], 8, wood, iron, 0.04);
  pipe([[-0.95, 0.98, 0], [-0.3, 0.92, 0], [0.4, 0.94, 0], [0.9, 1.08, 0]], 0.05, wood);
  for (const z of [-0.09, 0.09]) {
    bar([-0.78, 0.52, z], [-0.62, 0.96, z * 0.4], 0.024, wood), bar([-0.78, 0.52, z], [-0.95, 0.97, z * 0.4], 0.024, wood);
    bar([0.78, 0.52, z], [0.74, 1.05, z * 0.4], 0.024, wood);
  }
  bar([0.76, 1, 0], [0.64, 1.32, 0], 0.024, wood);
  bar([0.62, 1.32, -0.3], [0.62, 1.32, 0.3], 0.024, wood);
  box([0.56, 0.1, 0.2], mats.matte("#3a2015", 0.5), [-0.16, 1.03, 0]);
  return done();
};

const pennyFarthing: VehicleBuilder = () => {
  const { mats, box, bar, pipe, wheel, done } = kit();
  const black = mats.paint("#1a1c22", 0.3, 0.4);
  wheel(0.92, [0.35, 0.92, 0], 32, mats.metal("#7d848e", 0.35), mats.rubber, 0.022);
  wheel(0.27, [-0.95, 0.27, 0], 14, mats.metal("#7d848e", 0.35), mats.rubber, 0.02);
  pipe([[0.28, 1.96, 0], [-0.1, 1.92, 0], [-0.55, 1.45, 0], [-0.84, 0.8, 0], [-0.95, 0.27, 0.05]], 0.028, black);
  for (const z of [-0.06, 0.06]) bar([0.35, 0.92, z], [0.28, 1.98, z * 0.4], 0.02, black);
  bar([0.28, 2.04, -0.3], [0.28, 2.04, 0.3], 0.018, black);
  box([0.32, 0.06, 0.18], mats.matte("#4a2a18", 0.5), [0.04, 2.02, 0]);
  for (const s of [-1, 1]) {
    bar([0.35, 0.92, s * 0.08], [0.35, 0.92 + s * 0.18, s * 0.1], 0.014, black);
    box([0.12, 0.03, 0.1], mats.rubber, [0.35, 0.92 + s * 0.18, s * 0.16]);
  }
  return done();
};

const steamTrain: VehicleBuilder = () => {
  const { mats, box, cyl, bar, ball, wheel, done, slab } = kit();
  const green = mats.paint("#1f5a3c", 0.3, 0.3), black = mats.matte("#17191d", 0.55), brass = mats.metal("#d8a640", 0.2), red = mats.paint("#a82828", 0.35, 0.2);
  cyl(0.44, 0.44, 2, green, [0.35, 1.14, 0], [0, 0, Math.PI / 2], 32);
  cyl(0.46, 0.46, 0.34, black, [1.44, 1.14, 0], [0, 0, Math.PI / 2], 32);
  for (const x of [-0.35, 0.3, 0.95]) cyl(0.452, 0.452, 0.05, brass, [x, 1.14, 0], [0, 0, Math.PI / 2], 32);
  cyl(0.17, 0.12, 0.62, black, [1.42, 1.84, 0]);
  cyl(0.21, 0.19, 0.12, brass, [1.42, 2.16, 0]);
  ball(0.2, brass, [0.6, 1.58, 0], [1, 1.2, 1]);
  ball(0.15, brass, [0, 1.6, 0], [1, 1.1, 1]);
  box([0.86, 1.02, 1.06], green, [-1.05, 1.26, 0]);
  box([0.4, 0.38, 1.08], mats.darkGlass, [-1, 1.5, 0]);
  box([1.1, 0.07, 1.22], black, [-1.05, 1.82, 0]);
  box([3.1, 0.16, 0.86], red, [0, 0.64, 0]);
  slab([[1.52, 0.6], [1.98, 0.14], [1.6, 0.14]], 0.9, red, 0.03);
  for (const z of [-0.46, 0.46]) {
    for (const x of [-1.1, -0.3, 0.5]) wheel(0.38, [x, 0.38, z], 12, red, mats.metal("#7a7f88", 0.35), 0.045);
    wheel(0.22, [1.2, 0.22, z], 8, red, mats.metal("#7a7f88", 0.35), 0.035);
    bar([-1.1, 0.36, z * 1.16], [0.5, 0.36, z * 1.16], 0.03, mats.chrome);
    cyl(0.12, 0.12, 0.42, black, [1.18, 0.6, z * 1.1], [0, 0, Math.PI / 2]);
  }
  cyl(0.13, 0.13, 0.08, mats.emissive("#fff2bf", 0.9), [1.65, 1.3, 0], [0, 0, Math.PI / 2]);
  return done();
};

const dieselTrain: VehicleBuilder = () => {
  const { mats, box, slab, spline, cyl, wheel, done } = kit();
  const cream = mats.paint("#f0e3c2", 0.35, 0.1), red = mats.paint("#b3312b", 0.3, 0.2), dark = mats.matte("#1c1f25", 0.6);
  slab([[-1.9, 0.5], [1.75, 0.5], [1.95, 0.8], [1.9, 1.12], [1.4, 1.28], [1.2, 1.66], [-1.9, 1.66]], 0.98, red, 0.07);
  slab([[-1.92, 0.94], [1.86, 0.94], [1.86, 1.1], [-1.92, 1.1]], 1.02, cream, 0.02);
  slab(spline([[1.24, 1.3], [1.5, 1.3], [1.26, 1.58], [1.1, 1.58]], 20), 0.86, mats.darkGlass, 0.02);
  for (const x of [-1.4, -0.9, -0.4, 0.1]) box([0.32, 0.24, 1.0], mats.darkGlass, [x, 1.36, 0]);
  box([2.6, 0.08, 0.5], dark, [-0.4, 1.7, 0]);
  cyl(0.11, 0.11, 0.1, mats.emissive("#fff2bf", 0.9), [1.94, 0.98, 0], [0, 0, Math.PI / 2]);
  for (const x of [-1.5, -1, 1, 1.45]) for (const z of [-0.36, 0.36]) wheel(0.24, [x, 0.24, z], 6, dark, mats.metal("#6f7680", 0.35), 0.05);
  box([1, 0.24, 0.8], dark, [0, 0.4, 0]);
  return done();
};

const omnibus: VehicleBuilder = () => {
  const { mats, box, bar, wheel, done, slab } = kit();
  const yellow = mats.paint("#d9a32a", 0.35, 0.1), red = mats.paint("#8e2222", 0.35, 0.2), dark = mats.matte("#2a1c14", 0.6);
  slab([[-1.2, 0.6], [0.9, 0.6], [1, 0.95], [1, 1.75], [-1.3, 1.75], [-1.3, 0.95]], 1, yellow, 0.04);
  for (const x of [-0.95, -0.45, 0.05, 0.55]) box([0.34, 0.4, 1.02], mats.darkGlass, [x, 1.38, 0]);
  box([2.5, 0.07, 1.16], red, [-0.13, 1.82, 0]);
  box([1.9, 0.3, 0.1], dark, [-0.2, 2.02, 0]);
  box([0.5, 0.1, 0.9], dark, [1.25, 1.12, 0]);
  box([0.08, 0.4, 0.9], dark, [1.04, 1.34, 0]);
  for (const z of [-0.58, 0.58]) wheel(0.52, [-0.75, 0.52, z], 14, red, dark, 0.04), wheel(0.4, [0.85, 0.4, z], 12, red, dark, 0.036);
  bar([1, 0.5, -0.2], [2.1, 0.62, -0.2], 0.03, dark), bar([1, 0.5, 0.2], [2.1, 0.62, 0.2], 0.03, dark);
  return done();
};

const canoe: VehicleBuilder = () => {
  const { mats, add, box, bar, done } = kit();
  const wood = mats.matte("#7a4c28", 0.7);
  wood.side = THREE.DoubleSide;
  add(new THREE.Mesh(hullGeometry({ length: 3.1, beam: 0.56, draft: 0.2, freeboard: 0.24, sternWidth: 0.12, sheer: 0.22 }), wood));
  for (const x of [-0.7, 0.1, 0.8]) box([0.16, 0.05, 0.5], mats.matte("#a06f3f", 0.7), [x, 0.18, 0]);
  bar([-0.2, 0.05, 0.62], [-0.6, 0.62, 0.12], 0.022, wood);
  box([0.34, 0.22, 0.03], wood, [-0.06, -0.04, 0.68], [0.6, 0, 0.6]);
  return done();
};

const steamboat: VehicleBuilder = () => {
  const { mats, add, box, cyl, wheel, done } = kit();
  const white = mats.paint("#f4efe2", 0.45, 0.05), red = mats.paint("#b5342c", 0.35, 0.2), dark = mats.matte("#20242b", 0.6);
  add(new THREE.Mesh(hullGeometry({ length: 3.3, beam: 0.86, draft: 0.26, freeboard: 0.28 }), mats.paint("#23384f", 0.4, 0.2)));
  box([2.7, 0.04, 0.8], mats.matte("#b98b55", 0.7), [-0.1, 0.27, 0]);
  box([1.8, 0.34, 0.6], white, [-0.2, 0.46, 0]);
  box([1.2, 0.26, 0.5], white, [-0.1, 0.78, 0]);
  for (let i = 0; i < 6; i++) box([0.13, 0.14, 0.62], mats.darkGlass, [-0.9 + i * 0.28, 0.48, 0]);
  for (const x of [-0.3, 0.2]) cyl(0.09, 0.1, 0.8, dark, [x, 1.25, 0]), cyl(0.12, 0.12, 0.08, red, [x, 1.62, 0]);
  for (const z of [-0.54, 0.54]) {
    const w = wheel(0.46, [-0.15, 0.24, z], 10, red, red, 0.03);
    for (let i = 0; i < 10; i++) {
      const p = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.14, 0.2), red);
      const a = (i / 10) * Math.PI * 2;
      p.position.set(Math.cos(a) * 0.4, Math.sin(a) * 0.4, 0);
      p.rotation.z = a;
      w.add(p);
    }
  }
  return done();
};

const turtleSub: VehicleBuilder = () => {
  const { mats, ball, cyl, bar, add, done } = kit();
  const oak = mats.matte("#7d532f", 0.6), iron = mats.metal("#4a4d54", 0.45), brass = mats.metal("#c9983d", 0.25);
  ball(0.85, oak, [0, 1.05, 0], [0.86, 1.15, 0.78]);
  for (const y of [0.55, 0.9, 1.25, 1.6]) {
    const r = 0.85 * Math.sqrt(Math.max(0, 1 - ((y - 1.05) / 0.98) ** 2));
    const hoop = add(new THREE.Mesh(new THREE.TorusGeometry(r, 0.028, 8, 40), iron), [0, y, 0], [Math.PI / 2, 0, 0]);
    hoop.scale.set(0.87, 0.79, 1);
  }
  cyl(0.24, 0.3, 0.22, brass, [0, 2.08, 0]);
  ball(0.24, brass, [0, 2.18, 0], [1, 0.5, 1]);
  for (const a of [0, 1.57, 3.14, 4.71]) cyl(0.05, 0.05, 0.06, mats.darkGlass, [Math.cos(a) * 0.25, 2.08, Math.sin(a) * 0.25], [0, -a, Math.PI / 2]);
  const props: THREE.Object3D[] = [];
  const propeller = (at: V3, axis: "x" | "y") => {
    const g = new THREE.Group();
    for (const s of [0, Math.PI]) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.13, 0.02), oak);
      b.position.set(Math.cos(s) * 0.22, 0, 0);
      b.rotation.x = 0.6;
      const h = new THREE.Group();
      h.rotation.z = s;
      h.add(b);
      g.add(h);
    }
    if (axis === "x") g.rotation.y = Math.PI / 2;
    else g.rotation.x = Math.PI / 2;
    props.push(g);
    add(g, at, [g.rotation.x, g.rotation.y, 0]);
  };
  bar([0.7, 1.05, 0], [1.02, 1.05, 0], 0.03, iron), propeller([1.03, 1.05, 0], "x");
  bar([0.35, 1.9, 0], [0.35, 2.3, 0], 0.025, iron), propeller([0.35, 2.32, 0], "y");
  bar([-0.7, 1, 0], [-1.05, 1, 0], 0.03, iron);
  cyl(0.3, 0.3, 0.03, oak, [-1.1, 1, 0], [Math.PI / 2, 0, 0]);
  return done((_t, dt) => props.forEach((p) => (p.rotation.z += dt * 3)));
};

const firstBalloon: VehicleBuilder = () => {
  const { mats, add, cyl, bar, done } = kit();
  const texture = document.createElement("canvas");
  texture.width = 512, texture.height = 256;
  const c = texture.getContext("2d")!;
  c.fillStyle = "#1c4fa1", c.fillRect(0, 0, 512, 256);
  c.fillStyle = "#e9b93f";
  for (const y of [38, 120, 208]) c.fillRect(0, y, 512, 9);
  for (let i = 0; i < 8; i++) {
    const x = i * 64 + 32;
    c.beginPath(), c.arc(x, 82, 19, 0, 7), c.fill();
    for (let k = 0; k < 12; k++) c.save(), c.translate(x, 82), c.rotate((k / 12) * 6.283), c.fillRect(21, -2, 9, 4), c.restore();
    c.beginPath(), c.arc(x, 134, 26, 0, Math.PI), c.arc(x, 130, 18, Math.PI, 0, true), c.fill();
    c.fillRect(x - 3, 168, 6, 36);
  }
  const map = new THREE.CanvasTexture(texture);
  map.colorSpace = THREE.SRGBColorSpace;
  const cloth = mats.fabric("#ffffff");
  cloth.map = map;
  const pts = [[0.42, 0.75], [0.62, 1], [1.02, 1.6], [1.12, 2.15], [0.92, 2.75], [0.45, 3.12], [0.001, 3.2]].map(([x, y]) => new THREE.Vector2(x, y));
  add(new THREE.Mesh(new THREE.LatheGeometry(new THREE.SplineCurve(pts).getPoints(30), 40), cloth));
  cyl(0.44, 0.4, 0.26, mats.paint("#e9b93f", 0.5, 0.1), [0, 0.68, 0]);
  cyl(0.46, 0.38, 0.26, mats.matte("#9a6a3a", 0.8), [0, 0.2, 0]);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    bar([Math.cos(a) * 0.45, 0.3, Math.sin(a) * 0.45], [Math.cos(a) * 0.42, 0.62, Math.sin(a) * 0.42], 0.008, mats.matte("#5a4025", 0.8));
  }
  return done();
};

const wrightFlyer: VehicleBuilder = () => {
  const { mats, add, box, bar, done } = kit();
  const cloth = mats.fabric("#efe6cf"), wood = mats.matte("#a8794a", 0.6), iron = mats.metal("#4b4f57", 0.45);
  const wing = (at: V3, size: V3) => {
    const o = box(size, cloth, at);
    const p = o.geometry.attributes.position;
    void p;
    return o;
  };
  wing([0, 0.5, 0], [0.62, 0.035, 3.7]), wing([0, 1.12, 0], [0.62, 0.035, 3.7]);
  for (let i = 0; i <= 6; i++) {
    const z = -1.8 + i * 0.6;
    for (const x of [-0.26, 0.26]) bar([x, 0.5, z], [x, 1.12, z], 0.014, wood);
    if (i < 6) bar([0.26, 0.5, z], [0.26, 1.12, z + 0.6], 0.005, iron), bar([0.26, 1.12, z], [0.26, 0.5, z + 0.6], 0.005, iron);
  }
  wing([1.35, 0.52, 0], [0.34, 0.025, 1.2]), wing([1.35, 0.78, 0], [0.34, 0.025, 1.2]);
  for (const z of [-0.36, 0.36]) {
    bar([0.26, 0.42, z], [1.4, 0.52, z], 0.016, wood), bar([0.26, 0.42, z], [-0.5, 0.36, z], 0.016, wood);
    bar([-0.26, 1.12, z * 0.5], [-1.5, 0.96, z * 0.4], 0.013, wood), bar([-0.26, 0.5, z * 0.5], [-1.5, 0.66, z * 0.4], 0.013, wood);
    box([0.32, 0.72, 0.02], cloth, [-1.6, 0.82, z * 0.4]);
  }
  box([0.4, 0.22, 0.2], iron, [0, 0.64, 0.3]);
  const props = [-0.85, 0.85].map((z) => {
    const g = new THREE.Group();
    g.add(new THREE.Mesh(new THREE.BoxGeometry(0.02, 1.02, 0.11), wood));
    return add(g, [-0.42, 0.82, z]);
  });
  return done((_t, dt, moving) => moving && props.forEach((p, i) => (p.rotation.x += dt * (i ? 16 : -16))));
};

const aerialScrew: VehicleBuilder = () => {
  const { mats, add, cyl, bar, done } = kit();
  const wood = mats.matte("#8a5d35", 0.6), linen = mats.fabric("#eadfc4");
  cyl(1.05, 1.05, 0.08, wood, [0, 0.1, 0], [0, 0, 0], 32);
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    bar([Math.cos(a) * 0.9, 0.12, Math.sin(a) * 0.9], [0, 0.95, 0], 0.035, wood);
  }
  const spin = add(new THREE.Group(), [0, 0, 0]);
  spin.add(rod([0, 0.15, 0], [0, 2.4, 0], 0.045, wood));
  const pos: number[] = [], idx: number[] = [], uv: number[] = [];
  const n = 80;
  for (let i = 0; i <= n; i++) {
    const u = i / n, a = u * Math.PI * 2 * 1.6, r = 1.25 - u * 0.75, y = 0.95 + u * 1.2;
    pos.push(0, y + 0.06, 0, Math.cos(a) * r, y, Math.sin(a) * r);
    uv.push(0, u, 1, u);
    if (i < n) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  spin.add(new THREE.Mesh(geo, linen));
  return done((_t, dt) => void (spin.rotation.y -= dt * 0.9));
};

const goddardRocket: VehicleBuilder = () => {
  const { mats, cyl, bar, ball, done } = kit();
  const steel = mats.metal("#aeb4bd", 0.35), iron = mats.metal("#5b5f67", 0.5);
  for (const x of [-0.42, 0.42]) bar([x, 0, 0], [x * 0.9, 3, 0], 0.025, iron), bar([x, 0, 0], [x, 0, 0.5], 0.025, iron), bar([x, 0, 0.5], [x * 0.9, 2, 0], 0.014, iron);
  for (const y of [0.05, 1.5, 3]) bar([-0.42, y, 0], [0.42, y, 0], 0.02, iron);
  cyl(0.09, 0.09, 0.46, steel, [0, 2.9, 0]), cyl(0.001, 0.09, 0.2, steel, [0, 3.23, 0]), cyl(0.05, 0.12, 0.2, iron, [0, 2.58, 0]);
  cyl(0.13, 0.13, 0.62, steel, [0, 1.05, 0]), cyl(0.13, 0.13, 0.42, steel, [0, 0.45, 0]);
  ball(0.13, steel, [0, 1.36, 0], [1, 0.7, 1]);
  for (const x of [-0.17, 0.17]) bar([x, 0.4, 0], [x, 2.75, 0], 0.018, steel);
  return done();
};

const sputnik: VehicleBuilder = () => {
  const { mats, ball, bar, done } = kit();
  ball(0.55, mats.metal("#dfe5ec", 0.08, 1), [0, 0, 0]);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.552, 0.012, 8, 48), mats.metal("#9aa3ad", 0.3));
  const k = done();
  ring.rotation.y = Math.PI / 2;
  k.group.add(ring);
  for (const [y, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) bar([0.2, y * 0.38, z * 0.38], [-2.1, y * 0.85, z * 0.85], 0.016, mats.chrome);
  return k;
};

const saturnV: VehicleBuilder = () => {
  const { mats, cyl, box, bar, done } = kit();
  const white = mats.paint("#f3f5f7", 0.35, 0.1), black = mats.matte("#17191e", 0.55), steel = mats.metal("#7b828c", 0.35);
  cyl(0.36, 0.36, 1.5, white, [0, 0.75, 0]);
  cyl(0.36, 0.36, 0.95, white, [0, 2.02, 0]), cyl(0.362, 0.362, 0.16, black, [0, 1.56, 0]);
  cyl(0.26, 0.36, 0.2, white, [0, 2.59, 0]), cyl(0.26, 0.26, 0.62, white, [0, 3, 0]), cyl(0.262, 0.262, 0.1, black, [0, 2.74, 0]);
  cyl(0.13, 0.26, 0.34, white, [0, 3.48, 0]), cyl(0.13, 0.13, 0.22, steel, [0, 3.76, 0]), cyl(0.015, 0.13, 0.2, white, [0, 3.97, 0]);
  bar([0, 4.05, 0], [0, 4.42, 0], 0.018, white);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    const panel = cyl(0.364, 0.364, 0.34, black, [0, 0.28, 0], [0, a, 0]);
    panel.geometry.dispose();
    panel.geometry = new THREE.CylinderGeometry(0.364, 0.364, 0.34, 8, 1, true, 0, Math.PI / 4);
    cyl(0.07, 0.13, 0.24, steel, [Math.cos(a + 0.78) * 0.24, -0.12, Math.sin(a + 0.78) * 0.24]);
    box([0.26, 0.34, 0.03], white, [Math.cos(a) * 0.46, 0.16, Math.sin(a) * 0.46], [0, -a, 0]);
  }
  cyl(0.07, 0.13, 0.24, steel, [0, -0.12, 0]);
  return done();
};

export const HERITAGE: Record<string, VehicleBuilder> = {
  benz, "model-t": modelT, "classic-car": classicCar, "petrol-car": petrolCar, draisine, "penny-farthing": pennyFarthing,
  "steam-train": steamTrain, "diesel-train": dieselTrain, omnibus, canoe, steamboat, "turtle-sub": turtleSub,
  "first-balloon": firstBalloon, "wright-flyer": wrightFlyer, "aerial-screw": aerialScrew, "goddard-rocket": goddardRocket,
  sputnik, "saturn-v": saturnV,
};
