import * as THREE from "three";
import { TransportMaterials } from "../materials";
import { airfoilShape, anchor, type BuiltVehicle, enableShadows, rod } from "./helpers";

/**
 * A twin-jet in Garuda Indonesia colours (737-800 proportions). Nose points to
 * +X. The livery is painted on canvas, so no picture files are needed.
 */

const NAVY = "#0b3d78";
const BLUE = "#0a6cb3";
const TEAL = "#12a5c4";
const AQUA = "#7fd3dd";

const TAIL_X = -2.9;
const LENGTH = 5.8;
const RADIUS = 0.41;
const NOSE_X = 1.95; // where the body starts closing into the nose

/** How far along the nose a station is: 0 at its root, 1 at the tip. */
const noseAt = (x: number) => THREE.MathUtils.clamp((x - NOSE_X) / (TAIL_X + LENGTH - NOSE_X), 0, 1);
/** The nose tip sits low, so the crown slopes down more than the belly rises. */
const droop = (x: number) => -0.13 * noseAt(x) ** 2;

function bodyRadius(x: number) {
  const t = (x - TAIL_X) / LENGTH;
  if (t < 0.26) return 0.06 + (RADIUS - 0.06) * Math.pow(Math.max(0, t) / 0.26, 0.78);
  return RADIUS * Math.pow(Math.max(0.0004, 1 - noseAt(x) ** 2), 0.62);
}

/**
 * A pane lying on the fuselage skin. Corners are [station x, angle above the
 * flank], in order around the pane; PI / 2 is the crown.
 */
function pane(corners: Array<[number, number]>, side: number) {
  const [a, b, c, d] = corners;
  const geometry = new THREE.PlaneGeometry(1, 1, 12, 12);
  const position = geometry.attributes.position;
  const lerp = THREE.MathUtils.lerp;
  for (let i = 0; i < position.count; i++) {
    const u = position.getX(i) + 0.5;
    const v = position.getY(i) + 0.5;
    const x = lerp(lerp(a[0], b[0], u), lerp(d[0], c[0], u), v);
    const angle = lerp(lerp(a[1], b[1], u), lerp(d[1], c[1], u), v);
    const r = bodyRadius(x) + 0.006;
    position.setXYZ(i, x, droop(x) + r * Math.sin(angle), side * r * Math.cos(angle));
  }
  geometry.computeVertexNormals();
  return geometry;
}

function painted(width: number, height: number, paint: (ctx: CanvasRenderingContext2D) => void) {
  if (typeof document === "undefined") return null;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  paint(ctx);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

/** The wing-like mark: five curved feathers, dark to light. */
function featherMark(ctx: CanvasRenderingContext2D) {
  [NAVY, BLUE, BLUE, TEAL, AQUA].forEach((colour, i) => {
    const y = -62 + i * 27;
    ctx.fillStyle = colour;
    ctx.beginPath();
    ctx.moveTo(i * 14, y);
    ctx.bezierCurveTo(80, y - 26, 140, y + 4, 205 - i * 8, y + 30);
    ctx.bezierCurveTo(135, y + 12, 85, y + 4, i * 14, y + 17);
    ctx.fill();
  });
}

/**
 * Fuselage paint. Canvas x runs tail to nose; canvas y runs around the body,
 * with the +Z side centred on a quarter height and the -Z side on three quarters.
 */
function fuselageLivery() {
  const W = 4096;
  const H = 1024;
  const px = (x: number) => ((x - TAIL_X) / LENGTH) * W;
  const perRadian = H / (Math.PI * 2);
  // One world unit is shorter around the body than along it on this canvas.
  const squash = H / (Math.PI * 2 * RADIUS) / (W / LENGTH);

  return painted(W, H, (ctx) => {
    ctx.fillStyle = "#f7f9fb";
    ctx.fillRect(0, 0, W, H);

    for (const side of [1, -1]) {
      const middle = side > 0 ? H * 0.25 : H * 0.75;
      // Angle above the window line's equator, in radians -> canvas y.
      const py = (angle: number) => middle + side * angle * perRadian;

      const shape = (colour: string, points: Array<[number, number]>) => {
        ctx.fillStyle = colour;
        ctx.beginPath();
        points.forEach(([x, angle], i) => (i ? ctx.lineTo(px(x), py(angle)) : ctx.moveTo(px(x), py(angle))));
        ctx.closePath();
        ctx.fill();
      };
      /** Draws upright and readable at a point; units are along-body pixels. */
      const sticker = (x: number, angle: number, draw: () => void) => {
        ctx.save();
        ctx.translate(px(x), py(angle));
        ctx.scale(side, -side * squash);
        draw();
        ctx.restore();
      };

      // Blue-to-aqua sweep wrapping the tail cone.
      const half = Math.PI / 2;
      shape(AQUA, [[TAIL_X, -half], [-1.35, -half], [-2.02, -0.2], [-2.42, half], [TAIL_X, half]]);
      shape(TEAL, [[TAIL_X, -half], [-1.62, -half], [-2.22, -0.2], [-2.58, half], [TAIL_X, half]]);
      shape(BLUE, [[TAIL_X, -half], [-2.0, -half], [-2.46, -0.2], [-2.74, half], [TAIL_X, half]]);

      // Passenger windows and doors.
      ctx.fillStyle = "#1c2733";
      for (let x = -1.55; x <= 1.85; x += 0.118) {
        ctx.beginPath();
        ctx.roundRect(px(x), py(0.19) - 17, 36, 34, 12);
        ctx.fill();
      }
      ctx.strokeStyle = "#8d98a5";
      ctx.lineWidth = 5;
      for (const x of [1.9, -1.82]) {
        ctx.beginPath();
        ctx.roundRect(px(x), Math.min(py(-0.22), py(0.48)), 130, Math.abs(py(0.48) - py(-0.22)), 28);
        ctx.stroke();
      }

      // Titles read left to right on both sides of the aircraft.
      sticker(0.85, 0.62, () => {
        ctx.fillStyle = "#12335c";
        ctx.font = "italic 600 138px 'Trebuchet MS', 'Segoe UI', sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("Garuda Indonesia", 0, 0, 960);
      });
      sticker(side > 0 ? 1.56 : 0.14, 0.6, () => featherMark(ctx));

      sticker(2.16, -0.06, () => {
        ctx.fillStyle = "#d8232a";
        ctx.fillRect(-42, -28, 84, 28);
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(-42, 0, 84, 28);
        ctx.strokeStyle = "#8d98a5";
        ctx.lineWidth = 3;
        ctx.strokeRect(-42, -28, 84, 56);
      });
      sticker(-1.78, 0.62, () => {
        ctx.fillStyle = "#3a4756";
        ctx.font = "600 70px 'Trebuchet MS', sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("PK-GMC", 0, 0);
      });
    }

    // Seam where the radome cap meets the body.
    ctx.fillStyle = "#c2c9d1";
    ctx.fillRect(px(2.74), 0, 4, H);
  });
}

/** Navy fin with the sweeping feather bands. */
function finLivery() {
  return painted(512, 512, (ctx) => {
    ctx.fillStyle = NAVY;
    ctx.fillRect(0, 0, 512, 512);
    [BLUE, TEAL, BLUE, TEAL, AQUA].forEach((colour, i) => {
      const y = 40 + i * 98;
      ctx.fillStyle = colour;
      ctx.beginPath();
      ctx.moveTo(0, y + 70);
      ctx.bezierCurveTo(160, y - 30, 330, y - 50, 512, y - 90);
      ctx.lineTo(512, y - 40);
      ctx.bezierCurveTo(330, y + 5, 170, y + 40, 0, y + 120);
      ctx.fill();
    });
  });
}

/** An extruded outline whose texture coordinates span its own bounding box. */
function plate(points: Array<[number, number]>, depth: number) {
  const shape = new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y)));
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelSize: 0.012,
    bevelThickness: 0.012,
    bevelSegments: 2,
  });
  geometry.translate(0, 0, -depth / 2);
  geometry.computeBoundingBox();
  const { min, max } = geometry.boundingBox!;
  const position = geometry.attributes.position;
  const uv = geometry.attributes.uv;
  for (let i = 0; i < position.count; i++) {
    uv.setXY(i, (position.getX(i) - min.x) / (max.x - min.x), (position.getY(i) - min.y) / (max.y - min.y));
  }
  return geometry;
}

export function buildJetAirliner(): BuiltVehicle {
  const mats = new TransportMaterials();
  const group = new THREE.Group();
  const add = (geometry: THREE.BufferGeometry, material: THREE.Material, x = 0, y = 0, z = 0) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    group.add(mesh);
    return mesh;
  };

  const white = mats.paint("#f7f9fb", 0.3, 0.1);
  const wingGrey = mats.paint("#b9c1cb", 0.38, 0.35);
  const dark = mats.matte("#161b22", 0.6);
  const fin = mats.textured(finLivery(), NAVY, { roughness: 0.3, clearcoat: 1 });
  const livery = mats.textured(fuselageLivery(), "#f7f9fb", { roughness: 0.32, clearcoat: 1 });

  // Fuselage: the seam starts at the belly so both flanks are unbroken.
  const points: THREE.Vector2[] = [];
  const segments = 96;
  for (let i = 0; i <= segments; i++) {
    const x = TAIL_X + (i / segments) * LENGTH; // evenly spaced, so paint stays true
    points.push(new THREE.Vector2(bodyRadius(x), x));
  }
  const body = new THREE.LatheGeometry(points, 64, Math.PI / 2);
  const uv = body.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getY(i), uv.getX(i));
  body.rotateZ(-Math.PI / 2);
  const skin = body.attributes.position;
  for (let i = 0; i < skin.count; i++) skin.setY(i, skin.getY(i) + droop(skin.getX(i)));
  body.computeVertexNormals();
  // The first and last columns meet under the belly: share their normals.
  const normal = body.attributes.normal;
  const last = 64 * points.length;
  for (let j = 0; j < points.length; j++) {
    const n = new THREE.Vector3()
      .fromBufferAttribute(normal, j)
      .add(new THREE.Vector3().fromBufferAttribute(normal, last + j))
      .normalize();
    normal.setXYZ(j, n.x, n.y, n.z);
    normal.setXYZ(last + j, n.x, n.y, n.z);
  }
  add(body, livery).name = "fuselage";

  // Flight-deck glazing: windscreen, side window and rear quarter light a side.
  const glazing = mats.paint("#0e1a28", 0.08, 0.6);
  glazing.side = THREE.DoubleSide; // the mirrored side winds the other way
  for (const side of [-1, 1]) {
    add(pane([[2.6, 0.5], [2.7, 1.53], [2.46, 1.53], [2.43, 0.76]], side), glazing);
    add(pane([[2.4, 0.4], [2.565, 0.46], [2.4, 0.77], [2.29, 0.76]], side), glazing);
    add(pane([[2.23, 0.44], [2.36, 0.4], [2.26, 0.73], [2.18, 0.68]], side), glazing);
  }

  // Belly fairing where the wings join.
  add(new THREE.SphereGeometry(1, 32, 16), white, -0.05, -0.27, 0).scale.set(0.95, 0.2, 0.36);

  const fans: THREE.Group[] = [];
  const sweep = Math.tan((26 * Math.PI) / 180);
  for (const s of [-1, 1]) {
    const wing = new THREE.ExtrudeGeometry(airfoilShape(1.15, 0.11), { depth: 2.55, bevelEnabled: false });
    const p = wing.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const z = p.getZ(i); // 0 root -> 2.55 tip
      const f = z / 2.55;
      const taper = 1 - f * 0.68;
      p.setXYZ(i, p.getX(i) * taper - z * sweep, p.getY(i) * taper + f * 0.24, s * z);
    }
    // Mirroring in z turns the triangles inside out: swap two corners back.
    if (s < 0) {
      for (const attribute of Object.values(wing.attributes)) {
        const data = attribute.array;
        const size = attribute.itemSize;
        for (let i = 0; i < attribute.count; i += 3) {
          for (let k = 0; k < size; k++) {
            const a = (i + 1) * size + k;
            const b = (i + 2) * size + k;
            [data[a], data[b]] = [data[b], data[a]];
          }
        }
      }
    }
    wing.computeVertexNormals();
    add(wing, wingGrey, 0.35, -0.17, s * 0.26);

    // Blended winglet, rooted on the wing tip's own chord.
    const tipX = 0.35 - 2.55 * sweep;
    const front = tipX + 1.15 * 0.32 * 0.4;
    const back = tipX - 1.15 * 0.32 * 0.6;
    const winglet = plate(
      [[back, 0], [front, 0], [front - 0.14, 0.12], [back - 0.14, 0.68], [back - 0.32, 0.68]],
      0.025,
    );
    add(winglet, fin, 0, 0.07, s * 2.81).rotation.x = s * 0.14;

    // Engine: pylon, nacelle, intake and spinning fan.
    add(new THREE.BoxGeometry(0.62, 0.16, 0.07), wingGrey, 0.42, -0.21, s * 1.05);
    const nacelle = new THREE.LatheGeometry(
      [[0.15, -0.46], [0.23, -0.28], [0.285, 0.05], [0.295, 0.28], [0.265, 0.4], [0.225, 0.4], [0.215, 0.2]]
        .map(([r, y]) => new THREE.Vector2(r, y)),
      36,
    );
    nacelle.rotateZ(-Math.PI / 2);
    add(nacelle, white, 0.68, -0.44, s * 1.05);
    add(new THREE.TorusGeometry(0.245, 0.028, 12, 36), mats.chrome, 1.08, -0.44, s * 1.05).rotation.y = Math.PI / 2;
    add(new THREE.CircleGeometry(0.22, 32), dark, 0.9, -0.44, s * 1.05).rotation.y = Math.PI / 2;
    add(new THREE.ConeGeometry(0.11, 0.3, 20).rotateZ(Math.PI / 2), mats.metal("#8a929c", 0.35), 0.14, -0.44, s * 1.05);

    const fan = new THREE.Group();
    fan.position.set(0.95, -0.44, s * 1.05);
    fan.add(new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.14, 20).rotateZ(-Math.PI / 2), mats.chrome));
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2;
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.19, 0.035), mats.metal("#5b636e", 0.3));
      blade.position.set(0, Math.cos(a) * 0.12, Math.sin(a) * 0.12);
      blade.rotation.set(a, 0.5, 0, "XYZ");
      fan.add(blade);
    }
    group.add(fan);
    fans.push(fan);

    // Horizontal stabiliser, swept like the wing.
    const stabiliser = plate(
      [[-2.05, s * 0.1], [-2.72, s * 1.12], [-2.98, s * 1.12], [-2.7, s * 0.1]],
      0.03,
    );
    stabiliser.rotateX(Math.PI / 2);
    add(stabiliser, wingGrey, 0, 0.14, 0);
  }

  add(plate([[-1.5, 0.34], [-2.04, 0.5], [-2.76, 1.82], [-3.14, 1.82], [-2.7, 0.22], [-2.0, 0.22]], 0.06), fin);

  // Landing gear: one nose leg, two main legs.
  for (const [x, z] of [[2.0, 0], [-0.25, 0.42], [-0.25, -0.42]]) {
    group.add(rod([x, -0.28, z], [x, -0.74, z], 0.03, mats.chrome));
    for (const side of [-1, 1]) {
      add(new THREE.CylinderGeometry(0.12, 0.12, 0.07, 24).rotateX(Math.PI / 2), mats.rubber, x, -0.77, z + side * 0.07);
    }
  }

  anchor(group, "turbofan", 0.8, -0.44, 1.36);
  anchor(group, "wing-flaps", -0.5, -0.04, 1.65);
  anchor(group, "winglet", -1.3, 0.62, 2.92);
  anchor(group, "cockpit", 2.42, 0.56, 0.14);

  enableShadows(group);

  return {
    group,
    materials: mats,
    update(_t, dt, moving) {
      if (!moving) return;
      fans[0].rotation.x += dt * 14;
      fans[1].rotation.x += dt * 14;
    },
  };
}
