"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Apple,
  ArrowLeft,
  ArrowRight,
  Compass,
  Feather,
  Fish,
  Heart,
  List,
  Moon,
  Music,
  Orbit,
  PawPrint,
  Rocket,
  Search,
  Shuffle,
  Sparkles,
  Sprout,
  Stars,
  Sun,
  Volume2,
  VolumeX,
  Waves,
  Wheat,
  X,
} from "lucide-react";
import type { RealmOverview } from "@/db/queries";
import {
  getAudioUnlockedServerSnapshot,
  getSoundEnabledServerSnapshot,
  isAudioUnlocked,
  isSoundEnabled,
  playBackToCoverSound,
  playButtonPopSound,
  playCtaHoverSound,
  playOpenWindowSound,
  setSoundEnabled as persistSoundEnabled,
  startCoverMusic,
  stopCoverMusic,
  subscribeSoundEnabled,
  unlockAudioContext,
} from "@/utils/soundEffects";
import "./hub.css";
import { type LocaleConfig } from "../i18n/config";
import {
  getWorldUi,
  localizeGroup,
  localizeRealm,
  localizeSpecimenName,
  localizeSubGroup,
  resolveWorldLang,
  SPECIMEN_ID,
  SUBGROUP_ID,
} from "../i18n/worlds";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import {
  closeDirectory,
  openDirectory as openDirectoryAction,
  setDirectoryQuery as setDirectoryQueryAction,
  setDirectorySubGroup as setDirectorySubGroupAction,
  setHubGroup,
  setHubQuery,
} from "../store/slices/hubSlice";

const REALM_ICONS: Record<string, typeof Heart> = {
  Heart,
  Wheat,
  Sprout,
  Apple,
  Rocket,
  Orbit,
  Sparkles,
  Feather,
  PawPrint,
  Fish,
  Waves,
  Moon,
  Stars,
};

/** Bright, cheerful storybook palette overrides so every category feels joyful and kid-friendly. */
const REALM_KID_THEME: Record<string, { accent: string; soft: string; glow: string }> = {
  anatomy: { accent: "#ef5b5b", soft: "#fff0f0", glow: "#ffd6d6" },
  seeds: { accent: "#e59a16", soft: "#fff8e1", glow: "#ffe8a3" },
  plants: { accent: "#22a06b", soft: "#eafaf2", glow: "#b7efd4" },
  planets: { accent: "#4c6ef5", soft: "#eef2ff", glow: "#c9d7ff" },
  astrology: { accent: "#7c52d9", soft: "#f4efff", glow: "#dcd0ff" },
  animals: { accent: "#f07138", soft: "#fff2eb", glow: "#ffd5c2" },
  "ground-animals": { accent: "#d97706", soft: "#fff6e5", glow: "#fde2ad" },
  "sea-animals": { accent: "#0ea5e9", soft: "#e8f7ff", glow: "#bae6fd" },
  "sea-life": { accent: "#0d9488", soft: "#e6fbf8", glow: "#b2f0e8" },
  "night-animals": { accent: "#6366f1", soft: "#eef0ff", glow: "#cfd3ff" },
  "night-life": { accent: "#0f766e", soft: "#e6faf7", glow: "#b3efe7" },
  fruits: { accent: "#e11d48", soft: "#fff1f2", glow: "#fecdd3" },
  vehicles: { accent: "#7c3aed", soft: "#f5f3ff", glow: "#ddd6fe" },
};

/** Verified transparent cutout illustration collages for each category card. */
const REALM_COLLAGE: Record<string, { images: string[] }> = {
  anatomy: {
    images: [
      "/assets/hub-cutouts/anatomy-heart.webp",
      "/assets/hub-cutouts/anatomy-brain.webp",
      "/assets/hub-cutouts/anatomy-lungs.webp",
      "/assets/hub-cutouts/anatomy-eyeball.webp",
    ],
  },
  seeds: {
    images: [
      "/seeds/sunflower/hero.webp",
      "/seeds/maize/hero.webp",
      "/seeds/pea/hero.webp",
      "/seeds/bean/hero.webp",
    ],
  },
  plants: {
    images: [
      "/assets/hub-cutouts/plants-angiosperm-flower.webp",
      "/assets/hub-cutouts/plants-leaf-section.webp",
      "/assets/hub-cutouts/plants-fern-frond.webp",
      "/assets/hub-cutouts/plants-pine-cone.webp",
    ],
  },
  planets: {
    images: [
      "/assets/hub-cutouts/planets-earth.webp",
      "/assets/hub-cutouts/planets-jupiter.webp",
      "/assets/hub-cutouts/planets-mars.webp",
      "/assets/hub-cutouts/planets-neptune.webp",
    ],
  },
  astrology: {
    images: [
      "/assets/hub-cutouts/astrology-cassiopeia.webp",
      "/assets/hub-cutouts/astrology-leo.webp",
      "/assets/hub-cutouts/astrology-aries.webp",
      "/assets/hub-cutouts/astrology-gemini.webp",
    ],
  },
  animals: {
    images: [
      "/assets/hub-cutouts/animals-emperor-penguin.webp",
      "/assets/hub-cutouts/animals-peregrine-falcon.webp",
      "/assets/hub-cutouts/animals-poison-dart-frog.webp",
      "/assets/hub-cutouts/animals-honeybee.webp",
    ],
  },
  "ground-animals": {
    images: [
      "/assets/hub-cutouts/ground-animals-african-elephant.webp",
      "/assets/hub-cutouts/ground-animals-bengal-tiger.webp",
      "/assets/hub-cutouts/ground-animals-komodo-dragon.webp",
      "/assets/hub-cutouts/ground-animals-sunda-pangolin.webp",
    ],
  },
  "sea-animals": {
    images: [
      "/assets/hub-cutouts/sea-animals-blue-whale.webp",
      "/assets/hub-cutouts/sea-animals-great-white-shark.webp",
      "/assets/hub-cutouts/sea-animals-giant-pacific-octopus.webp",
      "/assets/hub-cutouts/sea-animals-manta-ray.webp",
    ],
  },
  "sea-life": {
    images: [
      "/assets/hub-cutouts/sea-life-coral-reef.webp",
      "/assets/hub-cutouts/sea-life-giant-kelp.webp",
      "/assets/hub-cutouts/sea-life-chambered-nautilus.webp",
      "/assets/hub-cutouts/sea-life-mangrove-roots.webp",
    ],
  },
  "night-animals": {
    images: [
      "/assets/hub-cutouts/night-animals-barn-owl.webp",
      "/assets/hub-cutouts/night-animals-fennec-fox.webp",
      "/assets/hub-cutouts/night-animals-horseshoe-bat.webp",
      "/assets/hub-cutouts/night-animals-philippine-tarsier.webp",
    ],
  },
  "night-life": {
    images: [
      "/assets/hub-cutouts/night-life-aurora-borealis.webp",
      "/assets/hub-cutouts/night-life-queen-of-night.webp",
      "/assets/hub-cutouts/night-life-night-water-lily.webp",
      "/assets/hub-cutouts/night-life-ghost-fungus.webp",
    ],
  },
  fruits: {
    images: [
      "/worlds/fruits/mango.svg",
      "/worlds/fruits/durian.svg",
      "/worlds/fruits/watermelon.svg",
      "/worlds/fruits/strawberry.svg",
    ],
  },
  vehicles: {
    images: [
      "/worlds/vehicles/high-speed-train.svg",
      "/worlds/vehicles/pinisi.svg",
      "/worlds/vehicles/jet-airliner.svg",
      "/worlds/vehicles/rocket.svg",
    ],
  },
};

const GROUPS = ["All Worlds", "Human & Botany", "Transport & Aerospace", "Cosmos", "Land & Wildlife", "Ocean", "Nocturnal"] as const;

interface CoverCloud {
  id: string;
  top: string;
  width: number;
  opacity: number;
  duration: number;
  delay: number;
  flip?: boolean;
}

const COVER_CLOUDS: readonly CoverCloud[] = [
  { id: "cloud-1", top: "6%", width: 220, opacity: 0.42, duration: 74, delay: -8 },
  { id: "cloud-2", top: "17%", width: 170, opacity: 0.34, duration: 58, delay: -31, flip: true },
  { id: "cloud-3", top: "32%", width: 260, opacity: 0.24, duration: 84, delay: -46 },
  { id: "cloud-4", top: "54%", width: 190, opacity: 0.2, duration: 64, delay: -19, flip: true },
];

interface AmbientParticle {
  id: string;
  kind: "firefly" | "star";
  left: string;
  top: string;
  size: number;
  duration: number;
  delay: number;
  driftX: number;
  driftY: number;
  tone: "gold" | "amber" | "starlight" | "aqua";
}

const COVER_AMBIENT_PARTICLES: readonly AmbientParticle[] = [
  { id: "p-01", kind: "star", left: "5%", top: "12%", size: 15, duration: 3.4, delay: -0.6, driftX: 4, driftY: -6, tone: "gold" },
  { id: "p-02", kind: "firefly", left: "11%", top: "24%", size: 7, duration: 5.8, delay: -2.1, driftX: 16, driftY: -22, tone: "amber" },
  { id: "p-03", kind: "star", left: "17%", top: "8%", size: 12, duration: 4.1, delay: -1.3, driftX: -5, driftY: -5, tone: "starlight" },
  { id: "p-04", kind: "firefly", left: "8%", top: "46%", size: 9, duration: 6.4, delay: -3.2, driftX: 14, driftY: -26, tone: "gold" },
  { id: "p-05", kind: "firefly", left: "19%", top: "58%", size: 6, duration: 5.2, delay: -0.9, driftX: -12, driftY: -18, tone: "aqua" },
  { id: "p-06", kind: "star", left: "6%", top: "71%", size: 14, duration: 3.8, delay: -2.5, driftX: 6, driftY: -4, tone: "gold" },
  { id: "p-07", kind: "firefly", left: "14%", top: "86%", size: 8, duration: 6.2, delay: -4.0, driftX: 18, driftY: -20, tone: "aqua" },
  { id: "p-08", kind: "star", left: "21%", top: "92%", size: 11, duration: 4.5, delay: -1.7, driftX: 3, driftY: -6, tone: "starlight" },
  { id: "p-09", kind: "firefly", left: "34%", top: "8%", size: 6, duration: 5.6, delay: -3.0, driftX: 14, driftY: -14, tone: "gold" },
  { id: "p-10", kind: "star", left: "52%", top: "6%", size: 13, duration: 3.6, delay: -0.4, driftX: 0, driftY: -5, tone: "starlight" },
  { id: "p-11", kind: "firefly", left: "67%", top: "10%", size: 7, duration: 6.0, delay: -2.8, driftX: -12, driftY: -16, tone: "amber" },
  { id: "p-12", kind: "star", left: "82%", top: "11%", size: 16, duration: 3.9, delay: -1.1, driftX: -4, driftY: -5, tone: "gold" },
  { id: "p-13", kind: "firefly", left: "89%", top: "26%", size: 8, duration: 5.4, delay: -3.6, driftX: -16, driftY: -22, tone: "amber" },
  { id: "p-14", kind: "star", left: "94%", top: "19%", size: 11, duration: 4.3, delay: -2.0, driftX: -3, driftY: -6, tone: "starlight" },
  { id: "p-15", kind: "firefly", left: "84%", top: "44%", size: 9, duration: 6.6, delay: -0.8, driftX: -18, driftY: -24, tone: "gold" },
  { id: "p-16", kind: "firefly", left: "93%", top: "56%", size: 7, duration: 5.5, delay: -2.9, driftX: -12, driftY: -18, tone: "aqua" },
  { id: "p-17", kind: "star", left: "87%", top: "68%", size: 14, duration: 3.5, delay: -1.5, driftX: -5, driftY: -5, tone: "gold" },
  { id: "p-18", kind: "firefly", left: "91%", top: "82%", size: 8, duration: 6.1, delay: -4.4, driftX: -16, driftY: -20, tone: "aqua" },
  { id: "p-19", kind: "star", left: "79%", top: "90%", size: 12, duration: 4.2, delay: -0.5, driftX: -4, driftY: -4, tone: "starlight" },
  { id: "p-20", kind: "firefly", left: "40%", top: "94%", size: 6, duration: 5.9, delay: -1.9, driftX: 12, driftY: -16, tone: "gold" },
  { id: "p-21", kind: "firefly", left: "62%", top: "93%", size: 7, duration: 6.3, delay: -3.3, driftX: -10, driftY: -18, tone: "aqua" },
  { id: "p-22", kind: "star", left: "15%", top: "39%", size: 10, duration: 4.0, delay: -2.2, driftX: 4, driftY: -6, tone: "starlight" },
];

interface BurstParticle {
  id: number;
  tx: number;
  ty: number;
  rot: number;
  scale: number;
  size: number;
  duration: number;
  delay: number;
  color: string;
  shape: "star4" | "star5" | "sparkle";
}

const BURST_COLORS = ["#ffd43b", "#ffbe0b", "#ff7b29", "#38bdf8", "#34d399", "#fb7185", "#fff3b0"] as const;
const BURST_SHAPES: readonly BurstParticle["shape"][] = ["star4", "star5", "sparkle"];

function createBurstParticles(reducedMotion: boolean): BurstParticle[] {
  if (reducedMotion) {
    return Array.from({ length: 6 }, (_, i) => {
      const angle = (i / 6) * Math.PI * 2 - Math.PI / 2;
      const radius = 24 + (i % 3) * 6;
      return {
        id: i,
        tx: Math.round(Math.cos(angle) * radius),
        ty: Math.round(Math.sin(angle) * radius),
        rot: 0,
        scale: 0.9,
        size: 13 + (i % 2) * 3,
        duration: 260,
        delay: (i % 3) * 15,
        color: i % 2 === 0 ? "#ffd43b" : "#fff3b0",
        shape: "star4",
      };
    });
  }

  const count = 26;
  return Array.from({ length: count }, (_, i) => {
    const baseAngle = (i / count) * Math.PI * 2 - Math.PI / 2;
    const jitter = ((i * 19) % 11 - 5) * 0.04;
    const angle = baseAngle + jitter;
    const radius = 72 + ((i * 37) % 129);
    const upwardBias = Math.sin(angle) < 0 ? 1.15 : 0.85;
    const ty = Math.round(Math.sin(angle) * radius * upwardBias - 24);
    const tx = Math.round(Math.cos(angle) * radius * 1.18);
    const rot = ((i * 53) % 401) - 200;
    const scale = Number((0.75 + ((i * 13) % 7) * 0.1).toFixed(2));
    const size = 12 + (i % 4) * 4;
    const duration = 460 + ((i * 17) % 91);
    const delay = (i % 5) * 15;
    return {
      id: i,
      tx,
      ty,
      rot,
      scale,
      size,
      duration,
      delay,
      color: BURST_COLORS[i % BURST_COLORS.length],
      shape: BURST_SHAPES[i % BURST_SHAPES.length],
    };
  });
}

function BurstShapeSvg({ shape, color, size }: { shape: BurstParticle["shape"]; color: string; size: number }) {
  if (shape === "star5") {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M12 1.8l2.9 6.3 6.9.8-5.1 4.7 1.4 6.8L12 17l-6.1 3.4 1.4-6.8-5.1-4.7 6.9-.8L12 1.8z"
          fill={color}
        />
      </svg>
    );
  }
  if (shape === "sparkle") {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle cx="12" cy="12" r="6" fill={color} />
        <circle cx="10" cy="10" r="2.2" fill="rgba(255,255,255,0.85)" />
      </svg>
    );
  }
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M12 1.5l2.7 7.8 7.8 2.7-7.8 2.7L12 22.5l-2.7-7.8L1.5 12l7.8-2.7L12 1.5z" fill={color} />
    </svg>
  );
}

function CloudShapeSvg({ width }: { width: number }) {
  return (
    <svg width={width} viewBox="0 0 200 84" fill="none" aria-hidden="true">
      <path
        d="M34 74h132c16.5 0 29-11.4 29-25.6 0-13.1-10.8-23.9-24.8-25.4-4.7-13.4-18.3-23-34.5-23-14.2 0-26.6 7.5-32.7 18.5-3.4-1.4-7.2-2.2-11.2-2.2-13.5 0-24.9 9.1-27.7 21.3-.9-.1-1.8-.2-2.8-.2C22.4 37.4 13 45.6 13 55.7 13 65.8 22.4 74 34 74z"
        fill="url(#cover-cloud-grad)"
      />
      <defs>
        <linearGradient id="cover-cloud-grad" x1="100" y1="0" x2="100" y2="74" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.96" />
          <stop offset="100%" stopColor="#e6f5ff" stopOpacity="0.72" />
        </linearGradient>
      </defs>
    </svg>
  );
}

function specimenHref(realm: RealmOverview, localeCode: string, specSlug: string): string {
  if (realm.slug === "anatomy") return `/${localeCode}/anatomy?organ=${specSlug}`;
  if (realm.slug === "seeds") return `/${localeCode}/seeds?seed=${specSlug}`;
  return `/${localeCode}${realm.routePath}?specimen=${specSlug}`;
}

function specimenSearchText(spec: RealmOverview["specimenPreviews"][number]): string {
  const idName = SPECIMEN_ID[spec.slug]?.name ?? "";
  const idSub = SUBGROUP_ID[spec.subGroup] ?? "";
  return `${spec.slug.replaceAll("-", " ")} ${spec.name} ${idName} ${spec.scientificName} ${spec.systemCategory} ${spec.subGroup} ${idSub}`.toLowerCase();
}

function PopupCollage({ images }: { images: string[] }) {
  return (
    <div className="popup-collage" aria-hidden>
      {images.slice(0, 4).map((src, idx) => (
        <span key={src} className={`popup-cutout cutout-${idx}`}>
          <img src={src} alt="" width={110} height={110} loading="eager" decoding="async" />
        </span>
      ))}
    </div>
  );
}

function subscribeReducedMotion(onChange: () => void): () => void {
  if (typeof window === "undefined" || !window.matchMedia) return () => {};
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}

function getReducedMotionSnapshot(): boolean {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function getReducedMotionServerSnapshot(): boolean {
  return false;
}

export function WorldHub({
  locale,
  realms,
}: {
  locale: LocaleConfig;
  realms: RealmOverview[];
  dbSource: "postgres" | "fallback";
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialOpen = searchParams.get("open") === "1";

  const lang = resolveWorldLang(locale.code);
  const ui = getWorldUi(lang);
  const dispatch = useAppDispatch();

  const [viewState, setViewState] = useState<"cover" | "entering" | "world">(
    initialOpen ? "world" : "cover",
  );
  const [videoFailed, setVideoFailed] = useState(false);
  const [portalBloomOut, setPortalBloomOut] = useState(false);
  const [burstState, setBurstState] = useState<{
    key: number;
    x: number;
    y: number;
    particles: BurstParticle[];
  } | null>(null);

  const prefersReducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot,
  );
  const soundOn = useSyncExternalStore(
    subscribeSoundEnabled,
    isSoundEnabled,
    getSoundEnabledServerSnapshot,
  );
  const audioUnlocked = useSyncExternalStore(
    subscribeSoundEnabled,
    isAudioUnlocked,
    getAudioUnlockedServerSnapshot,
  );

  const transitionTimerRef = useRef<number | null>(null);
  const bloomTimerRef = useRef<number | null>(null);
  const burstTimerRef = useRef<number | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const dioramaRef = useRef<HTMLDivElement | null>(null);
  const tiltRef = useRef<HTMLDivElement | null>(null);
  const ctaButtonRef = useRef<HTMLButtonElement | null>(null);
  const tiltStateRef = useRef({
    targetX: 0,
    targetY: 0,
    currentX: 0,
    currentY: 0,
    glareX: 50,
    glareY: 50,
    rafId: 0,
  });

  const startTiltLoop = () => {
    const state = tiltStateRef.current;
    if (state.rafId) return;

    const step = () => {
      const node = tiltRef.current;
      state.currentX += (state.targetX - state.currentX) * 0.13;
      state.currentY += (state.targetY - state.currentY) * 0.13;

      if (node) {
        node.style.setProperty("--tilt-rx", `${state.currentX.toFixed(3)}deg`);
        node.style.setProperty("--tilt-ry", `${state.currentY.toFixed(3)}deg`);
        node.style.setProperty("--glare-x", `${state.glareX.toFixed(1)}%`);
        node.style.setProperty("--glare-y", `${state.glareY.toFixed(1)}%`);
      }

      if (
        Math.abs(state.targetX - state.currentX) < 0.008 &&
        Math.abs(state.targetY - state.currentY) < 0.008
      ) {
        state.currentX = state.targetX;
        state.currentY = state.targetY;
        if (node) {
          node.style.setProperty("--tilt-rx", `${state.targetX.toFixed(3)}deg`);
          node.style.setProperty("--tilt-ry", `${state.targetY.toFixed(3)}deg`);
        }
        state.rafId = 0;
        return;
      }

      state.rafId = window.requestAnimationFrame(step);
    };

    state.rafId = window.requestAnimationFrame(step);
  };

  const resetTilt = () => {
    const state = tiltStateRef.current;
    state.targetX = 0;
    state.targetY = 0;
    state.glareX = 50;
    state.glareY = 50;
    if (typeof window !== "undefined") {
      startTiltLoop();
    }
  };

  const handleCoverPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (prefersReducedMotion || viewState !== "cover" || e.pointerType === "touch") return;
    const rect = dioramaRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return;

    const rawX = (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
    const rawY = (e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
    const nx = Math.max(-1, Math.min(1, rawX));
    const ny = Math.max(-1, Math.min(1, rawY));

    const state = tiltStateRef.current;
    state.targetY = nx * 4;
    state.targetX = -ny * 4;
    state.glareX = 50 + nx * 26;
    state.glareY = 50 + ny * 26;
    startTiltLoop();
  };

  const handleCoverPointerLeave = () => {
    resetTilt();
  };

  const group = useAppSelector((s) => s.hub.group);
  const query = useAppSelector((s) => s.hub.query);
  const directoryRealmSlug = useAppSelector((s) => s.hub.directoryRealmSlug);
  const directoryQuery = useAppSelector((s) => s.hub.directoryQuery);
  const directorySubGroup = useAppSelector((s) => s.hub.directorySubGroup);

  const setGroup = (value: string) => {
    playButtonPopSound(1);
    dispatch(setHubGroup(value));
  };

  const setQuery = (value: string) => {
    dispatch(setHubQuery(value));
    if (value.trim() && viewState === "cover") {
      setViewState("world");
      if (typeof window !== "undefined") {
        window.history.replaceState(null, "", `/${locale.code}?open=1`);
      }
    }
  };

  const setDirectoryRealmSlug = (value: string | null) =>
    value ? dispatch(openDirectoryAction(value)) : dispatch(closeDirectory());
  const setDirectoryQuery = (value: string) => dispatch(setDirectoryQueryAction(value));
  const setDirectorySubGroup = (value: string) => {
    playButtonPopSound(0);
    dispatch(setDirectorySubGroupAction(value));
  };

  const handleToggleSound = () => {
    const next = !soundOn;
    persistSoundEnabled(next);
    if (next) {
      playButtonPopSound(3);
    }
  };

  const handleCoverMusicPillClick = () => {
    // If browser autoplay blocked the AudioContext while sound preference is ON,
    // clicking the "Ketuk untuk Musik" pill unlocks and starts playback instead of muting.
    if (soundOn && !audioUnlocked) {
      void unlockAudioContext().then((unlocked) => {
        if (unlocked) {
          startCoverMusic();
          playButtonPopSound(3);
        }
      });
      return;
    }
    handleToggleSound();
  };

  const clearTransitionTimers = () => {
    if (transitionTimerRef.current !== null) {
      window.clearTimeout(transitionTimerRef.current);
      transitionTimerRef.current = null;
    }
    if (bloomTimerRef.current !== null) {
      window.clearTimeout(bloomTimerRef.current);
      bloomTimerRef.current = null;
    }
    if (burstTimerRef.current !== null) {
      window.clearTimeout(burstTimerRef.current);
      burstTimerRef.current = null;
    }
  };

  const handleOpenWindow = () => {
    if (viewState !== "cover") return;
    resetTilt();

    if (typeof window !== "undefined") {
      const rect = ctaButtonRef.current?.getBoundingClientRect();
      const x = rect ? rect.left + rect.width / 2 : window.innerWidth / 2;
      const y = rect ? rect.top + rect.height / 2 : window.innerHeight * 0.82;
      setBurstState({
        key: Date.now(),
        x,
        y,
        particles: createBurstParticles(prefersReducedMotion),
      });
      if (burstTimerRef.current !== null) {
        window.clearTimeout(burstTimerRef.current);
      }
      burstTimerRef.current = window.setTimeout(() => {
        burstTimerRef.current = null;
        setBurstState(null);
      }, 580);
    }

    playOpenWindowSound();
    setPortalBloomOut(false);
    setViewState("entering");

    const duration = prefersReducedMotion ? 280 : 750;
    if (transitionTimerRef.current !== null) {
      window.clearTimeout(transitionTimerRef.current);
    }
    transitionTimerRef.current = window.setTimeout(() => {
      transitionTimerRef.current = null;
      setViewState("world");
      if (!prefersReducedMotion) {
        setPortalBloomOut(true);
        if (bloomTimerRef.current !== null) {
          window.clearTimeout(bloomTimerRef.current);
        }
        bloomTimerRef.current = window.setTimeout(() => {
          bloomTimerRef.current = null;
          setPortalBloomOut(false);
        }, 360);
      }
      if (typeof window !== "undefined") {
        window.history.replaceState(null, "", `/${locale.code}?open=1`);
      }
    }, duration);
  };

  const handleBackToCover = () => {
    clearTransitionTimers();
    setPortalBloomOut(false);
    setBurstState(null);
    playBackToCoverSound();
    dispatch(setHubQuery(""));
    setViewState("cover");
    if (typeof window !== "undefined") {
      window.history.replaceState(null, "", `/${locale.code}`);
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
    }
  };

  useEffect(() => {
    document.title = ui.metaTitle;
  }, [ui.metaTitle]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || prefersReducedMotion || videoFailed || viewState === "world") return;
    const promise = video.play();
    if (promise && typeof promise.catch === "function") {
      promise.catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setVideoFailed(true);
      });
    }
  }, [prefersReducedMotion, videoFailed, viewState]);

  useEffect(() => {
    if (viewState === "cover" && soundOn) {
      startCoverMusic();
    } else {
      stopCoverMusic(viewState === "entering" ? 0.55 : 0.35);
    }
  }, [viewState, soundOn]);

  useEffect(() => {
    return () => {
      stopCoverMusic(0.2);
    };
  }, []);

  useEffect(() => {
    const tiltState = tiltStateRef.current;
    return () => {
      if (transitionTimerRef.current !== null) {
        window.clearTimeout(transitionTimerRef.current);
      }
      if (bloomTimerRef.current !== null) {
        window.clearTimeout(bloomTimerRef.current);
      }
      if (burstTimerRef.current !== null) {
        window.clearTimeout(burstTimerRef.current);
      }
      if (tiltState.rafId) {
        window.cancelAnimationFrame(tiltState.rafId);
        tiltState.rafId = 0;
      }
    };
  }, []);

  useEffect(() => {
    if (!directoryRealmSlug) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") dispatch(closeDirectory());
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [directoryRealmSlug, dispatch]);

  const totalSpecimens = useMemo(
    () => realms.reduce((sum, realm) => sum + realm.specimenCount, 0),
    [realms],
  );

  const filteredRealms = useMemo(() => {
    const q = query.trim().toLowerCase();
    return realms.filter((realm) => {
      if (group !== "All Worlds" && realm.groupName !== group) return false;
      if (!q) return true;
      const loc = localizeRealm(realm, lang);
      const extraSeedsTerms = realm.slug === "seeds" ? "vegetables sayuran veggies crops" : "";
      const extraFruitsTerms = realm.slug === "fruits" ? "buah buahan fruit fruits tropis sitrus tropical citrus" : "";
      const extraVehiclesTerms =
        realm.slug === "vehicles"
          ? "kendaraan transportasi darat air laut udara pesawat roket kereta kapal aerospace transport vehicle"
          : "";
      const extraAstroTerms =
        realm.slug === "planets" || realm.slug === "astrology"
          ? "astronomy astronomi space luar angkasa stars bintang"
          : "";
      const hay = [
        realm.title,
        realm.subtitle,
        realm.description,
        realm.groupName,
        loc.title,
        loc.subtitle,
        loc.description,
        loc.groupName,
        extraSeedsTerms,
        extraFruitsTerms,
        extraVehiclesTerms,
        extraAstroTerms,
        ...realm.specimenPreviews.map(specimenSearchText),
      ]
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });
  }, [realms, group, query, lang]);

  const directoryRealm = useMemo(
    () => realms.find((r) => r.slug === directoryRealmSlug) ?? null,
    [realms, directoryRealmSlug],
  );

  const directorySubGroups = useMemo(() => {
    if (!directoryRealm) return [];
    const counts = new Map<string, number>();
    for (const spec of directoryRealm.specimenPreviews) {
      const key = spec.subGroup || "Featured";
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
    return Array.from(counts.entries());
  }, [directoryRealm]);

  const directoryItems = useMemo(() => {
    if (!directoryRealm) return [];
    const q = directoryQuery.trim().toLowerCase();
    return directoryRealm.specimenPreviews.filter((spec) => {
      if (directorySubGroup !== "ALL" && (spec.subGroup || "Featured") !== directorySubGroup) {
        return false;
      }
      if (!q) return true;
      return specimenSearchText(spec).includes(q);
    });
  }, [directoryRealm, directoryQuery, directorySubGroup]);

  const openDirectory = (realmSlug: string) => {
    playButtonPopSound(2);
    dispatch(openDirectoryAction(realmSlug));
  };

  const openSurprisePage = () => {
    playButtonPopSound(4);
    const pool: string[] = [];
    for (const realm of realms) {
      for (const spec of realm.specimenPreviews) {
        pool.push(specimenHref(realm, locale.code, spec.slug));
      }
    }
    if (!pool.length) return;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    router.push(pick);
  };

  const showAnimalsAtlasCard =
    (group === "All Worlds" || group === "Land & Wildlife") &&
    (!query.trim() ||
      "animals wildlife dunia hewan fauna panda lion whale".includes(query.trim().toLowerCase()) ||
      "hewan dunia benua samudra".includes(query.trim().toLowerCase()));

  const showGeographyCard =
    group === "All Worlds" &&
    (!query.trim() ||
      "geography atlas globe country countries continents oceans geografi negara benua samudra peta".includes(
        query.trim().toLowerCase(),
      ));

  const formatRealmTitle = (realm: RealmOverview, locTitle: string) => {
    if (realm.slug === "seeds" && lang === "en") return "Seeds & Vegetables";
    if (realm.slug === "planets" && lang === "en") return "Astronomy & Planets";
    return locTitle;
  };

  const isCoverView = viewState !== "world";
  const showVideo = !prefersReducedMotion && !videoFailed;
  const ambientParticles = prefersReducedMotion
    ? COVER_AMBIENT_PARTICLES.slice(0, 6)
    : COVER_AMBIENT_PARTICLES;

  return (
    <main className={`hub-shell ${isCoverView ? "is-cover-mode" : "is-world-mode"}`}>
      {/* =====================================================================
          TOP NAVIGATION BAR (Shown ONLY after entering the Categories world)
         ===================================================================== */}
      {viewState === "world" && (
        <header className="hub-topbar">
          <div className="hub-brand">
            <span className="book-emblem" aria-hidden>
              <Sun size={20} strokeWidth={2.4} />
            </span>
            <div>
              <strong>
                {ui.brandTitle}
                <sup>✦</sup>
              </strong>
              <em>{ui.tagline}</em>
            </div>
          </div>

          <label className="hub-search">
            <Search size={17} aria-hidden />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={ui.searchPlaceholder}
              aria-label={ui.searchPlaceholder}
            />
            {query && (
              <button
                type="button"
                className="hub-search-clear"
                onClick={() => {
                  playButtonPopSound(-2);
                  setQuery("");
                }}
                aria-label={ui.close}
              >
                <X size={15} />
              </button>
            )}
          </label>

          <div className="hub-header-right">
            <button
              type="button"
              className={`hub-sound-toggle ${soundOn ? "is-on" : "is-off"}`}
              onClick={handleToggleSound}
              aria-pressed={soundOn}
              aria-label={soundOn ? ui.soundOn : ui.soundOff}
              title={soundOn ? ui.soundOn : ui.soundOff}
            >
              {soundOn ? <Volume2 size={19} aria-hidden /> : <VolumeX size={19} aria-hidden />}
            </button>

            <div className="lang-toggle" role="group" aria-label="Language">
              <Link
                href="/en?open=1"
                className={lang === "en" ? "active" : ""}
                onClick={() => playButtonPopSound(0)}
              >
                EN
              </Link>
              <Link
                href="/id?open=1"
                className={lang === "id" ? "active" : ""}
                onClick={() => playButtonPopSound(0)}
              >
                ID
              </Link>
            </div>
          </div>
        </header>
      )}

      {/* =====================================================================
          STEP 1: FULL-SCREEN MAGICAL 3D DIORAMA COVER ("JENDELA DUNIA")
         ===================================================================== */}
      {isCoverView && (
        <>
          {/* Living Atmospheric Sky-to-Ocean Ambient Backdrop */}
          <div className="cover-ambient-backdrop" aria-hidden="true">
            <div className="cover-ambient-echo" />
            <div className="cover-ambient-sunlight" />
            <div className="cover-clouds-layer">
              {COVER_CLOUDS.map((cloud) => (
                <div
                  key={cloud.id}
                  className={`cover-cloud ${cloud.flip ? "is-flipped" : ""}`}
                  style={
                    {
                      top: cloud.top,
                      opacity: cloud.opacity,
                      "--cloud-dur": `${cloud.duration}s`,
                      "--cloud-delay": `${cloud.delay}s`,
                    } as React.CSSProperties
                  }
                >
                  <CloudShapeSvg width={cloud.width} />
                </div>
              ))}
            </div>
            <div className="cover-particles-layer">
              {ambientParticles.map((p) => (
                <span
                  key={p.id}
                  className={`cover-particle is-${p.kind} tone-${p.tone}`}
                  style={
                    {
                      left: p.left,
                      top: p.top,
                      width: p.size,
                      height: p.size,
                      "--p-dur": `${p.duration}s`,
                      "--p-delay": `${p.delay}s`,
                      "--p-dx": `${p.driftX}px`,
                      "--p-dy": `${p.driftY}px`,
                    } as React.CSSProperties
                  }
                >
                  {p.kind === "star" ? (
                    <BurstShapeSvg
                      shape="star4"
                      color={p.tone === "gold" ? "#ffe066" : "#fff9db"}
                      size={p.size}
                    />
                  ) : null}
                </span>
              ))}
            </div>
          </div>

          {/* Floating Compact Glossy Top-Right Pills ONLY */}
          <div
            className={`cover-floating-controls ${viewState === "entering" ? "is-fading-out" : ""}`}
          >
            {(() => {
              const musicPlaying = soundOn && audioUnlocked;
              const musicAwaiting = soundOn && !audioUnlocked;
              const pillLabel = musicPlaying
                ? ui.coverMusicOn
                : musicAwaiting
                  ? ui.coverMusicTap
                  : ui.coverMusicOff;
              return (
                <button
                  type="button"
                  className={`cover-glass-pill cover-sound-pill ${
                    musicPlaying ? "is-playing" : musicAwaiting ? "is-awaiting" : "is-off"
                  }`}
                  onClick={handleCoverMusicPillClick}
                  aria-pressed={soundOn}
                  aria-label={pillLabel}
                  title={pillLabel}
                >
                  {soundOn ? <Music size={16} aria-hidden /> : <VolumeX size={17} aria-hidden />}
                  <span className="cover-sound-label">{pillLabel}</span>
                  {musicPlaying && (
                    <span className="cover-eq-bars" aria-hidden="true">
                      <i />
                      <i />
                      <i />
                    </span>
                  )}
                </button>
              );
            })()}

            <div className="cover-glass-pill cover-lang-pill" role="group" aria-label="Language">
              <Link
                href="/en"
                className={lang === "en" ? "active" : ""}
                onClick={() => playButtonPopSound(0)}
              >
                EN
              </Link>
              <span className="cover-lang-sep" aria-hidden="true">
                |
              </span>
              <Link
                href="/id"
                className={lang === "id" ? "active" : ""}
                onClick={() => playButtonPopSound(0)}
              >
                ID
              </Link>
            </div>
          </div>

          {/* Centered 4:3 Interactive 3D Pop-Up Diorama Stage */}
          <section
            className={`window-cover-stage ${viewState === "entering" ? "is-entering" : ""}`}
            aria-label={ui.brandTitle}
            onPointerMove={handleCoverPointerMove}
            onPointerLeave={handleCoverPointerLeave}
          >
            <div ref={dioramaRef} className="window-cover-diorama">
              <div ref={tiltRef} className="window-cover-tilt">
                <div className="window-golden-halo" aria-hidden="true" />

                <div className="window-cover-frame">
                  <div className="window-cover-media-wrap">
                    {/* Guaranteed instant-paint poster base & reduced-motion / error fallback */}
                    <img
                      src="/assets/cover-poster.jpg"
                      alt={ui.brandTitle}
                      className="window-cover-poster"
                      width={2304}
                      height={1728}
                      fetchPriority="high"
                    />

                    {/* Animated illustrated window video when motion is allowed & playable */}
                    {showVideo && (
                      <video
                        ref={videoRef}
                        className="window-cover-video"
                        src="/assets/cover-video.mp4"
                        poster="/assets/cover-poster.jpg"
                        autoPlay
                        loop
                        muted
                        playsInline
                        preload="auto"
                        onError={() => setVideoFailed(true)}
                        aria-hidden="true"
                      />
                    )}

                    {/* Subtle specular sheen synced to 3D pointer tilt */}
                    <div className="window-parallax-sheen" aria-hidden="true" />

                    {/* Warm sunlit portal flash synced with zoom-in entering transition */}
                    <div className="window-portal-bloom" aria-hidden="true" />
                  </div>
                </div>

                {/* Docked Floating Storybook Ribbon & Tactile 3D CTA Button (outside frame clip) */}
                <div className="window-cover-dock">
                  <p className="window-cover-welcome-pill">
                    <span className="welcome-sparkle" aria-hidden="true">
                      ✦
                    </span>
                    <span>{ui.coverWelcome}</span>
                    <span className="welcome-sparkle" aria-hidden="true">
                      ✦
                    </span>
                  </p>

                  <button
                    ref={ctaButtonRef}
                    type="button"
                    className="window-open-cta"
                    onClick={handleOpenWindow}
                    onPointerEnter={() => playCtaHoverSound()}
                    disabled={viewState === "entering"}
                  >
                    <span className="cta-gloss" aria-hidden="true" />
                    <span className="cta-shimmer-track" aria-hidden="true" />
                    <Sparkles size={21} className="cta-icon-left" aria-hidden />
                    <span className="cta-label">{ui.openCoverBtn}</span>
                    <Compass size={21} className="cta-icon-right" aria-hidden />
                  </button>
                </div>
              </div>
            </div>
          </section>
        </>
      )}

      {/* =====================================================================
          STEP 2: BRIGHT, KID-FRIENDLY CATEGORY SELECTION WORLD
         ===================================================================== */}
      {viewState === "world" && (
        <section className="world-gallery-stage" aria-label={ui.bookShelfHeading}>
          <div className="world-gallery-banner">
            <div className="world-banner-top">
              <button
                type="button"
                className="world-back-cover-btn"
                onClick={handleBackToCover}
              >
                <ArrowLeft size={18} aria-hidden />
                <span>{ui.closeCoverBtn}</span>
              </button>

              <div className="world-banner-stats">
                <span className="world-stat-pill">
                  <Sparkles size={14} aria-hidden />
                  <strong>{realms.length + 2}</strong> {ui.statWorlds}
                </span>
                <span className="world-stat-pill">
                  <strong>{totalSpecimens}+</strong> {ui.statSpecimens}
                </span>
              </div>
            </div>

            <div className="world-banner-body">
              <div className="world-banner-copy">
                <h1>{ui.heroTitle}</h1>
                <p>{ui.heroDesc}</p>
              </div>

              <div className="world-banner-controls">
                <button type="button" className="book-cta-surprise" onClick={openSurprisePage}>
                  <Shuffle size={17} aria-hidden />
                  <span>{ui.surpriseMe}</span>
                </button>
              </div>
            </div>

            {/* Chapter Category Filter Pills */}
            <nav className="hub-filters" aria-label="Book chapters">
              {GROUPS.map((item) => (
                <button
                  key={item}
                  type="button"
                  className={`hub-filter-pill ${group === item ? "active" : ""}`}
                  onClick={() => setGroup(item)}
                >
                  {localizeGroup(item, lang)}
                </button>
              ))}
            </nav>
          </div>

          {/* Colorful Staggered Pop-In Category Cards */}
          <div className="hub-grid popup-grid" aria-label="Illustrated encyclopedia categories">
            {filteredRealms.map((realm, index) => {
              const Icon = REALM_ICONS[realm.iconName] ?? Sparkles;
              const loc = localizeRealm(realm, lang);
              const displayTitle = formatRealmTitle(realm, loc.title);
              const collage = REALM_COLLAGE[realm.slug];
              const kidTheme = REALM_KID_THEME[realm.slug] ?? {
                accent: realm.accentColor,
                soft: realm.bgTint,
                glow: "#fde68a",
              };
              const volNumber = String(index + 1).padStart(2, "0");
              const q = query.trim().toLowerCase();
              const matchedSpecs = q
                ? realm.specimenPreviews.filter((s) => specimenSearchText(s).includes(q))
                : realm.specimenPreviews;
              const visibleSpecs = matchedSpecs.length > 0 ? matchedSpecs : realm.specimenPreviews;
              const previewSpecs = visibleSpecs.slice(0, 4);
              const extraCount = Math.max(0, visibleSpecs.length - previewSpecs.length);

              return (
                <article
                  key={realm.slug}
                  className="hub-card popup-category-card"
                  style={
                    {
                      "--realm-accent": kidTheme.accent,
                      "--realm-soft": kidTheme.soft,
                      "--realm-glow": kidTheme.glow,
                      "--popup-delay": `${Math.min(index * 55, 500)}ms`,
                    } as React.CSSProperties
                  }
                >
                  <div className="card-color-ribbon" aria-hidden />

                  <div className="book-cover-body">
                    <div className="hub-card-top">
                      <span className="book-vol-badge">
                        <Icon size={15} aria-hidden />
                        <span>
                          {ui.volPrefix} {volNumber} · {loc.groupName}
                        </span>
                      </span>
                      <span className="hub-card-count">
                        {realm.specimenCount} {ui.specimensUnit}
                      </span>
                    </div>

                    <Link
                      href={`/${locale.code}${realm.routePath}`}
                      className="popup-stage-link"
                      aria-label={displayTitle}
                      onClick={() => playButtonPopSound(index % 5)}
                    >
                      {collage && <PopupCollage images={collage.images} />}
                    </Link>

                    <div className="book-cover-titles">
                      <h3>{displayTitle}</h3>
                      <em className="hub-card-sub">{loc.subtitle}</em>
                    </div>

                    <p className="hub-card-desc">{loc.description}</p>

                    <div className="hub-specimen-chips">
                      {previewSpecs.map((spec) => (
                        <Link
                          key={spec.slug}
                          href={specimenHref(realm, locale.code, spec.slug)}
                          className="hub-chip"
                          onClick={() => playButtonPopSound(1)}
                        >
                          {localizeSpecimenName(spec.slug, spec.name, lang, spec.translations)}
                        </Link>
                      ))}
                      {extraCount > 0 && (
                        <button
                          type="button"
                          className="hub-chip hub-chip-more"
                          onClick={() => openDirectory(realm.slug)}
                        >
                          +{extraCount}
                        </button>
                      )}
                    </div>

                    <div className="hub-card-actions">
                      <Link
                        href={`/${locale.code}${realm.routePath}`}
                        className="hub-card-cta"
                        onClick={() => playButtonPopSound(index % 5)}
                      >
                        <span>{ui.openChapter}</span>
                        <ArrowRight size={16} aria-hidden />
                      </Link>
                      <button
                        type="button"
                        className="hub-card-list-btn"
                        onClick={() => openDirectory(realm.slug)}
                        title={`${ui.browseList} (${realm.specimenCount})`}
                      >
                        <List size={15} aria-hidden />
                        <span>{ui.browseList}</span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}

            {showAnimalsAtlasCard && (
              <article
                className="hub-card popup-category-card"
                style={
                  {
                    "--realm-accent": "#ea580c",
                    "--realm-soft": "#fff3e8",
                    "--realm-glow": "#fed7aa",
                    "--popup-delay": `${Math.min(filteredRealms.length * 55, 550)}ms`,
                  } as React.CSSProperties
                }
              >
                <div className="card-color-ribbon" aria-hidden />
                <div className="book-cover-body">
                  <div className="hub-card-top">
                    <span className="book-vol-badge">
                      <PawPrint size={15} aria-hidden />
                      <span>
                        {ui.volPrefix} {realms.length + 1} · {lang === "id" ? "Satwa Global" : "Global Wildlife"}
                      </span>
                    </span>
                    <span className="hub-card-count">94 {lang === "id" ? "spesies" : "species"}</span>
                  </div>
                  <Link
                    href={`/${locale.code}/animals`}
                    className="popup-stage-link"
                    aria-label={lang === "id" ? "Hewan Dunia" : "Animals of the World"}
                    onClick={() => playButtonPopSound(3)}
                  >
                    <PopupCollage
                      images={[
                        "/assets/hub-cutouts/global-animals-ailuropoda-melanoleuca.webp",
                        "/assets/hub-cutouts/global-animals-acinonyx-jubatus.webp",
                        "/assets/hub-cutouts/global-animals-ara-macao.webp",
                        "/assets/hub-cutouts/global-animals-amphiprion-ocellaris.webp",
                      ]}
                    />
                  </Link>
                  <div className="book-cover-titles">
                    <h3>{lang === "id" ? "Hewan Dunia" : "Animals of the World"}</h3>
                    <em className="hub-card-sub">
                      {lang === "id" ? "Menurut benua dan samudra" : "By continent & ocean"}
                    </em>
                  </div>
                  <p className="hub-card-desc">
                    {lang === "id"
                      ? "Temukan 94 hewan dari setiap benua dan samudra, termasuk yang langka dan perlu kita lindungi."
                      : "Meet 94 amazing animals from every continent and ocean, including endangered friends to protect."}
                  </p>
                  <div className="hub-specimen-chips">
                    <Link
                      href={`/${locale.code}/animals`}
                      className="hub-chip"
                      onClick={() => playButtonPopSound(1)}
                    >
                      🐼 Asia
                    </Link>
                    <Link
                      href={`/${locale.code}/animals`}
                      className="hub-chip"
                      onClick={() => playButtonPopSound(1)}
                    >
                      🦁 {lang === "id" ? "Afrika" : "Africa"}
                    </Link>
                    <Link
                      href={`/${locale.code}/animals`}
                      className="hub-chip"
                      onClick={() => playButtonPopSound(1)}
                    >
                      🐋 {lang === "id" ? "Samudra" : "Oceans"}
                    </Link>
                    <Link
                      href={`/${locale.code}/animals`}
                      className="hub-chip"
                      onClick={() => playButtonPopSound(1)}
                    >
                      🦜 {lang === "id" ? "Amerika" : "Americas"}
                    </Link>
                  </div>
                  <div className="hub-card-actions">
                    <Link
                      href={`/${locale.code}/animals`}
                      className="hub-card-cta"
                      onClick={() => playButtonPopSound(3)}
                    >
                      <span>{ui.openChapter}</span>
                      <ArrowRight size={16} aria-hidden />
                    </Link>
                  </div>
                </div>
              </article>
            )}

            {showGeographyCard && (
              <article
                className="hub-card popup-category-card"
                style={
                  {
                    "--realm-accent": "#0284c7",
                    "--realm-soft": "#eaf6ff",
                    "--realm-glow": "#bae6fd",
                    "--popup-delay": `${Math.min((filteredRealms.length + 1) * 55, 600)}ms`,
                  } as React.CSSProperties
                }
              >
                <div className="card-color-ribbon" aria-hidden />
                <div className="book-cover-body">
                  <div className="hub-card-top">
                    <span className="book-vol-badge">
                      <Compass size={15} aria-hidden />
                      <span>
                        {ui.volPrefix} {realms.length + 2} · {lang === "id" ? "Atlas Dunia" : "World Atlas"}
                      </span>
                    </span>
                    <span className="hub-card-count">250 {lang === "id" ? "negara" : "countries"}</span>
                  </div>
                  <Link
                    href={`/${locale.code}/atlas`}
                    className="popup-stage-link"
                    aria-label={lang === "id" ? "Geografi Dunia" : "World Geography"}
                    onClick={() => playButtonPopSound(4)}
                  >
                    <PopupCollage
                      images={[
                        "/assets/hub-cutouts/atlas-asia.webp",
                        "/assets/hub-cutouts/atlas-africa.webp",
                        "/assets/hub-cutouts/atlas-europe.webp",
                        "/assets/hub-cutouts/atlas-pacific.webp",
                      ]}
                    />
                  </Link>
                  <div className="book-cover-titles">
                    <h3>{lang === "id" ? "Geografi Dunia" : "World Geography"}</h3>
                    <em className="hub-card-sub">
                      {lang === "id" ? "Benua, samudra & negara" : "Continents, oceans & countries"}
                    </em>
                  </div>
                  <p className="hub-card-desc">
                    {lang === "id"
                      ? "Putar globe 3D, ketuk negara mana saja, dan jelajahi 7 benua, 5 samudra, serta 250 negara."
                      : "Spin a 3D globe, tap any country, and explore 7 continents, 5 oceans, and 250 countries."}
                  </p>
                  <div className="hub-specimen-chips">
                    <Link
                      href={`/${locale.code}/atlas/asia`}
                      className="hub-chip"
                      onClick={() => playButtonPopSound(1)}
                    >
                      🏔️ Asia
                    </Link>
                    <Link
                      href={`/${locale.code}/atlas/africa`}
                      className="hub-chip"
                      onClick={() => playButtonPopSound(1)}
                    >
                      🦁 {lang === "id" ? "Afrika" : "Africa"}
                    </Link>
                    <Link
                      href={`/${locale.code}/atlas/europe`}
                      className="hub-chip"
                      onClick={() => playButtonPopSound(1)}
                    >
                      🏰 {lang === "id" ? "Eropa" : "Europe"}
                    </Link>
                    <Link
                      href={`/${locale.code}/atlas/pacific`}
                      className="hub-chip"
                      onClick={() => playButtonPopSound(1)}
                    >
                      🌊 {lang === "id" ? "Samudra" : "Oceans"}
                    </Link>
                  </div>
                  <div className="hub-card-actions">
                    <Link
                      href={`/${locale.code}/atlas`}
                      className="hub-card-cta"
                      onClick={() => playButtonPopSound(4)}
                    >
                      <span>{ui.openChapter}</span>
                      <ArrowRight size={16} aria-hidden />
                    </Link>
                  </div>
                </div>
              </article>
            )}
          </div>

          {filteredRealms.length === 0 && !showAnimalsAtlasCard && !showGeographyCard && (
            <div className="world-empty-state" role="status">
              <p>{ui.noResults}</p>
              <button
                type="button"
                className="world-back-cover-btn"
                onClick={() => {
                  playButtonPopSound(0);
                  dispatch(setHubQuery(""));
                  dispatch(setHubGroup("All Worlds"));
                }}
              >
                <span>{localizeGroup("All Worlds", lang)}</span>
              </button>
            </div>
          )}

          <footer className="open-book-footer">
            <p>{ui.bookColophon}</p>
          </footer>
        </section>
      )}

      {/* =====================================================================
          CONTENTS DIRECTORY MODAL
         ===================================================================== */}
      {directoryRealm && (
        <div
          className="modal-backdrop"
          role="presentation"
          onMouseDown={() => {
            playButtonPopSound(-2);
            setDirectoryRealmSlug(null);
          }}
        >
          <section
            className="learning-modal directory-modal"
            role="dialog"
            aria-modal="true"
            aria-label={localizeRealm(directoryRealm, lang).title}
            style={
              {
                "--realm-accent":
                  REALM_KID_THEME[directoryRealm.slug]?.accent ?? directoryRealm.accentColor,
              } as React.CSSProperties
            }
            onMouseDown={(e) => e.stopPropagation()}
          >
            {(() => {
              const DirIcon = REALM_ICONS[directoryRealm.iconName] ?? Sparkles;
              const loc = localizeRealm(directoryRealm, lang);
              const accent =
                REALM_KID_THEME[directoryRealm.slug]?.accent ?? directoryRealm.accentColor;
              return (
                <>
                  <header className="directory-header">
                    <div className="directory-title-group">
                      <span className="directory-icon" style={{ background: accent }}>
                        <DirIcon size={20} aria-hidden />
                      </span>
                      <div>
                        <span className="directory-kicker">
                          {ui.libraryHeading} · {directoryRealm.specimenCount} {ui.specimensUnit}
                        </span>
                        <h2>{formatRealmTitle(directoryRealm, loc.title)}</h2>
                      </div>
                    </div>

                    <div className="directory-header-actions">
                      <Link
                        href={`/${locale.code}${directoryRealm.routePath}`}
                        className="directory-enter-link"
                        style={{ background: accent }}
                        onClick={() => playButtonPopSound(2)}
                      >
                        <span>{ui.enterAtlas}</span>
                        <ArrowRight size={15} aria-hidden />
                      </Link>
                      <button
                        type="button"
                        className="directory-close-btn"
                        onClick={() => {
                          playButtonPopSound(-2);
                          setDirectoryRealmSlug(null);
                        }}
                        aria-label={ui.close}
                      >
                        <X size={18} />
                      </button>
                    </div>
                  </header>

                  <div className="directory-controls">
                    <label className="directory-search">
                      <Search size={15} aria-hidden />
                      <input
                        value={directoryQuery}
                        onChange={(e) => setDirectoryQuery(e.target.value)}
                        placeholder={ui.directorySearchPlaceholder}
                        autoFocus
                      />
                    </label>

                    {directorySubGroups.length > 1 && (
                      <div className="directory-pills" role="tablist" aria-label="Chapters">
                        <button
                          type="button"
                          className={`directory-pill ${directorySubGroup === "ALL" ? "active" : ""}`}
                          onClick={() => setDirectorySubGroup("ALL")}
                        >
                          {ui.allGroups} ({directoryRealm.specimenCount})
                        </button>
                        {directorySubGroups.map(([sg, count]) => (
                          <button
                            key={sg}
                            type="button"
                            className={`directory-pill ${directorySubGroup === sg ? "active" : ""}`}
                            onClick={() => setDirectorySubGroup(sg)}
                          >
                            {localizeSubGroup(sg, lang)} ({count})
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {directoryItems.length === 0 ? (
                    <p className="directory-empty">{ui.noResults}</p>
                  ) : (
                    <div className="directory-grid">
                      {directoryItems.map((spec, idx) => (
                        <Link
                          key={spec.slug}
                          href={specimenHref(directoryRealm, locale.code, spec.slug)}
                          className="directory-item"
                          onClick={() => {
                            playButtonPopSound(1);
                            setDirectoryRealmSlug(null);
                          }}
                        >
                          <span className="directory-page-num">
                            {ui.pageLabel} {idx + 1}
                          </span>
                          <strong>{localizeSpecimenName(spec.slug, spec.name, lang, spec.translations)}</strong>
                          <small>{spec.scientificName}</small>
                          {directorySubGroups.length > 1 && (
                            <span className="directory-item-tag">
                              {localizeSubGroup(spec.subGroup || "Featured", lang)}
                            </span>
                          )}
                        </Link>
                      ))}
                    </div>
                  )}
                </>
              );
            })()}
          </section>
        </div>
      )}
      {/* =====================================================================
          CELEBRATION SPARKLE BURST & FULL-VIEWPORT PORTAL BLOOM OVERLAYS
         ===================================================================== */}
      {burstState && (
        <div
          key={burstState.key}
          className="cover-burst-overlay"
          style={{ left: burstState.x, top: burstState.y }}
          aria-hidden="true"
        >
          {burstState.particles.map((p) => (
            <span
              key={p.id}
              className="cover-burst-particle"
              style={
                {
                  "--tx": `${p.tx}px`,
                  "--ty": `${p.ty}px`,
                  "--rot": `${p.rot}deg`,
                  "--scale": p.scale,
                  "--dur": `${p.duration}ms`,
                  "--delay": `${p.delay}ms`,
                } as React.CSSProperties
              }
            >
              <BurstShapeSvg shape={p.shape} color={p.color} size={p.size} />
            </span>
          ))}
        </div>
      )}

      {(viewState === "entering" || portalBloomOut) && !prefersReducedMotion && (
        <div
          className={`cover-portal-flash ${portalBloomOut ? "is-dissolving" : "is-blooming"}`}
          aria-hidden="true"
        />
      )}
    </main>
  );
}
