import * as THREE from "three";
import { RGBELoader } from "three/examples/jsm/loaders/RGBELoader.js";
import type { QualityTier } from "../deviceQuality";

export type EnvironmentMood = "daylight" | "studio" | "night" | "space" | "ocean";

const MOOD_TO_HDRI: Record<EnvironmentMood, string> = {
  daylight: "/assets/hdri/daylight.hdr",
  studio: "/assets/hdri/studio.hdr",
  night: "/assets/hdri/night.hdr",
  space: "/assets/hdri/night.hdr",
  ocean: "/assets/hdri/daylight.hdr",
};

interface CachedTargets {
  procedural?: THREE.WebGLRenderTarget;
  byUrl: Map<string, THREE.WebGLRenderTarget>;
  inflight: Map<string, Promise<THREE.Texture>>;
}

const rendererCache = new WeakMap<THREE.WebGLRenderer, CachedTargets>();
const rgbeLoader = new RGBELoader();

function getCache(renderer: THREE.WebGLRenderer): CachedTargets {
  let entry = rendererCache.get(renderer);
  if (!entry) {
    entry = { byUrl: new Map(), inflight: new Map() };
    rendererCache.set(renderer, entry);
  }
  return entry;
}

function makeLightPanel(color: string, intensity: number, w: number, h: number): THREE.Mesh {
  return new THREE.Mesh(
    new THREE.PlaneGeometry(w, h),
    new THREE.MeshBasicMaterial({
      color: new THREE.Color(color).multiplyScalar(intensity),
      side: THREE.DoubleSide,
    }),
  );
}

/**
 * Zero-download procedural studio PMREM probe (adapted from StudioEnvironment.ts
 * for classic WebGLRenderer). Used immediately as a fast fallback and as the
 * primary environment on low-end mobile devices.
 */
export function getProceduralStudioEnvironment(renderer: THREE.WebGLRenderer): THREE.Texture {
  const cache = getCache(renderer);
  if (cache.procedural) return cache.procedural.texture;

  const studio = new THREE.Scene();

  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(12, 24, 16),
    new THREE.MeshBasicMaterial({ side: THREE.BackSide, vertexColors: true }),
  );
  const pos = dome.geometry.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  const top = new THREE.Color("#dbeeff");
  const horizon = new THREE.Color("#f6f2e8");
  const bottom = new THREE.Color("#9ca89e");
  const tmp = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i) / 12;
    if (y >= 0) tmp.copy(horizon).lerp(top, y);
    else tmp.copy(horizon).lerp(bottom, -y);
    colors[i * 3] = tmp.r;
    colors[i * 3 + 1] = tmp.g;
    colors[i * 3 + 2] = tmp.b;
  }
  dome.geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  studio.add(dome);

  const key = makeLightPanel("#fff5e4", 5.2, 9, 7);
  key.position.set(4.8, 5.4, 5.2);
  key.lookAt(0, 0.5, 0);
  studio.add(key);

  const bounce = makeLightPanel("#ffe8c8", 1.25, 7, 4);
  bounce.position.set(-5.2, 1.0, 3.4);
  bounce.lookAt(0, 0.5, 0);
  studio.add(bounce);

  const rim = makeLightPanel("#cde4ff", 2.6, 6, 6);
  rim.position.set(-2.6, 3.4, -6.2);
  rim.lookAt(0, 0.5, 0);
  studio.add(rim);

  const overhead = makeLightPanel("#ffffff", 2.0, 6, 6);
  overhead.position.set(0, 8, 0);
  overhead.rotation.x = Math.PI / 2;
  studio.add(overhead);

  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  const rt = pmrem.fromScene(studio, 0.04, 0.1, 60);

  studio.traverse((o) => {
    if (o instanceof THREE.Mesh) {
      o.geometry.dispose();
      (o.material as THREE.Material).dispose();
    }
  });
  pmrem.dispose();

  cache.procedural = rt;
  return rt.texture;
}

/**
 * Loads and caches a Poly Haven CC0 HDRI environment map as a PMREM texture.
 * Falls back gracefully to the zero-download procedural studio environment on
 * low-end tiers or network failure.
 */
export async function loadHdriEnvironment(
  renderer: THREE.WebGLRenderer,
  mood: EnvironmentMood,
  tier: QualityTier,
): Promise<THREE.Texture> {
  if (tier === "low") {
    return getProceduralStudioEnvironment(renderer);
  }

  const cache = getCache(renderer);
  const url = MOOD_TO_HDRI[mood];
  const existing = cache.byUrl.get(url);
  if (existing) return existing.texture;

  const pending = cache.inflight.get(url);
  if (pending) return pending;

  const promise = rgbeLoader
    .loadAsync(url)
    .then((equirect) => {
      const pmrem = new THREE.PMREMGenerator(renderer);
      pmrem.compileEquirectangularShader();
      const rt = pmrem.fromEquirectangular(equirect);
      equirect.dispose();
      pmrem.dispose();
      cache.byUrl.set(url, rt);
      return rt.texture;
    })
    .catch(() => getProceduralStudioEnvironment(renderer))
    .finally(() => {
      cache.inflight.delete(url);
    });

  cache.inflight.set(url, promise);
  return promise;
}

export function getMoodEnvIntensity(mood: EnvironmentMood): number {
  switch (mood) {
    case "daylight":
      return 1.05;
    case "studio":
      return 1.15;
    case "ocean":
      return 0.95;
    case "night":
      return 0.72;
    case "space":
      return 0.45;
  }
}

export function disposeEnvironments(renderer: THREE.WebGLRenderer): void {
  const cache = rendererCache.get(renderer);
  if (!cache) return;
  cache.procedural?.dispose();
  cache.byUrl.forEach((rt) => rt.dispose());
  cache.byUrl.clear();
  cache.inflight.clear();
  rendererCache.delete(renderer);
}
