import type { EnvironmentMood } from "./HdriEnvironment";

export interface VehicleGlbEntry {
  key: string;
  url: string;
  mood: EnvironmentMood;
  targetSpan: number;
  groundY: number;
  modelRotation?: [number, number, number];
  pivotRotationY: number;
  cameraPos: [number, number, number];
  cameraTarget: [number, number, number];
  envMapIntensity: number;
  /** Wheel spin axis in local wheel coordinates, or null if wheels are baked into chassis. */
  wheelSpinAxis: "x" | "y" | "z" | null;
  wheelSpinDir: 1 | -1;
  /** Calibrated hotspot positions in normalized pivot space (before pivotRotationY). */
  hotspotPositions: Record<string, [number, number, number]>;
  /** Human-readable attribution line for the viewer caption if desired. */
  sourceLabel: string;
}

/**
 * Gold-Standard Phase 1 GLB Catalog.
 * All files are compressed (<1.2 MB), CC0 / Public Domain / MIT / CC-BY
 * assets stored locally under `/public/models/vehicles/`.
 */
export const VEHICLE_GLB_CATALOG: Record<string, VehicleGlbEntry> = {
  rocket: {
    key: "rocket",
    url: "/models/vehicles/rocket.glb",
    mood: "daylight",
    targetSpan: 3.55,
    groundY: -1.55,
    modelRotation: [0, 0, 0],
    pivotRotationY: 0.35,
    cameraPos: [0, 0.35, 6.2],
    cameraTarget: [0, 0.15, 0],
    envMapIntensity: 1.15,
    wheelSpinAxis: null,
    wheelSpinDir: 1,
    hotspotPositions: {
      "payload-fairing": [0.16, 1.55, 0.1],
      "grid-fins": [0.22, 0.65, 0.14],
      "fuel-tanks": [0.22, -0.35, 0.12],
      engines: [0.2, -1.42, 0.14],
    },
    sourceLabel: "NASA Saturn V · Public Domain",
  },
  "benz-1886": {
    key: "benz-1886",
    url: "/models/vehicles/car-1886.glb",
    mood: "studio",
    targetSpan: 3.15,
    groundY: -1.03,
    modelRotation: [0, Math.PI / 2, 0],
    pivotRotationY: -0.45,
    cameraPos: [0, 0.95, 5.4],
    cameraTarget: [0, -0.15, 0],
    envMapIntensity: 1.15,
    wheelSpinAxis: null,
    wheelSpinDir: 1,
    hotspotPositions: {
      battery: [0.0, -0.45, 0.58],
      motor: [-0.85, -0.25, 0.15],
      engine: [-0.75, -0.25, 0.25],
      "fuel-tank": [-0.45, -0.05, 0.45],
      exhaust: [-1.15, -0.6, 0.2],
      headlights: [1.05, -0.15, 0.42],
      "charging-port": [-0.6, -0.15, 0.58],
      tires: [0.85, -0.78, 0.68],
    },
    sourceLabel: "Khronos Vintage Buggy · 1886 Era",
  },
  "petrol-car": {
    key: "petrol-car",
    url: "/models/vehicles/car-petrol.glb",
    mood: "daylight",
    targetSpan: 3.35,
    groundY: -1.03,
    modelRotation: [0, Math.PI / 2, 0],
    pivotRotationY: -0.42,
    cameraPos: [0, 0.72, 5.2],
    cameraTarget: [0, -0.35, 0],
    envMapIntensity: 1.25,
    wheelSpinAxis: "x",
    wheelSpinDir: -1,
    hotspotPositions: {
      engine: [-0.72, -0.35, 0.2],
      "fuel-tank": [-0.35, -0.48, 0.65],
      exhaust: [-1.52, -0.72, 0.28],
      tires: [0.95, -0.72, 0.78],
      battery: [0.0, -0.75, 0.68],
      motor: [0.92, -0.48, 0.0],
      headlights: [1.38, -0.48, 0.48],
      "charging-port": [-0.95, -0.32, 0.72],
    },
    sourceLabel: "Modern Petrol Sports Car · PBR GLB",
  },
  "electric-car": {
    key: "electric-car",
    url: "/models/vehicles/car-ev.glb",
    mood: "daylight",
    targetSpan: 3.4,
    groundY: -1.03,
    modelRotation: [0, -Math.PI / 2, 0],
    pivotRotationY: -0.42,
    cameraPos: [0, 0.76, 5.3],
    cameraTarget: [0, -0.3, 0],
    envMapIntensity: 1.3,
    wheelSpinAxis: null,
    wheelSpinDir: 1,
    hotspotPositions: {
      battery: [0.0, -0.78, 0.72],
      motor: [0.95, -0.5, 0.0],
      headlights: [1.38, -0.45, 0.5],
      "charging-port": [-0.88, -0.32, 0.75],
      tires: [0.92, -0.68, 0.85],
      engine: [0.85, -0.45, 0.15],
      "fuel-tank": [-0.65, -0.45, 0.7],
      exhaust: [-1.45, -0.65, 0.22],
    },
    sourceLabel: "Khronos Electric Concept Car · CC BY 4.0",
  },
};

export const CAR_EVOLUTION_VARIANTS = ["benz-1886", "petrol-car", "electric-car"] as const;

export function getGlbVehicleEntry(slugOrVariant: string): VehicleGlbEntry | null {
  return VEHICLE_GLB_CATALOG[slugOrVariant] ?? null;
}

export function isGlbVehicleVariant(slugOrVariant: string): boolean {
  return slugOrVariant in VEHICLE_GLB_CATALOG;
}
