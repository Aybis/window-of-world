"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { detectDeviceQuality } from "../lib/three/deviceQuality";
import { getChapterTheme } from "../lib/storybookTheme";

export interface PanoramaWonder {
  id: string;
  labelEn: string;
  labelId: string;
  emoji: string;
  themeSlug: string;
  href: (locale: string) => string;
  pos: [number, number, number];
  hitRadius: number;
  labelOffsetY: number;
}

export const PANORAMA_WONDERS: readonly PanoramaWonder[] = [
  { id: "the-sun", labelEn: "Sun", labelId: "Matahari", emoji: "☀️", themeSlug: "planets", href: (l) => `/${l}/world/planets?specimen=the-sun`, pos: [-4.6, 3.3, -2.5], hitRadius: 1.05, labelOffsetY: 1.05 },
  { id: "saturn", labelEn: "Saturn", labelId: "Planet Saturnus", emoji: "🪐", themeSlug: "planets", href: (l) => `/${l}/world/planets?specimen=saturn`, pos: [4.2, 3.4, -2.6], hitRadius: 1.0, labelOffsetY: 0.9 },
  { id: "orion", labelEn: "Stars", labelId: "Bintang & Rasi", emoji: "⭐", themeSlug: "astrology", href: (l) => `/${l}/world/astrology?specimen=orion`, pos: [0.15, 3.35, -3.1], hitRadius: 1.25, labelOffsetY: -0.55 },
  { id: "rocket", labelEn: "Rocket", labelId: "Roket", emoji: "🚀", themeSlug: "vehicles", href: (l) => `/${l}/world/vehicles?specimen=rocket`, pos: [2.1, 2.3, -0.7], hitRadius: 0.95, labelOffsetY: 1.05 },
  { id: "airplane", labelEn: "Airplane", labelId: "Pesawat", emoji: "✈️", themeSlug: "vehicles", href: (l) => `/${l}/world/vehicles?specimen=jet-airliner`, pos: [-2.1, 2.45, 0.2], hitRadius: 0.95, labelOffsetY: 0.65 },
  { id: "forest-plants", labelEn: "Forest & Flowers", labelId: "Hutan & Bunga", emoji: "🌸", themeSlug: "plants", href: (l) => `/${l}/world/plants?specimen=angiosperm-flower`, pos: [-4.25, 0.52, -0.55], hitRadius: 1.05, labelOffsetY: 1.15 },
  { id: "sprout-seed", labelEn: "Seeds & Sprouts", labelId: "Biji & Tunas", emoji: "🌱", themeSlug: "seeds", href: (l) => `/${l}/seeds?seed=sunflower`, pos: [-2.35, 0.3, 1.05], hitRadius: 0.72, labelOffsetY: 0.85 },
  { id: "fruit-tree", labelEn: "Fruits", labelId: "Buah Segar", emoji: "🍎", themeSlug: "fruits", href: (l) => `/${l}/world/fruits?specimen=mango`, pos: [3.35, 0.48, 0.15], hitRadius: 0.95, labelOffsetY: 1.25 },
  { id: "elephant", labelEn: "Animals", labelId: "Gajah & Jerapah", emoji: "🐘", themeSlug: "ground-animals", href: (l) => `/${l}/world/ground-animals?specimen=african-elephant`, pos: [-1.7, 0.42, -0.25], hitRadius: 1.0, labelOffsetY: 1.15 },
  { id: "bird-butterfly", labelEn: "Birds & Bugs", labelId: "Burung & Kupu", emoji: "🦋", themeSlug: "animals", href: (l) => `/${l}/world/animals?specimen=monarch-butterfly`, pos: [-2.85, 1.75, -0.25], hitRadius: 0.65, labelOffsetY: 0.42 },
  { id: "night-owl", labelEn: "Night World", labelId: "Dunia Malam", emoji: "🦉", themeSlug: "night-animals", href: (l) => `/${l}/world/night-animals?specimen=barn-owl`, pos: [4.6, 0.65, -0.85], hitRadius: 0.9, labelOffsetY: 1.15 },
  { id: "car", labelEn: "Cars", labelId: "Mobil", emoji: "🚗", themeSlug: "vehicles", href: (l) => `/${l}/world/vehicles?specimen=electric-car`, pos: [0.05, 0.24, 0.72], hitRadius: 0.82, labelOffsetY: 0.46 },
  { id: "train", labelEn: "Bullet Train", labelId: "Kereta Cepat", emoji: "🚄", themeSlug: "vehicles", href: (l) => `/${l}/world/vehicles?specimen=high-speed-train`, pos: [2.35, 1.05, -1.45], hitRadius: 0.92, labelOffsetY: 0.55 },
  { id: "pinisi", labelEn: "Pinisi Ship", labelId: "Kapal Pinisi", emoji: "⛵", themeSlug: "vehicles", href: (l) => `/${l}/world/vehicles?specimen=pinisi`, pos: [-3.15, -0.46, 2.25], hitRadius: 0.98, labelOffsetY: 1.28 },
  { id: "whale-fish", labelEn: "Whale & Fish", labelId: "Paus & Ikan", emoji: "🐋", themeSlug: "sea-animals", href: (l) => `/${l}/world/sea-animals?specimen=blue-whale`, pos: [0.45, -0.62, 2.55], hitRadius: 1.15, labelOffsetY: 0.85 },
  { id: "coral-reef", labelEn: "Coral Reef", labelId: "Terumbu Karang", emoji: "🪸", themeSlug: "sea-life", href: (l) => `/${l}/world/sea-life?specimen=coral-reef`, pos: [3.2, -0.68, 2.35], hitRadius: 0.88, labelOffsetY: 0.75 },
  { id: "anatomy-heart", labelEn: "Human Body", labelId: "Tubuh Kita", emoji: "❤️", themeSlug: "anatomy", href: (l) => `/${l}/anatomy?organ=heart`, pos: [1.35, 0.52, 0.45], hitRadius: 0.82, labelOffsetY: 0.78 },
  { id: "world-globe", labelEn: "World Atlas", labelId: "Peta Bumi", emoji: "🌍", themeSlug: "atlas", href: (l) => `/${l}/atlas`, pos: [-0.25, 1.02, -1.1], hitRadius: 0.9, labelOffsetY: 0.92 },
];

type Props = {
  localeCode: string;
  lang: "en" | "id";
  paused?: boolean;
  onSelectWonder: (wonder: PanoramaWonder) => void;
};

function makeSkyGradientTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 4;
  c.height = 512;
  const ctx = c.getContext("2d")!;
  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0.0, "#1c2b6b");
  grad.addColorStop(0.18, "#2c4ea6");
  grad.addColorStop(0.38, "#60b5f2");
  grad.addColorStop(0.62, "#b5e6ff");
  grad.addColorStop(0.76, "#e8f8ff");
  grad.addColorStop(0.84, "#38bdf8");
  grad.addColorStop(1.0, "#0269a4");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 4, 512);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeGlowSpriteTexture(inner: string, mid: string): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const ctx = c.getContext("2d")!;
  const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 64);
  g.addColorStop(0, inner);
  g.addColorStop(0.42, mid);
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeGlobeTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#2ea8e6";
  ctx.fillRect(0, 0, 256, 128);
  ctx.fillStyle = "#52c97a";
  const blobs = [
    [42, 48, 22, 18],
    [60, 82, 14, 22],
    [126, 44, 26, 16],
    [134, 72, 16, 20],
    [186, 46, 28, 18],
    [202, 86, 14, 10],
  ];
  for (const [x, y, rx, ry] of blobs) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0.25, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = "rgba(255,255,255,0.6)";
  ctx.fillRect(0, 0, 256, 8);
  ctx.fillRect(0, 120, 256, 8);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function addCloud(parent: THREE.Object3D, x: number, y: number, z: number, scale = 1) {
  const cloud = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.92, metalness: 0 });
  const parts: Array<[number, number, number, number]> = [
    [0, 0, 0, 0.48],
    [-0.4, -0.06, 0.05, 0.34],
    [0.42, -0.05, -0.04, 0.36],
    [0.16, 0.16, 0.04, 0.28],
    [-0.18, 0.14, -0.03, 0.26],
  ];
  for (const [px, py, pz, r] of parts) {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), mat);
    puff.position.set(px, py, pz);
    cloud.add(puff);
  }
  cloud.position.set(x, y, z);
  cloud.scale.setScalar(scale);
  parent.add(cloud);
  return cloud;
}

function addTree(parent: THREE.Object3D, x: number, y: number, z: number, scale = 1, color = "#34a866") {
  const t = new THREE.Group();
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.12, 0.65, 8),
    new THREE.MeshStandardMaterial({ color: "#8c5a32", roughness: 0.9 }),
  );
  trunk.position.y = 0.32;
  t.add(trunk);
  const crownMat = new THREE.MeshStandardMaterial({ color, roughness: 0.78 });
  const c1 = new THREE.Mesh(new THREE.SphereGeometry(0.42, 12, 10), crownMat);
  c1.position.set(0, 0.78, 0);
  const c2 = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 8), crownMat);
  c2.position.set(0.24, 0.68, 0.12);
  const c3 = new THREE.Mesh(new THREE.SphereGeometry(0.26, 10, 8), crownMat);
  c3.position.set(-0.22, 0.7, -0.1);
  t.add(c1, c2, c3);
  t.position.set(x, y, z);
  t.scale.setScalar(scale);
  parent.add(t);
  return t;
}

function buildStorybookWorld(root: THREE.Group, lowTier: boolean) {
  const wonderGroups = new Map<string, THREE.Group>();
  const hitMeshes: THREE.Mesh[] = [];
  const animated: {
    rocket?: THREE.Group;
    rocketPlume?: THREE.Mesh;
    plane?: THREE.Group;
    saturnRing?: THREE.Mesh;
    sunHalo?: THREE.Sprite;
    whale?: THREE.Group;
    whaleSpout?: THREE.Group;
    fish?: THREE.Group[];
    pinisi?: THREE.Group;
    heart?: THREE.Mesh;
    globe?: THREE.Mesh;
    butterfly?: THREE.Group;
    butterflyWings?: THREE.Mesh[];
    fireflies?: THREE.Mesh[];
    stars?: THREE.Points;
    water?: THREE.Mesh;
  } = { fish: [], butterflyWings: [], fireflies: [] };

  const registerWonder = (id: string, pos: [number, number, number], hitRadius: number) => {
    const g = new THREE.Group();
    g.position.set(...pos);
    g.userData.wonderId = id;
    root.add(g);
    wonderGroups.set(id, g);

    const hit = new THREE.Mesh(
      new THREE.SphereGeometry(hitRadius, 8, 8),
      new THREE.MeshBasicMaterial({ visible: false }),
    );
    hit.userData.wonderId = id;
    g.add(hit);
    hitMeshes.push(hit);
    return g;
  };

  // --- Base Diorama Island & Ocean ---
  const seg = lowTier ? 24 : 36;
  const oceanGeo = new THREE.PlaneGeometry(18, 9.5, lowTier ? 16 : 28, lowTier ? 10 : 18);
  oceanGeo.rotateX(-Math.PI / 2);
  const oceanMat = new THREE.MeshPhysicalMaterial({
    color: "#1ea6db",
    roughness: 0.22,
    metalness: 0.05,
    clearcoat: 0.7,
    transparent: true,
    opacity: 0.9,
  });
  const water = new THREE.Mesh(oceanGeo, oceanMat);
  water.position.set(0, -0.82, 2.3);
  root.add(water);
  animated.water = water;

  // Sandy sea floor glow beneath shallow cove
  const seabed = new THREE.Mesh(
    new THREE.PlaneGeometry(18, 9.5).rotateX(-Math.PI / 2),
    new THREE.MeshStandardMaterial({ color: "#0b6e99", roughness: 0.95 }),
  );
  seabed.position.set(0, -1.55, 2.3);
  root.add(seabed);

  // Main lush rounded island landmass (pulled back so foreground ocean cove shines clearly!)
  const islandMat = new THREE.MeshStandardMaterial({ color: "#60c969", roughness: 0.82 });
  const earthMat = new THREE.MeshStandardMaterial({ color: "#b68854", roughness: 0.92 });
  const mainIsland = new THREE.Mesh(new THREE.CylinderGeometry(5.5, 5.9, 1.45, seg), islandMat);
  mainIsland.scale.set(1.16, 0.56, 0.44);
  mainIsland.position.set(0.15, -0.35, -1.15);
  root.add(mainIsland);

  const beach = new THREE.Mesh(new THREE.CylinderGeometry(5.85, 6.2, 0.55, seg), new THREE.MeshStandardMaterial({ color: "#f6dfad", roughness: 0.92 }));
  beach.scale.set(1.18, 0.58, 0.46);
  beach.position.set(0.15, -0.82, -1.1);
  root.add(beach);

  // Rolling sunny hills behind
  const hillL = new THREE.Mesh(new THREE.SphereGeometry(2.8, seg, 16), new THREE.MeshStandardMaterial({ color: "#4db85f", roughness: 0.84 }));
  hillL.scale.set(1.3, 0.42, 0.72);
  hillL.position.set(-3.1, -0.05, -1.65);
  const hillR = new THREE.Mesh(new THREE.SphereGeometry(2.3, seg, 16), new THREE.MeshStandardMaterial({ color: "#3d8571", roughness: 0.85 }));
  hillR.scale.set(1.25, 0.44, 0.78);
  hillR.position.set(3.9, -0.02, -1.55);
  const hillMid = new THREE.Mesh(new THREE.SphereGeometry(2.4, seg, 16), new THREE.MeshStandardMaterial({ color: "#58c26b", roughness: 0.84 }));
  hillMid.scale.set(1.2, 0.36, 0.7);
  hillMid.position.set(0.1, -0.05, -1.4);
  root.add(hillL, hillR, hillMid);

  // Curving cobblestone meadow road for the car
  const roadMat = new THREE.MeshStandardMaterial({ color: "#64748b", roughness: 0.88 });
  const road = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.3, 0.12, seg, 1, false, -0.7, 1.4), roadMat);
  road.scale.set(1.7, 1, 0.48);
  road.position.set(-0.2, 0.04, 0.55);
  road.rotation.y = Math.PI;
  root.add(road);
  const roadStrip = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.11, 0.68), roadMat);
  roadStrip.position.set(0.05, 0.06, 0.72);
  root.add(roadStrip);
  for (let i = -3; i <= 3; i++) {
    const dash = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.02, 0.07), new THREE.MeshBasicMaterial({ color: "#fef08a" }));
    dash.position.set(0.05 + i * 0.38, 0.125, 0.72);
    root.add(dash);
  }

  // Elevated stone viaduct bridge for bullet train
  const viaduct = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.24, 0.55), earthMat);
  viaduct.position.set(2.35, 0.82, -1.45);
  root.add(viaduct);
  for (const px of [1.2, 2.35, 3.5]) {
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.95, 0.42), new THREE.MeshStandardMaterial({ color: "#d6c3a5", roughness: 0.9 }));
    pillar.position.set(px, 0.34, -1.45);
    root.add(pillar);
  }

  // Fluffy decorative clouds in sky
  addCloud(root, -3.5, 2.5, -2.0, 0.95);
  addCloud(root, 0.7, 2.95, -2.3, 1.1);
  addCloud(root, 3.8, 2.2, -1.8, 0.8);

  // Twinkling sky stars
  const starCount = lowTier ? 55 : 100;
  const starPos = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    starPos[i * 3] = (Math.random() - 0.5) * 15;
    starPos[i * 3 + 1] = 2.0 + Math.random() * 3.8;
    starPos[i * 3 + 2] = -3.8 - Math.random() * 2.5;
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
  const stars = new THREE.Points(
    starGeo,
    new THREE.PointsMaterial({ color: "#fff8c4", size: 0.11, transparent: true, opacity: 0.9 }),
  );
  root.add(stars);
  animated.stars = stars;

  // --- 1. SUN ---
  const sunG = registerWonder("the-sun", [-4.6, 3.3, -2.5], 1.05);
  sunG.add(new THREE.Mesh(new THREE.SphereGeometry(0.72, 22, 16), new THREE.MeshBasicMaterial({ color: "#ffd43b" })));
  const sunHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: makeGlowSpriteTexture("rgba(255,244,160,0.95)", "rgba(255,188,60,0.45)"),
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  );
  sunHalo.scale.setScalar(2.65);
  sunG.add(sunHalo);
  animated.sunHalo = sunHalo;

  // --- 2. SATURN ---
  const saturnG = registerWonder("saturn", [4.2, 3.4, -2.6], 1.0);
  const saturnBall = new THREE.Mesh(
    new THREE.SphereGeometry(0.56, 20, 14),
    new THREE.MeshStandardMaterial({ color: "#f3cb88", roughness: 0.72 }),
  );
  saturnG.add(saturnBall);
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.74, 1.15, 36),
    new THREE.MeshBasicMaterial({ color: "#ffe8b6", side: THREE.DoubleSide, transparent: true, opacity: 0.88 }),
  );
  ring.rotation.x = Math.PI / 2 - 0.35;
  ring.rotation.y = 0.25;
  saturnG.add(ring);
  animated.saturnRing = ring;

  // --- 3. CONSTELLATION STARS ---
  const orionG = registerWonder("orion", [0.15, 3.35, -3.1], 1.25);
  const cPts: Array<[number, number, number]> = [
    [-0.75, 0.35, 0],
    [-0.25, 0.1, 0],
    [0.15, 0.05, 0],
    [0.65, 0.38, 0],
    [-0.55, -0.35, 0],
    [0.52, -0.32, 0],
  ];
  const sMat = new THREE.MeshBasicMaterial({ color: "#fff3a6" });
  for (const p of cPts) {
    const st = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), sMat);
    st.position.set(...p);
    orionG.add(st);
  }
  const linePts = [cPts[0], cPts[1], cPts[1], cPts[2], cPts[2], cPts[3], cPts[0], cPts[4], cPts[3], cPts[5], cPts[4], cPts[5]].map(
    (p) => new THREE.Vector3(...p),
  );
  orionG.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(linePts), new THREE.LineBasicMaterial({ color: "#fde68a", transparent: true, opacity: 0.78 })));

  // --- 4. ROCKET ---
  const rocketG = registerWonder("rocket", [2.1, 2.3, -0.7], 0.95);
  const rocketInner = new THREE.Group();
  const rBody = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.25, 1.05, 18), new THREE.MeshStandardMaterial({ color: "#f8fafc", roughness: 0.28, metalness: 0.18 }));
  const rNose = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.48, 18), new THREE.MeshStandardMaterial({ color: "#ef4444", roughness: 0.3 }));
  rNose.position.y = 0.76;
  const rStripe = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.23, 0.16, 18), new THREE.MeshStandardMaterial({ color: "#5b46e8", roughness: 0.3 }));
  rStripe.position.y = 0.2;
  const rWin = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 10), new THREE.MeshStandardMaterial({ color: "#38bdf8", roughness: 0.15, metalness: 0.5 }));
  rWin.position.set(0, 0.3, 0.2);
  rocketInner.add(rBody, rNose, rStripe, rWin);
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.34, 0.28), new THREE.MeshStandardMaterial({ color: "#ef4444", roughness: 0.35 }));
    fin.position.set(Math.cos(a) * 0.24, -0.35, Math.sin(a) * 0.24);
    fin.rotation.y = -a + Math.PI / 2;
    rocketInner.add(fin);
  }
  const plume = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.68, 14).rotateX(Math.PI), new THREE.MeshBasicMaterial({ color: "#ff9d2e", transparent: true, opacity: 0.9 }));
  plume.position.y = -0.82;
  rocketInner.add(plume);
  rocketInner.rotation.z = -0.46;
  rocketG.add(rocketInner);
  animated.rocket = rocketInner;
  animated.rocketPlume = plume;

  // --- 5. AIRPLANE ---
  const planeG = registerWonder("airplane", [-2.1, 2.45, 0.2], 0.95);
  const planeInner = new THREE.Group();
  const pFuse = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 0.85, 8, 14).rotateZ(Math.PI / 2), new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.28 }));
  const pStripe = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.08, 0.33), new THREE.MeshStandardMaterial({ color: "#0ea5e9", roughness: 0.3 }));
  const pWing = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.05, 1.35), new THREE.MeshStandardMaterial({ color: "#e2e8f0", roughness: 0.32 }));
  const pTail = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.34, 0.05), new THREE.MeshStandardMaterial({ color: "#f97316", roughness: 0.3 }));
  pTail.position.set(-0.46, 0.18, 0);
  const pHStab = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.04, 0.48), new THREE.MeshStandardMaterial({ color: "#e2e8f0", roughness: 0.32 }));
  pHStab.position.set(-0.46, 0.04, 0);
  planeInner.add(pFuse, pStripe, pWing, pTail, pHStab);
  planeInner.rotation.z = 0.08;
  planeG.add(planeInner);
  animated.plane = planeInner;

  // --- 6. FOREST & GIANT FLOWER ---
  const plantG = registerWonder("forest-plants", [-4.25, 0.52, -0.55], 1.05);
  addTree(plantG, -0.35, -0.4, -0.2, 1.05, "#289e5a");
  addTree(plantG, 0.48, -0.4, -0.45, 0.82, "#45b864");
  const fStem = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 0.85, 8), new THREE.MeshStandardMaterial({ color: "#1ea653" }));
  fStem.position.set(0.25, 0.0, 0.45);
  plantG.add(fStem);
  const petalMat = new THREE.MeshStandardMaterial({ color: "#fb7185", roughness: 0.55 });
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const petal = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), petalMat);
    petal.scale.set(1, 0.45, 0.65);
    petal.position.set(0.25 + Math.cos(a) * 0.24, 0.46, 0.45 + Math.sin(a) * 0.24);
    petal.rotation.y = -a;
    plantG.add(petal);
  }
  const fCore = new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 8), new THREE.MeshStandardMaterial({ color: "#facc15" }));
  fCore.position.set(0.25, 0.48, 0.45);
  plantG.add(fCore);

  // --- 7. SPROUT & SEED ---
  const seedG = registerWonder("sprout-seed", [-2.35, 0.3, 1.05], 0.72);
  const soil = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.52, 0.14, 14), new THREE.MeshStandardMaterial({ color: "#784c27", roughness: 0.95 }));
  seedG.add(soil);
  const spStem = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.56, 8), new THREE.MeshStandardMaterial({ color: "#22c55e" }));
  spStem.position.y = 0.32;
  seedG.add(spStem);
  for (const s of [-1, 1]) {
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), new THREE.MeshStandardMaterial({ color: "#4ade80", roughness: 0.6 }));
    leaf.scale.set(1.25, 0.28, 0.7);
    leaf.position.set(s * 0.2, 0.54, 0);
    leaf.rotation.z = s * 0.45;
    seedG.add(leaf);
  }
  const sunPetal = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), new THREE.MeshStandardMaterial({ color: "#f59e0b" }));
  sunPetal.position.set(0, 0.68, 0);
  seedG.add(sunPetal);

  // --- 8. FRUIT TREE ---
  const fruitG = registerWonder("fruit-tree", [3.35, 0.48, 0.15], 0.95);
  addTree(fruitG, 0, -0.45, 0, 1.15, "#2ea44f");
  const fruitCoords: Array<[number, number, number, string]> = [
    [0.24, 0.48, 0.34, "#f43f5e"],
    [-0.22, 0.36, 0.38, "#f59e0b"],
    [0.05, 0.68, 0.3, "#ef4444"],
    [0.34, 0.3, 0.14, "#fbbf24"],
    [-0.32, 0.58, 0.16, "#f43f5e"],
  ];
  for (const [fx, fy, fz, col] of fruitCoords) {
    const fr = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), new THREE.MeshStandardMaterial({ color: col, roughness: 0.35 }));
    fr.position.set(fx, fy, fz);
    fruitG.add(fr);
  }

  // --- 9. ELEPHANT & GIRAFFE ---
  const animalG = registerWonder("elephant", [-1.7, 0.42, -0.25], 1.0);
  const elMat = new THREE.MeshStandardMaterial({ color: "#94a3b8", roughness: 0.78 });
  const elBody = new THREE.Mesh(new THREE.SphereGeometry(0.38, 14, 10), elMat);
  elBody.scale.set(1.2, 0.92, 0.85);
  elBody.position.set(-0.22, 0.15, 0.1);
  const elHead = new THREE.Mesh(new THREE.SphereGeometry(0.26, 14, 10), elMat);
  elHead.position.set(0.22, 0.32, 0.14);
  const elTrunk = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.08, 0.42, 8), elMat);
  elTrunk.position.set(0.45, 0.38, 0.18);
  elTrunk.rotation.z = -1.0;
  for (const s of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), new THREE.MeshStandardMaterial({ color: "#cbd5e1", roughness: 0.8 }));
    ear.scale.set(0.25, 0.95, 0.85);
    ear.position.set(0.1, 0.34, 0.14 + s * 0.25);
    animalG.add(ear);
  }
  for (const [lx, lz] of [[-0.4, 0.26], [-0.4, -0.06], [0.02, 0.26], [0.02, -0.06]]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.085, 0.42, 8), elMat);
    leg.position.set(lx, -0.18, lz);
    animalG.add(leg);
  }
  animalG.add(elBody, elHead, elTrunk);

  // Cute giraffe buddy right next to elephant
  const girMat = new THREE.MeshStandardMaterial({ color: "#f5b841", roughness: 0.72 });
  const gBody = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), girMat);
  gBody.scale.set(1.2, 0.85, 0.75);
  gBody.position.set(0.42, 0.05, -0.35);
  const gNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.075, 0.88, 8), girMat);
  gNeck.position.set(0.56, 0.48, -0.35);
  gNeck.rotation.z = -0.12;
  const gHead = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), girMat);
  gHead.position.set(0.62, 0.92, -0.35);
  animalG.add(gBody, gNeck, gHead);

  // --- 10. BUTTERFLY & BIRD ---
  const bugG = registerWonder("bird-butterfly", [-2.85, 1.75, -0.25], 0.65);
  const bf = new THREE.Group();
  const wingMat = new THREE.MeshStandardMaterial({ color: "#fb923c", side: THREE.DoubleSide, roughness: 0.4 });
  for (const s of [-1, 1]) {
    const w = new THREE.Mesh(new THREE.CircleGeometry(0.24, 12), wingMat);
    w.position.set(s * 0.14, 0, 0);
    w.rotation.x = -0.4;
    bf.add(w);
    animated.butterflyWings!.push(w);
  }
  bugG.add(bf);
  animated.butterfly = bf;

  // --- 11. NIGHT OWL & FIREFLIES ---
  const nightG = registerWonder("night-owl", [4.6, 0.65, -0.85], 0.9);
  addTree(nightG, 0.15, -0.45, -0.15, 0.95, "#2d4c7c");
  const owlBody = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), new THREE.MeshStandardMaterial({ color: "#855a3b", roughness: 0.8 }));
  owlBody.scale.set(0.88, 1.15, 0.88);
  owlBody.position.set(-0.22, 0.25, 0.28);
  const owlEyeMat = new THREE.MeshBasicMaterial({ color: "#fde047" });
  for (const s of [-0.08, 0.08]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), owlEyeMat);
    eye.position.set(-0.22 + s, 0.34, 0.45);
    nightG.add(eye);
  }
  nightG.add(owlBody);
  for (let i = 0; i < 4; i++) {
    const ff = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), new THREE.MeshBasicMaterial({ color: "#fef08a" }));
    ff.position.set(-0.4 + i * 0.28, 0.55 + (i % 2) * 0.32, 0.35 + (i % 2) * 0.2);
    nightG.add(ff);
    animated.fireflies!.push(ff);
  }

  // --- 12. CAR ---
  const carG = registerWonder("car", [0.05, 0.24, 0.72], 0.82);
  const carBody = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.28, 0.5), new THREE.MeshStandardMaterial({ color: "#f43f5e", roughness: 0.25, metalness: 0.3 }));
  const carCabin = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.24, 0.44), new THREE.MeshStandardMaterial({ color: "#bae6fd", roughness: 0.15, metalness: 0.2 }));
  carCabin.position.set(-0.04, 0.22, 0);
  carG.add(carBody, carCabin);
  for (const [wx, wz] of [[-0.28, 0.26], [0.28, 0.26], [-0.28, -0.26], [0.28, -0.26]]) {
    const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.08, 12).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: "#1e293b", roughness: 0.85 }));
    wh.position.set(wx, -0.1, wz);
    carG.add(wh);
  }

  // --- 13. BULLET TRAIN ---
  const trainG = registerWonder("train", [2.35, 1.05, -1.45], 0.92);
  const trBody = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.32, 0.36), new THREE.MeshStandardMaterial({ color: "#f8fafc", roughness: 0.25 }));
  const trNose = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.46, 12).rotateZ(Math.PI / 2), new THREE.MeshStandardMaterial({ color: "#f8fafc", roughness: 0.25 }));
  trNose.position.set(-0.92, 0, 0);
  const trStripe = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.07, 0.38), new THREE.MeshStandardMaterial({ color: "#e11d48", roughness: 0.3 }));
  trStripe.position.y = -0.02;
  trainG.add(trBody, trNose, trStripe);

  // --- 14. PINISI SAILBOAT ---
  const shipG = registerWonder("pinisi", [-3.15, -0.46, 2.25], 0.98);
  const shipInner = new THREE.Group();
  const hull = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.3, 0.46), new THREE.MeshStandardMaterial({ color: "#8c5228", roughness: 0.82 }));
  const bow = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.42, 4).rotateZ(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: "#6f3e1d", roughness: 0.82 }));
  bow.position.set(0.8, 0.04, 0);
  shipInner.add(hull, bow);
  const mastMat = new THREE.MeshStandardMaterial({ color: "#5c3417" });
  const sailMat = new THREE.MeshStandardMaterial({ color: "#fff8eb", side: THREE.DoubleSide, roughness: 0.85 });
  for (const [mx, mh] of [[-0.22, 1.15], [0.28, 0.9]]) {
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.035, mh, 8), mastMat);
    mast.position.set(mx, mh / 2 + 0.12, 0);
    const sail = new THREE.Mesh(new THREE.PlaneGeometry(0.55, mh * 0.65), sailMat);
    sail.position.set(mx + 0.16, mh * 0.56 + 0.12, 0);
    sail.rotation.y = 0.2;
    shipInner.add(mast, sail);
  }
  shipG.add(shipInner);
  animated.pinisi = shipInner;

  // --- 15. BLUE WHALE & FISH ---
  const whaleG = registerWonder("whale-fish", [0.45, -0.62, 2.55], 1.15);
  const whaleInner = new THREE.Group();
  const wMat = new THREE.MeshStandardMaterial({ color: "#1d70b8", roughness: 0.36 });
  const wBody = new THREE.Mesh(new THREE.SphereGeometry(0.5, 16, 12), wMat);
  wBody.scale.set(1.55, 0.72, 0.75);
  const wBelly = new THREE.Mesh(new THREE.SphereGeometry(0.42, 12, 10), new THREE.MeshStandardMaterial({ color: "#bae6fd", roughness: 0.5 }));
  wBelly.scale.set(1.42, 0.5, 0.68);
  wBelly.position.y = -0.14;
  const wTail = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.08, 0.68), wMat);
  wTail.position.set(-0.85, 0.1, 0);
  whaleInner.add(wBody, wBelly, wTail);
  const spout = new THREE.Group();
  for (const s of [-1, 1]) {
    const drop = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 8), new THREE.MeshBasicMaterial({ color: "#e0f2fe" }));
    drop.position.set(0.32 + s * 0.1, 0.56, 0);
    spout.add(drop);
  }
  whaleInner.add(spout);
  whaleG.add(whaleInner);
  animated.whale = whaleInner;
  animated.whaleSpout = spout;

  // Little colorful fish buddy
  for (let i = 0; i < 2; i++) {
    const fish = new THREE.Group();
    const fBody = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), new THREE.MeshStandardMaterial({ color: i === 0 ? "#fb923c" : "#facc15", roughness: 0.35 }));
    fBody.scale.set(1.3, 0.85, 0.45);
    const fTail = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.16, 6).rotateZ(Math.PI / 2), new THREE.MeshStandardMaterial({ color: i === 0 ? "#f97316" : "#f59e0b" }));
    fTail.position.x = -0.18;
    fish.add(fBody, fTail);
    fish.position.set(-0.9 + i * 2.1, -0.1, 0.4);
    whaleG.add(fish);
    animated.fish!.push(fish);
  }

  // --- 16. CORAL REEF ---
  const coralG = registerWonder("coral-reef", [3.2, -0.68, 2.35], 0.88);
  const cCols = ["#fb7185", "#14b8a6", "#f59e0b", "#f472b6"];
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const branch = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.11, 0.48 + (i % 2) * 0.24, 8),
      new THREE.MeshStandardMaterial({ color: cCols[i % cCols.length], roughness: 0.65 }),
    );
    branch.position.set(Math.cos(a) * 0.28, 0.12, Math.sin(a) * 0.22);
    branch.rotation.z = Math.cos(a) * 0.32;
    coralG.add(branch);
  }

  // --- 17. ANATOMY HEART PAVILION ---
  const heartG = registerWonder("anatomy-heart", [1.35, 0.52, 0.45], 0.82);
  const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 0.22, 16), new THREE.MeshStandardMaterial({ color: "#fef2f2", roughness: 0.5 }));
  pedestal.position.y = -0.35;
  heartG.add(pedestal);
  const hShape = new THREE.Shape();
  hShape.moveTo(0, -0.25);
  hShape.bezierCurveTo(0.32, -0.05, 0.34, 0.28, 0, 0.12);
  hShape.bezierCurveTo(-0.34, 0.28, -0.32, -0.05, 0, -0.25);
  const heartMesh = new THREE.Mesh(
    new THREE.ExtrudeGeometry(hShape, { depth: 0.16, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 2 }),
    new THREE.MeshPhysicalMaterial({ color: "#ef4444", roughness: 0.25, clearcoat: 0.85, emissive: "#7f1d1d", emissiveIntensity: 0.18 }),
  );
  heartMesh.position.set(0, 0.18, -0.08);
  heartMesh.scale.setScalar(1.3);
  heartG.add(heartMesh);
  animated.heart = heartMesh;

  // --- 18. WORLD ATLAS GLOBE ---
  const globeG = registerWonder("world-globe", [-0.25, 1.02, -1.1], 0.9);
  const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.4, 0.28, 16), new THREE.MeshStandardMaterial({ color: "#d9a441", metalness: 0.82, roughness: 0.28 }));
  stand.position.y = -0.58;
  const gMesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.56, 22, 16),
    new THREE.MeshStandardMaterial({ map: makeGlobeTexture(), roughness: 0.48 }),
  );
  const cradle = new THREE.Mesh(new THREE.TorusGeometry(0.64, 0.035, 8, 28, Math.PI * 1.25), new THREE.MeshStandardMaterial({ color: "#d9a441", metalness: 0.85, roughness: 0.28 }));
  cradle.rotation.z = -0.4;
  globeG.add(stand, gMesh, cradle);
  animated.globe = gMesh;

  return { wonderGroups, hitMeshes, animated };
}

/**
 * Rich interactive SVG fallback if WebGL is unavailable on a very old device.
 */
function PanoramaFallbackSvg({
  lang,
  onSelectWonder,
}: {
  lang: "en" | "id";
  onSelectWonder: (w: PanoramaWonder) => void;
}) {
  const layout: Array<{ id: string; x: string; y: string }> = [
    { id: "the-sun", x: "14%", y: "18%" },
    { id: "orion", x: "50%", y: "12%" },
    { id: "saturn", x: "82%", y: "18%" },
    { id: "airplane", x: "30%", y: "30%" },
    { id: "rocket", x: "68%", y: "28%" },
    { id: "forest-plants", x: "12%", y: "52%" },
    { id: "bird-butterfly", x: "25%", y: "42%" },
    { id: "elephant", x: "36%", y: "56%" },
    { id: "world-globe", x: "50%", y: "48%" },
    { id: "anatomy-heart", x: "63%", y: "56%" },
    { id: "train", x: "75%", y: "44%" },
    { id: "fruit-tree", x: "84%", y: "56%" },
    { id: "night-owl", x: "90%", y: "42%" },
    { id: "sprout-seed", x: "26%", y: "66%" },
    { id: "car", x: "48%", y: "66%" },
    { id: "pinisi", x: "18%", y: "80%" },
    { id: "whale-fish", x: "54%", y: "82%" },
    { id: "coral-reef", x: "82%", y: "80%" },
  ];
  return (
    <div className="panorama-fallback-stage">
      {layout.map(({ id, x, y }) => {
        const w = PANORAMA_WONDERS.find((item) => item.id === id);
        if (!w) return null;
        const theme = getChapterTheme(w.themeSlug);
        return (
          <button
            key={id}
            type="button"
            className="panorama-fallback-pin"
            style={{ left: x, top: y, "--pin-accent": theme.accent } as React.CSSProperties}
            onClick={() => onSelectWonder(w)}
          >
            <span className="pin-emoji" aria-hidden>{w.emoji}</span>
            <span className="pin-label">{lang === "id" ? w.labelId : w.labelEn}</span>
          </button>
        );
      })}
    </div>
  );
}

export function StorybookPanorama3D({ lang, paused = false, onSelectWonder }: Props) {
  const mountRef = useRef<HTMLDivElement>(null);
  const labelLayerRef = useRef<HTMLDivElement>(null);
  const onSelectRef = useRef(onSelectWonder);
  const pausedRef = useRef(paused);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    onSelectRef.current = onSelectWonder;
  }, [onSelectWonder]);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container || webglFailed) return;

    const quality = detectDeviceQuality();
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: quality.antialias, powerPreference: "low-power" });
    } catch {
      const f = requestAnimationFrame(() => setWebglFailed(true));
      return () => cancelAnimationFrame(f);
    }
    renderer.setPixelRatio(quality.dpr);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = makeSkyGradientTexture();

    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 80);
    camera.position.set(0, 2.35, 11.4);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.minDistance = 8.5;
    controls.maxDistance = 15.5;
    controls.minAzimuthAngle = -0.42;
    controls.maxAzimuthAngle = 0.42;
    controls.minPolarAngle = 0.92;
    controls.maxPolarAngle = 1.5;
    controls.target.set(0, 0.85, 0);

    scene.add(new THREE.HemisphereLight("#fffdf5", "#36a6d9", 1.4));
    const sunKey = new THREE.DirectionalLight("#fff5dc", 2.1);
    sunKey.position.set(-5, 7, 6);
    scene.add(sunKey);
    const fill = new THREE.DirectionalLight("#b8e5ff", 0.85);
    fill.position.set(5, 3, -3);
    scene.add(fill);

    const world = new THREE.Group();
    scene.add(world);
    const { wonderGroups, hitMeshes, animated } = buildStorybookWorld(world, quality.tier === "low");

    const resize = () => {
      const w = Math.max(1, container.clientWidth);
      const h = Math.max(1, container.clientHeight);
      camera.aspect = w / h;
      camera.fov = w < 640 ? 48 : 38;
      const baseDist = w < 640 ? 13.5 : w < 960 ? 11.8 : 10.6;
      camera.position.setLength(Math.max(controls.minDistance, Math.min(controls.maxDistance, baseDist)));
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(container);

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let downPos = { x: 0, y: 0 };
    let activeHover: string | null = null;

    const pick = (e: PointerEvent): string | null => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(hitMeshes, false);
      return (hits[0]?.object?.userData?.wonderId as string | undefined) ?? null;
    };

    const onPointerDown = (e: PointerEvent) => {
      downPos = { x: e.clientX, y: e.clientY };
    };
    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const id = pick(e);
      if (id !== activeHover) {
        activeHover = id;
        setHoveredId(id);
        renderer.domElement.style.cursor = id ? "pointer" : "grab";
      }
    };
    const onPointerUp = (e: PointerEvent) => {
      if (Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y) > 8) return;
      const id = pick(e);
      if (id) {
        const wonder = PANORAMA_WONDERS.find((w) => w.id === id);
        if (wonder) onSelectRef.current(wonder);
      }
    };

    renderer.domElement.addEventListener("pointerdown", onPointerDown);
    renderer.domElement.addEventListener("pointermove", onPointerMove);
    renderer.domElement.addEventListener("pointerup", onPointerUp);

    let raf = 0;
    const t0 = performance.now();
    const proj = new THREE.Vector3();
    let hidden = typeof document !== "undefined" ? document.hidden : false;
    const baseWater = animated.water
      ? new Float32Array((animated.water.geometry.attributes.position as THREE.BufferAttribute).array)
      : null;

    const tick = () => {
      if (hidden) {
        raf = 0;
        return;
      }
      raf = requestAnimationFrame(tick);
      if (pausedRef.current) return;
      const t = (performance.now() - t0) * 0.001;

      if (!quality.reducedMotion) {
        // Selective calm, joyful motion (not everything moves!)
        if (animated.rocket) {
          animated.rocket.position.y = Math.sin(t * 1.4) * 0.22;
        }
        if (animated.rocketPlume) {
          animated.rocketPlume.scale.set(1, 0.88 + Math.sin(t * 18) * 0.16, 1);
        }
        if (animated.plane) {
          animated.plane.position.x = Math.sin(t * 0.35) * 0.9;
          animated.plane.position.y = Math.cos(t * 0.7) * 0.12;
        }
        if (animated.saturnRing) {
          animated.saturnRing.rotation.z = t * 0.25;
        }
        if (animated.sunHalo) {
          const s = 2.55 + Math.sin(t * 1.5) * 0.14;
          animated.sunHalo.scale.setScalar(s);
        }
        if (animated.pinisi) {
          animated.pinisi.rotation.z = Math.sin(t * 1.2) * 0.06;
          animated.pinisi.position.y = Math.sin(t * 1.4 + 0.5) * 0.05;
        }
        if (animated.whale) {
          animated.whale.position.y = Math.sin(t * 1.1) * 0.06;
          animated.whale.rotation.z = Math.cos(t * 1.1) * 0.04;
        }
        if (animated.whaleSpout) {
          animated.whaleSpout.position.y = (Math.sin(t * 2.2) + 1) * 0.12;
        }
        animated.fish?.forEach((f, idx) => {
          f.position.x = -0.9 + idx * 2.1 + Math.sin(t * 0.9 + idx * 2) * 0.3;
          f.position.y = -0.05 + Math.cos(t * 1.8 + idx) * 0.08;
        });
        if (animated.heart) {
          const beat = 1.28 + Math.pow(Math.max(0, Math.sin(t * 3.1)), 6) * 0.12;
          animated.heart.scale.setScalar(beat);
        }
        if (animated.globe) {
          animated.globe.rotation.y = t * 0.22;
        }
        animated.butterflyWings?.forEach((w, idx) => {
          w.rotation.y = (idx === 0 ? -1 : 1) * Math.sin(t * 8) * 0.6;
        });
        animated.fireflies?.forEach((ff, idx) => {
          ff.position.y = 0.55 + (idx % 2) * 0.25 + Math.sin(t * 1.6 + idx * 1.7) * 0.14;
        });
        if (animated.water && baseWater && quality.tier !== "low") {
          const pos = animated.water.geometry.attributes.position as THREE.BufferAttribute;
          for (let i = 0; i < pos.count; i++) {
            const x = baseWater[i * 3];
            const z = baseWater[i * 3 + 2];
            pos.setY(i, baseWater[i * 3 + 1] + Math.sin(x * 0.9 + t * 1.4) * 0.05 + Math.cos(z * 1.2 + t * 1.1) * 0.04);
          }
          pos.needsUpdate = true;
        }
      }

      // Hover scale pop
      wonderGroups.forEach((g, id) => {
        const targetScale = id === activeHover ? 1.14 : 1;
        const cur = g.scale.x + (targetScale - g.scale.x) * 0.18;
        g.scale.setScalar(cur);
      });

      controls.update();
      renderer.render(scene, camera);

      // Update projected HTML label pins smoothly without React re-renders
      const layer = labelLayerRef.current;
      if (layer) {
        const w = container.clientWidth;
        const h = container.clientHeight;
        for (const wonder of PANORAMA_WONDERS) {
          const pin = layer.querySelector<HTMLElement>(`[data-pin="${wonder.id}"]`);
          if (!pin) continue;
          proj.set(wonder.pos[0], wonder.pos[1] + wonder.labelOffsetY, wonder.pos[2]);
          proj.project(camera);
          const visible = proj.z > -1 && proj.z < 1;
          pin.style.opacity = visible ? "1" : "0";
          if (visible) {
            const px = (proj.x * 0.5 + 0.5) * w;
            const py = (-proj.y * 0.5 + 0.5) * h;
            pin.style.transform = `translate3d(${Math.round(px)}px, ${Math.round(py)}px, 0) translate(-50%, -100%)`;
          }
        }
      }
    };

    const onVisibility = () => {
      hidden = document.hidden;
      if (!hidden && !raf) tick();
    };
    document.addEventListener("visibilitychange", onVisibility);
    tick();

    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("visibilitychange", onVisibility);
      ro.disconnect();
      renderer.domElement.removeEventListener("pointerdown", onPointerDown);
      renderer.domElement.removeEventListener("pointermove", onPointerMove);
      renderer.domElement.removeEventListener("pointerup", onPointerUp);
      controls.dispose();
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.LineSegments || obj instanceof THREE.Points || obj instanceof THREE.Sprite) {
          if (!(obj instanceof THREE.Sprite)) obj.geometry?.dispose();
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          for (const m of mats) {
            if (!m) continue;
            Object.values(m).forEach((v) => {
              if (v instanceof THREE.Texture) v.dispose();
            });
            m.dispose();
          }
        }
      });
      if (scene.background instanceof THREE.Texture) scene.background.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [webglFailed]);

  if (webglFailed) {
    return <PanoramaFallbackSvg lang={lang} onSelectWonder={onSelectWonder} />;
  }

  return (
    <div className="panorama-3d-wrap">
      <div ref={mountRef} className="panorama-3d-canvas" aria-label={lang === "id" ? "Dunia Dongeng 3D Interaktif" : "Interactive 3D Storybook World"} />
      <div ref={labelLayerRef} className="panorama-label-layer">
        {PANORAMA_WONDERS.map((w) => {
          const theme = getChapterTheme(w.themeSlug);
          const active = hoveredId === w.id;
          return (
            <button
              key={w.id}
              type="button"
              data-pin={w.id}
              className={`panorama-pin ${active ? "is-hovered" : ""}`}
              style={{ "--pin-accent": theme.accent } as React.CSSProperties}
              onPointerEnter={() => setHoveredId(w.id)}
              onPointerLeave={() => setHoveredId((prev) => (prev === w.id ? null : prev))}
              onClick={() => onSelectWonder(w)}
            >
              <span className="pin-emoji" aria-hidden>{w.emoji}</span>
              <span className="pin-label">{lang === "id" ? w.labelId : w.labelEn}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
