import * as THREE from "three";
import type { SpecimenRow } from "@/db/schema";
import type { QualityTier } from "./deviceQuality";

export interface ContextualEnv {
  group: THREE.Group;
  isDarkStage: boolean;
  skyBg: string;
  update: (
    t: number,
    dt: number,
    extra?: { launching?: boolean; launchProgress?: number; variant?: string },
  ) => void;
  dispose: () => void;
}

function makeSoftCloudSpriteTexture(tint = "rgba(255,255,255,0.92)", edge = "rgba(226,240,255,0)"): THREE.CanvasTexture {
  const size = 256;
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const ctx = c.getContext("2d")!;
  ctx.clearRect(0, 0, size, size);

  const puffs: Array<[number, number, number, number]> = [
    [128, 134, 68, 0.92],
    [82, 146, 52, 0.78],
    [176, 146, 54, 0.78],
    [106, 108, 46, 0.85],
    [152, 112, 48, 0.82],
    [56, 160, 38, 0.55],
    [200, 160, 40, 0.55],
  ];
  for (const [x, y, r, a] of puffs) {
    const g = ctx.createRadialGradient(x, y, r * 0.1, x, y, r);
    g.addColorStop(0, tint.replace(/[\d.]+\)$/, `${a})`));
    g.addColorStop(0.55, tint.replace(/[\d.]+\)$/, `${(a * 0.55).toFixed(2)})`));
    g.addColorStop(1, edge);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeGlowParticleTexture(inner: string, mid: string, outer: string): THREE.CanvasTexture {
  const size = 128;
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const ctx = c.getContext("2d")!;
  const g = ctx.createRadialGradient(64, 64, 2, 64, 64, 64);
  g.addColorStop(0, inner);
  g.addColorStop(0.38, mid);
  g.addColorStop(1, outer);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeRoadStripeTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext("2d")!;
  ctx.clearRect(0, 0, 512, 256);

  // Subtle white shoulder lines
  ctx.fillStyle = "rgba(255, 255, 255, 0.72)";
  ctx.fillRect(0, 12, 512, 8);
  ctx.fillRect(0, 236, 512, 8);

  // Dashed warm amber center line
  ctx.fillStyle = "rgba(253, 224, 71, 0.9)";
  ctx.fillRect(48, 122, 160, 12);
  ctx.fillRect(304, 122, 160, 12);

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.repeat.set(3, 1);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function makeRadialAlphaMask(): THREE.CanvasTexture {
  const size = 256;
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const ctx = c.getContext("2d")!;
  const g = ctx.createRadialGradient(128, 128, 42, 128, 128, 128);
  g.addColorStop(0.0, "#ffffff");
  g.addColorStop(0.62, "#eeeeee");
  g.addColorStop(0.86, "#555555");
  g.addColorStop(1.0, "#000000");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(c);
  return tex;
}

function makeStarPoints(count: number, radiusMin: number, radiusMax: number): THREE.Points {
  const pos = new Float32Array(count * 3);
  const col = new Float32Array(count * 3);
  const palette = [
    new THREE.Color("#fff7cc"),
    new THREE.Color("#dbeafe"),
    new THREE.Color("#fde68a"),
    new THREE.Color("#ffffff"),
  ];
  for (let i = 0; i < count; i++) {
    const r = radiusMin + Math.random() * (radiusMax - radiusMin);
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    pos[i * 3 + 1] = r * Math.cos(phi);
    pos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    const c = palette[i % palette.length];
    col[i * 3] = c.r;
    col[i * 3 + 1] = c.g;
    col[i * 3 + 2] = c.b;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
  return new THREE.Points(
    geo,
    new THREE.PointsMaterial({ vertexColors: true, size: 0.12, transparent: true, opacity: 0.9 }),
  );
}

function loadRepeatingTexture(
  url: string,
  repeatX: number,
  repeatY: number,
  srgb: boolean,
  anisotropy = 4,
): THREE.Texture {
  const tex = new THREE.TextureLoader().load(url);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = anisotropy;
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function buildContextualEnvironment(
  specimen: SpecimenRow,
  tier: QualityTier,
  variant?: string,
): ContextualEnv {
  const group = new THREE.Group();
  const low = tier === "low";
  const slug = specimen.slug;
  const realm = specimen.realmSlug;

  let isDarkStage = false;
  let skyBg = "linear-gradient(180deg, #b8e4ff 0%, #e6f6ff 55%, #fff9ed 100%)";
  let updateFn: ContextualEnv["update"] = () => {};

  // ---- 1. ROCKET LAUNCH: PBR Launchpad + Sky-to-Space Dome + Soft Clouds + Fire/Smoke GPU Particles ----
  if (slug === "rocket") {
    isDarkStage = false;
    skyBg = "linear-gradient(180deg, #0b163d 0%, #1c4c9c 36%, #56b4f0 74%, #dff4ff 100%)";

    const stars = makeStarPoints(low ? 90 : 200, 9, 17);
    stars.position.y = 2.0;
    const starMat = stars.material as THREE.PointsMaterial;
    starMat.opacity = 0.28;
    group.add(stars);

    // PBR Concrete Launchpad Deck directly beneath Saturn V nozzles (y = -1.55)
    const padTex = loadRepeatingTexture("/assets/textures/asphalt-diff.webp", 2.5, 2.5, true, low ? 2 : 4);
    const padNor = loadRepeatingTexture("/assets/textures/asphalt-nor.webp", 2.5, 2.5, false, low ? 2 : 4);
    const padDeck = new THREE.Mesh(
      new THREE.CylinderGeometry(1.9, 2.35, 0.28, 36),
      new THREE.MeshStandardMaterial({
        map: padTex,
        normalMap: padNor,
        color: "#cbd5e1",
        roughness: 0.88,
        metalness: 0.08,
      }),
    );
    padDeck.position.y = -1.69;
    group.add(padDeck);

    // Safety yellow rim around the launchpad apron
    const rimRing = new THREE.Mesh(
      new THREE.RingGeometry(1.72, 1.88, 48).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ color: "#f59e0b", transparent: true, opacity: 0.65 }),
    );
    rimRing.position.y = -1.545;
    group.add(rimRing);

    // Glowing flame trench circle under the F-1 engine bells
    const trenchGlowTex = makeGlowParticleTexture(
      "rgba(255,244,180,0.95)",
      "rgba(255,140,36,0.52)",
      "rgba(255,80,0,0)",
    );
    const trenchGlow = new THREE.Mesh(
      new THREE.PlaneGeometry(3.2, 3.2).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({
        map: trenchGlowTex,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        opacity: 0.22,
      }),
    );
    trenchGlow.position.y = -1.535;
    group.add(trenchGlow);

    // Layered soft atmospheric cloud billboard sprites (no raw sphere clouds!)
    const cloudTex = makeSoftCloudSpriteTexture("rgba(255,255,255,0.9)", "rgba(220,238,255,0)");
    const clouds: Array<{ sprite: THREE.Sprite; baseX: number; baseY: number; speed: number; baseScale: number }> = [];
    const cloudCount = low ? 6 : 11;
    for (let i = 0; i < cloudCount; i++) {
      const mat = new THREE.SpriteMaterial({
        map: cloudTex,
        transparent: true,
        depthWrite: false,
        opacity: 0.55 + (i % 3) * 0.14,
      });
      const sp = new THREE.Sprite(mat);
      const side = i % 2 === 0 ? -1 : 1;
      const baseX = side * (1.8 + ((i * 1.13) % 3.2));
      const baseY = -1.2 + (i / cloudCount) * 4.8;
      const baseScale = 1.9 + (i % 3) * 0.9;
      sp.position.set(baseX, baseY, -1.8 - (i % 3) * 1.4);
      sp.scale.set(baseScale * 1.45, baseScale * 0.9, 1);
      group.add(sp);
      clouds.push({ sprite: sp, baseX, baseY, speed: 0.35 + (i % 3) * 0.18, baseScale });
    }

    // Soft Volumetric Exhaust Flame Plume Cone (hidden when idle, roaring on launch)
    const plumeTex = makeGlowParticleTexture(
      "rgba(255,252,210,1)",
      "rgba(255,148,28,0.85)",
      "rgba(230,56,0,0)",
    );
    const plumeSprites: Array<{ sp: THREE.Sprite; phase: number; spread: number }> = [];
    const plumeCount = low ? 10 : 18;
    for (let i = 0; i < plumeCount; i++) {
      const sp = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: plumeTex,
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
          opacity: 0,
        }),
      );
      sp.position.set(0, -1.62, 0);
      group.add(sp);
      plumeSprites.push({ sp, phase: i / plumeCount, spread: (i % 5 - 2) * 0.06 });
    }

    // Expanding Smoke / Steam Cloud Puffs around launch pad
    const smokeTex = makeGlowParticleTexture(
      "rgba(248,250,255,0.85)",
      "rgba(226,232,240,0.45)",
      "rgba(226,232,240,0)",
    );
    const smokeSprites: Array<{ sp: THREE.Sprite; angle: number; phase: number; radius: number }> = [];
    const smokeCount = low ? 10 : 20;
    for (let i = 0; i < smokeCount; i++) {
      const sp = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: smokeTex,
          transparent: true,
          depthWrite: false,
          opacity: 0.22,
        }),
      );
      group.add(sp);
      smokeSprites.push({
        sp,
        angle: (i / smokeCount) * Math.PI * 2,
        phase: (i * 0.17) % 1,
        radius: 0.45 + (i % 4) * 0.28,
      });
    }

    // Dark stratosphere sky veil that fades in cleanly during launch
    const skyVeil = new THREE.Mesh(
      new THREE.SphereGeometry(22, 20, 14),
      new THREE.MeshBasicMaterial({
        color: "#090f28",
        side: THREE.BackSide,
        transparent: true,
        opacity: 0.0,
        depthWrite: false,
      }),
    );
    group.add(skyVeil);

    let launchBlend = 0;
    updateFn = (t, dt, extra) => {
      const launching = Boolean(extra?.launching);
      const lp = extra?.launchProgress ?? 0;
      launchBlend += ((launching ? 1 : 0) - launchBlend) * Math.min(1, dt * 4.5);

      const speedMult = launching ? 1 + launchBlend * 6.5 : 0.7;
      for (const c of clouds) {
        c.sprite.position.y -= dt * c.speed * speedMult;
        if (c.sprite.position.y < -3.6) c.sprite.position.y = 4.2;
        const m = c.sprite.material as THREE.SpriteMaterial;
        m.opacity = THREE.MathUtils.lerp(0.62, 0.2, launchBlend * Math.min(1, lp * 1.4));
      }

      // Sky-to-space transition during liftoff!
      const spaceAmount = launching ? THREE.MathUtils.smoothstep(lp, 0.12, 0.65) : 0;
      (skyVeil.material as THREE.MeshBasicMaterial).opacity = spaceAmount * 0.92;
      stars.rotation.y = t * 0.025;
      starMat.opacity = 0.28 + spaceAmount * 0.72;

      // Pad & flame trench glow
      const trenchMat = trenchGlow.material as THREE.MeshBasicMaterial;
      trenchMat.opacity = 0.16 + launchBlend * (0.72 + Math.sin(t * 28) * 0.1);
      trenchGlow.scale.setScalar(1 + launchBlend * (0.6 + Math.sin(t * 22) * 0.12));

      // Lower pad recedes slightly downward when rocket climbs into orbit
      padDeck.position.y = -1.69 - spaceAmount * 1.8;
      rimRing.position.y = -1.545 - spaceAmount * 1.8;
      trenchGlow.position.y = -1.535 - spaceAmount * 1.8;

      // Exhaust fire plume beneath F-1 nozzles
      for (const p of plumeSprites) {
        const ph = (t * 3.8 + p.phase) % 1;
        const mat = p.sp.material as THREE.SpriteMaterial;
        mat.opacity = launchBlend * (1 - ph) * 0.92;
        const rocketLift = launching ? Math.sin(Math.min(1, lp) * Math.PI) * 0.28 : 0;
        p.sp.position.set(
          p.spread * (0.4 + ph * 1.4) + Math.sin(t * 35 + p.phase * 12) * 0.025,
          -1.58 + rocketLift - ph * 1.65,
          Math.cos(t * 30 + p.phase * 9) * 0.025,
        );
        const sz = 0.42 + ph * 0.92;
        p.sp.scale.set(sz * 0.9, sz * 1.35, 1);
      }

      // Soft cryo steam (idle) -> billowing liftoff smoke (launching)
      for (const s of smokeSprites) {
        const rate = launching ? 0.85 : 0.22;
        const ph = (t * rate + s.phase) % 1;
        const mat = s.sp.material as THREE.SpriteMaterial;
        const baseOp = launching ? 0.68 : 0.2;
        mat.opacity = baseOp * (1 - ph) * (launching ? 1 - spaceAmount * 0.7 : 1);
        const rad = (launching ? s.radius * (1.2 + ph * 2.8) : s.radius * (0.65 + ph * 1.1));
        s.sp.position.set(
          Math.cos(s.angle + t * 0.15) * rad,
          -1.52 - spaceAmount * 1.8 + ph * (launching ? 0.75 : 0.42),
          Math.sin(s.angle + t * 0.15) * rad,
        );
        const sc = (launching ? 0.65 + ph * 1.55 : 0.45 + ph * 0.55);
        s.sp.scale.setScalar(sc);
      }
    };
  }

  // ---- 2. SKY FLIGHT: Airplanes, Helicopter, Hot-Air Balloon ----
  else if (["hot-air-balloon", "propeller-plane", "helicopter", "jet-airliner"].includes(slug)) {
    skyBg = "linear-gradient(180deg, #3ba7f0 0%, #8cd4ff 52%, #eef9ff 100%)";
    const cloudTex = makeSoftCloudSpriteTexture();
    const clouds: Array<{ sprite: THREE.Sprite; speed: number }> = [];
    const n = low ? 5 : 8;
    for (let i = 0; i < n; i++) {
      const sp = new THREE.Sprite(
        new THREE.SpriteMaterial({ map: cloudTex, transparent: true, depthWrite: false, opacity: 0.72 }),
      );
      sp.position.set(-5.5 + (i / n) * 11, -1.35 + (i % 3) * 0.85, -1.8 - (i % 2) * 1.6);
      const s = 1.9 + (i % 3) * 0.75;
      sp.scale.set(s * 1.5, s * 0.9, 1);
      group.add(sp);
      clouds.push({ sprite: sp, speed: 0.45 + (i % 3) * 0.25 });
    }
    updateFn = (_t, dt) => {
      for (const c of clouds) {
        c.sprite.position.x -= dt * c.speed;
        if (c.sprite.position.x < -6.5) c.sprite.position.x = 6.5;
      }
    };
  }

  // ---- 3. ROAD & MEADOW: PBR Asphalt Road + Grass Verge (Car Evolution!) ----
  else if (["bicycle", "electric-car", "petrol-car", "city-bus"].includes(slug)) {
    const isVintage = variant === "benz-1886";
    const isEv = (variant ?? slug) === "electric-car";

    skyBg = isVintage
      ? "linear-gradient(180deg, #c9a77e 0%, #efd7b0 52%, #fff8eb 100%)"
      : isEv
        ? "linear-gradient(180deg, #4f86f7 0%, #a5d8ff 54%, #f4f7ff 100%)"
        : "linear-gradient(180deg, #3ea6f2 0%, #a8e2ff 54%, #f8fff4 100%)";

    const aniso = low ? 2 : 4;
    const roadDiff = loadRepeatingTexture("/assets/textures/asphalt-diff.webp", 5, 1.4, true, aniso);
    const roadNor = loadRepeatingTexture("/assets/textures/asphalt-nor.webp", 5, 1.4, false, aniso);
    const roadRough = loadRepeatingTexture("/assets/textures/asphalt-rough.webp", 5, 1.4, false, aniso);
    const alphaMask = makeRadialAlphaMask();
    const stripeTex = makeRoadStripeTexture();

    // Soft PBR Asphalt Road Surface at y = -1.03
    const roadGeo = new THREE.PlaneGeometry(14, 3.35).rotateX(-Math.PI / 2);
    const roadMat = new THREE.MeshStandardMaterial({
      map: roadDiff,
      normalMap: roadNor,
      roughnessMap: roadRough,
      normalScale: new THREE.Vector2(0.85, 0.85),
      color: isVintage ? "#9d8d78" : "#646c78",
      roughness: 0.92,
      metalness: 0.04,
      transparent: true,
      alphaMap: alphaMask,
    });
    const road = new THREE.Mesh(roadGeo, roadMat);
    road.position.y = -1.03;
    group.add(road);

    // Dashed painted yellow center line & white shoulders
    const stripeMat = new THREE.MeshBasicMaterial({
      map: stripeTex,
      transparent: true,
      depthWrite: false,
      opacity: isVintage ? 0.25 : 0.9,
      alphaMap: alphaMask,
    });
    const stripes = new THREE.Mesh(
      new THREE.PlaneGeometry(14, 3.05).rotateX(-Math.PI / 2),
      stripeMat,
    );
    stripes.position.y = -1.024;
    group.add(stripes);

    // Subtle cool EV energy shimmer ring beneath electric car
    const evRingTex = makeGlowParticleTexture(
      "rgba(99,102,241,0.34)",
      "rgba(56,189,248,0.2)",
      "rgba(56,189,248,0)",
    );
    const evGlow = new THREE.Mesh(
      new THREE.PlaneGeometry(5.2, 3.2).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({
        map: evRingTex,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        opacity: isEv ? 0.72 : 0,
      }),
    );
    evGlow.position.y = -1.021;
    group.add(evGlow);

    // Seamless PBR Grass Meadow Verge surrounding road with soft radial alpha fade
    const grassDiff = loadRepeatingTexture("/assets/textures/grass-diff.webp", 6, 6, true, aniso);
    const verge = new THREE.Mesh(
      new THREE.PlaneGeometry(18, 18).rotateX(-Math.PI / 2),
      new THREE.MeshStandardMaterial({
        map: grassDiff,
        color: isVintage ? "#c7c08e" : "#8fc982",
        roughness: 0.95,
        metalness: 0,
        transparent: true,
        alphaMap: alphaMask,
      }),
    );
    verge.position.y = -1.045;
    group.add(verge);

    // Distant soft painted horizon clouds for atmospheric depth
    const cloudTex = makeSoftCloudSpriteTexture(
      isVintage ? "rgba(255,244,224,0.78)" : "rgba(255,255,255,0.82)",
      "rgba(255,255,255,0)",
    );
    const clouds: Array<{ sp: THREE.Sprite; speed: number }> = [];
    for (let i = 0; i < (low ? 3 : 5); i++) {
      const sp = new THREE.Sprite(
        new THREE.SpriteMaterial({ map: cloudTex, transparent: true, depthWrite: false, opacity: 0.65 }),
      );
      sp.position.set(-5.5 + i * 2.9, 1.85 + (i % 2) * 0.6, -5.2 - (i % 2) * 1.1);
      sp.scale.set(3.4, 1.7, 1);
      group.add(sp);
      clouds.push({ sp, speed: 0.14 + (i % 3) * 0.08 });
    }

    const scrollSpeed = isVintage ? 0.16 : isEv ? 0.42 : 0.36;
    updateFn = (t, dt) => {
      roadDiff.offset.x += dt * scrollSpeed;
      roadNor.offset.x += dt * scrollSpeed;
      roadRough.offset.x += dt * scrollSpeed;
      stripeTex.offset.x += dt * scrollSpeed * 0.62;
      grassDiff.offset.x += dt * scrollSpeed * 0.42;

      if (isEv) {
        (evGlow.material as THREE.MeshBasicMaterial).opacity = 0.58 + Math.sin(t * 2.2) * 0.14;
      }
      for (const c of clouds) {
        c.sp.position.x -= dt * c.speed;
        if (c.sp.position.x < -7.5) c.sp.position.x = 7.5;
      }
    };
  }

  // ---- 4. RAIL TRACK & HILLSIDE: High-Speed Train & Steam Locomotive ----
  else if (slug === "high-speed-train" || slug === "steam-1804") {
    skyBg = "linear-gradient(180deg, #4db4f5 0%, #afe5ff 60%, #edf9f0 100%)";
    const ballast = new THREE.Mesh(
      new THREE.BoxGeometry(10.8, 0.24, 2.2),
      new THREE.MeshStandardMaterial({ color: "#94a3b8", roughness: 0.95 }),
    );
    ballast.position.y = -1.16;
    const lawn = new THREE.Mesh(
      new THREE.CylinderGeometry(5.6, 5.8, 0.22, 24),
      new THREE.MeshStandardMaterial({ color: "#6cc96e", roughness: 0.88 }),
    );
    lawn.position.y = -1.24;
    group.add(ballast, lawn);

    const railMat = new THREE.MeshStandardMaterial({ color: "#cbd5e1", metalness: 0.85, roughness: 0.28 });
    for (const sz of [-0.42, 0.42]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(10.8, 0.08, 0.08), railMat);
      rail.position.set(0, -0.99, sz);
      group.add(rail);
    }
    const sleepers: THREE.Mesh[] = [];
    const sleepMat = new THREE.MeshStandardMaterial({ color: "#6d4c33", roughness: 0.9 });
    for (let i = 0; i < 12; i++) {
      const sl = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.06, 1.35), sleepMat);
      sl.position.set(-5.0 + i * 0.95, -1.03, 0);
      group.add(sl);
      sleepers.push(sl);
    }
    updateFn = (_t, dt) => {
      for (const sl of sleepers) {
        sl.position.x -= dt * 3.0;
        if (sl.position.x < -5.5) sl.position.x += 11.4;
      }
    };
  }

  // ---- 5. OCEAN SURFACE: Pinisi, Ferry, Container Ship ----
  else if (["pinisi", "ferry", "container-ship"].includes(slug)) {
    skyBg = "linear-gradient(180deg, #38bdf8 0%, #bae6fd 52%, #e0f7ff 100%)";
    const seg = low ? 18 : 28;
    const wGeo = new THREE.PlaneGeometry(11.5, 8.5, seg, seg);
    wGeo.rotateX(-Math.PI / 2);
    const wMat = new THREE.MeshPhysicalMaterial({
      color: "#0284c7",
      roughness: 0.2,
      metalness: 0.08,
      clearcoat: 0.8,
      transparent: true,
      opacity: 0.86,
    });
    const water = new THREE.Mesh(wGeo, wMat);
    water.position.y = -0.78;
    group.add(water);
    const base = new Float32Array((wGeo.attributes.position as THREE.BufferAttribute).array);

    updateFn = (t) => {
      const pos = wGeo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < pos.count; i++) {
        const x = base[i * 3];
        const z = base[i * 3 + 2];
        pos.setY(i, base[i * 3 + 1] + Math.sin(x * 1.1 + t * 1.8) * 0.065 + Math.cos(z * 1.3 + t * 1.4) * 0.055);
      }
      pos.needsUpdate = true;
    };
  }

  // ---- 6. UNDERWATER: Submarine, Sea Animals, Sea Life ----
  else if (slug === "submarine" || realm === "sea-animals" || realm === "sea-life") {
    isDarkStage = false;
    skyBg = "linear-gradient(180deg, #0ea5e9 0%, #0369a1 52%, #083344 100%)";
    const sand = new THREE.Mesh(
      new THREE.CylinderGeometry(4.2, 4.5, 0.3, 28),
      new THREE.MeshStandardMaterial({ color: "#c9b386", roughness: 0.96 }),
    );
    sand.position.y = -1.78;
    group.add(sand);

    const bubbles: Array<{ mesh: THREE.Mesh; speed: number; baseX: number }> = [];
    const bMat = new THREE.MeshPhysicalMaterial({
      color: "#e0f2fe",
      transparent: true,
      opacity: 0.55,
      roughness: 0.05,
      clearcoat: 1,
    });
    const bCount = low ? 10 : 18;
    for (let i = 0; i < bCount; i++) {
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.05 + (i % 3) * 0.03, 8, 8), bMat);
      const bx = (Math.random() - 0.5) * 4.8;
      b.position.set(bx, -1.6 + Math.random() * 3.6, (Math.random() - 0.5) * 2.5 - 0.6);
      group.add(b);
      bubbles.push({ mesh: b, speed: 0.35 + Math.random() * 0.4, baseX: bx });
    }

    const rayMat = new THREE.MeshBasicMaterial({
      color: "#bae6fd",
      transparent: true,
      opacity: 0.09,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    for (const rx of [-1.8, 0.2, 1.9]) {
      const ray = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 5.8), rayMat);
      ray.position.set(rx, 1.1, -1.8);
      ray.rotation.z = -0.22;
      group.add(ray);
    }

    updateFn = (t, dt) => {
      for (const b of bubbles) {
        b.mesh.position.y += dt * b.speed;
        b.mesh.position.x = b.baseX + Math.sin(t * 2 + b.speed * 10) * 0.12;
        if (b.mesh.position.y > 2.4) b.mesh.position.y = -1.6;
      }
    };
  }

  // ---- 7. ORBITAL SPACE: Space Shuttle & ISS ----
  else if (slug === "space-shuttle" || slug === "space-station") {
    isDarkStage = true;
    skyBg = "radial-gradient(circle at 50% 35%, #16234e 0%, #090d24 62%, #030510 100%)";
    const stars = makeStarPoints(low ? 90 : 180, 7, 15);
    group.add(stars);
    const earth = new THREE.Mesh(
      new THREE.SphereGeometry(6.8, low ? 28 : 42, low ? 20 : 30),
      new THREE.MeshStandardMaterial({ color: "#1d70b8", roughness: 0.65, emissive: "#0c4a6e", emissiveIntensity: 0.25 }),
    );
    earth.position.set(0, -8.3, -2.5);
    const atmo = new THREE.Mesh(
      new THREE.SphereGeometry(6.95, low ? 24 : 36, low ? 18 : 26),
      new THREE.MeshBasicMaterial({ color: "#60a5fa", transparent: true, opacity: 0.22, side: THREE.BackSide }),
    );
    atmo.position.copy(earth.position);
    group.add(earth, atmo);
    updateFn = (t) => {
      stars.rotation.y = t * 0.015;
      earth.rotation.z = t * 0.02;
    };
  }

  // ---- 8. MARS SURFACE: Mars Rover ----
  else if (slug === "mars-rover") {
    isDarkStage = false;
    skyBg = "linear-gradient(180deg, #b85d38 0%, #e08d5d 56%, #f4c69c 100%)";
    const ground = new THREE.Mesh(
      new THREE.CylinderGeometry(5.5, 5.8, 0.38, 28),
      new THREE.MeshStandardMaterial({ color: "#c25e36", roughness: 0.96 }),
    );
    ground.position.y = -1.3;
    group.add(ground);
    const rockMat = new THREE.MeshStandardMaterial({ color: "#8c3d22", roughness: 0.94 });
    const rocks: Array<[number, number, number, number]> = [
      [-1.9, -1.04, -0.9, 0.32],
      [2.1, -1.02, -0.8, 0.38],
      [-0.8, -1.06, -1.8, 0.24],
      [1.2, -1.08, 1.3, 0.2],
    ];
    for (const [rx, ry, rz, rs] of rocks) {
      const r = new THREE.Mesh(new THREE.DodecahedronGeometry(rs, 0), rockMat);
      r.position.set(rx, ry, rz);
      r.scale.set(1.2, 0.72, 1.0);
      group.add(r);
    }
  }

  // ---- 9. COSMOS: Planets & Constellations ----
  else if (realm === "planets" || realm === "astrology") {
    isDarkStage = true;
    skyBg = "radial-gradient(circle at 48% 40%, #192452 0%, #0a0f24 62%, #040611 100%)";
    const stars = makeStarPoints(low ? 95 : 190, 7, 15);
    group.add(stars);
    updateFn = (t) => {
      stars.rotation.y = t * 0.012;
    };
  }

  // ---- 10. MOONLIT NIGHT GLADE: Night Animals & Night Life ----
  else if (realm === "night-animals" || realm === "night-life") {
    isDarkStage = true;
    skyBg = "linear-gradient(180deg, #0d163b 0%, #1e2a63 55%, #163d48 100%)";
    const moss = new THREE.Mesh(
      new THREE.CylinderGeometry(2.6, 2.9, 0.28, 32),
      new THREE.MeshStandardMaterial({ color: "#1d4039", roughness: 0.92 }),
    );
    moss.position.y = -1.78;
    group.add(moss);

    const stars = makeStarPoints(low ? 55 : 110, 7, 14);
    stars.position.y = 2.0;
    group.add(stars);

    const fireflies: Array<{ mesh: THREE.Mesh; phase: number; bx: number; by: number; bz: number }> = [];
    const ffMat = new THREE.MeshBasicMaterial({ color: "#fef08a" });
    const count = low ? 8 : 16;
    for (let i = 0; i < count; i++) {
      const ff = new THREE.Mesh(new THREE.SphereGeometry(0.045, 6, 6), ffMat);
      const bx = (Math.random() - 0.5) * 4.2;
      const by = -0.8 + Math.random() * 2.4;
      const bz = (Math.random() - 0.5) * 2.4;
      ff.position.set(bx, by, bz);
      group.add(ff);
      fireflies.push({ mesh: ff, phase: Math.random() * Math.PI * 2, bx, by, bz });
    }

    updateFn = (t) => {
      for (const f of fireflies) {
        f.mesh.position.x = f.bx + Math.sin(t * 0.9 + f.phase) * 0.24;
        f.mesh.position.y = f.by + Math.cos(t * 1.3 + f.phase) * 0.18;
      }
    };
  }

  // ---- 11. SUNLIT STORYBOOK NATURE MEADOW: Animals, Plants, Fruits ----
  else {
    skyBg =
      realm === "fruits"
        ? "linear-gradient(180deg, #fff1f2 0%, #fff8ea 58%, #fef3c7 100%)"
        : "linear-gradient(180deg, #c2ebff 0%, #e9f9f0 56%, #fff9ea 100%)";
    const turf = new THREE.Mesh(
      new THREE.CylinderGeometry(2.15, 2.38, 0.26, 36),
      new THREE.MeshStandardMaterial({
        color: realm === "fruits" ? "#f5e3c6" : "#64c466",
        roughness: 0.88,
      }),
    );
    turf.position.y = -1.76;
    const rim = new THREE.Mesh(
      new THREE.CylinderGeometry(2.26, 2.45, 0.16, 36),
      new THREE.MeshStandardMaterial({
        color: realm === "fruits" ? "#e4caa3" : "#9c7042",
        roughness: 0.92,
      }),
    );
    rim.position.y = -1.86;
    group.add(turf, rim);
  }

  return {
    group,
    isDarkStage,
    skyBg,
    update: updateFn,
    dispose() {
      const textures = new Set<THREE.Texture>();
      const materials = new Set<THREE.Material>();
      const geometries = new Set<THREE.BufferGeometry>();
      group.traverse((obj) => {
        if (
          obj instanceof THREE.Mesh ||
          obj instanceof THREE.Points ||
          obj instanceof THREE.LineSegments ||
          obj instanceof THREE.Sprite
        ) {
          if (!(obj instanceof THREE.Sprite) && obj.geometry) {
            geometries.add(obj.geometry);
          }
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          for (const m of mats) {
            if (!m) continue;
            materials.add(m);
            Object.values(m).forEach((v) => {
              if (v instanceof THREE.Texture) textures.add(v);
            });
          }
        }
      });
      geometries.forEach((g) => g.dispose());
      textures.forEach((t) => t.dispose());
      materials.forEach((m) => m.dispose());
    },
  };
}
