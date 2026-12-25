import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

export type QualityTier = "low" | "medium" | "high";

export interface DeviceQuality {
  tier: QualityTier;
  dpr: number;
  antialias: boolean;
  geoScale: number;
  maxFps: number;
  reducedMotion: boolean;
}

export function detectDeviceQuality(): DeviceQuality {
  if (typeof window === "undefined") {
    return { tier: "medium", dpr: 1, antialias: true, geoScale: 0.85, maxFps: 60, reducedMotion: false };
  }

  const reducedMotion =
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const rawDpr = window.devicePixelRatio || 1;
  const width = window.innerWidth || 1024;
  const cores = navigator.hardwareConcurrency ?? 4;
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 4;

  const isLow = cores <= 4 || memory <= 4 || width < 640;
  const isHigh = cores >= 8 && memory >= 8 && width >= 1024 && !reducedMotion;

  if (isLow) {
    return {
      tier: "low",
      dpr: Math.min(rawDpr, 1.15),
      antialias: rawDpr <= 1,
      geoScale: 0.65,
      maxFps: 45,
      reducedMotion,
    };
  }
  if (isHigh) {
    return {
      tier: "high",
      dpr: Math.min(rawDpr, 1.5),
      antialias: true,
      geoScale: 1,
      maxFps: 60,
      reducedMotion,
    };
  }
  return {
    tier: "medium",
    dpr: Math.min(rawDpr, 1.35),
    antialias: true,
    geoScale: 0.85,
    maxFps: 60,
    reducedMotion,
  };
}

const envCache = new WeakMap<THREE.WebGLRenderer, THREE.Texture>();

/**
 * Returns a lightweight cached environment map per renderer so switching
 * specimens never stalls low-end phones by rebuilding PMREM cubemaps.
 */
export function getSharedStudioEnvMap(renderer: THREE.WebGLRenderer, tier: QualityTier): THREE.Texture {
  const existing = envCache.get(renderer);
  if (existing) return existing;

  let texture: THREE.Texture;
  if (tier === "low") {
    const canvas = document.createElement("canvas");
    canvas.width = 64;
    canvas.height = 32;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      const grad = ctx.createLinearGradient(0, 0, 0, 32);
      grad.addColorStop(0, "#fffdf6");
      grad.addColorStop(0.45, "#d8edff");
      grad.addColorStop(0.55, "#b7d5e8");
      grad.addColorStop(1, "#6c7f70");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 64, 32);
      ctx.fillStyle = "rgba(255, 245, 210, 0.9)";
      ctx.beginPath();
      ctx.arc(46, 8, 6, 0, Math.PI * 2);
      ctx.fill();
    }
    const eq = new THREE.CanvasTexture(canvas);
    eq.mapping = THREE.EquirectangularReflectionMapping;
    eq.colorSpace = THREE.SRGBColorSpace;
    texture = eq;
  } else {
    const pmrem = new THREE.PMREMGenerator(renderer);
    const room = new RoomEnvironment();
    const rt = pmrem.fromScene(room, 0.04);
    room.dispose();
    pmrem.dispose();
    texture = rt.texture;
  }

  envCache.set(renderer, texture);
  return texture;
}
