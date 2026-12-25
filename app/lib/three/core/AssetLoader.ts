import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/examples/jsm/loaders/DRACOLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import type { QualityTier } from "../deviceQuality";
import { disposeObject } from "../dispose";

export interface NormalizeOptions {
  targetSpan: number;
  /** Y coordinate the bottom of the bounding box rests on (or null to center Y at 0). */
  groundY?: number | null;
  /** Rotation applied to the raw model before bounding-box normalization [rx, ry, rz]. */
  modelRotation?: [number, number, number];
  /** Presentation yaw applied to the outer pivot group. */
  pivotRotationY?: number;
  tier?: QualityTier;
  maxAnisotropy?: number;
  envMapIntensity?: number;
}

export interface NormalizedAsset {
  /** Scene root to mount — normalized scale, centered X/Z, grounded/centered Y. */
  pivot: THREE.Group;
  /** Inner scaled model inside pivot. */
  model: THREE.Group;
  /** Normalized bounding box size. */
  size: THREE.Vector3;
  /** Horizontal footprint for contact shadow sizing. */
  footprint: { x: number; z: number };
  /** Y coordinate of the model's resting base inside pivot space. */
  baseY: number;
  /** Detected wheel nodes for car spin animations. */
  wheelNodes: THREE.Object3D[];
  mixer: THREE.AnimationMixer | null;
}

export interface LoadedGlbAsset extends NormalizedAsset {
  url: string;
  key: string;
}

const WHEEL_NAME_RE = /(?:^|[_.\s-])(wheel|tire|tyre|rim|roda)(?:front|rear|[lr]|[_\s-\d]|$)/i;

function isWheelObject(obj: THREE.Object3D): boolean {
  const n = obj.name || "";
  if (!n) return false;
  if (/steering|brake|caliper|disc|pad|well|arch|fender|suspension|cap/i.test(n)) return false;
  return WHEEL_NAME_RE.test(n);
}

/**
 * Normalizes any loaded GLTF scene into a predictable bounding frame with
 * proper PBR anisotropy, sRGB color space checks, grounded alignment, and
 * optional wheel node detection.
 */
export function normalizeModel(rawScene: THREE.Group, animations: THREE.AnimationClip[], opts: NormalizeOptions): NormalizedAsset {
  const tier = opts.tier ?? "medium";
  const aniso = Math.min(opts.maxAnisotropy ?? 4, tier === "low" ? 2 : 6);
  const envIntensity = opts.envMapIntensity ?? 1.0;

  if (opts.modelRotation) {
    rawScene.rotation.set(opts.modelRotation[0], opts.modelRotation[1], opts.modelRotation[2]);
  }
  rawScene.updateMatrixWorld(true);

  const rawBox = new THREE.Box3();
  rawScene.traverse((child) => {
    if (child instanceof THREE.Mesh) {
      child.castShadow = false;
      child.receiveShadow = false;
      child.frustumCulled = false;

      const mats = Array.isArray(child.material) ? child.material : [child.material];
      for (const mat of mats) {
        if (!mat) continue;
        if (mat instanceof THREE.MeshStandardMaterial) {
          mat.envMapIntensity = envIntensity;
          if (mat.map) mat.map.colorSpace = THREE.SRGBColorSpace;
          if (mat.emissiveMap) mat.emissiveMap.colorSpace = THREE.SRGBColorSpace;
          for (const map of [
            mat.map,
            mat.normalMap,
            mat.roughnessMap,
            mat.metalnessMap,
            mat.aoMap,
            mat.emissiveMap,
          ]) {
            if (!map) continue;
            map.anisotropy = aniso;
          }
          mat.needsUpdate = true;
        }
      }
      rawBox.expandByObject(child);
    }
  });

  if (rawBox.isEmpty()) {
    rawBox.set(new THREE.Vector3(-0.5, -0.5, -0.5), new THREE.Vector3(0.5, 0.5, 0.5));
  }

  const rawSize = rawBox.getSize(new THREE.Vector3());
  const rawCenter = rawBox.getCenter(new THREE.Vector3());
  const maxDim = Math.max(rawSize.x, rawSize.y, rawSize.z, 0.001);
  const scale = opts.targetSpan / maxDim;

  const model = new THREE.Group();
  model.name = "normalized-glb-inner";
  rawScene.scale.multiplyScalar(scale);

  // Compute post-scale box to place accurately
  const postOffsetX = -rawCenter.x * scale;
  const postOffsetZ = -rawCenter.z * scale;
  const groundY = opts.groundY;
  const postOffsetY =
    typeof groundY === "number"
      ? groundY - rawBox.min.y * scale
      : -rawCenter.y * scale;

  rawScene.position.set(postOffsetX, postOffsetY, postOffsetZ);
  model.add(rawScene);

  const pivot = new THREE.Group();
  pivot.name = "normalized-glb-pivot";
  pivot.add(model);
  if (typeof opts.pivotRotationY === "number") {
    pivot.rotation.y = opts.pivotRotationY;
  }

  const size = rawSize.clone().multiplyScalar(scale);
  const baseY = typeof groundY === "number" ? groundY : -size.y * 0.5;

  // Detect distinct top-level wheel objects so rotating one doesn't double-rotate children
  const wheelNodes: THREE.Object3D[] = [];
  const wheelSet = new Set<THREE.Object3D>();
  rawScene.traverse((obj) => {
    if (!isWheelObject(obj)) return;
    let p: THREE.Object3D | null = obj.parent;
    while (p && p !== rawScene) {
      if (wheelSet.has(p)) return;
      p = p.parent;
    }
    wheelSet.add(obj);
    wheelNodes.push(obj);
  });

  let mixer: THREE.AnimationMixer | null = null;
  if (animations.length) {
    mixer = new THREE.AnimationMixer(rawScene);
    animations.forEach((clip) => mixer?.clipAction(clip).play());
  }

  return {
    pivot,
    model,
    size,
    footprint: { x: size.x, z: size.z },
    baseY,
    wheelNodes,
    mixer,
  };
}

/**
 * Unified GLB loader supporting both Draco and Meshopt compression with
 * concurrent request deduplication, HTTP prefetch, and strict LRU memory
 * eviction for low-end mobile devices.
 */
export class UnifiedGlbLoader {
  private loader: GLTFLoader;
  private draco: DRACOLoader;
  private cache = new Map<string, LoadedGlbAsset>();
  private inflight = new Map<string, Promise<LoadedGlbAsset>>();
  private prefetched = new Set<string>();
  private maxEntries: number;
  private maxAnisotropy: number;
  private tier: QualityTier;
  private activeKey: string | null = null;

  constructor(renderer: THREE.WebGLRenderer, tier: QualityTier) {
    this.tier = tier;
    this.maxEntries = tier === "low" ? 2 : 3;
    this.maxAnisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());

    this.draco = new DRACOLoader().setDecoderPath("/draco/");
    this.draco.setWorkerLimit(2);
    this.loader = new GLTFLoader();
    this.loader.setDRACOLoader(this.draco);
    this.loader.setMeshoptDecoder(MeshoptDecoder);
  }

  prefetch(url: string): void {
    if (this.prefetched.has(url)) return;
    for (const entry of this.cache.values()) {
      if (entry.url === url) return;
    }
    this.prefetched.add(url);
    void fetch(url, { priority: "low" } as RequestInit).catch(() => {
      this.prefetched.delete(url);
    });
  }

  async load(
    url: string,
    opts: NormalizeOptions,
    onProgress?: (ratio: number) => void,
    cacheKey?: string,
  ): Promise<LoadedGlbAsset> {
    const key = cacheKey ?? `${url}|${opts.targetSpan}|${opts.groundY ?? "c"}`;
    const cached = this.cache.get(key);
    if (cached) {
      // Bump LRU order
      this.cache.delete(key);
      this.cache.set(key, cached);
      this.activeKey = key;
      if (typeof opts.pivotRotationY === "number") {
        cached.pivot.rotation.y = opts.pivotRotationY;
      }
      cached.pivot.position.set(0, 0, 0);
      cached.pivot.scale.setScalar(1);
      onProgress?.(1);
      return cached;
    }

    const existing = this.inflight.get(key);
    if (existing) return existing;

    const promise = this.loader
      .loadAsync(url, (event) => {
        if (event.total > 0) onProgress?.(event.loaded / event.total);
      })
      .then((gltf) => {
        const normalized = normalizeModel(gltf.scene, gltf.animations, {
          ...opts,
          tier: this.tier,
          maxAnisotropy: this.maxAnisotropy,
        });
        const asset: LoadedGlbAsset = { ...normalized, url, key };
        this.cache.set(key, asset);
        this.activeKey = key;
        this.evict();
        return asset;
      })
      .finally(() => {
        this.inflight.delete(key);
      });

    this.inflight.set(key, promise);
    return promise;
  }

  hasCached(key: string): boolean {
    return this.cache.has(key);
  }

  release(asset: LoadedGlbAsset | null): void {
    if (!asset) return;
    asset.pivot.removeFromParent();
    if (this.activeKey === asset.key) this.activeKey = null;
  }

  private evict(): void {
    while (this.cache.size > this.maxEntries) {
      let victimKey: string | undefined;
      for (const k of this.cache.keys()) {
        if (k !== this.activeKey) {
          victimKey = k;
          break;
        }
      }
      if (!victimKey) break;
      const victim = this.cache.get(victimKey);
      this.cache.delete(victimKey);
      if (victim) {
        victim.mixer?.stopAllAction();
        victim.mixer?.uncacheRoot(victim.model);
        victim.pivot.removeFromParent();
        disposeObject(victim.pivot);
      }
    }
  }

  dispose(): void {
    this.cache.forEach((asset) => {
      asset.mixer?.stopAllAction();
      asset.mixer?.uncacheRoot(asset.model);
      asset.pivot.removeFromParent();
      disposeObject(asset.pivot);
    });
    this.cache.clear();
    this.inflight.clear();
    this.draco.dispose();
  }
}
