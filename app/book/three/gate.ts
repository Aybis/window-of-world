/**
 * The opening gate: a Balinese paduraksa at dusk. The doorway is a real hole,
 * so whatever was drawn before this scene shows through once the doors move.
 */
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { blobShadow, canvasTexture, disposeTree, dot, glow, motes, noise, plants, rng, scatter, stars, type Quality, type Tick } from "./kit";

const DOOR_W = 1.72, DOOR_H = 4.7, FLOOR = 0.6;

/** Box with texture coordinates in world units, so bricks keep their size. */
function block(w: number, h: number, d: number, x: number, y: number, z: number) {
  const g = new THREE.BoxGeometry(w, h, d);
  const uv = g.attributes.uv, n = g.attributes.normal, p = g.attributes.position;
  for (let i = 0; i < uv.count; i++) {
    const [px, py, pz] = [p.getX(i) + x, p.getY(i) + y, p.getZ(i) + z];
    if (Math.abs(n.getX(i)) > 0.5) uv.setXY(i, pz, py);
    else if (Math.abs(n.getY(i)) > 0.5) uv.setXY(i, px, pz);
    else uv.setXY(i, px, py);
  }
  g.translate(x, y, z);
  return g;
}

function brickMaps() {
  const paint = (bump: boolean) =>
    canvasTexture(256, 256, (c) => {
      const r = rng(2);
      c.fillStyle = bump ? "#333" : "#8a4a35";
      c.fillRect(0, 0, 256, 256);
      for (let row = 0; row < 8; row++)
        for (let col = -1; col < 4; col++) {
          const v = r();
          c.fillStyle = bump ? `hsl(0 0% ${64 + v * 22}%)` : `hsl(${12 + v * 9} ${48 + v * 14}% ${36 + v * 12}%)`;
          c.fillRect(col * 64 + (row % 2) * 32 + 2, row * 32 + 2, 60, 28);
        }
      for (let i = 0; i < 900; i++) {
        c.fillStyle = `rgba(${r() > 0.5 ? "255,220,190" : "30,10,5"},${r() * 0.13})`;
        c.fillRect(r() * 256, r() * 256, 1 + r() * 5, 1 + r() * 3);
      }
    }, !bump);
  const maps = [paint(false), paint(true)];
  maps.forEach((m) => ((m.wrapS = m.wrapT = THREE.RepeatWrapping), m.repeat.set(0.9, 0.9)));
  return maps;
}

function stoneMaps() {
  const paint = (bump: boolean) =>
    canvasTexture(256, 256, (c) => {
      const img = c.createImageData(256, 256);
      for (let i = 0; i < 65536; i++) {
        const x = i % 256, y = (i / 256) | 0;
        // Mirrored coordinates keep the tile seamless.
        const u = Math.abs(x - 128) / 16, v = Math.abs(y - 128) / 16;
        const n = noise(u, v) * 0.5 + noise(u * 4, v * 4, 3) * 0.3 + noise(u * 14, v * 14, 6) * 0.2;
        const moss = Math.max(0, noise(u * 1.6, v * 1.6, 9) - 0.6) * 1.6;
        const l = bump ? n * 255 : 118 + n * 95;
        img.data.set(bump ? [l, l, l, 255] : [l * (0.98 - moss * 0.4), l * 0.95, l * (0.88 - moss * 0.45), 255], i * 4);
      }
      c.putImageData(img, 0, 0);
    }, !bump);
  const maps = [paint(false), paint(true)];
  maps.forEach((m) => ((m.wrapS = m.wrapT = THREE.RepeatWrapping), m.repeat.set(0.55, 0.55)));
  return maps;
}

type Pen = CanvasRenderingContext2D;
/** What waits inside, carved one symbol per panel. */
const CARVINGS: Array<(c: Pen) => void> = [
  (c) => { for (let i = 0; i < 12; i++) { c.save(); c.rotate((i / 12) * 6.283); c.beginPath(); c.moveTo(-6, -38); c.lineTo(0, -58); c.lineTo(6, -38); c.fill(); c.restore(); } c.beginPath(); c.arc(0, 0, 30, 0, 7); c.fill(); },
  (c) => { c.beginPath(); c.moveTo(-50, 0); c.quadraticCurveTo(0, -48, 38, 0); c.quadraticCurveTo(0, 48, -50, 0); c.fill(); c.beginPath(); c.moveTo(30, 0); c.lineTo(62, -28); c.lineTo(54, 0); c.lineTo(62, 28); c.fill(); },
  (c) => { c.beginPath(); c.moveTo(0, -60); c.quadraticCurveTo(26, -28, 20, 26); c.lineTo(-20, 26); c.quadraticCurveTo(-26, -28, 0, -60); c.fill(); c.beginPath(); c.moveTo(-20, 4); c.lineTo(-42, 40); c.lineTo(-16, 28); c.fill(); c.beginPath(); c.moveTo(20, 4); c.lineTo(42, 40); c.lineTo(16, 28); c.fill(); c.beginPath(); c.moveTo(-11, 32); c.lineTo(0, 62); c.lineTo(11, 32); c.fill(); },
  (c) => { c.beginPath(); c.moveTo(0, 60); c.bezierCurveTo(-62, 20, -46, -44, 0, -62); c.bezierCurveTo(46, -44, 62, 20, 0, 60); c.fill(); },
  (c) => { c.beginPath(); c.moveTo(0, 50); c.bezierCurveTo(-76, -4, -40, -62, 0, -26); c.bezierCurveTo(40, -62, 76, -4, 0, 50); c.fill(); },
  (c) => { c.beginPath(); c.arc(0, 0, 32, 0, 7); c.fill(); c.lineWidth = 9; c.beginPath(); c.ellipse(0, 0, 60, 17, -0.35, 0, 7); c.stroke(); },
  (c) => { c.beginPath(); c.ellipse(0, 18, 24, 20, 0, 0, 7); c.fill(); for (const [x, y] of [[-36, -8], [-14, -34], [14, -34], [36, -8]]) { c.beginPath(); c.ellipse(x, y, 11, 15, 0, 0, 7); c.fill(); } },
  (c) => { c.lineWidth = 9; c.beginPath(); c.arc(0, 0, 46, 0, 7); c.stroke(); for (let i = 0; i < 8; i++) { c.save(); c.rotate((i / 8) * 6.283); c.fillRect(-3, 0, 6, 46); c.restore(); } c.beginPath(); c.arc(0, 0, 13, 0, 7); c.fill(); },
];

function doorMaps(leaf: 0 | 1) {
  const draw = (c: Pen, mode: "color" | "bump" | "metal") => {
    const W = 512, H = 1400;
    const wood = { color: "#5c1717", bump: "#4a4a4a", metal: "#000" }[mode];
    const gold = { color: "#e2ab45", bump: "#fff", metal: "#fff" }[mode];
    const r = rng(9 + leaf);
    c.fillStyle = wood;
    c.fillRect(0, 0, W, H);
    if (mode !== "metal")
      for (let i = 0; i < 260; i++) {
        c.fillStyle = mode === "color" ? `rgba(${r() > 0.5 ? "20,2,2" : "150,50,40"},${r() * 0.22})` : `rgba(0,0,0,${r() * 0.2})`;
        c.fillRect(r() * W, 0, 1 + r() * 3, H);
      }
    c.strokeStyle = c.fillStyle = gold;
    c.lineCap = "round";
    c.lineWidth = 12;
    c.strokeRect(18, 18, W - 36, H - 36);
    c.lineWidth = 4;
    c.strokeRect(38, 38, W - 76, H - 76);
    for (let i = 0; i < 4; i++) {
      const cy = 200 + i * 333;
      c.save();
      c.translate(W / 2, cy);
      c.lineWidth = 7;
      c.beginPath();
      c.moveTo(0, -150);
      c.bezierCurveTo(70, -128, 176, -96, 176, 0), c.bezierCurveTo(176, 96, 70, 128, 0, 150);
      c.bezierCurveTo(-70, 128, -176, 96, -176, 0), c.bezierCurveTo(-176, -96, -70, -128, 0, -150);
      c.stroke();
      c.save();
      c.scale(1.35, 1.35);
      CARVINGS[(i * 2 + leaf) % 8](c);
      c.restore();
      // Vine curls fill the corners between medallions.
      for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
        c.save();
        c.scale(sx, sy);
        c.lineWidth = 6;
        c.beginPath(), c.moveTo(40, 158), c.bezierCurveTo(110, 150, 190, 130, 196, 62), c.stroke();
        for (const [x, y, s] of [[176, 118, 21], [128, 146, 16], [198, 74, 13]]) {
          c.beginPath(), c.arc(x, y, s, 0.4, 5.2), c.stroke();
          c.beginPath(), c.arc(x, y, s * 0.35, 0, 7), c.fill();
        }
        c.restore();
      }
      c.restore();
    }
  };
  return (["color", "bump", "metal"] as const).map((m) => canvasTexture(512, 1400, (c) => draw(c, m), m === "color"));
}

/** A flame-shaped roof ornament that curls outward along +x. */
function antefix() {
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.bezierCurveTo(0.42, 0, 0.62, 0.14, 0.6, 0.62);
  s.bezierCurveTo(0.5, 0.4, 0.36, 0.42, 0.34, 0.54);
  s.bezierCurveTo(0.2, 0.36, 0.06, 0.4, 0, 0.3);
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.12, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2, curveSegments: 6 });
  g.translate(0, 0, -0.06);
  return g;
}

export function createGate(quality: Quality) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 200);
  const ticks: Tick[] = [];
  const small = quality === "low";

  /* night */
  const hole = new THREE.Shape([[-80, -20], [80, -20], [80, 70], [-80, 70]].map(([x, y]) => new THREE.Vector2(x, y)));
  hole.holes.push(new THREE.Path([[-1.8, FLOOR], [-1.8, 5.6], [1.8, 5.6], [1.8, FLOOR]].map(([x, y]) => new THREE.Vector2(x, y))));
  const night = new THREE.Mesh(
    new THREE.ShapeGeometry(hole),
    new THREE.ShaderMaterial({
      vertexShader: "varying vec3 w; void main(){ w = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }",
      fragmentShader: `varying vec3 w;
        void main(){
          float h = clamp(w.y/30.,0.,1.);
          vec3 c = mix(vec3(.18,.13,.34), vec3(.035,.05,.17), smoothstep(0.,.75,h));
          c = mix(c, vec3(.62,.27,.36), smoothstep(.2,0.,h)*.75);
          c += vec3(1.,.62,.28)*.42*exp(-length((w.xy-vec2(0.,4.))*vec2(.13,.16)));
          gl_FragColor = vec4(c,1.);
          #include <colorspace_fragment>
        }`,
    }),
  );
  night.position.z = -1.6;
  scene.add(night);
  const sky = stars(small ? 260 : 620, 60, 0.02, 0.8);
  sky.scale.z = 0.02;
  sky.position.z = -1.4;
  scene.add(sky);
  const moon = new THREE.Mesh(new THREE.CircleGeometry(1.5, 40), new THREE.MeshBasicMaterial({ color: "#fff3cf", fog: false }));
  moon.position.set(-8.6, 9.7, -1.35);
  const moonGlow = glow("#ffe9b0", 11, 0.55);
  moonGlow.position.copy(moon.position);
  scene.add(moon, moonGlow);

  /* masonry */
  const [brickMap, brickBump] = brickMaps();
  const [stoneMap, stoneBump] = stoneMaps();
  const brick = new THREE.MeshStandardMaterial({ map: brickMap, bumpMap: brickBump, bumpScale: 2.2, roughness: 0.92 });
  const stone = new THREE.MeshStandardMaterial({ map: stoneMap, bumpMap: stoneBump, bumpScale: 1.6, roughness: 0.95 });
  const gold = new THREE.MeshStandardMaterial({ color: "#e0a63e", metalness: 0.75, roughness: 0.32, emissive: "#5a3506", emissiveIntensity: 0.5 });
  const bricks: THREE.BufferGeometry[] = [], stones: THREE.BufferGeometry[] = [], golds: THREE.BufferGeometry[] = [];
  const horns: Array<[x: number, y: number, z: number, scale: number, yaw: number]> = [];

  for (let i = 0; i < 3; i++) stones.push(block(7.4 - i * 0.7, 0.2, 3.6 - i * 0.7, 0, 0.1 + i * 0.2, 0.9 - i * 0.2));
  for (const s of [-1, 1]) {
    const x = s * 3;
    stones.push(block(2.5, 0.42, 2.2, x, FLOOR + 0.21, 0), block(2.2, 0.24, 1.95, x, FLOOR + 0.54, 0));
    bricks.push(block(1.8, 3.4, 1.6, x, FLOOR + 2.36, 0));
    stones.push(block(1.16, 2.1, 0.14, x, FLOOR + 2.3, 0.8), block(2, 0.16, 1.8, x, FLOOR + 1.02, 0));
    golds.push(block(1.24, 0.05, 0.1, x, FLOOR + 3.4, 0.86), block(1.24, 0.05, 0.1, x, FLOOR + 1.2, 0.86));
    [[2.02, 0.2], [2.28, 0.2], [2.56, 0.24]].forEach(([w, h], i) => stones.push(block(w, h, w * 0.86, x, FLOOR + 4.16 + i * 0.22, 0)));
    for (const z of [-0.9, 0.9]) horns.push([x + s * 1.1, FLOOR + 4.72, z, 0.95, s > 0 ? 0 : Math.PI]);
    // Shoulder wings step the silhouette down to the garden wall.
    const wx = s * 5.05;
    stones.push(block(2, 0.4, 1.7, wx, 0.2, 0), block(1.95, 0.18, 1.6, wx, 2.86, 0), block(2.2, 0.2, 1.75, wx, 3.05, 0));
    bricks.push(block(1.65, 2.5, 1.3, wx, 1.6, 0), block(1.35, 0.5, 1.1, wx, 3.4, 0), block(0.85, 0.44, 0.8, wx, 4.02, 0));
    stones.push(block(1.7, 0.18, 1.35, wx, 3.72, 0), block(1.15, 0.16, 1, wx, 4.3, 0), block(0.42, 0.42, 0.42, wx, 4.55, 0));
    horns.push([wx + s * 0.95, 3.14, 0.75, 0.75, s > 0 ? 0 : Math.PI], [wx + s * 0.7, 3.8, 0.55, 0.6, s > 0 ? 0 : Math.PI], [wx - s * 0.7, 3.8, 0.55, 0.6, s > 0 ? Math.PI : 0]);
    bricks.push(block(16, 1.9, 0.8, s * 14, 0.95, -0.2));
    stones.push(block(16, 0.2, 1.1, s * 14, 2, -0.2), block(16, 0.3, 1, s * 14, 0.15, -0.2));
    for (let i = 0; i < 4; i++) stones.push(block(0.5, 0.5, 0.7, s * (7.6 + i * 3.4), 2.3, -0.2));
  }
  // Lintel and the tiered crown.
  stones.push(block(4.4, 0.34, 1.7, 0, FLOOR + 4.9, 0), block(5, 0.18, 1.9, 0, FLOOR + 5.14, 0));
  let y = FLOOR + 5.0;
  [7.2, 5.9, 4.7, 3.5, 2.4, 1.4].forEach((w, i) => {
    const h = 0.58 - i * 0.03;
    bricks.push(block(w * 0.84, h, 1.9 - i * 0.24, 0, y + h / 2, 0));
    stones.push(block(w * 0.94, 0.13, 2.1 - i * 0.25, 0, y + h, 0), block(w, 0.13, 2.3 - i * 0.26, 0, y + h + 0.13, 0));
    for (const s of [-1, 1]) for (const z of [-1, 1]) horns.push([s * (w / 2 - 0.42), y + h + 0.18, z * (1.02 - i * 0.12), 0.92 - i * 0.09, s > 0 ? 0 : Math.PI]);
    if (i < 5) golds.push(block(0.34 - i * 0.03, h * 0.62, 0.08, 0, y + h * 0.5, (1.9 - i * 0.24) / 2 + 0.03));
    y += h + 0.2;
  });
  stones.push(block(0.62, 0.4, 0.5, 0, y + 0.2, 0));
  const finial = new THREE.LatheGeometry([[0.02, 0], [0.24, 0.05], [0.12, 0.2], [0.28, 0.42], [0.1, 0.68], [0.05, 1.05], [0.001, 1.3]].map(([a, b]) => new THREE.Vector2(a, b)), 20);
  finial.translate(0, y + 0.4, 0);
  golds.push(finial.toNonIndexed());

  // The gunungan, the leaf that opens every shadow-puppet story, over the door.
  const leaf = new THREE.Shape();
  leaf.moveTo(0, 1.5);
  leaf.bezierCurveTo(0.2, 1.05, 0.82, 0.72, 0.62, 0.22), leaf.quadraticCurveTo(0.5, 0, 0.3, 0), leaf.lineTo(-0.3, 0);
  leaf.quadraticCurveTo(-0.5, 0, -0.62, 0.22), leaf.bezierCurveTo(-0.82, 0.72, -0.2, 1.05, 0, 1.5);
  const emblem = new THREE.ExtrudeGeometry(leaf, { depth: 0.12, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 3, curveSegments: 14 });
  emblem.translate(0, FLOOR + 5.0, 1.06);
  golds.push(emblem.toNonIndexed());
  const trunk = canvasTexture(256, 256, (c) => {
    c.clearRect(0, 0, 256, 256);
    c.strokeStyle = "#5c1717", c.lineCap = "round", c.lineWidth = 9;
    c.beginPath(), c.moveTo(128, 244), c.lineTo(128, 62), c.stroke();
    for (let i = 0; i < 4; i++) for (const s of [-1, 1]) {
      const yy = 200 - i * 38, w = 64 - i * 12;
      c.lineWidth = 7 - i, c.beginPath(), c.moveTo(128, yy), c.quadraticCurveTo(128 + s * w * 0.6, yy - 4, 128 + s * w, yy - 34), c.stroke();
      c.beginPath(), c.arc(128 + s * w, yy - 40, 8 - i, 0, 7), c.stroke();
    }
  });
  const relief = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.5), new THREE.MeshStandardMaterial({ map: trunk, transparent: true, roughness: 0.6 }));
  relief.position.set(0, FLOOR + 5.68, 1.245);
  scene.add(relief);

  const solid = (parts: THREE.BufferGeometry[], m: THREE.Material) => {
    const mesh = new THREE.Mesh(mergeGeometries(parts.map((p) => (p.index ? p.toNonIndexed() : p)))!, m);
    mesh.castShadow = mesh.receiveShadow = true;
    parts.forEach((p) => p.dispose());
    scene.add(mesh);
  };
  solid(bricks, brick), solid(stones, stone), solid(golds, gold);
  const horn = new THREE.InstancedMesh(antefix(), stone, horns.length);
  const o = new THREE.Object3D();
  horns.forEach(([x, yy, z, s, yaw], i) => {
    o.position.set(x, yy, z), o.rotation.set(0, yaw, 0), o.scale.setScalar(s), o.updateMatrix(), horn.setMatrixAt(i, o.matrix);
  });
  horn.castShadow = true;
  scene.add(horn);

  /* doors */
  const hinges = ([0, 1] as const).map((i) => {
    const s = i ? 1 : -1;
    const [map, bumpMap, metalnessMap] = doorMaps(i);
    const face = new THREE.MeshStandardMaterial({ map, bumpMap, bumpScale: 5, metalnessMap, metalness: 0.7, roughness: 0.42, emissive: "#ffffff", emissiveMap: map, emissiveIntensity: 0.1 });
    const edge = new THREE.MeshStandardMaterial({ color: "#4a1212", roughness: 0.6 });
    const leafMesh = new THREE.Mesh(new THREE.BoxGeometry(DOOR_W, DOOR_H, 0.16), [edge, edge, edge, edge, face, face]);
    leafMesh.position.set((-s * DOOR_W) / 2, DOOR_H / 2, 0);
    leafMesh.castShadow = leafMesh.receiveShadow = true;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.032, 10, 28), gold);
    ring.position.set(-s * (DOOR_W - 0.24), DOOR_H * 0.45, 0.15);
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.085, 16, 12), gold);
    knob.position.set(-s * (DOOR_W - 0.24), DOOR_H * 0.45 + 0.17, 0.12);
    const hinge = new THREE.Group();
    hinge.position.set(s * (DOOR_W + 0.012), FLOOR, 0.3);
    hinge.add(leafMesh, ring, knob);
    scene.add(hinge);
    return { hinge, s };
  });
  const frame = new THREE.Mesh(
    mergeGeometries([block(0.34, DOOR_H + 0.3, 0.7, -1.9, FLOOR + DOOR_H / 2, 0.15), block(0.34, DOOR_H + 0.3, 0.7, 1.9, FLOOR + DOOR_H / 2, 0.15), block(4.1, 0.3, 0.7, 0, FLOOR + DOOR_H + 0.1, 0.15)])!,
    gold,
  );
  scene.add(frame);

  /* light leaking through the crack */
  const crack = new THREE.Mesh(
    new THREE.PlaneGeometry(0.5, DOOR_H),
    new THREE.MeshBasicMaterial({ map: dot(), color: "#ffd98a", transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }),
  );
  crack.position.set(0, FLOOR + DOOR_H / 2, 0.42);
  const spill = blobShadow(3.4, 7, 0.85);
  (spill.material as THREE.MeshBasicMaterial).color.set("#ffb648");
  (spill.material as THREE.MeshBasicMaterial).blending = THREE.AdditiveBlending;
  spill.position.set(0, 0.64, 2.6);
  scene.add(crack, spill);

  /* garden */
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(80, 34), new THREE.MeshStandardMaterial({ color: "#2b4a35", roughness: 1 }));
  ground.rotation.x = -Math.PI / 2;
  ground.position.z = 15;
  ground.receiveShadow = true;
  const path = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 26), stone);
  path.rotation.x = -Math.PI / 2;
  path.position.set(0, 0.02, 15.2);
  path.receiveShadow = true;
  scene.add(ground, path);
  const clear = (x: number, min: number) => Math.abs(x) > min;
  scene.add(
    plants("fern", scatter(small ? 16 : 34, 4, [-11, 11, 1.4, 7], (x, z, r) => (clear(x, 3) ? { x, z, s: 0.7 + r() * 0.8, tint: "#9fc4b0" } : null))),
    plants("flower", scatter(small ? 26 : 60, 6, [-9, 9, 1.8, 9], (x, z, r) => (clear(x, 2.6) ? { x, z, s: 0.8 + r() * 0.6, tint: ["#ffd9ec", "#fff3c4", "#ffb3c8"][(r() * 3) | 0] } : null))),
    plants("grass", scatter(small ? 90 : 320, 8, [-12, 12, 1, 11], (x, z, r) => (clear(x, 2.3) ? { x, z, s: 0.8 + r(), tint: "#8fb8a0" } : null))),
    plants("broad", [{ x: -9.4, z: -0.9, s: 2.5, tint: "#7f9fb8" }, { x: 9.8, z: -0.8, s: 2.7, tint: "#7f9fb8" }, { x: -13.6, z: 0.4, s: 2.2, tint: "#6f8fb0" }, { x: 14, z: 0.6, s: 2.3, tint: "#6f8fb0" }]),
    plants("palm", [{ x: -7.3, z: -0.7, s: 2.1, r: 2.6, tint: "#8fb0b8" }, { x: 7.5, z: -0.7, s: 2, r: 0.4, tint: "#8fb0b8" }]),
  );

  const lamps = [-1, 1].map((s) => {
    const x = s * 3.35, z = 3.1;
    const post = new THREE.Mesh(mergeGeometries([block(0.8, 0.24, 0.8, x, 0.12, z), block(0.36, 0.9, 0.36, x, 0.68, z), block(0.76, 0.14, 0.76, x, 1.2, z), block(0.92, 0.14, 0.92, x, 1.82, z), block(0.58, 0.14, 0.58, x, 1.96, z), block(0.24, 0.22, 0.24, x, 2.14, z)].concat([-0.26, 0.26].flatMap((a) => [-0.26, 0.26].map((b) => block(0.08, 0.5, 0.08, x + a, 1.5, z + b)))))!, stone);
    post.castShadow = true;
    const fire = glow("#ffb347", 1.5, 1), core = glow("#fff2c0", 0.5, 1);
    fire.position.set(x, 1.52, z), core.position.set(x, 1.5, z);
    const light = new THREE.PointLight("#ff9d45", 26, 13, 1.7);
    light.position.set(x, 1.7, z + 0.5);
    scene.add(post, fire, core, light);
    return { fire, light, seed: s };
  });

  scene.add(new THREE.HemisphereLight("#8fa4ff", "#3d2c3f", 1.35));
  const moonlight = new THREE.DirectionalLight("#a9bcff", 1.7);
  moonlight.position.set(-7, 12, 9);
  if (!small) {
    moonlight.castShadow = true;
    moonlight.shadow.mapSize.set(1024, 1024);
    Object.assign(moonlight.shadow.camera, { left: -9, right: 9, top: 12, bottom: -3, near: 1, far: 34 });
    moonlight.shadow.bias = -0.002;
  }
  scene.add(moonlight);
  const doorLight = new THREE.PointLight("#ffbe5c", 14, 9, 1.6);
  doorLight.position.set(0, 2.2, 2);
  scene.add(doorLight);

  const fireflies = motes(small ? 16 : 34, new THREE.Vector3(15, 5.5, 6), "#ffe27a", 0.17, 0);
  fireflies.points.position.set(0, 0.4, 5);
  scene.add(fireflies.points);
  ticks.push(fireflies.tick);

  let tall = 0;
  return {
    scene,
    camera,
    resize(w: number, h: number) {
      camera.aspect = w / h;
      tall = THREE.MathUtils.clamp(1.25 - camera.aspect, 0, 0.8);
      camera.updateProjectionMatrix();
    },
    /** `open` runs 0..1: the doors swing first, then the camera walks through. */
    update(t: number, dt: number, open: number, look: { x: number; y: number }) {
      ticks.forEach((f) => f(t, dt));
      for (const l of lamps) {
        const f = 0.85 + 0.15 * Math.sin(t * 9 + l.seed) * Math.sin(t * 5.3);
        l.light.intensity = 26 * f;
        l.fire.scale.setScalar(1.5 * f);
      }
      const swing = THREE.MathUtils.smootherstep(open, 0, 0.62);
      for (const { hinge, s } of hinges) hinge.rotation.y = s * swing * 1.85 - s * 0.012 * (1 + Math.sin(t * 1.7)) * (1 - swing);
      const pulse = 0.75 + 0.25 * Math.sin(t * 1.7);
      crack.scale.x = 0.5 + pulse * 0.5 + swing * 7;
      (crack.material as THREE.MeshBasicMaterial).opacity = open > 0 ? 0.95 * (1 - swing) : 0.65 + pulse * 0.3;
      (spill.material as THREE.MeshBasicMaterial).opacity = 0.35 + pulse * 0.2 + swing * 0.5;
      spill.scale.x = 0.6 + swing * 1.4;
      doorLight.intensity = 10 + pulse * 7 + swing * 60;
      const walk = THREE.MathUtils.smootherstep(open, 0.3, 1);
      const far = 25 + tall * 0.6;
      camera.position.set(look.x * 0.7 * (1 - walk), THREE.MathUtils.lerp(2.5 + look.y * 0.3, 3.1, walk), THREE.MathUtils.lerp(far, 0.2, walk));
      camera.lookAt(0, THREE.MathUtils.lerp(2.1 + tall * 3.2, 3.1, walk), -4);
    },
    dispose: () => disposeTree(scene),
  };
}
