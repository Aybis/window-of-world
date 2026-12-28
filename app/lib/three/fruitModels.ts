import * as THREE from "three";

/** Runs a smooth curve through a hand-placed profile, so skins have no corners. */
const rounded = (profile: THREE.Vector2[]) =>
  new THREE.SplineCurve(profile).getPoints(40).map((p) => p.setX(Math.max(0, p.x)));

export interface BuiltFruit {
  group: THREE.Group;
  dispose: () => void;
  update?: (t: number, dt: number) => void;
}

export type FruitBuilder = () => BuiltFruit;

const TAU = Math.PI * 2;

function anchor(parent: THREE.Object3D, id: string, x: number, y: number, z: number) {
  const node = new THREE.Object3D();
  node.name = `hs:${id}`;
  node.position.set(x, y, z);
  parent.add(node);
  return node;
}

function makeCanvas(w: number, h: number) {
  if (typeof document === "undefined") return null;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  return { canvas, ctx };
}

class FruitMaterials {
  private mats: THREE.Material[] = [];
  private texs: THREE.Texture[] = [];

  track<T extends THREE.Material>(m: T): T {
    this.mats.push(m);
    return m;
  }

  trackTex(canvas: HTMLCanvasElement, repeatX = 1, repeatY = 1): THREE.CanvasTexture {
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    this.texs.push(tex);
    return tex;
  }

  glossy(color: string, roughness = 0.28, clearcoat = 0.72) {
    return this.track(
      new THREE.MeshPhysicalMaterial({
        color,
        roughness,
        metalness: 0.02,
        clearcoat,
        clearcoatRoughness: 0.16,
      }),
    );
  }

  matte(color: string, roughness = 0.76, side: THREE.Side = THREE.FrontSide) {
    return this.track(
      new THREE.MeshStandardMaterial({
        color,
        roughness,
        metalness: 0.02,
        side,
      }),
    );
  }

  textured(
    map: THREE.CanvasTexture | null,
    fallback: string,
    opts?: { roughness?: number; clearcoat?: number; side?: THREE.Side },
  ) {
    const params: THREE.MeshPhysicalMaterialParameters = {
      color: map ? "#ffffff" : fallback,
      roughness: opts?.roughness ?? 0.38,
      metalness: 0.02,
      clearcoat: opts?.clearcoat ?? 0.35,
      clearcoatRoughness: 0.22,
      side: opts?.side ?? THREE.FrontSide,
    };
    if (map) params.map = map;
    return this.track(new THREE.MeshPhysicalMaterial(params));
  }

  gradientTexture(stops: Array<[number, string]>, horizontal = false): THREE.CanvasTexture | null {
    const c = makeCanvas(256, 256);
    if (!c) return null;
    const { canvas, ctx } = c;
    const g = horizontal
      ? ctx.createLinearGradient(0, 0, 256, 0)
      : ctx.createLinearGradient(0, 0, 0, 256);
    for (const [offset, color] of stops) g.addColorStop(offset, color);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
    // Subtle organic speckles
    let s = 42;
    const rand = () => {
      s = (s * 16807) % 2147483647;
      return s / 2147483647;
    };
    for (let i = 0; i < 420; i++) {
      ctx.fillStyle = rand() > 0.5 ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.05)";
      ctx.beginPath();
      ctx.arc(rand() * 256, rand() * 256, 1 + rand() * 2.2, 0, TAU);
      ctx.fill();
    }
    return this.trackTex(canvas);
  }

  watermelonRindTexture(): THREE.CanvasTexture | null {
    const c = makeCanvas(512, 256);
    if (!c) return null;
    const { canvas, ctx } = c;
    ctx.fillStyle = "#4d9e48";
    ctx.fillRect(0, 0, 512, 256);
    const stripes = 14;
    const w = 512 / stripes;
    for (let i = 0; i < stripes; i++) {
      const cx = i * w + w * 0.5;
      ctx.fillStyle = "#144926";
      ctx.beginPath();
      for (let y = 0; y <= 256; y += 8) {
        const wave = Math.sin(y * 0.08 + i) * 5 + Math.cos(y * 0.17 + i * 2) * 3;
        const left = cx - w * 0.28 + wave;
        if (y === 0) ctx.moveTo(left, y);
        else ctx.lineTo(left, y);
      }
      for (let y = 256; y >= 0; y -= 8) {
        const wave = Math.sin(y * 0.08 + i + 1) * 5 - Math.cos(y * 0.14 + i) * 3;
        ctx.lineTo(cx + w * 0.28 + wave, y);
      }
      ctx.closePath();
      ctx.fill();
    }
    return this.trackTex(canvas);
  }

  orangePeelTexture(): THREE.CanvasTexture | null {
    const c = makeCanvas(256, 256);
    if (!c) return null;
    const { canvas, ctx } = c;
    ctx.fillStyle = "#f97316";
    ctx.fillRect(0, 0, 256, 256);
    let s = 109;
    const rand = () => {
      s = (s * 16807) % 2147483647;
      return s / 2147483647;
    };
    for (let i = 0; i < 1200; i++) {
      const x = rand() * 256;
      const y = rand() * 256;
      ctx.fillStyle = rand() > 0.45 ? "rgba(194,65,12,0.28)" : "rgba(255,237,213,0.22)";
      ctx.beginPath();
      ctx.arc(x, y, 1.3 + rand() * 1.4, 0, TAU);
      ctx.fill();
    }
    return this.trackTex(canvas, 2, 2);
  }

  orangeSliceTexture(): THREE.CanvasTexture | null {
    const c = makeCanvas(256, 256);
    if (!c) return null;
    const { canvas, ctx } = c;
    const cx = 128;
    const cy = 128;
    ctx.fillStyle = "#f97316";
    ctx.fillRect(0, 0, 256, 256);
    // White pith ring
    ctx.fillStyle = "#fff7ed";
    ctx.beginPath();
    ctx.arc(cx, cy, 114, 0, TAU);
    ctx.fill();
    // 10 juicy segments
    const segs = 10;
    for (let i = 0; i < segs; i++) {
      const a0 = (i / segs) * TAU + 0.06;
      const a1 = ((i + 1) / segs) * TAU - 0.06;
      ctx.fillStyle = "#fb923c";
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, 102, a0, a1);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = "#f97316";
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, 92, a0 + 0.04, a1 - 0.04);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = "#fff7ed";
    ctx.beginPath();
    ctx.arc(cx, cy, 14, 0, TAU);
    ctx.fill();
    return this.trackTex(canvas);
  }

  dragonFleshTexture(): THREE.CanvasTexture | null {
    const c = makeCanvas(256, 256);
    if (!c) return null;
    const { canvas, ctx } = c;
    const cx = 128;
    const cy = 128;
    ctx.fillStyle = "#db2777";
    ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = "#f8fafc";
    ctx.beginPath();
    ctx.arc(cx, cy, 112, 0, TAU);
    ctx.fill();
    let s = 313;
    const rand = () => {
      s = (s * 16807) % 2147483647;
      return s / 2147483647;
    };
    for (let i = 0; i < 240; i++) {
      const r = Math.sqrt(rand()) * 100;
      const a = rand() * TAU;
      ctx.fillStyle = "#111827";
      ctx.beginPath();
      ctx.ellipse(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 2.3, 1.4, a, 0, TAU);
      ctx.fill();
    }
    return this.trackTex(canvas);
  }

  avocadoFaceTexture(): THREE.CanvasTexture | null {
    const c = makeCanvas(256, 256);
    if (!c) return null;
    const { canvas, ctx } = c;
    const g = ctx.createRadialGradient(128, 128, 22, 128, 128, 126);
    g.addColorStop(0, "#fef08a");
    g.addColorStop(0.55, "#d9f99d");
    g.addColorStop(0.84, "#84cc16");
    g.addColorStop(0.94, "#3f6212");
    g.addColorStop(1, "#1a2e05");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
    return this.trackTex(canvas);
  }

  coirTexture(): THREE.CanvasTexture | null {
    const c = makeCanvas(256, 256);
    if (!c) return null;
    const { canvas, ctx } = c;
    ctx.fillStyle = "#7c4a24";
    ctx.fillRect(0, 0, 256, 256);
    let s = 91;
    const rand = () => {
      s = (s * 16807) % 2147483647;
      return s / 2147483647;
    };
    for (let i = 0; i < 650; i++) {
      const y = rand() * 256;
      ctx.strokeStyle = rand() > 0.5 ? "rgba(58,31,12,0.45)" : "rgba(180,120,64,0.38)";
      ctx.lineWidth = 1 + rand() * 1.5;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(85, y + (rand() - 0.5) * 16, 170, y + (rand() - 0.5) * 16, 256, y);
      ctx.stroke();
    }
    return this.trackTex(canvas, 2, 2);
  }

  dispose() {
    for (const m of this.mats) m.dispose();
    for (const t of this.texs) t.dispose();
    this.mats = [];
    this.texs = [];
  }
}

function makeLeaf(mat: THREE.Material, len = 0.65, width = 0.24): THREE.Mesh {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.quadraticCurveTo(width, len * 0.45, 0, len);
  shape.quadraticCurveTo(-width, len * 0.45, 0, 0);
  const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.025, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.01, bevelSegments: 2 });
  geo.rotateX(-Math.PI * 0.35);
  return new THREE.Mesh(geo, mat);
}

function addFloatUpdate(group: THREE.Group): (t: number) => void {
  return (t: number) => {
    group.position.y = Math.sin(t * 1.4) * 0.06;
  };
}

// 1. MANGO
function buildMango(): BuiltFruit {
  const mats = new FruitMaterials();
  const group = new THREE.Group();

  const skinTex = mats.gradientTexture([
    [0.0, "#dc2626"],
    [0.32, "#f97316"],
    [0.7, "#facc15"],
    [1.0, "#84cc16"],
  ]);
  const skinMat = mats.textured(skinTex, "#f59e0b", { roughness: 0.24, clearcoat: 0.72 });
  const fleshMat = mats.glossy("#fbbf24", 0.35, 0.35);
  const pitMat = mats.matte("#d6b585", 0.85);
  const leafMat = mats.glossy("#1f7a44", 0.4, 0.25);
  const stemMat = mats.matte("#5c3a21", 0.85);

  // Main curved mango body (slightly kidney/oval)
  const pts = [
    new THREE.Vector2(0.01, -0.92),
    new THREE.Vector2(0.32, -0.82),
    new THREE.Vector2(0.58, -0.45),
    new THREE.Vector2(0.68, 0.02),
    new THREE.Vector2(0.62, 0.52),
    new THREE.Vector2(0.36, 0.84),
    new THREE.Vector2(0.01, 0.94),
  ];
  const bodyGeo = new THREE.LatheGeometry(rounded(pts), 36);
  const pos = bodyGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    const x = pos.getX(i);
    const z = pos.getZ(i);
    // Gentle mango kidney curve & slight flatness
    pos.setX(i, x * 1.08 + Math.sin(y * 1.55) * 0.14);
    pos.setZ(i, z * 0.86);
  }
  bodyGeo.computeVertexNormals();
  const body = new THREE.Mesh(bodyGeo, skinMat);
  body.position.set(0.28, 0, 0);
  group.add(body);

  // Sliced cheek next to mango revealing golden flesh + flat pit
  const sliceGroup = new THREE.Group();
  sliceGroup.position.set(-0.56, -0.1, 0.28);
  sliceGroup.rotation.set(0.18, 0.48, -0.2);

  const halfShell = new THREE.Mesh(new THREE.SphereGeometry(0.56, 28, 20, 0, TAU, 0, Math.PI * 0.5), skinMat);
  halfShell.scale.set(0.88, 0.58, 1.25);
  halfShell.rotation.x = Math.PI;
  sliceGroup.add(halfShell);

  const fleshFace = new THREE.Mesh(new THREE.CircleGeometry(0.54, 28), fleshMat);
  fleshFace.scale.set(0.88, 1.25, 1);
  fleshFace.rotation.x = -Math.PI / 2;
  fleshFace.position.y = 0.01;
  sliceGroup.add(fleshFace);

  const pit = new THREE.Mesh(new THREE.SphereGeometry(0.26, 20, 14), pitMat);
  pit.scale.set(0.75, 0.24, 1.35);
  pit.position.y = 0.05;
  sliceGroup.add(pit);
  group.add(sliceGroup);

  // Stem & lance leaf
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 0.32, 12), stemMat);
  stem.position.set(0.32, 1.02, 0);
  stem.rotation.z = -0.15;
  group.add(stem);

  const leaf = makeLeaf(leafMat, 0.78, 0.2);
  leaf.position.set(0.35, 1.0, 0.02);
  leaf.rotation.set(0.2, 0.5, -0.85);
  group.add(leaf);

  anchor(group, "skin", 0.85, 0.25, 0.42);
  anchor(group, "flesh", -0.62, 0.05, 0.62);
  anchor(group, "stone", -0.52, -0.04, 0.34);
  anchor(group, "stem-leaf", 0.42, 1.08, 0.08);

  return { group, dispose: () => mats.dispose(), update: addFloatUpdate(group) };
}

// 2. DURIAN
function buildDurian(): BuiltFruit {
  const mats = new FruitMaterials();
  const group = new THREE.Group();

  const huskMat = mats.matte("#7b8836", 0.78);
  const spikeMat = mats.matte("#8e993e", 0.72);
  const whiteLoculeMat = mats.matte("#f5ebd6", 0.72);
  const arilMat = mats.glossy("#fde047", 0.32, 0.45);
  const stalkMat = mats.matte("#6b4f2b", 0.88);

  const body = new THREE.Mesh(new THREE.SphereGeometry(0.84, 30, 24), huskMat);
  body.scale.set(0.95, 1.15, 0.95);
  group.add(body);

  // Fibonacci-distributed pyramidal durian thorns
  const spikeGeo = new THREE.ConeGeometry(0.115, 0.26, 4);
  const count = 130;
  const golden = Math.PI * (3 - Math.sqrt(5));
  const up = new THREE.Vector3(0, 1, 0);
  const dir = new THREE.Vector3();
  for (let i = 0; i < count; i++) {
    const y = 1 - (i / (count - 1)) * 2;
    const r = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = golden * i;
    const sx = Math.cos(theta) * r * 0.95;
    const sy = y * 1.15;
    const sz = Math.sin(theta) * r * 0.95;
    // Leave a clean open front cutaway pocket to show golden aril pods
    if (sz > 0.35 && sx < 0.32 && sx > -0.55 && sy > -0.58 && sy < 0.52) continue;
    const spike = new THREE.Mesh(spikeGeo, spikeMat);
    spike.position.set(sx * 0.84, sy * 0.84, sz * 0.84);
    dir.set(sx, sy, sz).normalize();
    spike.quaternion.setFromUnitVectors(up, dir);
    group.add(spike);
  }

  // Open locule chamber showing creamy golden durian arils
  const pocket = new THREE.Mesh(new THREE.SphereGeometry(0.46, 20, 16), whiteLoculeMat);
  pocket.scale.set(0.88, 1.12, 0.48);
  pocket.position.set(-0.18, -0.02, 0.66);
  group.add(pocket);

  for (const [ax, ay, az, rx] of [
    [-0.22, 0.22, 0.82, 0.15],
    [-0.18, -0.08, 0.85, -0.1],
    [-0.2, -0.34, 0.78, -0.25],
  ]) {
    const aril = new THREE.Mesh(new THREE.SphereGeometry(0.24, 22, 16), arilMat);
    aril.scale.set(1.18, 0.68, 0.72);
    aril.position.set(ax, ay, az);
    aril.rotation.x = rx;
    group.add(aril);
  }

  // Heavy canopy stalk
  const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 0.45, 14), stalkMat);
  stalk.position.set(0, 1.15, 0);
  group.add(stalk);

  anchor(group, "thorns", 0.78, 0.38, 0.42);
  anchor(group, "aril", -0.2, 0.08, 0.98);
  anchor(group, "locule", -0.22, -0.42, 0.84);
  anchor(group, "stalk", 0.0, 1.28, 0.0);

  return { group, dispose: () => mats.dispose(), update: addFloatUpdate(group) };
}

// 3. MANGOSTEEN
function buildMangosteen(): BuiltFruit {
  const mats = new FruitMaterials();
  const group = new THREE.Group();

  const rindTex = mats.gradientTexture([
    [0, "#3b0764"],
    [0.5, "#581c87"],
    [1, "#3b0764"],
  ]);
  const rindMat = mats.textured(rindTex, "#581c87", { roughness: 0.38, clearcoat: 0.48 });
  const innerRindMat = mats.matte("#9d174d", 0.68);
  const segMat = mats.glossy("#fafaf9", 0.25, 0.55);
  const calyxMat = mats.glossy("#3f7d3a", 0.48, 0.25);

  // Main intact mangosteen
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.76, 32, 24), rindMat);
  body.scale.set(1.04, 0.92, 1.04);
  body.position.set(0.32, 0.02, 0);
  group.add(body);

  // 4-lobe green calyx crown
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 0.26, 12), calyxMat);
  stem.position.set(0.32, 0.82, 0);
  group.add(stem);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * TAU + Math.PI / 4;
    const lobe = new THREE.Mesh(new THREE.SphereGeometry(0.24, 16, 12), calyxMat);
    lobe.scale.set(1.1, 0.24, 0.85);
    lobe.position.set(0.32 + Math.cos(a) * 0.22, 0.72, Math.sin(a) * 0.22);
    lobe.rotation.y = -a;
    lobe.rotation.z = -0.35;
    group.add(lobe);
  }

  // Bottom stigma star petals (6 petals)
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU;
    const petal = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.04, 0.06), mats.matte("#2e1042", 0.8));
    petal.position.set(0.32 + Math.cos(a) * 0.14, -0.68, Math.sin(a) * 0.14);
    petal.rotation.y = -a;
    group.add(petal);
  }

  // Open half beside it showing snow-white segments!
  const openHalf = new THREE.Group();
  openHalf.position.set(-0.62, -0.18, 0.35);
  openHalf.rotation.set(0.55, 0.45, -0.2);

  const cupOuter = new THREE.Mesh(new THREE.SphereGeometry(0.58, 28, 18, 0, TAU, Math.PI * 0.48, Math.PI * 0.52), rindMat);
  const cupRim = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.075, 14, 32), innerRindMat);
  cupRim.rotation.x = Math.PI / 2;
  openHalf.add(cupOuter, cupRim);

  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU;
    const wedge = new THREE.Mesh(new THREE.SphereGeometry(0.22, 18, 14), segMat);
    wedge.scale.set(0.88, 0.68, 1.15);
    wedge.position.set(Math.cos(a) * 0.21, 0.05, Math.sin(a) * 0.21);
    wedge.rotation.y = -a;
    openHalf.add(wedge);
  }
  group.add(openHalf);

  anchor(group, "rind", 0.95, 0.12, 0.45);
  anchor(group, "segments", -0.62, -0.08, 0.65);
  anchor(group, "calyx", 0.32, 0.85, 0.12);
  anchor(group, "stigma-star", 0.32, -0.72, 0.15);

  return { group, dispose: () => mats.dispose(), update: addFloatUpdate(group) };
}

// 4. BANANA
function buildBanana(): BuiltFruit {
  const mats = new FruitMaterials();
  const group = new THREE.Group();

  const peelTex = mats.gradientTexture([
    [0.0, "#65a30d"],
    [0.14, "#facc15"],
    [0.85, "#eab308"],
    [1.0, "#713f12"],
  ]);
  const peelMat = mats.textured(peelTex, "#facc15", { roughness: 0.36, clearcoat: 0.32 });
  const fleshMat = mats.matte("#fef9c3", 0.65);
  const crownMat = mats.matte("#5c7a26", 0.82);

  const makeSingleBanana = (zOff: number, rotY: number, peeled = false) => {
    const g = new THREE.Group();
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.08, 0.88, 0),
      new THREE.Vector3(0.35, 0.42, 0),
      new THREE.Vector3(0.45, -0.18, 0),
      new THREE.Vector3(0.15, -0.78, 0),
      new THREE.Vector3(-0.22, -1.04, 0),
    ]);
    const tubeGeo = new THREE.TubeGeometry(curve, 32, 0.17, 14, false);
    const pos = tubeGeo.attributes.position;
    const v = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i);
      const t = THREE.MathUtils.clamp((0.88 - v.y) / 1.92, 0, 1);
      const taper = Math.sin(Math.pow(t, 0.72) * Math.PI);
      const center = curve.getPoint(t);
      v.sub(center).multiplyScalar(0.32 + 0.75 * taper).add(center);
      pos.setXYZ(i, v.x, v.y, v.z);
    }
    tubeGeo.computeVertexNormals();
    g.add(new THREE.Mesh(tubeGeo, peelMat));

    if (peeled) {
      const pulp = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.48, 18), fleshMat);
      pulp.position.set(-0.25, 0.68, 0.28);
      pulp.rotation.z = 0.55;
      g.add(pulp);
      for (const side of [-1, 1]) {
        const flap = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.36, 0.03), peelMat);
        flap.position.set(-0.18, 0.52, 0.28 + side * 0.16);
        flap.rotation.x = side * 0.75;
        flap.rotation.z = 0.4;
        g.add(flap);
      }
    }

    g.position.z = zOff;
    g.rotation.y = rotY;
    return g;
  };

  group.add(makeSingleBanana(-0.34, -0.18));
  group.add(makeSingleBanana(0, 0, true));
  group.add(makeSingleBanana(0.34, 0.18));

  // Cluster crown stem uniting the 3 fingers
  const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.78, 14), crownMat);
  crown.rotation.x = Math.PI / 2;
  crown.position.set(-0.12, 0.92, 0);
  group.add(crown);

  anchor(group, "peel", 0.52, -0.12, 0.38);
  anchor(group, "pulp", -0.32, 0.76, 0.36);
  anchor(group, "crown", -0.12, 1.0, 0.0);
  anchor(group, "tip", -0.22, -1.04, 0.22);

  return { group, dispose: () => mats.dispose(), update: addFloatUpdate(group) };
}

// 5. PINEAPPLE
function buildPineapple(): BuiltFruit {
  const mats = new FruitMaterials();
  const group = new THREE.Group();

  const bodyMat = mats.glossy("#d97706", 0.52, 0.28);
  const eyeMat = mats.glossy("#f59e0b", 0.42, 0.35);
  const crownDark = mats.glossy("#15803d", 0.45, 0.28);
  const crownLight = mats.glossy("#22c55e", 0.42, 0.25);

  // Barrel-shaped pineapple body
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.68, 28, 22), bodyMat);
  body.scale.set(0.95, 1.24, 0.95);
  body.position.y = -0.22;
  group.add(body);

  // Fibonacci spiral eyes covering the barrel
  const eyeGeo = new THREE.CylinderGeometry(0.06, 0.12, 0.08, 6);
  const count = 96;
  const golden = Math.PI * (3 - Math.sqrt(5));
  const up = new THREE.Vector3(0, 1, 0);
  const dir = new THREE.Vector3();
  for (let i = 4; i < count - 4; i++) {
    const y = 1 - (i / (count - 1)) * 2;
    const r = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = golden * i;
    const x = Math.cos(theta) * r * 0.64;
    const yy = -0.22 + y * 0.84;
    const z = Math.sin(theta) * r * 0.64;
    const eye = new THREE.Mesh(eyeGeo, i % 2 === 0 ? eyeMat : bodyMat);
    eye.position.set(x, yy, z);
    dir.set(x, (yy + 0.22) * 0.6, z).normalize();
    eye.quaternion.setFromUnitVectors(up, dir);
    group.add(eye);
  }

  // Layered spiky rosette crown
  const tiers = [
    { count: 10, len: 0.72, tilt: 0.95, y: 0.56, mat: crownDark },
    { count: 9, len: 0.86, tilt: 0.58, y: 0.64, mat: crownLight },
    { count: 7, len: 0.92, tilt: 0.28, y: 0.72, mat: crownDark },
    { count: 4, len: 0.75, tilt: 0.08, y: 0.8, mat: crownLight },
  ];
  for (const tier of tiers) {
    for (let i = 0; i < tier.count; i++) {
      const a = (i / tier.count) * TAU + tier.y * 3;
      const blade = new THREE.Mesh(new THREE.ConeGeometry(0.11, tier.len, 4), tier.mat);
      blade.scale.set(1.2, 1, 0.28);
      blade.position.set(Math.cos(a) * 0.16, tier.y + tier.len * 0.32, Math.sin(a) * 0.16);
      blade.rotation.y = -a + Math.PI / 2;
      blade.rotation.x = tier.tilt;
      group.add(blade);
    }
  }

  // Base peduncle
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.22, 12), crownDark);
  base.position.y = -1.08;
  group.add(base);

  anchor(group, "crown", 0.0, 1.25, 0.15);
  anchor(group, "eyes", 0.68, -0.05, 0.42);
  anchor(group, "core", 0.0, -0.22, 0.68);
  anchor(group, "base", 0.0, -1.08, 0.12);

  return { group, dispose: () => mats.dispose(), update: addFloatUpdate(group) };
}

// 6. DRAGON FRUIT
function buildDragonFruit(): BuiltFruit {
  const mats = new FruitMaterials();
  const group = new THREE.Group();

  const rindMat = mats.glossy("#db2777", 0.34, 0.55);
  const scaleTipMat = mats.glossy("#84cc16", 0.4, 0.32);
  const fleshTex = mats.dragonFleshTexture();
  const fleshMat = mats.textured(fleshTex, "#f8fafc", { roughness: 0.45, clearcoat: 0.2 });

  // Whole oval dragon fruit
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.68, 30, 24), rindMat);
  body.scale.set(0.88, 1.22, 0.88);
  body.position.set(0.32, 0, 0);
  group.add(body);

  // Flame-like curling scales tipped in lime green
  const tiers = [
    { y: -0.45, r: 0.54, n: 6 },
    { y: 0.0, r: 0.6, n: 7 },
    { y: 0.48, r: 0.48, n: 6 },
    { y: 0.78, r: 0.22, n: 4 },
  ];
  for (const t of tiers) {
    for (let i = 0; i < t.n; i++) {
      const a = (i / t.n) * TAU + t.y * 2;
      const scaleGroup = new THREE.Group();
      scaleGroup.position.set(0.32 + Math.cos(a) * t.r, t.y, Math.sin(a) * t.r);
      scaleGroup.rotation.y = -a + Math.PI / 2;
      scaleGroup.rotation.x = 0.55;

      const baseScale = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.34, 5), rindMat);
      baseScale.scale.set(1.2, 1, 0.28);
      baseScale.position.y = 0.14;
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.22, 5), scaleTipMat);
      tip.scale.set(1.1, 1, 0.25);
      tip.position.set(0, 0.34, 0.06);
      tip.rotation.x = 0.45;
      scaleGroup.add(baseScale, tip);
      group.add(scaleGroup);
    }
  }

  // Sliced cross-section disc resting in front showing white flesh + black seeds
  const slice = new THREE.Group();
  slice.position.set(-0.52, -0.22, 0.45);
  slice.rotation.set(0.28, 0.42, 0);

  const sliceBack = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.52, 0.14, 32), rindMat);
  sliceBack.rotation.x = Math.PI / 2;
  const sliceFace = new THREE.Mesh(new THREE.CircleGeometry(0.55, 32), fleshMat);
  sliceFace.position.z = 0.075;
  slice.add(sliceBack, sliceFace);
  group.add(slice);

  anchor(group, "scales", 0.95, 0.35, 0.35);
  anchor(group, "rind", 0.35, -0.25, 0.58);
  anchor(group, "pulp-seeds", -0.52, -0.18, 0.62);
  anchor(group, "calyx-end", 0.32, 0.96, 0.05);

  return { group, dispose: () => mats.dispose(), update: addFloatUpdate(group) };
}

// 7. APPLE
function buildApple(): BuiltFruit {
  const mats = new FruitMaterials();
  const group = new THREE.Group();

  const skinTex = mats.gradientTexture([
    [0.0, "#991b1b"],
    [0.45, "#dc2626"],
    [0.82, "#ef4444"],
    [1.0, "#facc15"],
  ]);
  const skinMat = mats.textured(skinTex, "#dc2626", { roughness: 0.2, clearcoat: 0.85 });
  const fleshMat = mats.matte("#fef3c7", 0.68);
  const seedMat = mats.glossy("#451a03", 0.25, 0.6);
  const stemMat = mats.matte("#5c3a21", 0.88);
  const leafMat = mats.glossy("#16a34a", 0.42, 0.3);

  // Authentic indented apple Lathe profile
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(0.01, -0.62),
    new THREE.Vector2(0.22, -0.74),
    new THREE.Vector2(0.56, -0.66),
    new THREE.Vector2(0.78, -0.25),
    new THREE.Vector2(0.82, 0.22),
    new THREE.Vector2(0.66, 0.66),
    new THREE.Vector2(0.32, 0.78),
    new THREE.Vector2(0.1, 0.62),
    new THREE.Vector2(0.01, 0.56),
  ];
  const apple = new THREE.Mesh(new THREE.LatheGeometry(rounded(pts), 40), skinMat);
  apple.position.set(0.25, 0, 0);
  group.add(apple);

  // Woody curved stem & leaf
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.045, 0.42, 12), stemMat);
  stem.position.set(0.27, 0.82, 0);
  stem.rotation.z = -0.18;
  group.add(stem);

  const leaf = makeLeaf(leafMat, 0.58, 0.22);
  leaf.position.set(0.3, 0.84, 0.02);
  leaf.rotation.set(0.15, 0.4, -0.85);
  group.add(leaf);

  // Crisp apple slice wedge alongside showing white flesh & dark seeds
  const wedge = new THREE.Group();
  wedge.position.set(-0.68, -0.25, 0.38);
  wedge.rotation.set(0.2, 0.55, -0.12);

  const cutFace = new THREE.Mesh(new THREE.CircleGeometry(0.52, 28, -Math.PI * 0.42, Math.PI * 0.84), fleshMat);
  const cutRim = new THREE.Mesh(new THREE.RingGeometry(0.49, 0.55, 28, 1, -Math.PI * 0.42, Math.PI * 0.84), skinMat);
  cutRim.position.z = 0.005;
  const backWedge = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.54, 0.16, 28, 1, false, Math.PI * 0.08, Math.PI * 0.84), skinMat);
  backWedge.rotation.x = Math.PI / 2;
  backWedge.position.z = -0.08;
  wedge.add(cutFace, cutRim, backWedge);

  for (const [sx, sy] of [[0.14, 0.08], [0.14, -0.08]]) {
    const pip = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), seedMat);
    pip.scale.set(0.7, 1.4, 0.5);
    pip.position.set(sx, sy, 0.03);
    wedge.add(pip);
  }
  group.add(wedge);

  anchor(group, "skin", 0.92, 0.18, 0.42);
  anchor(group, "flesh", -0.52, -0.18, 0.52);
  anchor(group, "core-seeds", -0.54, -0.26, 0.48);
  anchor(group, "stem-leaf", 0.32, 0.98, 0.06);

  return { group, dispose: () => mats.dispose(), update: addFloatUpdate(group) };
}

// 8. AVOCADO
function buildAvocado(): BuiltFruit {
  const mats = new FruitMaterials();
  const group = new THREE.Group();

  const skinMat = mats.glossy("#274010", 0.65, 0.25);
  const faceTex = mats.avocadoFaceTexture();
  const faceMat = mats.textured(faceTex, "#bef264", { roughness: 0.45, clearcoat: 0.25 });
  const pitMat = mats.glossy("#7c3a14", 0.2, 0.88);
  const stemMat = mats.matte("#523a20", 0.85);

  // Pear-shaped outer half shell
  const pts = rounded([
    new THREE.Vector2(0.01, -0.95),
    new THREE.Vector2(0.45, -0.86),
    new THREE.Vector2(0.68, -0.52),
    new THREE.Vector2(0.72, -0.12),
    new THREE.Vector2(0.58, 0.32),
    new THREE.Vector2(0.42, 0.68),
    new THREE.Vector2(0.24, 0.92),
    new THREE.Vector2(0.01, 0.98),
  ]);
  const halfBack = new THREE.Mesh(new THREE.LatheGeometry(pts, 32, Math.PI / 2, Math.PI), skinMat);
  group.add(halfBack);

  // Flat cut pear face showing radial green-to-cream flesh
  const pearShape = new THREE.Shape();
  pearShape.moveTo(0, 0.96);
  for (let i = pts.length - 2; i >= 0; i--) pearShape.lineTo(pts[i].x, pts[i].y);
  for (let i = 1; i < pts.length; i++) pearShape.lineTo(-pts[i].x, pts[i].y);
  pearShape.closePath();

  const faceGeo = new THREE.ShapeGeometry(pearShape, 24);
  faceGeo.computeBoundingBox();
  const bb = faceGeo.boundingBox!;
  const uvAttr = faceGeo.attributes.uv;
  const posAttr = faceGeo.attributes.position;
  for (let i = 0; i < posAttr.count; i++) {
    const u = (posAttr.getX(i) - bb.min.x) / (bb.max.x - bb.min.x);
    const v = (posAttr.getY(i) - bb.min.y) / (bb.max.y - bb.min.y);
    uvAttr.setXY(i, u, v);
  }
  const face = new THREE.Mesh(faceGeo, faceMat);
  face.position.z = 0.01;
  group.add(face);

  // Giant glossy brown pit nestled in the lower center
  const pit = new THREE.Mesh(new THREE.SphereGeometry(0.36, 28, 22), pitMat);
  pit.scale.set(0.92, 1.08, 0.85);
  pit.position.set(0, -0.24, 0.14);
  group.add(pit);

  // Stem nub at top
  const nub = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 0.16, 12), stemMat);
  nub.position.set(0, 1.02, -0.05);
  group.add(nub);

  // Slight presentation tilt
  group.rotation.y = -0.22;

  anchor(group, "peel", 0.56, -0.1, -0.45);
  anchor(group, "flesh", -0.35, 0.25, 0.15);
  anchor(group, "pit", 0.0, -0.24, 0.45);
  anchor(group, "stem-neck", 0.0, 1.05, 0.0);

  return { group, dispose: () => mats.dispose(), update: addFloatUpdate(group) };
}

// 9. ORANGE
function buildOrange(): BuiltFruit {
  const mats = new FruitMaterials();
  const group = new THREE.Group();

  const peelTex = mats.orangePeelTexture();
  const peelMat = mats.textured(peelTex, "#f97316", { roughness: 0.42, clearcoat: 0.42 });
  const sliceTex = mats.orangeSliceTexture();
  const sliceMat = mats.textured(sliceTex, "#fb923c", { roughness: 0.26, clearcoat: 0.6 });
  const leafMat = mats.glossy("#16a34a", 0.38, 0.35);

  // Whole dimpled sweet orange
  const whole = new THREE.Mesh(new THREE.SphereGeometry(0.76, 36, 28), peelMat);
  whole.scale.set(1.02, 0.96, 1.02);
  whole.position.set(0.36, 0.04, -0.05);
  group.add(whole);

  // Calyx button & leaf
  const calyx = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.06, 8), leafMat);
  calyx.position.set(0.36, 0.77, -0.05);
  group.add(calyx);

  const leaf = makeLeaf(leafMat, 0.62, 0.24);
  leaf.position.set(0.38, 0.78, -0.04);
  leaf.rotation.set(0.18, 0.35, -0.75);
  group.add(leaf);

  // Cross-section half in front showing pith & 10 radial segments!
  const half = new THREE.Group();
  half.position.set(-0.56, -0.18, 0.45);
  half.rotation.set(-0.35, 0.48, 0.15);

  const halfDome = new THREE.Mesh(new THREE.SphereGeometry(0.62, 32, 20, 0, TAU, Math.PI / 2, Math.PI / 2), peelMat);
  halfDome.rotation.x = Math.PI / 2;
  const face = new THREE.Mesh(new THREE.CircleGeometry(0.62, 36), sliceMat);
  face.position.z = 0.01;
  half.add(halfDome, face);
  group.add(half);

  anchor(group, "zest", 0.98, 0.22, 0.32);
  anchor(group, "pith", -0.88, 0.22, 0.56);
  anchor(group, "vesicles", -0.42, -0.18, 0.64);
  anchor(group, "calyx-leaf", 0.42, 0.88, 0.02);

  return { group, dispose: () => mats.dispose(), update: addFloatUpdate(group) };
}

// 10. WATERMELON
function buildWatermelon(): BuiltFruit {
  const mats = new FruitMaterials();
  const group = new THREE.Group();

  const rindTex = mats.watermelonRindTexture();
  const rindMat = mats.textured(rindTex, "#15803d", { roughness: 0.32, clearcoat: 0.58 });
  const whiteRindMat = mats.matte("#dcfce7", 0.7);
  const redFleshMat = mats.glossy("#ef4444", 0.35, 0.38);
  const seedMat = mats.glossy("#111827", 0.2, 0.6);

  // Whole oval striped watermelon
  const melon = new THREE.Mesh(new THREE.SphereGeometry(0.78, 36, 26), rindMat);
  melon.scale.set(1.22, 0.96, 0.96);
  melon.position.set(0.32, 0.08, -0.25);
  group.add(melon);

  // Juicy triangular wedge in front
  const wedge = new THREE.Group();
  wedge.position.set(-0.42, -0.32, 0.62);
  wedge.rotation.set(0.18, 0.32, -0.08);

  const shape = new THREE.Shape();
  shape.moveTo(0, 0.62);
  shape.lineTo(-0.62, -0.22);
  shape.absarc(0, 0.62, 1.04, Math.PI * 1.24, Math.PI * 1.76, false);
  shape.closePath();

  const fleshGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.24, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 2 });
  fleshGeo.translate(0, 0, -0.12);
  wedge.add(new THREE.Mesh(fleshGeo, redFleshMat));

  // White inner rind arc + green outer rind arc
  const whiteArc = new THREE.Mesh(new THREE.TorusGeometry(1.04, 0.05, 10, 28, Math.PI * 0.54), whiteRindMat);
  whiteArc.position.set(0, 0.62, 0);
  whiteArc.rotation.z = Math.PI * 1.23;
  whiteArc.scale.set(1, 1, 2.5);
  wedge.add(whiteArc);

  const greenArc = new THREE.Mesh(new THREE.TorusGeometry(1.09, 0.045, 10, 28, Math.PI * 0.54), rindMat);
  greenArc.position.set(0, 0.62, 0);
  greenArc.rotation.z = Math.PI * 1.23;
  greenArc.scale.set(1, 1, 2.6);
  wedge.add(greenArc);

  // Black teardrop seeds embedded on both faces
  for (const side of [-1, 1]) {
    for (let i = 0; i < 7; i++) {
      const a = Math.PI * 1.32 + (i / 6) * Math.PI * 0.36;
      const r = i % 2 === 0 ? 0.66 : 0.48;
      const seed = new THREE.Mesh(new THREE.SphereGeometry(0.036, 10, 8), seedMat);
      seed.scale.set(0.65, 1.35, 0.4);
      seed.position.set(Math.cos(a) * r, 0.62 + Math.sin(a) * r, side * 0.14);
      seed.rotation.z = a - Math.PI / 2;
      wedge.add(seed);
    }
  }
  group.add(wedge);

  anchor(group, "stripes", 0.92, 0.32, 0.15);
  anchor(group, "flesh", -0.35, -0.05, 0.85);
  anchor(group, "seeds", -0.18, -0.25, 0.88);
  anchor(group, "white-rind", -0.62, -0.52, 0.72);

  return { group, dispose: () => mats.dispose(), update: addFloatUpdate(group) };
}

// 11. STRAWBERRY
function buildStrawberry(): BuiltFruit {
  const mats = new FruitMaterials();
  const group = new THREE.Group();

  const berryTex = mats.gradientTexture([
    [0.0, "#f43f5e"],
    [0.25, "#e11d48"],
    [0.75, "#be123c"],
    [1.0, "#9f1239"],
  ]);
  const berryMat = mats.textured(berryTex, "#e11d48", { roughness: 0.24, clearcoat: 0.78 });
  const seedMat = mats.glossy("#fde047", 0.3, 0.4);
  const leafMat = mats.glossy("#16a34a", 0.42, 0.28);

  // Heart/conical berry Lathe profile
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(0.01, -0.98),
    new THREE.Vector2(0.24, -0.78),
    new THREE.Vector2(0.48, -0.38),
    new THREE.Vector2(0.68, 0.12),
    new THREE.Vector2(0.72, 0.48),
    new THREE.Vector2(0.56, 0.72),
    new THREE.Vector2(0.22, 0.78),
    new THREE.Vector2(0.01, 0.72),
  ];
  const berryGeo = new THREE.LatheGeometry(rounded(pts), 36);
  const berry = new THREE.Mesh(berryGeo, berryMat);
  group.add(berry);

  // Embedded golden achenes (external seeds) via Fibonacci spiral
  const acheneGeo = new THREE.SphereGeometry(0.026, 8, 6);
  const count = 110;
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 6; i < count - 8; i++) {
    const t = i / (count - 1); // 0 top, 1 bottom
    const y = 0.68 - t * 1.56;
    // Match radius approximately to berry profile
    const radiusAtY =
      y > 0.48
        ? THREE.MathUtils.lerp(0.72, 0.42, (y - 0.48) / 0.28)
        : y > 0.12
          ? THREE.MathUtils.lerp(0.68, 0.72, (y - 0.12) / 0.36)
          : THREE.MathUtils.lerp(0.08, 0.68, (y + 0.98) / 1.1);
    const theta = golden * i;
    const achene = new THREE.Mesh(acheneGeo, seedMat);
    achene.scale.set(0.75, 1.35, 0.75);
    achene.position.set(Math.cos(theta) * radiusAtY, y, Math.sin(theta) * radiusAtY);
    group.add(achene);
  }

  // Green leafy starburst calyx crown
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.06, 0.36, 12), leafMat);
  stem.position.set(0, 0.92, 0);
  stem.rotation.z = 0.12;
  group.add(stem);

  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU;
    const sepal = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.48, 4), leafMat);
    sepal.scale.set(1.15, 1, 0.22);
    sepal.position.set(Math.cos(a) * 0.36, 0.76, Math.sin(a) * 0.36);
    sepal.rotation.y = -a + Math.PI / 2;
    sepal.rotation.x = 1.18 + (i % 2) * 0.18;
    group.add(sepal);
  }

  anchor(group, "achenes", 0.64, 0.08, 0.38);
  anchor(group, "receptacle", -0.52, -0.22, 0.45);
  anchor(group, "calyx", 0.0, 0.88, 0.18);
  anchor(group, "apex", 0.0, -0.96, 0.12);

  return { group, dispose: () => mats.dispose(), update: addFloatUpdate(group) };
}

// 12. COCONUT
function buildCoconut(): BuiltFruit {
  const mats = new FruitMaterials();
  const group = new THREE.Group();

  const coirTex = mats.coirTexture();
  const huskMat = mats.textured(coirTex, "#7c4a24", { roughness: 0.9, clearcoat: 0.04 });
  const shellMat = mats.matte("#452611", 0.76);
  const meatMat = mats.glossy("#fafaf9", 0.35, 0.25);
  const waterMat = mats.track(
    new THREE.MeshPhysicalMaterial({
      color: "#bae6fd",
      roughness: 0.08,
      metalness: 0.05,
      transparent: true,
      opacity: 0.72,
      clearcoat: 1,
    }),
  );

  // Intact fibrous coconut in back-right
  const whole = new THREE.Mesh(new THREE.SphereGeometry(0.76, 30, 24), huskMat);
  whole.scale.set(0.95, 1.12, 0.95);
  whole.position.set(0.45, 0.1, -0.18);
  group.add(whole);

  // Three iconic dark germination "eyes"
  for (const [ex, ey, ez] of [
    [0.52, -0.45, 0.34],
    [0.32, -0.48, 0.36],
    [0.42, -0.62, 0.28],
  ]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.068, 12, 10), shellMat);
    eye.position.set(ex, ey, ez);
    group.add(eye);
  }

  // Cracked open coconut half in front-left showing shell, crisp white meat & refreshing water
  const half = new THREE.Group();
  half.position.set(-0.48, -0.18, 0.42);
  half.rotation.set(0.62, 0.42, -0.18);

  const outerHalf = new THREE.Mesh(
    new THREE.SphereGeometry(0.68, 30, 18, 0, TAU, Math.PI * 0.5, Math.PI * 0.5),
    huskMat,
  );
  const shellRim = new THREE.Mesh(new THREE.TorusGeometry(0.64, 0.045, 12, 32), shellMat);
  shellRim.rotation.x = Math.PI / 2;

  const meatCup = new THREE.Mesh(
    new THREE.SphereGeometry(0.58, 28, 16, 0, TAU, Math.PI * 0.5, Math.PI * 0.5),
    mats.matte("#fafaf9", 0.45, THREE.BackSide),
  );
  const meatRim = new THREE.Mesh(new THREE.TorusGeometry(0.53, 0.075, 14, 32), meatMat);
  meatRim.rotation.x = Math.PI / 2;

  const waterDisc = new THREE.Mesh(new THREE.CircleGeometry(0.48, 32), waterMat);
  waterDisc.rotation.x = -Math.PI / 2;
  waterDisc.position.y = -0.12;

  half.add(outerHalf, shellRim, meatCup, meatRim, waterDisc);
  group.add(half);

  anchor(group, "husk", 1.02, 0.25, 0.02);
  anchor(group, "shell", 0.42, -0.56, 0.44);
  anchor(group, "meat", -0.82, 0.1, 0.62);
  anchor(group, "water", -0.42, -0.12, 0.58);

  return { group, dispose: () => mats.dispose(), update: addFloatUpdate(group) };
}

export const FRUIT_BUILDERS: Record<string, FruitBuilder> = {
  mango: buildMango,
  durian: buildDurian,
  mangosteen: buildMangosteen,
  banana: buildBanana,
  pineapple: buildPineapple,
  "dragon-fruit": buildDragonFruit,
  apple: buildApple,
  avocado: buildAvocado,
  orange: buildOrange,
  watermelon: buildWatermelon,
  strawberry: buildStrawberry,
  coconut: buildCoconut,
};
