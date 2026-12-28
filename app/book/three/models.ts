/**
 * Turns a `ModelRef` into something a stage can show. Every model comes back
 * with its longest side at SPAN and its lowest point at y = 0.
 */
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import type { ModelRef } from "../types";
import { disposeTree, glow, type Quality, type Tick } from "./kit";

export const SPAN = 3;

export type Built = {
  group: THREE.Group;
  size: THREE.Vector3;
  /** Where each "look closer" pin sits, in the group's own space. */
  spots: Array<THREE.Vector3 | null>;
  tick?: (t: number, dt: number) => void;
  dispose: () => void;
};

const gltf = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
const textures = new THREE.TextureLoader();
async function picture(url: string) {
  const map = await textures.loadAsync(url);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}

/** Centres on x/z, stands on y = 0 and scales the longest side to `span`. */
function settle(content: THREE.Object3D, span = SPAN) {
  content.updateMatrixWorld(true);
  const box = new THREE.Box3();
  content.traverse((o) => {
    if (o instanceof THREE.Mesh) box.expandByObject(o, true);
  });
  const size = box.getSize(new THREE.Vector3());
  const centre = box.getCenter(new THREE.Vector3());
  const k = span / Math.max(size.x, size.y, size.z, 0.001);
  const pivot = new THREE.Group();
  pivot.scale.setScalar(k);
  pivot.position.set(-centre.x * k, -box.min.y * k, -centre.z * k);
  pivot.add(content);
  const group = new THREE.Group();
  group.add(pivot);
  group.updateMatrixWorld(true);
  return { group, pivot, size: size.multiplyScalar(k) };
}

const named = (root: THREE.Object3D, group: THREE.Object3D, name: string) => {
  const node = root.getObjectByName(name);
  return node ? group.worldToLocal(node.getWorldPosition(new THREE.Vector3())) : null;
};

/**
 * The studio photo is projected onto the reconstructed body. COLOR_0.a says
 * how far to trust the photo at each vertex.
 */
async function animal(ref: Extract<ModelRef, { kind: "animal" }>): Promise<Built> {
  const [{ scene }, map] = await Promise.all([gltf.loadAsync(`/book/models/${ref.slug}.glb`), picture(`/book/art/${ref.slug}.webp`)]);
  scene.updateMatrixWorld(true);
  map.flipY = false;
  const camera = scene.getObjectByName("camera")?.position;
  const scale = scene.getObjectByName("uvScale")?.position;
  const offset = scene.getObjectByName("uvOffset")?.position;
  const swim = { t: { value: 0 }, amount: { value: ref.swims ? 1 : 0 } };
  scene.traverse((mesh) => {
    if (!(mesh instanceof THREE.Mesh)) return;
    const geo: THREE.BufferGeometry = mesh.geometry;
    if (!geo.hasAttribute("uv") && camera && scale && offset) {
      const position = geo.getAttribute("position");
      const uv = new Float32Array(position.count * 2);
      const v = new THREE.Vector3();
      for (let i = 0; i < position.count; i++) {
        v.fromBufferAttribute(position, i).applyMatrix4(mesh.matrixWorld).sub(camera);
        uv[i * 2] = offset.x - (scale.x * v.x) / v.z;
        uv[i * 2 + 1] = offset.y - (scale.y * v.y) / v.z;
      }
      geo.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
    }
    const mat = new THREE.MeshStandardMaterial({ map, roughness: 0.88, vertexColors: true, envMapIntensity: 0.55 });
    mat.onBeforeCompile = (shader) => {
      shader.uniforms.swimT = swim.t;
      shader.uniforms.swimA = swim.amount;
      shader.vertexShader = `uniform float swimT, swimA;\n${shader.vertexShader}`.replace(
        "#include <project_vertex>",
        `
        vec4 mvPosition = modelMatrix * vec4(transformed, 1.0);
        vec4 rootPos = modelMatrix * vec4(0.,0.,0.,1.);
        float along = dot(mvPosition.xyz - rootPos.xyz, normalize(vec3(modelMatrix[0].x, modelMatrix[0].y, modelMatrix[0].z)));
        mvPosition.xyz += swimA * .07 * sin(swimT * 3.2 + along * 1.7) * normalize(vec3(modelMatrix[1].x, modelMatrix[1].y, modelMatrix[1].z)) * smoothstep(-.2, 1.6, abs(along));
        mvPosition = viewMatrix * mvPosition;
        gl_Position = projectionMatrix * mvPosition;`,
      );
      shader.fragmentShader = shader.fragmentShader.replace("#include <map_fragment>", "").replace(
        "#include <color_fragment>",
        `
        vec3 photo = texture2D(map, vMapUv).rgb;
        float coverage = 1.0 - smoothstep(.62, .95, min(photo.r, min(photo.g, photo.b)));
        diffuseColor = vec4(mix(vColor.rgb, photo, coverage * vColor.a * .93), 1.);`,
      );
    };
    mesh.material.dispose();
    mesh.material = mat;
    mesh.castShadow = mesh.receiveShadow = true;
  });
  const { group, pivot, size } = settle(scene);
  const base = pivot.scale.y;
  const tick: Tick = (t) => {
    swim.t.value = t;
    // Breathing keeps a standing animal from looking like a statue.
    if (!ref.swims) pivot.scale.y = base * (1 + Math.sin(t * 1.9) * 0.006);
  };
  return {
    group, size, tick,
    spots: Array.from({ length: ref.pins }, (_, i) => named(scene, group, `trait_${i}`)),
    dispose: () => (disposeTree(group), map.dispose()),
  };
}

async function mesh(url: string, positions: Array<[number, number, number]>, beat: boolean): Promise<Built> {
  const { scene } = await gltf.loadAsync(url);
  scene.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return;
    o.castShadow = o.receiveShadow = true;
    const m = o.material as THREE.MeshStandardMaterial;
    m.metalness = 0;
    m.roughness = Math.max(0.42, m.roughness);
    m.envMapIntensity = 0.6;
  });
  const { group, size } = settle(scene);
  // Organ pins were authored in a box of 3.8 centred on the origin.
  const spots = positions.map(([x, y, z]) => new THREE.Vector3(x, y, z).multiplyScalar(SPAN / 3.8).add(new THREE.Vector3(0, size.y / 2, 0)));
  const tick: Tick = (t) => {
    if (!beat) return;
    const phase = (t * 1.1) % 1;
    group.scale.setScalar(group.userData.rest * (1 + 0.045 * Math.exp(-(((phase - 0.12) / 0.06) ** 2)) + 0.03 * Math.exp(-(((phase - 0.34) / 0.07) ** 2))));
  };
  group.userData.rest = 1;
  return { group, size, spots, tick, dispose: () => disposeTree(group) };
}

async function crafted(ref: Extract<ModelRef, { kind: "vehicle" | "fruit" }>, quality: Quality): Promise<Built> {
  let root: THREE.Group;
  let update: ((t: number, dt: number, moving: boolean) => void) | undefined;
  let release: () => void;
  if (ref.kind === "fruit") {
    const { FRUIT_BUILDERS } = await import("../../lib/three/fruitModels");
    const built = FRUIT_BUILDERS[ref.slug]();
    root = built.group;
    release = built.dispose;
  } else {
    const [{ BUILDERS }, { HERITAGE }] = await Promise.all([import("../../transport/three/models"), import("./heritage")]);
    const built = (BUILDERS[ref.slug] ?? HERITAGE[ref.slug])();
    root = built.group;
    update = built.update;
    release = () => built.materials.dispose();
  }
  if (quality === "low") {
    // Clearcoat doubles the shading cost; a plain surface is enough here.
    const swap = new Map<THREE.Material, THREE.Material>();
    root.traverse((o) => {
      if (!(o instanceof THREE.Mesh) || !(o.material instanceof THREE.MeshPhysicalMaterial)) return;
      const from = o.material;
      if (!swap.has(from)) {
        const { color, map, roughness, metalness, transparent, opacity, side, bumpMap, bumpScale, normalMap, vertexColors, emissive, emissiveMap, emissiveIntensity } = from;
        swap.set(from, new THREE.MeshStandardMaterial({ color, map, roughness, metalness, transparent, opacity, side, bumpMap, bumpScale, normalMap, vertexColors, emissive, emissiveMap, emissiveIntensity }));
      }
      o.material = swap.get(from)!;
    });
  }
  const { group, size } = settle(root, ref.kind === "fruit" ? 2.3 : SPAN);
  return {
    group, size,
    spots: ref.pins.map((id) => named(root, group, `hs:${id}`)),
    tick: update && ((t, dt) => update!(t, dt, true)),
    dispose: () => (disposeTree(group), release()),
  };
}

const MAPS: Record<string, string> = { earth: "earth_daymap", venus: "venus_atmosphere", "the-sun": "sun" };
const TILT: Record<string, number> = { uranus: 1.37, saturn: -0.36, earth: -0.41, mars: -0.44, neptune: -0.49 };

async function planet(slug: string, positions: Array<[number, number, number]>, quality: Quality): Promise<Built> {
  const R = 1.35;
  const segments = quality === "low" ? 40 : 72;
  const map = await picture(`/book/art/map-${MAPS[slug] ?? slug}.webp`);
  const star = slug === "the-sun";
  const ball = new THREE.Mesh(
    new THREE.SphereGeometry(R, segments, segments * 0.7),
    star ? new THREE.MeshBasicMaterial({ map, color: new THREE.Color(2.2, 1.9, 1.7), toneMapped: false }) : new THREE.MeshStandardMaterial({ map, roughness: 0.95, envMapIntensity: 0.15 }),
  );
  const tilt = new THREE.Group();
  tilt.rotation.z = TILT[slug] ?? -0.1;
  tilt.add(ball);
  const group = new THREE.Group();
  const centre = new THREE.Vector3(0, R, 0);
  tilt.position.copy(centre);
  group.add(tilt);
  let clouds: THREE.Mesh | null = null;
  let moon: THREE.Object3D | null = null;
  if (slug === "earth") {
    ball.rotation.y = -1.88;
    clouds = new THREE.Mesh(
      new THREE.SphereGeometry(R * 1.012, segments, segments * 0.7),
      new THREE.MeshStandardMaterial({ alphaMap: await textures.loadAsync("/book/art/map-earth_clouds.webp"), transparent: true, opacity: 0.85, depthWrite: false }),
    );
    tilt.add(clouds);
    moon = new THREE.Group();
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.24, 28, 18), new THREE.MeshStandardMaterial({ map: await picture("/book/art/map-moon.webp"), roughness: 1 }));
    m.position.set(2.05, 0.35, 0);
    moon.position.copy(centre);
    moon.add(m);
    group.add(moon);
  }
  if (["earth", "venus", "neptune", "uranus", "mars", "pluto"].includes(slug)) {
    const color = { earth: "#5aa8ff", venus: "#ffd58a", neptune: "#4a7dff", uranus: "#9be8ee", mars: "#ff9a66", pluto: "#c9b8a4" }[slug]!;
    const air = new THREE.Mesh(
      new THREE.SphereGeometry(R * 1.09, 40, 28),
      new THREE.ShaderMaterial({
        side: THREE.BackSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
        uniforms: { c: { value: new THREE.Color(color) } },
        vertexShader: "varying vec3 n; void main(){ n = normalize(normalMatrix*normal); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }",
        fragmentShader: "varying vec3 n; uniform vec3 c; void main(){ float a = pow(clamp(-n.z*1.0,0.,1.), 1.6)*.9; gl_FragColor = vec4(c*a, a); }",
      }),
    );
    air.position.copy(centre);
    group.add(air);
  }
  if (slug === "saturn" || slug === "uranus") {
    const saturn = slug === "saturn";
    const inner = R * (saturn ? 1.2 : 1.5), outer = R * (saturn ? 2.15 : 1.72);
    const geo = new THREE.RingGeometry(inner, outer, 120);
    const uv = geo.getAttribute("uv"), p = geo.getAttribute("position");
    for (let i = 0; i < p.count; i++) uv.setXY(i, (Math.hypot(p.getX(i), p.getY(i)) - inner) / (outer - inner), 0.5);
    const ring = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: await picture("/worlds/planets/maps/saturn_ring_alpha.png"), color: saturn ? "#f0dcbc" : "#98bbc9", side: THREE.DoubleSide, transparent: true, depthWrite: false, opacity: saturn ? 0.95 : 0.35 }));
    ring.rotation.x = -Math.PI / 2 + (saturn ? 0.32 : 0);
    tilt.add(ring);
  }
  if (star) for (const [s, o] of [[R * 4.6, 0.95], [R * 7.5, 0.45]] as const) {
    const g = glow("#ff9a2e", s, o);
    g.position.copy(centre);
    group.add(g);
  }
  return {
    group,
    size: new THREE.Vector3(R * (slug === "saturn" ? 3.7 : 2), R * 2, R * 2),
    spots: positions.map(([x, y, z]) => new THREE.Vector3(x, y, z).setLength(R * 1.03).add(centre)),
    tick: (_t, dt) => {
      ball.rotation.y += dt * 0.09;
      if (clouds) clouds.rotation.y += dt * 0.11;
      if (moon) moon.rotation.y += dt * 0.25;
    },
    dispose: () => disposeTree(group),
  };
}

async function constellation(ref: Extract<ModelRef, { kind: "constellation" }>): Promise<Built> {
  const K = 1.15, LIFT = 1.6;
  const group = new THREE.Group();
  const at: THREE.Vector3[] = [];
  const lights: Array<{ s: THREE.Sprite; size: number; seed: number }> = [];
  ref.stars.forEach((s, i) => {
    const p = new THREE.Vector3(s.x * K, s.y * K + LIFT, s.z * 0.5);
    at.push(p);
    for (const [k, color, o] of [[7, s.color, 0.9], [2.6, "#ffffff", 1]] as const) {
      const g = glow(color, s.size * k * 1.15, o);
      g.position.copy(p);
      group.add(g);
      lights.push({ s: g, size: g.scale.x, seed: i * 1.7 });
    }
  });
  const points = ref.lines.flatMap(([a, b]) => (at[a] && at[b] ? [at[a], at[b]] : []));
  group.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(points), new THREE.LineBasicMaterial({ color: "#bcd2ff", transparent: true, opacity: 0.75 })));
  const art = new THREE.Mesh(
    new THREE.PlaneGeometry(4.4, 4.4),
    new THREE.MeshBasicMaterial({ map: await picture(`/book/art/${ref.slug}.webp`), transparent: true, opacity: 0.42, depthWrite: false, blending: THREE.AdditiveBlending }),
  );
  art.position.set(0, LIFT, -0.9);
  group.add(art);
  return {
    group,
    size: new THREE.Vector3(3, 3.2, 0.6),
    spots: ref.pins.map((p) => new THREE.Vector3(p[0] * K, p[1] * K + LIFT, p[2] * 0.5)),
    tick: (t) => {
      for (const l of lights) l.s.scale.setScalar(l.size * (1 + 0.14 * Math.sin(t * 2.4 + l.seed)));
      (art.material as THREE.MeshBasicMaterial).opacity = 0.38 + 0.1 * Math.sin(t * 0.7);
    },
    dispose: () => disposeTree(group),
  };
}

/** Subjects without a mesh stand up like a page in a pop-up book. */
async function popup(ref: Extract<ModelRef, { kind: "picture" }>): Promise<Built> {
  const map = await picture(`/book/art/${ref.slug}.webp`);
  const img = map.image as { width: number; height: number };
  const w = SPAN * Math.min(1, img.width / img.height), h = SPAN * Math.min(1, img.height / img.width);
  const geo = new THREE.PlaneGeometry(w, h, 24, 1);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) p.setZ(i, -0.3 * (p.getX(i) / (w / 2)) ** 2);
  geo.computeVertexNormals();
  const mat = new THREE.MeshBasicMaterial({ map, transparent: true, alphaTest: ref.glows ? 0 : 0.08, side: THREE.DoubleSide, toneMapped: false, depthWrite: !ref.glows });
  const face = new THREE.Mesh(geo, mat);
  face.position.y = h / 2;
  const group = new THREE.Group();
  group.add(face);
  return {
    group,
    size: new THREE.Vector3(w, h, 0.4),
    spots: ref.pins.map(() => null),
    tick: (t) => {
      if (ref.glows) mat.color.setScalar(1.05 + 0.18 * Math.sin(t * 1.4));
      else face.rotation.z = Math.sin(t * 0.8) * 0.012;
    },
    dispose: () => disposeTree(group),
  };
}

export function buildModel(ref: ModelRef, quality: Quality): Promise<Built> {
  switch (ref.kind) {
    case "animal": return animal(ref);
    case "organ": return mesh(`/book/models/${ref.slug}.glb`, ref.pins, ref.slug === "heart");
    case "crop": return mesh(`/book/models/${ref.slug}-${ref.view}.glb`, [], false);
    case "vehicle":
    case "fruit": return crafted(ref, quality);
    case "planet": return planet(ref.slug, ref.pins, quality);
    case "constellation": return constellation(ref);
    case "picture": return popup(ref);
  }
}
