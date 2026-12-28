import * as THREE from "three";
import { Reflector } from "three/examples/jsm/objects/Reflector.js";

/**
 * Look-development for the jet airliner: the render effects layered on top of
 * the procedural model (noise, bump, roughness, fake AO, sun shadow, apron
 * reflection, fresnel rim, fog, glow). The aircraft itself is in models/garuda.ts.
 */

function canvasTexture(size: number, paint: (ctx: CanvasRenderingContext2D) => void, srgb = false) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  paint(canvas.getContext("2d")!);
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.anisotropy = 8;
  if (srgb) texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/** Seeded, so the runway and paintwork look the same on every visit. */
function random(seed: number) {
  return () => (seed = (seed * 16807) % 2147483647) / 2147483647;
}

function speckle(ctx: CanvasRenderingContext2D, size: number, count: number, low: number, high: number, seed: number) {
  const next = random(seed);
  for (let i = 0; i < count; i += 1) {
    const v = Math.floor(low + next() * (high - low));
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.fillRect(next() * size, next() * size, 2, 2);
  }
}

/** Fresnel rim plus a cheap ambient occlusion that darkens downward faces. */
function addRimAndOcclusion(material: THREE.MeshStandardMaterial) {
  material.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <opaque_fragment>",
      `vec3 upNormal = inverseTransformDirection(normal, viewMatrix);
      outgoingLight *= mix(0.68, 1.0, smoothstep(-0.9, 0.35, upNormal.y));
      float rim = pow(1.0 - saturate(dot(normalize(vViewPosition), normal)), 3.0);
      outgoingLight += vec3(0.75, 0.86, 1.0) * rim * 0.22;
      #include <opaque_fragment>`,
    );
  };
  material.customProgramCacheKey = () => "jet-rim-ao";
  material.needsUpdate = true;
}

function glow(color: string, size: number, position: [number, number, number], map: THREE.Texture) {
  const sprite = new THREE.Sprite(
    new THREE.SpriteMaterial({ map, color, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }),
  );
  sprite.scale.setScalar(size);
  sprite.position.set(...position);
  return sprite;
}

/** Dresses the jet's materials and lamps. Returns a disposer for what it adds. */
export function dressJet(jet: THREE.Object3D): () => void {
  // Paint grain (procedural noise) doubling as a roughness map.
  const grain = canvasTexture(512, (ctx) => {
    ctx.fillStyle = "#c8c8c8";
    ctx.fillRect(0, 0, 512, 512);
    speckle(ctx, 512, 9000, 150, 255, 11);
  });
  // Panel lines and rivets (bump). On the lathe, x runs around and y along.
  const panels = canvasTexture(1024, (ctx) => {
    ctx.fillStyle = "#808080";
    ctx.fillRect(0, 0, 1024, 1024);
    ctx.fillStyle = "#303030";
    for (let y = 0; y < 1024; y += 96) ctx.fillRect(0, y, 1024, 3);
    for (let x = 0; x < 1024; x += 128) ctx.fillRect(x, 0, 3, 1024);
    for (let y = 8; y < 1024; y += 96) for (let x = 0; x < 1024; x += 16) ctx.fillRect(x, y, 3, 3);
  });
  let fuselage: THREE.MeshStandardMaterial | null = null;
  const patched = new Set<THREE.Material>();
  jet.traverse((part) => {
    if (!(part instanceof THREE.Mesh)) return;
    if (part.name === "fuselage") {
      fuselage = (part.material as THREE.MeshStandardMaterial).clone();
      fuselage.bumpMap = panels;
      fuselage.bumpScale = 0.9;
      fuselage.roughnessMap = grain;
      fuselage.roughness = 0.42;
      part.material = fuselage;
    }
    const material = part.material as THREE.MeshStandardMaterial;
    if (patched.has(material)) return;
    patched.add(material);
    addRimAndOcclusion(material);
  });

  const halo = canvasTexture(128, (ctx) => {
    const fade = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    fade.addColorStop(0, "rgba(255,255,255,1)");
    fade.addColorStop(0.25, "rgba(255,255,255,0.55)");
    fade.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = fade;
    ctx.fillRect(0, 0, 128, 128);
  }, true);
  const lamps = [
    glow("#ff3b30", 0.2, [-1.36, 0.7, -2.91], halo), // port
    glow("#2dff7a", 0.2, [-1.36, 0.7, 2.91], halo), // starboard
    glow("#ffffff", 0.18, [-2.93, 0.02, 0], halo), // tail
  ];
  jet.add(...lamps);

  return () => {
    grain.dispose();
    panels.dispose();
    halo.dispose();
    fuselage?.dispose();
    for (const lamp of lamps) lamp.material.dispose();
  };
}

const HORIZON = "#c3d3df";

/** Parks the jet on a sunny airport apron. Returns a function that undoes it. */
export function stageJet(renderer: THREE.WebGLRenderer, scene: THREE.Scene, group: THREE.Object3D): () => void {
  // Dim the studio lights so the low sun can do the shaping.
  const studio: Array<[THREE.Light, number]> = [];
  scene.traverse((object) => {
    if (object instanceof THREE.Light) studio.push([object, object.intensity]);
  });
  for (const [light] of studio) light.intensity *= 0.45;
  const environment = scene.environmentIntensity;
  scene.environmentIntensity = 0.6;
  const exposure = renderer.toneMappingExposure;
  renderer.toneMappingExposure = 0.95;

  const sun = new THREE.DirectionalLight(0xfff4e2, 2.6);
  sun.position.set(2.5, 4.5, 3);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.02;
  const reach = sun.shadow.camera;
  reach.left = reach.bottom = -3;
  reach.right = reach.top = 3;
  scene.add(sun);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  // A real sky in the scene (not CSS), so the puddles have something to mirror.
  const sky = canvasTexture(512, (ctx) => {
    const gradient = ctx.createLinearGradient(0, 0, 0, 512);
    gradient.addColorStop(0, "#3f7fc4");
    gradient.addColorStop(0.3, "#7fadd8");
    gradient.addColorStop(0.5, HORIZON);
    gradient.addColorStop(1, HORIZON);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 512, 512);
  }, true);
  sky.mapping = THREE.EquirectangularReflectionMapping;
  sky.wrapT = THREE.ClampToEdgeWrapping;
  scene.background = sky;
  const fog = new THREE.Fog(HORIZON, 7, 14);
  scene.fog = fog;

  // The ground meets the lowest point of the tyres.
  group.updateMatrixWorld(true);
  const bounds = new THREE.Box3();
  group.traverse((part) => {
    if (part instanceof THREE.Mesh) bounds.expandByObject(part);
  });
  const groundY = bounds.min.y;

  const disc = new THREE.CircleGeometry(16, 64);
  const mirror = new Reflector(disc, { textureWidth: 1024, textureHeight: 1024, color: 0x9a9a9a, clipBias: 0.003 });
  mirror.rotation.x = -Math.PI / 2;
  mirror.position.y = groundY;
  const reflect = mirror.onBeforeRender;
  mirror.onBeforeRender = function (...args) {
    // Keep the fog the same distance behind the jet however far the camera is.
    const distance = args[2].position.length();
    fog.near = distance + 1;
    fog.far = distance + 9;
    // Hotspot dots are interface, not scenery: leave them out of the puddles.
    const dots = group.children.filter((child) => child.renderOrder === 20 && child.visible);
    for (const dot of dots) dot.visible = false;
    reflect.apply(this, args);
    for (const dot of dots) dot.visible = true;
  };
  scene.add(mirror);

  // Concrete over the mirror: opaque where dry, see-through in a few damp spots.
  const wet = canvasTexture(1024, (ctx) => {
    ctx.fillStyle = "#ededed";
    ctx.fillRect(0, 0, 1024, 1024);
    const next = random(29);
    for (let i = 0; i < 18; i += 1) {
      const x = 260 + next() * 500;
      const y = 260 + next() * 500;
      const r = 14 + next() * 40;
      const pool = ctx.createRadialGradient(x, y, r * 0.35, x, y, r);
      pool.addColorStop(0, "rgba(140,140,140,0.95)");
      pool.addColorStop(1, "rgba(140,140,140,0)");
      ctx.fillStyle = pool;
      ctx.fillRect(x - r, y - r, r * 2, r * 2);
    }
  });
  const tarmac = canvasTexture(1024, (ctx) => {
    ctx.fillStyle = "#77766f";
    ctx.fillRect(0, 0, 1024, 1024);
    speckle(ctx, 1024, 30000, 90, 140, 7);
    // Concrete slab joints.
    ctx.fillStyle = "#56554f";
    for (let i = 0; i < 1024; i += 64) {
      ctx.fillRect(i, 0, 2, 1024);
      ctx.fillRect(0, i, 1024, 2);
    }
    // Yellow taxi guide lines.
    ctx.strokeStyle = "#e2a91c";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(0, 512);
    ctx.lineTo(1024, 512);
    ctx.moveTo(360, 0);
    ctx.bezierCurveTo(360, 360, 450, 512, 640, 512);
    ctx.stroke();
  }, true);
  const surface = new THREE.MeshStandardMaterial({
    map: tarmac,
    alphaMap: wet,
    transparent: true,
    roughness: 0.9,
    roughnessMap: wet,
    bumpMap: tarmac,
    bumpScale: 0.6,
  });
  const runway = new THREE.Mesh(disc, surface);
  runway.rotation.x = -Math.PI / 2;
  runway.position.y = groundY + 0.002;
  runway.receiveShadow = true;
  scene.add(runway);

  return () => {
    scene.remove(sun, mirror, runway);
    sun.shadow.dispose();
    mirror.dispose();
    disc.dispose();
    surface.dispose();
    tarmac.dispose();
    wet.dispose();
    scene.fog = null;
    scene.background = null;
    sky.dispose();
    scene.environmentIntensity = environment;
    for (const [light, intensity] of studio) light.intensity = intensity;
    renderer.toneMappingExposure = exposure;
    renderer.shadowMap.enabled = false;
  };
}
