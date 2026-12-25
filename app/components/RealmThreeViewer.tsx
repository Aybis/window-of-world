"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { Check, Layers3, Rocket, RotateCcw, Search, Sparkles, X } from "lucide-react";
import { globe, surfaceMap } from "../lib/three/planets";
import type { SpecimenHotspot, SpecimenRow } from "@/db/schema";
import { AnimalBook } from "./AnimalBook";
import { animalModel, isAnimal } from "../lib/three/animalModels";
import { buildInteractive3DModel, isInteractive3DSpecimen } from "../lib/three/interactiveModels";
import { buildContextualEnvironment, type ContextualEnv } from "../lib/three/environments";
import { buildNature3DModel, isNature3DSpecimen } from "../lib/three/natureModels";
import { detectDeviceQuality, type DeviceQuality } from "../lib/three/deviceQuality";
import { disposeObject } from "../lib/three/dispose";
import { UnifiedGlbLoader, type LoadedGlbAsset } from "../lib/three/core/AssetLoader";
import {
  disposeEnvironments,
  getMoodEnvIntensity,
  getProceduralStudioEnvironment,
  loadHdriEnvironment,
  type EnvironmentMood,
} from "../lib/three/core/HdriEnvironment";
import { createContactShadow } from "../lib/three/core/ContactShadow";
import {
  CAR_EVOLUTION_VARIANTS,
  getGlbVehicleEntry,
  isGlbVehicleVariant,
} from "../lib/three/core/VehicleGlbCatalog";
import { playRocketLaunchSound } from "@/utils/soundEffects";
import { getWorldUi } from "../i18n/worlds";

type Props = {
  specimen: SpecimenRow;
  onShowSystem?: () => void;
  autoRotate: boolean;
  onAutoRotate: (enabled: boolean) => void;
  quizActive: boolean;
  onQuizExit: () => void;
  localeCode?: string;
  activeVariant3d?: string;
  onVariant3dChange?: (variant: string) => void;
  focusedHotspotId?: string | null;
  onSelectHotspot?: (hotspot: SpecimenHotspot | null) => void;
  launchSignal?: number;
};

const TAU = Math.PI * 2;
const LAUNCH_DURATION_MS = 6500;

function dotTexture(hex: string) {
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const c = size / 2;
  const color = new THREE.Color(hex);
  const r = Math.round(color.r * 255);
  const g = Math.round(color.g * 255);
  const b = Math.round(color.b * 255);

  const halo = ctx.createRadialGradient(c, c, size * 0.28, c, c, size * 0.5);
  halo.addColorStop(0, `rgba(${r},${g},${b},0.48)`);
  halo.addColorStop(0.55, `rgba(${r},${g},${b},0.16)`);
  halo.addColorStop(1, `rgba(${r},${g},${b},0)`);
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(c, c, c, 0, TAU);
  ctx.fill();

  ctx.beginPath();
  ctx.arc(c, c, size * 0.28, 0, TAU);
  ctx.fillStyle = "rgba(255,253,249,0.96)";
  ctx.fill();

  ctx.beginPath();
  ctx.arc(c, c, size * 0.18, 0, TAU);
  ctx.fillStyle = `rgb(${r},${g},${b})`;
  ctx.fill();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function buildProceduralSpecimen(specimen: SpecimenRow): THREE.Group {
  const root = new THREE.Group();
  const cfg = specimen.modelConfig;
  const primary = new THREE.Color(cfg.primaryColor);
  const secondary = new THREE.Color(cfg.secondaryColor ?? cfg.primaryColor);
  const accent = new THREE.Color(cfg.accentColor ?? specimen.accentColor);
  const emissive = cfg.emissiveColor ? new THREE.Color(cfg.emissiveColor) : new THREE.Color(0x000000);

  const stdMat = (color: THREE.ColorRepresentation, roughness = 0.52, metalness = 0.05) =>
    new THREE.MeshStandardMaterial({
      color,
      roughness,
      metalness,
      emissive: cfg.emissiveColor ? emissive : 0x000000,
      emissiveIntensity: cfg.emissiveColor ? 0.28 : 0,
    });

  if (specimen.archetype === "planet") {
    const { pivot } = globe(specimen.slug, cfg.pattern === "saturn" ? 0.87 : cfg.hasRings ? 1.01 : 1.36);
    root.add(pivot);
    if (cfg.hasMoon) {
      const moon = new THREE.Mesh(
        new THREE.SphereGeometry(0.22, 24, 18),
        cfg.pattern === "earth"
          ? new THREE.MeshStandardMaterial({ map: surfaceMap("moon") })
          : stdMat(cfg.moonColor ?? "#d9d4c7", 0.85, 0),
      );
      moon.position.set(1.62, 0.45, 0.4);
      root.add(moon);
    }
    return root;
  }

  if (specimen.archetype === "constellation") {
    const cage = new THREE.Mesh(
      new THREE.SphereGeometry(1.42, 18, 12),
      new THREE.MeshBasicMaterial({ color: "#4e5c8a", wireframe: true, transparent: true, opacity: 0.14 }),
    );
    root.add(cage);

    const stars = cfg.stars ?? [];
    for (const star of stars) {
      const mesh = new THREE.Mesh(
        new THREE.SphereGeometry(star.size, 20, 16),
        new THREE.MeshBasicMaterial({ color: star.color }),
      );
      mesh.position.set(star.x, star.y, star.z);
      root.add(mesh);

      const halo = new THREE.Mesh(
        new THREE.SphereGeometry(star.size * 1.9, 16, 12),
        new THREE.MeshBasicMaterial({ color: star.color, transparent: true, opacity: 0.24, depthWrite: false }),
      );
      halo.position.copy(mesh.position);
      root.add(halo);
    }

    const linePoints: THREE.Vector3[] = [];
    for (const [a, b] of cfg.edges ?? []) {
      const sa = stars[a];
      const sb = stars[b];
      if (!sa || !sb) continue;
      linePoints.push(new THREE.Vector3(sa.x, sa.y, sa.z), new THREE.Vector3(sb.x, sb.y, sb.z));
    }
    if (linePoints.length) {
      const lineGeo = new THREE.BufferGeometry().setFromPoints(linePoints);
      const line = new THREE.LineSegments(
        lineGeo,
        new THREE.LineBasicMaterial({ color: cfg.primaryColor, transparent: true, opacity: 0.8 }),
      );
      root.add(line);
    }
    return root;
  }

  if (cfg.pattern === "leaf") {
    const cuticleTop = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.12, 1.35), stdMat(secondary, 0.28));
    cuticleTop.position.y = 0.52;
    const palisade = new THREE.Mesh(new THREE.BoxGeometry(2.26, 0.42, 1.3), stdMat(primary, 0.55));
    palisade.position.y = 0.24;
    const spongy = new THREE.Mesh(new THREE.BoxGeometry(2.26, 0.44, 1.3), stdMat("#5ea36d", 0.68));
    spongy.position.y = -0.2;
    const lowerEpidermis = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.12, 1.35), stdMat(accent, 0.45));
    lowerEpidermis.position.y = -0.48;
    const vein = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 1.48, 24), stdMat("#d49b38", 0.48));
    vein.rotation.x = Math.PI / 2;
    vein.position.set(0.1, -0.02, 0);
    const stoma = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.06, 12, 24), stdMat("#89c27a", 0.45));
    stoma.rotation.x = Math.PI / 2;
    stoma.position.set(0.68, -0.54, 0.3);
    root.add(cuticleTop, palisade, spongy, lowerEpidermis, vein, stoma);
    return root;
  }

  if (cfg.pattern === "flower" || cfg.pattern === "cactus") {
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, 1.2, 18), stdMat(secondary, 0.65));
    stem.position.y = -0.78;
    root.add(stem);

    const receptacle = new THREE.Mesh(new THREE.SphereGeometry(0.32, 20, 16), stdMat(secondary, 0.6));
    receptacle.position.y = -0.18;
    root.add(receptacle);

    const petalCount = cfg.pattern === "cactus" ? 12 : 7;
    for (let i = 0; i < petalCount; i += 1) {
      const angle = (i / petalCount) * TAU;
      const petal = new THREE.Mesh(new THREE.SphereGeometry(0.48, 20, 14), stdMat(primary, 0.42));
      petal.scale.set(0.58, 0.16, 1.28);
      petal.position.set(Math.cos(angle) * 0.72, 0.16 + (i % 2) * 0.08, Math.sin(angle) * 0.72);
      petal.rotation.y = -angle + Math.PI / 2;
      petal.rotation.x = -0.35;
      root.add(petal);
    }

    const pistil = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.14, 0.9, 16), stdMat(accent, 0.45));
    pistil.position.y = 0.42;
    root.add(pistil);

    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * TAU;
      const stamen = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.65, 10), stdMat(accent, 0.45));
      stamen.position.set(Math.cos(a) * 0.34, 0.34, Math.sin(a) * 0.34);
      stamen.rotation.z = -Math.cos(a) * 0.35;
      stamen.rotation.x = Math.sin(a) * 0.35;
      root.add(stamen);
    }
    return root;
  }

  if (cfg.pattern === "stem") {
    const bark = new THREE.Mesh(new THREE.CylinderGeometry(1.08, 1.12, 1.35, 36), stdMat(accent, 0.85));
    const sapwood = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.94, 1.38, 36), stdMat(secondary, 0.65));
    const cambium = new THREE.Mesh(new THREE.CylinderGeometry(0.96, 0.96, 1.37, 36), stdMat("#6ba97c", 0.55));
    const heartwood = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.54, 1.4, 32), stdMat(primary, 0.65));
    root.add(bark, cambium, sapwood, heartwood);
    root.rotation.x = 0.25;
    return root;
  }

  if (cfg.pattern === "root" || cfg.pattern === "kelp" || cfg.pattern === "coral") {
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.08, 2.35, 20), stdMat(primary, 0.68));
    root.add(base);
    const branchSpecs: Array<[number, number, number, number, number]> = [
      [-0.45, 0.35, 0.22, 0.85, 0.7],
      [0.48, 0.15, -0.2, -0.82, 0.8],
      [-0.38, -0.35, -0.25, 0.68, 0.72],
      [0.36, -0.62, 0.28, -0.65, 0.68],
      [0.08, 0.72, 0.32, 0.42, 0.62],
    ];
    for (const [x, y, z, rz, len] of branchSpecs) {
      const branch = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.03, len, 14), stdMat(secondary, 0.6));
      branch.position.set(x, y, z);
      branch.rotation.z = rz;
      root.add(branch);
      if (cfg.pattern === "kelp") {
        const blade = new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 12), stdMat(secondary, 0.5));
        blade.scale.set(0.45, 1.2, 0.25);
        blade.position.set(x * 1.45, y + 0.18, z * 1.45);
        root.add(blade);
      }
    }
    return root;
  }

  if (cfg.pattern === "whale" || cfg.pattern === "shark" || cfg.pattern === "ray") {
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.75, 32, 24), stdMat(primary, 0.42, 0.08));
    body.scale.set(cfg.pattern === "ray" ? 1.2 : 1.95, cfg.pattern === "ray" ? 0.32 : 0.68, cfg.pattern === "ray" ? 2.15 : 0.66);
    root.add(body);
    const belly = new THREE.Mesh(new THREE.SphereGeometry(0.68, 28, 20), stdMat(secondary, 0.5));
    belly.scale.set(cfg.pattern === "ray" ? 1.1 : 1.78, cfg.pattern === "ray" ? 0.24 : 0.45, cfg.pattern === "ray" ? 1.95 : 0.56);
    belly.position.y = -0.14;
    root.add(belly);
    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.32, 1.15, 18), stdMat(accent, 0.48));
    tail.rotation.z = Math.PI / 2;
    tail.position.x = -1.25;
    root.add(tail);
    const finL = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.08, 0.95), stdMat(primary, 0.45));
    finL.position.set(0.2, -0.1, 0.72);
    finL.rotation.y = 0.35;
    const finR = finL.clone();
    finR.position.z = -0.72;
    finR.rotation.y = -0.35;
    root.add(finL, finR);
    if (cfg.pattern === "shark") {
      const dorsal = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.68, 12), stdMat(primary, 0.45));
      dorsal.position.set(0.0, 0.62, 0);
      dorsal.rotation.z = 0.22;
      root.add(dorsal);
    }
    return root;
  }

  if (cfg.pattern === "octopus") {
    const mantle = new THREE.Mesh(new THREE.SphereGeometry(0.62, 28, 22), stdMat(primary, 0.45));
    mantle.scale.set(0.85, 1.2, 0.85);
    mantle.position.y = 0.48;
    root.add(mantle);
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * TAU;
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.03, 1.25, 14), stdMat(secondary, 0.48));
      arm.position.set(Math.cos(a) * 0.68, -0.38, Math.sin(a) * 0.68);
      arm.rotation.z = -Math.cos(a) * 0.65;
      arm.rotation.x = Math.sin(a) * 0.65;
      root.add(arm);
    }
    return root;
  }

  if (cfg.pattern === "nautilus") {
    const shell = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.34, 24, 48), stdMat(primary, 0.38));
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.44, 24, 20), stdMat(secondary, 0.45));
    root.add(shell, core);
    for (let i = 0; i < 10; i += 1) {
      const t = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.015, 0.72, 10), stdMat(accent, 0.55));
      t.position.set(0.72, -0.25 + (i - 5) * 0.06, ((i % 3) - 1) * 0.16);
      t.rotation.z = -1.15;
      root.add(t);
    }
    return root;
  }

  if (cfg.pattern === "aurora") {
    const g = new THREE.Mesh(new THREE.SphereGeometry(0.96, 36, 28), stdMat(primary, 0.6));
    g.position.y = -0.38;
    root.add(g);
    const curtain1 = new THREE.Mesh(
      new THREE.TorusGeometry(0.82, 0.14, 16, 48),
      new THREE.MeshBasicMaterial({ color: secondary, transparent: true, opacity: 0.75 }),
    );
    curtain1.rotation.x = Math.PI / 2 - 0.18;
    curtain1.position.y = 0.62;
    const curtain2 = new THREE.Mesh(
      new THREE.TorusGeometry(0.65, 0.1, 16, 48),
      new THREE.MeshBasicMaterial({ color: accent, transparent: true, opacity: 0.65 }),
    );
    curtain2.rotation.x = Math.PI / 2 + 0.14;
    curtain2.position.y = 0.78;
    root.add(curtain1, curtain2);
    return root;
  }

  const torso = new THREE.Mesh(new THREE.SphereGeometry(0.68, 28, 22), stdMat(primary, 0.55));
  torso.scale.set(1.42, 0.82, 0.78);
  root.add(torso);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.42, 24, 20), stdMat(secondary, 0.48));
  head.position.set(0.75, 0.38, 0);
  root.add(head);
  return root;
}

function shuffle<T>(items: T[]): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function inferMood(specimen: SpecimenRow, effectiveVariant: string): EnvironmentMood {
  const glb = getGlbVehicleEntry(effectiveVariant);
  if (glb) return glb.mood;
  if (specimen.realmSlug === "planets" || specimen.realmSlug === "astrology") return "space";
  if (specimen.slug === "space-shuttle" || specimen.slug === "space-station") return "space";
  if (specimen.realmSlug === "night-animals" || specimen.realmSlug === "night-life") return "night";
  if (specimen.realmSlug === "sea-animals" || specimen.realmSlug === "sea-life" || specimen.slug === "submarine") {
    return "ocean";
  }
  if (specimen.realmSlug === "fruits") return "studio";
  return "daylight";
}

export function RealmThreeViewer({
  specimen,
  onShowSystem,
  autoRotate,
  onAutoRotate,
  quizActive,
  onQuizExit,
  localeCode = "en",
  activeVariant3d,
  onVariant3dChange,
  focusedHotspotId,
  onSelectHotspot,
  launchSignal = 0,
}: Props) {
  const ui = getWorldUi(localeCode);
  const mountRef = useRef<HTMLDivElement>(null);
  const shellRef = useRef<HTMLElement>(null);
  const calloutRef = useRef<HTMLDivElement>(null);

  // Persistent Three.js refs (never destroyed when switching specimens/eras!)
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const qualityRef = useRef<DeviceQuality | null>(null);
  const glbLoaderRef = useRef<UnifiedGlbLoader | null>(null);
  const keyLightRef = useRef<THREE.DirectionalLight | null>(null);
  const hemiLightRef = useRef<THREE.HemisphereLight | null>(null);
  const ambientLightRef = useRef<THREE.AmbientLight | null>(null);
  const rimLightRef = useRef<THREE.DirectionalLight | null>(null);

  // Currently mounted dynamic content refs
  const specimenGroupRef = useRef<THREE.Group | null>(null);
  const activeCachedGlbRef = useRef<LoadedGlbAsset | null>(null);
  const markerGroupRef = useRef<THREE.Group | null>(null);
  const contactShadowRef = useRef<THREE.Mesh | null>(null);
  const envRef = useRef<ContextualEnv | null>(null);
  const markersRef = useRef<Array<{ hotspot: SpecimenHotspot; sprite: THREE.Sprite; localPos: THREE.Vector3 }>>([]);
  const updateModelRef = useRef<((t: number, dt: number, moving: boolean) => void) | null>(null);
  const disposeModelRef = useRef<(() => void) | null>(null);
  const wheelNodesRef = useRef<{ nodes: THREE.Object3D[]; axis: "x" | "y" | "z" | null; dir: 1 | -1 }>({
    nodes: [],
    axis: null,
    dir: 1,
  });

  // Live state mirrors for the animation loop
  const selectedRef = useRef<SpecimenHotspot | null>(null);
  const quizActiveRef = useRef(quizActive);
  const autoRotateRef = useRef(autoRotate);
  const animalRef = useRef(isAnimal(specimen));
  const isRocketRef = useRef(specimen.slug === "rocket");
  const launchingRef = useRef(false);
  const launchStartedAtRef = useRef(0);
  const revealStartRef = useRef(0);
  const onSelectHotspotRef = useRef(onSelectHotspot);
  const pickHandlerRef = useRef<(hotspot: SpecimenHotspot) => void>(() => {});
  const envMoodRequestRef = useRef(0);

  const [selected, setSelected] = useState<SpecimenHotspot | null>(null);
  const [wireframe, setWireframe] = useState(false);
  const [localVariant, setLocalVariant] = useState<string>(specimen.slug);
  const [isLaunching, setIsLaunching] = useState(false);
  const [envSkyBg, setEnvSkyBg] = useState<string>("");
  const [envDark, setEnvDark] = useState<boolean>(false);
  const [fallback, setFallback] = useState(false);
  const [art, setArt] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadProgress, setLoadProgress] = useState(0);
  const [sourceCredit, setSourceCredit] = useState<string | null>(null);

  const effectiveVariant =
    activeVariant3d && (activeVariant3d === specimen.slug || isGlbVehicleVariant(activeVariant3d) || activeVariant3d === "steam-1804")
      ? activeVariant3d
      : localVariant === specimen.slug || isGlbVehicleVariant(localVariant) || localVariant === "steam-1804"
        ? localVariant
        : specimen.slug;

  // Reset local variant and fallback cleanly when specimen changes
  const [prevSlug, setPrevSlug] = useState(specimen.slug);
  if (prevSlug !== specimen.slug) {
    setPrevSlug(specimen.slug);
    setLocalVariant(specimen.slug);
    setFallback(false);
    setArt(false);
    setSelected(null);
  }

  const setVariant = (next: string) => {
    setLocalVariant(next);
    onVariant3dChange?.(next);
  };

  useEffect(() => {
    onSelectHotspotRef.current = onSelectHotspot;
  }, [onSelectHotspot]);

  // Synchronize external hotspot spotlight request
  useEffect(() => {
    if (!focusedHotspotId) return;
    const found = specimen.hotspots.find((h) => h.id === focusedHotspotId) ?? null;
    if (!found) return;
    selectedRef.current = found;
    const f = requestAnimationFrame(() => setSelected(found));
    return () => cancelAnimationFrame(f);
  }, [focusedHotspotId, specimen.hotspots]);

  const id = localeCode === "id";
  const sky = specimen.archetype === "planet" || specimen.archetype === "constellation";
  const animal = isAnimal(specimen);
  const interactive3d = isInteractive3DSpecimen(specimen);
  const nature3d = isNature3DSpecimen(specimen);
  const isCarSpecimen = specimen.slug === "electric-car" || specimen.slug === "petrol-car";
  const isTrainSpecimen = specimen.slug === "high-speed-train";
  const isRocketSpecimen = specimen.slug === "rocket";
  const activeGlbVehicle =
    (isCarSpecimen && getGlbVehicleEntry(effectiveVariant)) ||
    (isRocketSpecimen && getGlbVehicleEntry("rocket")) ||
    null;

  useEffect(() => {
    animalRef.current = animal;
    isRocketRef.current = isRocketSpecimen;
  }, [animal, isRocketSpecimen]);

  // Trigger Rocket liftoff sequence with synthesized audio
  const triggerLaunch = useCallback(() => {
    if (launchingRef.current) return;
    launchingRef.current = true;
    launchStartedAtRef.current = performance.now();
    setIsLaunching(true);
    playRocketLaunchSound();
    window.setTimeout(() => {
      launchingRef.current = false;
      setIsLaunching(false);
    }, LAUNCH_DURATION_MS);
  }, []);

  useEffect(() => {
    if (launchSignal > 0 && isRocketSpecimen) {
      const f = requestAnimationFrame(() => triggerLaunch());
      return () => cancelAnimationFrame(f);
    }
  }, [launchSignal, isRocketSpecimen, triggerLaunch]);

  const hasArtOption =
    Boolean(specimen.modelConfig.imageUrl) && !specimen.modelConfig.imageUrl?.endsWith(".svg");
  const imageUrl =
    fallback || (art && !quizActive && hasArtOption) ? specimen.modelConfig.imageUrl : undefined;

  const [tilt, setTilt] = useState({ rx: 0, ry: 0, zoom: 1 });
  const dragRef = useRef<{ active: boolean; x: number; y: number; rx: number; ry: number } | null>(null);

  // Quiz state
  const advance = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(advance.current), [quizActive]);
  const [quizSeed, setQuizSeed] = useState(0);
  const [quizStep, setQuizStep] = useState(0);
  const [quizScore, setQuizScore] = useState(0);
  const [quizAnswer, setQuizAnswer] = useState<{ correct: boolean; picked: string; target: string } | null>(null);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const quizOrder = useMemo(() => shuffle(specimen.hotspots), [specimen.hotspots, quizSeed]);
  const quizTarget = quizOrder[quizStep];
  const quizDone = quizActive && quizStep >= quizOrder.length;

  useEffect(() => {
    quizActiveRef.current = quizActive;
    if (animal && quizActive) controlsRef.current?.reset();
  }, [animal, quizActive]);

  useEffect(() => {
    autoRotateRef.current = autoRotate;
    if (controlsRef.current) controlsRef.current.autoRotate = autoRotate && !quizActive;
  }, [autoRotate, quizActive]);

  useEffect(() => {
    pickHandlerRef.current = (hotspot) => {
      if (!quizTarget || quizAnswer) return;
      const correct = hotspot.id === quizTarget.id;
      if (correct) setQuizScore((v) => v + 1);
      setQuizAnswer({ correct, picked: hotspot.label, target: quizTarget.label });
      advance.current = window.setTimeout(() => {
        setQuizAnswer(null);
        setQuizStep((v) => v + 1);
      }, correct ? 1100 : 2100);
    };
  });

  useEffect(() => {
    if (sky || animal || !imageUrl || !autoRotate || quizActive) return;
    let raf = 0;
    const start = performance.now();
    const loop = (now: number) => {
      raf = window.requestAnimationFrame(loop);
      if (dragRef.current?.active) return;
      const t = (now - start) * 0.001;
      setTilt((prev) => ({
        ...prev,
        ry: Math.sin(t * 0.75) * 11,
        rx: Math.cos(t * 0.55) * 4,
      }));
    };
    raf = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(raf);
  }, [imageUrl, autoRotate, quizActive, sky, animal]);

  // =====================================================================
  // PERSISTENT WEBGL ENGINE SETUP (runs ONCE — never destroyed on swap!)
  // =====================================================================
  useEffect(() => {
    if (imageUrl) return;
    const container = mountRef.current;
    if (!container) return;

    const quality = detectDeviceQuality();
    qualityRef.current = quality;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: quality.antialias,
        alpha: true,
        powerPreference: quality.tier === "low" ? "low-power" : "default",
      });
    } catch {
      const frame = requestAnimationFrame(() => setFallback(true));
      return () => cancelAnimationFrame(frame);
    }
    renderer.setPixelRatio(quality.dpr);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    renderer.shadowMap.enabled = false;
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    const scene = new THREE.Scene();
    scene.environment = getProceduralStudioEnvironment(renderer);
    sceneRef.current = scene;

    const glbLoader = new UnifiedGlbLoader(renderer, quality.tier);
    glbLoaderRef.current = glbLoader;

    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100);
    camera.position.set(0, 0.9, 5.8);
    cameraRef.current = camera;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.minDistance = 2.9;
    controls.maxDistance = 11.5;
    controls.autoRotate = autoRotateRef.current && !quizActiveRef.current;
    controls.autoRotateSpeed = 0.55;
    controlsRef.current = controls;

    // Balanced three-point lighting paired with PMREM HDRI environment
    const ambient = new THREE.AmbientLight(0xffffff, 0.5);
    const hemi = new THREE.HemisphereLight(0xfffaf0, 0x3b4a5e, 0.95);
    const key = new THREE.DirectionalLight(0xfff6ea, 2.4);
    key.position.set(4.8, 6.4, 6.2);
    const rim = new THREE.DirectionalLight(0xa8d0ff, 1.15);
    rim.position.set(-4.5, 2.8, -5.2);
    scene.add(ambient, hemi, key, rim);
    ambientLightRef.current = ambient;
    hemiLightRef.current = hemi;
    keyLightRef.current = key;
    rimLightRef.current = rim;

    const resize = () => {
      const w = Math.max(1, container.clientWidth);
      const h = Math.max(1, container.clientHeight);
      camera.aspect = w / h;
      camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(Math.PI / 10) / Math.min(1, camera.aspect * 0.94)));
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(container);

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let downPos = { x: 0, y: 0 };

    const onPointerDown = (e: PointerEvent) => {
      downPos = { x: e.clientX, y: e.clientY };
    };
    const onPointerUp = (e: PointerEvent) => {
      if (Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y) > 6) return;
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const sprites = markersRef.current.map((m) => m.sprite).filter((sprite) => sprite.visible);
      const hits = raycaster.intersectObjects(sprites, false);
      if (hits.length) {
        const match = markersRef.current.find((m) => m.sprite === hits[0].object);
        if (match) {
          if (quizActiveRef.current) {
            pickHandlerRef.current(match.hotspot);
          } else {
            const next = selectedRef.current?.id === match.hotspot.id ? null : match.hotspot;
            selectedRef.current = next;
            setSelected(next);
            onSelectHotspotRef.current?.(next);
          }
          return;
        }
      }
      if (!quizActiveRef.current) {
        selectedRef.current = null;
        setSelected(null);
        onSelectHotspotRef.current?.(null);
      }
    };

    renderer.domElement.addEventListener("pointerdown", onPointerDown);
    renderer.domElement.addEventListener("pointerup", onPointerUp);

    let raf = 0;
    let lastTime = performance.now();
    let lastRenderTime = 0;
    const minFrameMs = 1000 / Math.max(24, quality.maxFps);
    const startTime = lastTime;
    const projected = new THREE.Vector3();
    const camDir = new THREE.Vector3();
    const markerWorld = new THREE.Vector3();
    const centerWorld = new THREE.Vector3();
    let hidden = typeof document !== "undefined" ? document.hidden : false;
    let inView = true;

    const io =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            (entries) => {
              inView = entries[0]?.isIntersecting ?? true;
              if (inView && !hidden && !raf) tick();
            },
            { threshold: 0.05 },
          )
        : null;
    io?.observe(container);

    const tick = () => {
      if (hidden || !inView) {
        raf = 0;
        return;
      }
      raf = window.requestAnimationFrame(tick);
      if (container.parentElement?.querySelector("dialog[open]")) return;

      const now = performance.now();
      if (now - lastRenderTime < minFrameMs * 0.92) return;
      lastRenderTime = now;

      const dt = Math.min(0.05, (now - lastTime) * 0.001);
      lastTime = now;
      const elapsed = (now - startTime) * 0.001;

      const launching = launchingRef.current;
      const launchProgress = launching
        ? Math.min(1, (now - launchStartedAtRef.current) / LAUNCH_DURATION_MS)
        : 0;

      envRef.current?.update(elapsed, dt, { launching, launchProgress });
      updateModelRef.current?.(elapsed, dt, launching || (autoRotateRef.current && !quizActiveRef.current));

      // Active GLB mixer animation
      activeCachedGlbRef.current?.mixer?.update(dt);

      // Smooth scale-in reveal when a new specimen finishes loading
      const sg = specimenGroupRef.current;
      if (sg) {
        const revealT = Math.min(1, (now - revealStartRef.current) / 360);
        const ease = 1 - Math.pow(1 - revealT, 3);
        const targetScale = 0.92 + 0.08 * ease;
        sg.scale.setScalar(targetScale);

        if (isRocketRef.current) {
          const liftY = launching
            ? Math.sin(launchProgress * Math.PI) * 0.28 + Math.sin(elapsed * 28) * 0.024
            : 0;
          sg.position.y = liftY;
          if (contactShadowRef.current) {
            const mat = contactShadowRef.current.material as THREE.MeshBasicMaterial;
            mat.opacity = launching ? Math.max(0.08, 1 - launchProgress * 1.6) : 1;
          }
        }
      }

      // Spin car wheels gently along their detected local axle
      const wheels = wheelNodesRef.current;
      if (wheels.axis && wheels.nodes.length) {
        const deltaAngle = dt * 3.8 * wheels.dir;
        for (const w of wheels.nodes) {
          w.rotation[wheels.axis] += deltaAngle;
        }
      }

      controls.autoRotate =
        autoRotateRef.current && !quizActiveRef.current && !selectedRef.current && !launching;
      controls.update();

      // Facing occlusion for hotspots (fade markers rotated behind the object)
      const isAnimalMode = animalRef.current;
      if (sg && markersRef.current.length) {
        if (isAnimalMode) {
          const facing = camera.position.z / camera.position.length();
          const opacity = THREE.MathUtils.smoothstep(facing, 0.12, 0.45);
          for (const { sprite } of markersRef.current) {
            sprite.visible = opacity > 0;
            sprite.material.opacity = opacity;
          }
          if (!opacity && selectedRef.current) {
            selectedRef.current = null;
            setSelected(null);
          }
        } else {
          sg.getWorldPosition(centerWorld);
          camDir.copy(camera.position).sub(centerWorld).normalize();
          for (const { sprite } of markersRef.current) {
            sprite.getWorldPosition(markerWorld);
            const normal = markerWorld.sub(centerWorld);
            if (normal.lengthSq() > 0.001) {
              normal.normalize();
              const dot = normal.dot(camDir);
              const op = THREE.MathUtils.clamp(THREE.MathUtils.smoothstep(dot, -0.35, 0.25), 0.28, 1);
              sprite.material.opacity = op;
              sprite.visible = true;
            }
          }
        }
      }

      renderer.render(scene, camera);

      // Update projected HTML callout with viewport clamping so it never clips!
      const sel = selectedRef.current;
      const callout = calloutRef.current;
      if (sel && callout && sg) {
        const marker = markersRef.current.find((m) => m.hotspot.id === sel.id);
        if (marker) {
          marker.sprite.getWorldPosition(projected);
          projected.project(camera);
          const cw = container.clientWidth;
          const ch = container.clientHeight;
          const rawX = (projected.x * 0.5 + 0.5) * cw;
          const rawY = (-projected.y * 0.5 + 0.5) * ch;
          const x = THREE.MathUtils.clamp(rawX, 24, cw - 24);
          const y = THREE.MathUtils.clamp(rawY, 64, ch - 84);
          callout.style.transform = `translate3d(${Math.round(x)}px, ${Math.round(y)}px, 0)`;
          callout.dataset.side = projected.x > 0 ? "left" : "right";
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
      window.cancelAnimationFrame(raf);
      document.removeEventListener("visibilitychange", onVisibility);
      io?.disconnect();
      ro.disconnect();
      renderer.domElement.removeEventListener("pointerdown", onPointerDown);
      renderer.domElement.removeEventListener("pointerup", onPointerUp);
      controls.dispose();

      // Cleanup active dynamic content
      updateModelRef.current = null;
      disposeModelRef.current?.();
      disposeModelRef.current = null;
      if (activeCachedGlbRef.current) {
        glbLoader.release(activeCachedGlbRef.current);
        activeCachedGlbRef.current = null;
      }
      if (specimenGroupRef.current) {
        specimenGroupRef.current.removeFromParent();
        disposeObject(specimenGroupRef.current);
        specimenGroupRef.current = null;
      }
      if (markerGroupRef.current) {
        markerGroupRef.current.removeFromParent();
        disposeObject(markerGroupRef.current);
        markerGroupRef.current = null;
      }
      if (contactShadowRef.current) {
        contactShadowRef.current.removeFromParent();
        disposeObject(contactShadowRef.current);
        contactShadowRef.current = null;
      }
      envRef.current?.dispose();
      envRef.current = null;

      glbLoader.dispose();
      glbLoaderRef.current = null;
      disposeEnvironments(renderer);
      renderer.dispose();
      renderer.domElement.remove();
      rendererRef.current = null;
      sceneRef.current = null;
      cameraRef.current = null;
      controlsRef.current = null;
    };
  }, [imageUrl]);

  // =====================================================================
  // SPECIMEN / VARIANT / ENVIRONMENT SWAP (keeps WebGL context alive!)
  // =====================================================================
  useEffect(() => {
    if (imageUrl) return;
    const scene = sceneRef.current;
    const renderer = rendererRef.current;
    const camera = cameraRef.current;
    const controls = controlsRef.current;
    const quality = qualityRef.current;
    const glbLoader = glbLoaderRef.current;
    if (!scene || !renderer || !camera || !controls || !quality || !glbLoader) return;

    // 1. Detach & clean up previous specimen (keep cached GLBs alive in LRU!)
    updateModelRef.current = null;
    disposeModelRef.current?.();
    disposeModelRef.current = null;
    wheelNodesRef.current = { nodes: [], axis: null, dir: 1 };

    if (activeCachedGlbRef.current) {
      glbLoader.release(activeCachedGlbRef.current);
      activeCachedGlbRef.current = null;
    } else if (specimenGroupRef.current) {
      scene.remove(specimenGroupRef.current);
      disposeObject(specimenGroupRef.current);
    }
    specimenGroupRef.current = null;

    if (markerGroupRef.current) {
      scene.remove(markerGroupRef.current);
      disposeObject(markerGroupRef.current);
      markerGroupRef.current = null;
    }
    if (contactShadowRef.current) {
      scene.remove(contactShadowRef.current);
      disposeObject(contactShadowRef.current);
      contactShadowRef.current = null;
    }
    markersRef.current = [];
    selectedRef.current = null;

    // 2. Swap contextual environment
    envRef.current?.dispose();
    const env = buildContextualEnvironment(specimen, quality.tier, effectiveVariant);
    envRef.current = env;
    scene.add(env.group);

    // 3. Tune lighting + load HDRI environment asynchronously
    const mood = inferMood(specimen, effectiveVariant);
    const envReq = ++envMoodRequestRef.current;
    const envIntensity = getMoodEnvIntensity(mood);
    if (keyLightRef.current && hemiLightRef.current && ambientLightRef.current && rimLightRef.current) {
      const isVintage = effectiveVariant === "benz-1886";
      ambientLightRef.current.intensity = animal ? 1.1 : sky ? 0.25 : 0.45;
      hemiLightRef.current.intensity = animal ? 1.2 : sky ? 0.35 : 0.9;
      keyLightRef.current.color.set(isVintage ? "#ffebd2" : "#fff7ee");
      keyLightRef.current.intensity = sky ? 2.8 : mood === "night" ? 1.6 : 2.35;
      keyLightRef.current.position.set(sky ? -8 : 4.8, 6.4, 6.2);
      rimLightRef.current.color.set(
        effectiveVariant === "electric-car" ? "#b7c9ff" : isVintage ? "#ffd8a8" : "#a8d0ff",
      );
      rimLightRef.current.intensity = sky ? 1.1 : 1.2;
    }
    controls.autoRotateSpeed = animal ? 0.28 : isRocketSpecimen ? 0.32 : 0.52;
    controls.maxPolarAngle = animal ? Math.PI * 0.83 : isCarSpecimen || isRocketSpecimen ? Math.PI * 0.51 : Math.PI * 0.95;

    void loadHdriEnvironment(renderer, mood, quality.tier).then((tex) => {
      if (envMoodRequestRef.current !== envReq || !sceneRef.current) return;
      sceneRef.current.environment = tex;
      if ("environmentIntensity" in sceneRef.current) {
        (sceneRef.current as THREE.Scene & { environmentIntensity: number }).environmentIntensity = envIntensity;
      }
    });

    // Update sky UI state via rAF to avoid synchronous setState in effect
    const uiFrame = requestAnimationFrame(() => {
      setEnvSkyBg(env.skyBg);
      setEnvDark(env.isDarkStage);
      setWireframe(false);
    });

    // 4. Prefetch sibling car era GLBs for instant switching
    if (isCarSpecimen) {
      for (const v of CAR_EVOLUTION_VARIANTS) {
        if (v !== effectiveVariant) {
          const entry = getGlbVehicleEntry(v);
          if (entry) glbLoader.prefetch(entry.url);
        }
      }
    }

    // 5. Load model (GLB Vehicle -> Animal GLB -> Interactive Procedural -> Nature -> Fallback)
    let cancelled = false;
    const glbEntry =
      (isCarSpecimen && getGlbVehicleEntry(effectiveVariant)) ||
      (isRocketSpecimen && getGlbVehicleEntry("rocket")) ||
      null;

    if (glbEntry) {
      camera.position.set(...glbEntry.cameraPos);
      controls.target.set(...glbEntry.cameraTarget);
      controls.update();
    } else {
      camera.position.set(0, interactive3d ? 1.1 : 0.9, interactive3d ? 5.8 : 6.4);
      controls.target.set(0, 0, 0);
      controls.update();
    }

    const needsLoader = Boolean(glbEntry || animal);
    const loadingFrame = requestAnimationFrame(() => {
      if (cancelled) return;
      if (needsLoader && !(glbEntry && glbLoader.hasCached(glbEntry.key))) {
        setLoading(true);
        setLoadProgress(0.08);
      } else {
        setLoading(false);
        setLoadProgress(1);
      }
      setSourceCredit(glbEntry?.sourceLabel ?? null);
    });

    const mountHotspots = (
      parent: THREE.Group,
      spots: Array<[number, number, number] | undefined>,
    ) => {
      const mGroup = new THREE.Group();
      mGroup.name = "hotspot-markers";
      parent.add(mGroup);
      markerGroupRef.current = mGroup;

      specimen.hotspots.forEach((hotspot, index) => {
        const sprite = new THREE.Sprite(
          new THREE.SpriteMaterial({
            map: dotTexture(hotspot.color),
            transparent: true,
            depthWrite: false,
            depthTest: false,
            sizeAttenuation: false,
          }),
        );
        const posArr = spots[index] ?? hotspot.position;
        const localPos = new THREE.Vector3(...posArr);
        sprite.position.copy(localPos);
        sprite.scale.setScalar(animal ? 0.041 : 0.048);
        sprite.renderOrder = 20;
        mGroup.add(sprite);
        markersRef.current.push({ hotspot, sprite, localPos });
      });
    };

    type NonGlbResult = {
      group: THREE.Group;
      spots: Array<[number, number, number] | undefined>;
      update?: (t: number, dt: number, moving: boolean) => void;
      dispose?: () => void;
    };

    const loadNonGlb = (): Promise<NonGlbResult> => {
      if (animal) return animalModel(specimen) as Promise<NonGlbResult>;
      if (interactive3d) {
        const built = buildInteractive3DModel(specimen, effectiveVariant);
        if (built) return Promise.resolve(built);
      }
      if (nature3d) {
        const n = buildNature3DModel(specimen);
        return Promise.resolve({
          group: n.group,
          spots: [],
          update: n.update ? (t: number, dt: number) => n.update!(t, dt) : undefined,
          dispose: n.dispose,
        });
      }
      return Promise.resolve({ group: buildProceduralSpecimen(specimen), spots: [] });
    };

    const loadPromise: Promise<void> = glbEntry
      ? glbLoader
          .load(
            glbEntry.url,
            {
              targetSpan: glbEntry.targetSpan,
              groundY: glbEntry.groundY,
              modelRotation: glbEntry.modelRotation,
              pivotRotationY: glbEntry.pivotRotationY,
              envMapIntensity: glbEntry.envMapIntensity,
            },
            (ratio) => {
              if (!cancelled) setLoadProgress(ratio);
            },
            glbEntry.key,
          )
          .then((asset) => {
            if (cancelled) return;
            activeCachedGlbRef.current = asset;
            specimenGroupRef.current = asset.pivot;
            revealStartRef.current = performance.now();
            scene.add(asset.pivot);

            wheelNodesRef.current = {
              nodes: asset.wheelNodes,
              axis: glbEntry.wheelSpinAxis,
              dir: glbEntry.wheelSpinDir,
            };

            // Add baked contact shadow right under tires / rocket base
            const shadow = createContactShadow({
              width: asset.footprint.x * (isRocketSpecimen ? 1.85 : 1.05),
              depth: asset.footprint.z * (isRocketSpecimen ? 1.85 : 1.05),
              groundY: glbEntry.groundY,
              opacity: isRocketSpecimen ? 0.48 : 0.52,
            });
            contactShadowRef.current = shadow;
            scene.add(shadow);

            const spots = specimen.hotspots.map((h) => glbEntry.hotspotPositions[h.id] ?? h.position);
            mountHotspots(asset.pivot, spots);
            setLoading(false);
            setLoadProgress(1);
          })
      : loadNonGlb().then(({ group, spots, update, dispose }) => {
          if (cancelled) {
            disposeObject(group);
            dispose?.();
            return;
          }
          specimenGroupRef.current = group;
          updateModelRef.current = update ?? null;
          disposeModelRef.current = dispose ?? null;
          revealStartRef.current = performance.now();
          scene.add(group);
          mountHotspots(group, spots);
          setLoading(false);
          setLoadProgress(1);
        });

    loadPromise.catch(() => {
      if (!cancelled) {
        setLoading(false);
        setFallback(true);
      }
    });

    return () => {
      cancelled = true;
      cancelAnimationFrame(uiFrame);
      cancelAnimationFrame(loadingFrame);
    };
  }, [specimen, effectiveVariant, imageUrl, animal, sky, interactive3d, nature3d, isCarSpecimen, isRocketSpecimen]);

  useEffect(() => {
    specimenGroupRef.current?.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        const mats = Array.isArray(child.material) ? child.material : [child.material];
        for (const m of mats) {
          if ("wireframe" in m) m.wireframe = wireframe;
        }
      }
    });
  }, [wireframe]);

  const attachCallout = useCallback((node: HTMLDivElement | null) => {
    calloutRef.current = node;
  }, []);

  const zoom = (delta: number) => {
    if (imageUrl) {
      setTilt((prev) => ({
        ...prev,
        zoom: THREE.MathUtils.clamp(prev.zoom + (delta < 0 ? 0.18 : -0.18), 0.8, 1.75),
      }));
      return;
    }
    const camera = cameraRef.current;
    const controls = controlsRef.current;
    if (!camera || !controls) return;
    const dir = camera.position.clone().sub(controls.target);
    const nextDist = THREE.MathUtils.clamp(dir.length() + delta, 2.9, 11.5);
    dir.setLength(nextDist);
    camera.position.copy(controls.target).add(dir);
  };

  const resetView = () => {
    if (imageUrl) {
      setTilt({ rx: 0, ry: 0, zoom: 1 });
      setSelected(null);
      return;
    }
    if (activeGlbVehicle) {
      cameraRef.current?.position.set(...activeGlbVehicle.cameraPos);
      controlsRef.current?.target.set(...activeGlbVehicle.cameraTarget);
    } else {
      cameraRef.current?.position.set(0, interactive3d ? 1.1 : 0.9, interactive3d ? 5.8 : 6.4);
      controlsRef.current?.target.set(0, 0, 0);
    }
    setWireframe(false);
    selectedRef.current = null;
    setSelected(null);
  };

  const isDark = envDark || sky || (Boolean(specimen.modelConfig.darkStage) && !imageUrl);

  return (
    <section
      ref={shellRef}
      className={`viewer-shell ${isDark ? "dark-stage" : ""} ${isLaunching ? "is-rocket-launching" : ""}`}
      style={envSkyBg && !imageUrl ? { background: envSkyBg } : undefined}
      aria-label={specimen.name}
    >
      <div className="viewer-glow" style={{ "--organ-accent": specimen.accentColor } as React.CSSProperties} />
      {imageUrl ? (
        <div
          className={`studio-3d-stage ${sky ? "sky-art" : ""}`}
          onPointerDown={(e) => {
            if (sky || (e.target as HTMLElement).closest("button")) return;
            dragRef.current = { active: true, x: e.clientX, y: e.clientY, rx: tilt.rx, ry: tilt.ry };
            (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => {
            const drag = dragRef.current;
            if (!drag?.active) return;
            const dx = e.clientX - drag.x;
            const dy = e.clientY - drag.y;
            setTilt((prev) => ({
              ...prev,
              ry: THREE.MathUtils.clamp(drag.ry + dx * 0.18, -28, 28),
              rx: THREE.MathUtils.clamp(drag.rx - dy * 0.14, -20, 20),
            }));
          }}
          onPointerUp={() => {
            if (dragRef.current) dragRef.current.active = false;
          }}
          onWheel={(e) => {
            e.preventDefault();
            setTilt((prev) => ({
              ...prev,
              zoom: THREE.MathUtils.clamp(prev.zoom - e.deltaY * 0.001, 0.8, 1.75),
            }));
          }}
        >
          {!sky && <div className="studio-plinth" aria-hidden />}
          <div
            className="studio-specimen-rig studio-specimen-blend"
            style={{
              transform: `perspective(1100px) rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg) scale(${tilt.zoom.toFixed(3)})`,
            }}
          >
            <img
              src={imageUrl}
              alt={specimen.name}
              className="studio-specimen-img"
              decoding="async"
              draggable={false}
            />
          </div>
          <div
            className="studio-specimen-rig studio-hotspot-layer"
            hidden={sky && !fallback}
            style={{
              transform: `perspective(1100px) rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg) scale(${tilt.zoom.toFixed(3)})`,
            }}
          >
            {specimen.hotspots.map((hotspot) => {
              const leftPct = THREE.MathUtils.clamp(50 + hotspot.position[0] * 26, 16, 84);
              const topPct = THREE.MathUtils.clamp(48 - hotspot.position[1] * 26, 16, 82);
              const isSelected = selected?.id === hotspot.id;
              return (
                <button
                  key={hotspot.id}
                  type="button"
                  className={`studio-hotspot-dot ${isSelected ? "active" : ""}`}
                  style={{
                    left: `${leftPct}%`,
                    top: `${topPct}%`,
                    "--hotspot-color": hotspot.color,
                  } as React.CSSProperties}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (quizActive) {
                      pickHandlerRef.current(hotspot);
                    } else {
                      setSelected(isSelected ? null : hotspot);
                    }
                  }}
                  aria-label={hotspot.label}
                  title={quizActive ? ui.quizHint : hotspot.label}
                >
                  <i />
                </button>
              );
            })}
            {selected && !quizActive && (() => {
              const leftPct = THREE.MathUtils.clamp(50 + selected.position[0] * 26, 16, 84);
              const topPct = THREE.MathUtils.clamp(48 - selected.position[1] * 26, 16, 82);
              const side = leftPct > 52 ? "left" : "right";
              return (
                <div
                  className="hotspot-callout studio-anchored-callout"
                  data-side={side}
                  style={{
                    left: `${leftPct}%`,
                    top: `${topPct}%`,
                    "--hotspot-color": selected.color,
                  } as React.CSSProperties}
                  onPointerDown={(e) => e.stopPropagation()}
                >
                  <div className="callout-body">
                    <button
                      className="callout-close"
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelected(null);
                      }}
                      aria-label={ui.closeCallout}
                    >
                      <X size={13} />
                    </button>
                    <b>{selected.label}</b>
                    <small>{selected.detail}</small>
                  </div>
                </div>
              );
            })()}
          </div>
        </div>
      ) : (
        <div ref={mountRef} className="three-mount" />
      )}

      {animal && !quizActive && <AnimalBook specimen={specimen} id={id} />}

      {loading && !imageUrl && (
        <div className="model-loading glb-loading-pill" role="status" aria-live="polite">
          <span>{id ? "Menyiapkan model 3D…" : "Loading 3D model…"}</span>
          <div className="glb-loading-bar" aria-hidden>
            <i style={{ width: `${Math.round(Math.max(10, loadProgress * 100))}%` }} />
          </div>
        </div>
      )}

      {/* Interactive 3D Car Evolution Switcher (1886 / Petrol / Electric EV) */}
      {isCarSpecimen && !quizActive && !imageUrl && (
        <div className="viewer-era-switcher" role="group" aria-label={id ? "Evolusi mobil" : "Car evolution"}>
          <button
            type="button"
            className={effectiveVariant === "benz-1886" ? "active" : ""}
            onClick={() => setVariant("benz-1886")}
          >
            🕰️ {ui.carEra1886}
          </button>
          <button
            type="button"
            className={effectiveVariant === "petrol-car" ? "active" : ""}
            onClick={() => setVariant("petrol-car")}
          >
            ⛽ {ui.carEraPetrol}
          </button>
          <button
            type="button"
            className={effectiveVariant === "electric-car" ? "active" : ""}
            onClick={() => setVariant("electric-car")}
          >
            ⚡ {ui.carEraEv}
          </button>
        </div>
      )}

      {/* Interactive 3D Train Era Switcher (1804 Steam / Bullet Train) */}
      {isTrainSpecimen && !quizActive && !imageUrl && (
        <div className="viewer-era-switcher" role="group" aria-label={id ? "Evolusi kereta" : "Train evolution"}>
          <button
            type="button"
            className={effectiveVariant === "steam-1804" ? "active" : ""}
            onClick={() => setVariant("steam-1804")}
          >
            🚂 {ui.trainEraSteam}
          </button>
          <button
            type="button"
            className={effectiveVariant === "high-speed-train" ? "active" : ""}
            onClick={() => setVariant("high-speed-train")}
          >
            🚄 {ui.trainEraBullet}
          </button>
        </div>
      )}

      {/* Interactive Rocket Liftoff Button */}
      {isRocketSpecimen && !quizActive && !imageUrl && (
        <button
          type="button"
          className={`viewer-launch-btn ${isLaunching ? "is-launching" : ""}`}
          onClick={triggerLaunch}
        >
          <Rocket size={16} aria-hidden />
          <span>{isLaunching ? ui.launchingRocketBtn : ui.launchRocketBtn}</span>
        </button>
      )}

      {hasArtOption && !quizActive && !fallback && (
        <div className="view-mode">
          {onShowSystem && <button type="button" onClick={onShowSystem}>{id ? "Tata Surya" : "Solar System"}</button>}
          <button type="button" aria-pressed={!art} onClick={() => { setArt(false); resetView(); }}>
            🧊 {specimen.archetype === "constellation" ? (id ? "Peta bintang" : "Star map") : ui.view3dWorld}
          </button>
          <button type="button" aria-pressed={art} onClick={() => { setArt(true); resetView(); }}>
            🖼️ {ui.viewIllustration}
          </button>
        </div>
      )}

      <div className="viewer-tools" aria-label={id ? "Alat tampilan" : "Viewer tools"}>
        <button type="button" hidden={!!imageUrl && (sky || animal)} aria-label={ui.rotate} className={`tool-button ${autoRotate ? "active" : ""}`} onClick={() => onAutoRotate(!autoRotate)}>
          <RotateCcw size={18} strokeWidth={1.7} />
          <span>{ui.rotate}</span>
        </button>
        <button type="button" aria-label={ui.zoom} className="tool-button" onClick={() => zoom(-0.9)}>
          <Search size={18} strokeWidth={1.7} />
          <span>{ui.zoom}</span>
        </button>
        <button type="button" aria-label={ui.mesh} disabled={loading && !imageUrl} hidden={!!imageUrl} className={`tool-button ${wireframe ? "active" : ""}`} onClick={() => setWireframe((v) => !v)}>
          <Layers3 size={18} strokeWidth={1.7} />
          <span>{ui.mesh}</span>
        </button>
        <button type="button" aria-label={ui.reset} className="tool-button" onClick={resetView}>
          <RotateCcw size={18} strokeWidth={1.7} />
          <span>{ui.reset}</span>
        </button>
      </div>

      {!quizActive && !sky && !animal && (
        <aside className="tip-note">
          <span><Sparkles size={15} /> {ui.tip}</span>
          <p>{ui.tipDrag}<br />{ui.tipScroll}<br />{ui.tipClick}</p>
        </aside>
      )}

      {!imageUrl && selected && !quizActive && (
        <div className="hotspot-callout viewer-hotspot-callout" ref={attachCallout} data-side="right">
          <div className="callout-body" style={{ "--hotspot-color": selected.color } as React.CSSProperties}>
            <button
              className="callout-close"
              type="button"
              onClick={() => {
                selectedRef.current = null;
                setSelected(null);
                onSelectHotspotRef.current?.(null);
              }}
              aria-label={ui.closeCallout}
            >
              <X size={13} />
            </button>
            <b>{selected.label}</b>
            <small>{selected.detail}</small>
          </div>
        </div>
      )}

      {quizActive && !quizDone && quizTarget && (
        <div className="quiz-bar" role="status" aria-live="polite">
          <div className="quiz-prompt">
            <em>{ui.findStructure}</em>
            <strong>{quizTarget.label}</strong>
          </div>
          <div className="quiz-meta">
            <span className="quiz-progress">{quizStep + 1} / {quizOrder.length}</span>
            <small>{ui.quizHint}</small>
          </div>
          <button type="button" onClick={onQuizExit} aria-label={ui.exitQuiz}><X size={16} /></button>
        </div>
      )}

      {quizActive && quizAnswer && (
        <div className={`quiz-answer ${quizAnswer.correct ? "ok" : "no"}`} role="status" aria-live="assertive">
          <span className="quiz-answer-icon">{quizAnswer.correct ? <Check size={20} /> : <X size={20} />}</span>
          <div>
            <strong>{quizAnswer.correct ? ui.correct : ui.notQuite}</strong>
            <span>{quizAnswer.correct ? quizAnswer.target : `${ui.pickedPrefix} ${quizAnswer.picked} — ${ui.targetPrefix}: ${quizAnswer.target}`}</span>
          </div>
        </div>
      )}

      {quizDone && (
        <div className="quiz-summary" role="dialog" aria-modal="true">
          <span className="modal-icon">{quizScore === quizOrder.length ? "★" : "✓"}</span>
          <h2>{ui.quizComplete}</h2>
          <p>{ui.quizScorePrefix} {quizScore} {ui.quizScoreOf} {quizOrder.length}</p>
          <div className="quiz-summary-actions">
            <button
              type="button"
              className="lesson-button"
              onClick={() => {
                setQuizStep(0);
                setQuizScore(0);
                setQuizAnswer(null);
                setQuizSeed((v) => v + 1);
              }}
            >
              {ui.tryAgain}
            </button>
            <button type="button" onClick={onQuizExit}>{ui.exitQuiz}</button>
          </div>
        </div>
      )}

      {!quizActive && (!imageUrl || (!sky && !animal)) && (
        <button className="auto-rotate" type="button" onClick={() => onAutoRotate(!autoRotate)} aria-pressed={autoRotate}>
          <RotateCcw size={14} /> {ui.autoRotate}
          <span className={`switch ${autoRotate ? "on" : ""}`}><i /></span>
        </button>
      )}

      <div className="view-caption">
        <span>{imageUrl && (sky || animal) ? (id ? "Ilustrasi" : "Illustration") : ui.caption}</span>
        <strong>
          {!imageUrl && sourceCredit
            ? sourceCredit
            : !imageUrl && effectiveVariant === "steam-1804" && isTrainSpecimen
              ? "Steam Locomotive · 1804"
              : specimen.scientificName}
        </strong>
      </div>
    </section>
  );
}
