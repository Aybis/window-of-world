import * as THREE from "three";
import type { TransportMaterials } from "../materials";

export interface BuiltVehicle {
  group: THREE.Group;
  materials: TransportMaterials;
  update?: (t: number, dt: number, moving: boolean) => void;
}

export type VehicleBuilder = () => BuiltVehicle;

export function anchor(parent: THREE.Object3D, id: string, x: number, y: number, z: number): THREE.Object3D {
  const obj = new THREE.Object3D();
  obj.name = `hs:${id}`;
  obj.position.set(x, y, z);
  parent.add(obj);
  return obj;
}

export function enableShadows(obj: THREE.Object3D) {
  obj.traverse((child) => {
    if (child instanceof THREE.Mesh) {
      const mat = child.material;
      const isTransparent = Array.isArray(mat) ? mat.some((m) => m.transparent) : mat?.transparent;
      child.castShadow = !isTransparent;
      child.receiveShadow = true;
    }
  });
}

export function tube(
  points: [number, number, number][],
  radius: number,
  mat: THREE.Material,
  tubularSegments = 20,
  radialSegments = 10,
  closed = false,
): THREE.Mesh {
  const curve = new THREE.CatmullRomCurve3(
    points.map(([x, y, z]) => new THREE.Vector3(x, y, z)),
    closed,
    "catmullrom",
    0.2,
  );
  const geo = new THREE.TubeGeometry(curve, tubularSegments, radius, radialSegments, closed);
  return new THREE.Mesh(geo, mat);
}

export function rod(
  a: [number, number, number],
  b: [number, number, number],
  radius: number,
  mat: THREE.Material,
  radialSegments = 10,
): THREE.Mesh {
  const va = new THREE.Vector3(...a);
  const vb = new THREE.Vector3(...b);
  const len = va.distanceTo(vb);
  const geo = new THREE.CylinderGeometry(radius, radius, len, radialSegments);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.addVectors(va, vb).multiplyScalar(0.5);
  const dir = new THREE.Vector3().subVectors(vb, va).normalize();
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
  return mesh;
}

/**
 * Shared boat hull loft aligned along +X (bow) to -X (stern), waterline at y = 0.
 * Creates smooth U-shaped cross-sections with optional sheer rise and bow sharpness.
 */
export function hullGeometry(opts: {
  length: number;
  beam: number;
  draft: number;
  freeboard: number;
  bowSharpness?: number;
  sternWidth?: number;
  sheer?: number;
  stations?: number;
  profilePts?: number;
}): THREE.BufferGeometry {
  const {
    length,
    beam,
    draft,
    freeboard,
    bowSharpness = 1.8,
    sternWidth = 0.58,
    sheer = 0.14,
    stations = 28,
    profilePts = 14,
  } = opts;

  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const halfL = length / 2;
  const halfB = beam / 2;

  for (let i = 0; i <= stations; i++) {
    const u = i / stations; // 0 = stern (-X), 1 = bow (+X)
    const x = -halfL + u * length;

    // Width envelope along hull
    let widthFactor: number;
    if (u > 0.52) {
      const t = (u - 0.52) / 0.48;
      widthFactor = Math.max(0.015, Math.pow(1 - t, 1 / bowSharpness));
    } else if (u < 0.25) {
      const t = (0.25 - u) / 0.25;
      widthFactor = sternWidth + (1 - sternWidth) * (1 - t * t);
    } else {
      widthFactor = 1.0;
    }

    // Sheer curve raises bow and slightly raises stern
    const sheerY = sheer * (Math.pow(Math.max(0, (u - 0.45) / 0.55), 1.9) + 0.35 * Math.pow(Math.max(0, (0.3 - u) / 0.3), 2));
    const localTop = freeboard + sheerY;
    const localBottom = -draft * (u > 0.85 ? 1 - 0.45 * Math.pow((u - 0.85) / 0.15, 2) : 1);

    for (let j = 0; j <= profilePts; j++) {
      // s goes -1 (port deck) -> 0 (keel) -> +1 (starboard deck)
      const s = -1 + (2 * j) / profilePts;
      const absS = Math.abs(s);
      // U-shaped hull flare (wider near top, rounded bilge)
      const flare = Math.pow(absS, u > 0.72 ? 0.82 : 0.42);
      const z = Math.sign(s) * halfB * widthFactor * flare;
      const y = localBottom + (localTop - localBottom) * Math.pow(absS, 1.85);
      positions.push(x, y, z);
      uvs.push(u * 2, (s + 1) * 0.5);
    }
  }

  const stride = profilePts + 1;
  for (let i = 0; i < stations; i++) {
    for (let j = 0; j < profilePts; j++) {
      const a = i * stride + j;
      const b = (i + 1) * stride + j;
      const c = (i + 1) * stride + j + 1;
      const d = i * stride + j + 1;
      indices.push(a, d, b, b, d, c);
    }
  }

  // Cap flat deck
  const deckBase = positions.length / 3;
  for (let i = 0; i <= stations; i++) {
    const portIdx = i * stride;
    const stbdIdx = i * stride + profilePts;
    positions.push(positions[portIdx * 3], positions[portIdx * 3 + 1], positions[portIdx * 3 + 2]);
    uvs.push(i / stations, 0);
    positions.push(positions[stbdIdx * 3], positions[stbdIdx * 3 + 1], positions[stbdIdx * 3 + 2]);
    uvs.push(i / stations, 1);
  }
  for (let i = 0; i < stations; i++) {
    const p0 = deckBase + i * 2;
    const s0 = p0 + 1;
    const p1 = p0 + 2;
    const s1 = p0 + 3;
    indices.push(p0, p1, s0, s0, p1, s1);
  }

  // Cap stern transom
  const sternCenterIdx = positions.length / 3;
  positions.push(-halfL, freeboard * 0.5, 0);
  uvs.push(0.5, 0.5);
  for (let j = 0; j < profilePts; j++) {
    indices.push(sternCenterIdx, j, j + 1);
  }
  // Connect top edge of stern transom
  indices.push(sternCenterIdx, profilePts, 0);

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Symmetric or cambered airfoil Shape in XY (+X leading edge, -X trailing edge).
 */
export function airfoilShape(chord: number, thicknessRatio = 0.13): THREE.Shape {
  const shape = new THREE.Shape();
  const n = 22;
  const pts: [number, number][] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const yt =
      5 *
      thicknessRatio *
      chord *
      (0.2969 * Math.sqrt(t) - 0.126 * t - 0.3516 * t * t + 0.2843 * t * t * t - 0.1015 * t * t * t * t);
    const yc = 0.025 * chord * Math.sin(Math.PI * t);
    const x = chord * (0.4 - t);
    pts.push([x, yc + yt]);
  }
  shape.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) shape.lineTo(pts[i][0], pts[i][1]);
  for (let i = n; i >= 0; i--) {
    const t = i / n;
    const yt =
      5 *
      thicknessRatio *
      chord *
      (0.2969 * Math.sqrt(t) - 0.126 * t - 0.3516 * t * t + 0.2843 * t * t * t - 0.1015 * t * t * t * t);
    const yc = 0.025 * chord * Math.sin(Math.PI * t);
    const x = chord * (0.4 - t);
    shape.lineTo(x, yc - yt * 0.65);
  }
  shape.closePath();
  return shape;
}

export function createCarWheel(
  radius: number,
  width: number,
  mats: TransportMaterials,
  spokes = 5,
): THREE.Group {
  const g = new THREE.Group();
  const tireGeo = new THREE.CylinderGeometry(radius, radius, width, 28, 1, false);
  tireGeo.rotateX(Math.PI / 2);
  const tire = new THREE.Mesh(tireGeo, mats.rubber);
  g.add(tire);

  // Sidewall torus rounding for realism
  const rimEdgeGeo = new THREE.TorusGeometry(radius * 0.88, radius * 0.12, 10, 28);
  const sideL = new THREE.Mesh(rimEdgeGeo, mats.rubber);
  sideL.position.z = width * 0.39;
  const sideR = sideL.clone();
  sideR.position.z = -width * 0.39;
  g.add(sideL, sideR);

  // Alloy rim lip
  const alloyLipGeo = new THREE.CylinderGeometry(radius * 0.66, radius * 0.66, width * 0.96, 24);
  alloyLipGeo.rotateX(Math.PI / 2);
  const rimCore = new THREE.Mesh(alloyLipGeo, mats.metal("#262b33", 0.55));
  g.add(rimCore);

  // Brake disc inside
  const discGeo = new THREE.CylinderGeometry(radius * 0.44, radius * 0.44, width * 0.3, 20);
  discGeo.rotateX(Math.PI / 2);
  g.add(new THREE.Mesh(discGeo, mats.metal("#a7b0ba", 0.35)));

  // Caliper
  const caliper = new THREE.Mesh(new THREE.BoxGeometry(radius * 0.22, radius * 0.32, width * 0.36), mats.paint("#d62828", 0.35));
  caliper.position.set(radius * 0.34, radius * 0.08, 0);
  g.add(caliper);

  // Spokes on both sides
  for (const side of [-1, 1]) {
    const face = new THREE.Group();
    face.position.z = side * width * 0.47;
    const lip = new THREE.Mesh(new THREE.TorusGeometry(radius * 0.62, radius * 0.055, 8, 24), mats.chrome);
    face.add(lip);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.14, radius * 0.14, 0.03, 16), mats.chrome);
    hub.rotation.x = Math.PI / 2;
    face.add(hub);
    for (let s = 0; s < spokes; s++) {
      const a = (s / spokes) * Math.PI * 2;
      const sp = new THREE.Mesh(new THREE.BoxGeometry(radius * 0.1, radius * 0.54, 0.025), mats.chrome);
      sp.position.set(Math.cos(a) * radius * 0.34, Math.sin(a) * radius * 0.34, 0);
      sp.rotation.z = a - Math.PI / 2;
      face.add(sp);
    }
    g.add(face);
  }

  return g;
}
