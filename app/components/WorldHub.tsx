"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Apple,
  ArrowRight,
  BookOpen,
  Compass,
  DoorClosed,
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
import { chapterCssVars, getChapterTheme } from "../lib/storybookTheme";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import {
  closeDirectory,
  openDirectory as openDirectoryAction,
  setDirectoryQuery as setDirectoryQueryAction,
  setDirectorySubGroup as setDirectorySubGroupAction,
  setHubGroup,
  setHubQuery,
} from "../store/slices/hubSlice";
import { PANORAMA_WONDERS, type PanoramaWonder } from "./StorybookPanorama3D";

const StorybookPanorama3D = dynamic(
  () => import("./StorybookPanorama3D").then((m) => m.StorybookPanorama3D),
  {
    ssr: false,
    loading: () => (
      <div className="panorama-loading-card" role="status">
        <span className="panorama-loading-sparkle" aria-hidden>✨</span>
        <p>Opening our living 3D storybook world…</p>
      </div>
    ),
  },
);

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

/** Verified transparent cutout illustration collages for each chapter card. */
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
      "/worlds/vehicles/rocket.svg",
      "/worlds/vehicles/electric-car.svg",
      "/worlds/vehicles/high-speed-train.svg",
      "/worlds/vehicles/pinisi.svg",
    ],
  },
};

const GROUPS = [
  "All Worlds",
  "Human & Botany",
  "Transport & Aerospace",
  "Cosmos",
  "Land & Wildlife",
  "Ocean",
  "Nocturnal",
] as const;

function specimenHref(realm: RealmOverview, localeCode: string, specSlug: string): string {
  if (realm.slug === "anatomy") return `/${localeCode}/anatomy?organ=${specSlug}`;
  if (realm.slug === "seeds") return `/${localeCode}/seeds?seed=${specSlug}`;
  return `/${localeCode}${realm.routePath}?specimen=${specSlug}`;
}

function specimenSearchText(spec: RealmOverview["specimenPreviews"][number]): string {
  const idName = SPECIMEN_ID[spec.slug]?.name ?? "";
  const idSub = SUBGROUP_ID[spec.subGroup] ?? "";
  return `${spec.name} ${idName} ${spec.scientificName} ${spec.systemCategory} ${spec.subGroup} ${idSub}`.toLowerCase();
}

function PopupCollage({ images }: { images: string[] }) {
  return (
    <div className="popup-collage" aria-hidden>
      {images.slice(0, 4).map((src, idx) => (
        <span key={src} className={`popup-cutout cutout-${idx}`}>
          <img src={src} alt="" width={104} height={104} loading="lazy" decoding="async" />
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
  const initialOpen = searchParams.get("open") === "1" || searchParams.get("chapters") === "1";
  const initialChapters = searchParams.get("chapters") === "1";

  const lang = resolveWorldLang(locale.code);
  const ui = getWorldUi(lang);
  const dispatch = useAppDispatch();

  const [viewState, setViewState] = useState<"gate" | "opening" | "panorama">(
    initialOpen ? "panorama" : "gate",
  );
  const [chaptersOpen, setChaptersOpen] = useState(initialChapters);
  const transitionTimerRef = useRef<number | null>(null);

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
    if (value.trim() && !chaptersOpen) setChaptersOpen(true);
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
    if (next) playButtonPopSound(3);
  };

  const handleMusicPillClick = () => {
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

  const handleOpenGate = () => {
    if (viewState !== "gate") return;
    playOpenWindowSound();
    setViewState("opening");
    const delay = prefersReducedMotion ? 160 : 820;
    if (transitionTimerRef.current !== null) window.clearTimeout(transitionTimerRef.current);
    transitionTimerRef.current = window.setTimeout(() => {
      transitionTimerRef.current = null;
      setViewState("panorama");
      if (typeof window !== "undefined") {
        window.history.replaceState(null, "", `/${locale.code}?open=1`);
      }
    }, delay);
  };

  const handleCloseGate = () => {
    if (transitionTimerRef.current !== null) {
      window.clearTimeout(transitionTimerRef.current);
      transitionTimerRef.current = null;
    }
    playBackToCoverSound();
    setChaptersOpen(false);
    setViewState("gate");
    if (typeof window !== "undefined") {
      window.history.replaceState(null, "", `/${locale.code}`);
    }
  };

  const handleSelectWonder = (wonder: PanoramaWonder) => {
    playButtonPopSound(2);
    router.push(wonder.href(locale.code));
  };

  useEffect(() => {
    document.title = ui.metaTitle;
  }, [ui.metaTitle]);

  useEffect(() => {
    if (viewState === "gate" && soundOn) {
      startCoverMusic();
    } else {
      stopCoverMusic(0.35);
    }
  }, [viewState, soundOn]);

  useEffect(() => {
    return () => {
      stopCoverMusic(0.2);
      if (transitionTimerRef.current !== null) window.clearTimeout(transitionTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!chaptersOpen && !directoryRealmSlug) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (directoryRealmSlug) dispatch(closeDirectory());
        else setChaptersOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [chaptersOpen, directoryRealmSlug, dispatch]);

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
      const extra =
        realm.slug === "vehicles"
          ? "mobil bensin listrik ev roket pesawat kereta kapal transport"
          : realm.slug === "planets" || realm.slug === "astrology"
            ? "planet bintang matahari tata surya luar angkasa"
            : realm.slug === "fruits"
              ? "buah buahan fruit mango durian"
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
        extra,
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

  const openSurprisePage = () => {
    playButtonPopSound(4);
    const pool: string[] = [];
    for (const realm of realms) {
      for (const spec of realm.specimenPreviews) {
        pool.push(specimenHref(realm, locale.code, spec.slug));
      }
    }
    if (!pool.length) return;
    router.push(pool[Math.floor(Math.random() * pool.length)]);
  };

  const showAnimalsAtlasCard =
    (group === "All Worlds" || group === "Land & Wildlife") &&
    (!query.trim() ||
      "animals wildlife dunia hewan fauna panda lion whale".includes(query.trim().toLowerCase()));

  const showGeographyCard =
    group === "All Worlds" &&
    (!query.trim() ||
      "geography atlas globe country countries continents oceans geografi negara benua samudra peta".includes(
        query.trim().toLowerCase(),
      ));

  const formatRealmTitle = (realm: RealmOverview, locTitle: string) => {
    if (realm.slug === "seeds" && lang === "en") return "Seeds & Sprouts";
    if (realm.slug === "planets" && lang === "en") return "Solar System & Planets";
    return locTitle;
  };

  const musicPlaying = soundOn && audioUnlocked;
  const musicAwaiting = soundOn && !audioUnlocked;
  const pillLabel = musicPlaying ? ui.coverMusicOn : musicAwaiting ? ui.coverMusicTap : ui.coverMusicOff;

  return (
    <main className={`hub-shell storybook-hub ${viewState !== "panorama" ? "is-gate-mode" : "is-panorama-mode"}`}>
      {/* =====================================================================
          STEP 1: ENCHANTED FAIRYTALE GATE ("GERBANG DONGENG KEAJAIBAN")
          Zero video download — instant light-weight magical double-door entry!
         ===================================================================== */}
      {viewState !== "panorama" && (
        <section
          className={`fairytale-gate-stage ${viewState === "opening" ? "is-opening" : ""}`}
          aria-label={ui.gateTitle}
        >
          {/* Twinkling Starlight Background */}
          <div className="gate-stars" aria-hidden="true">
            {Array.from({ length: 18 }).map((_, i) => (
              <span
                key={i}
                className="gate-star"
                style={
                  {
                    left: `${(i * 19 + 7) % 94}%`,
                    top: `${(i * 13 + 8) % 86}%`,
                    "--tw-delay": `${-(i * 0.4).toFixed(1)}s`,
                    "--tw-size": `${6 + (i % 3) * 4}px`,
                  } as React.CSSProperties
                }
              />
            ))}
          </div>

          {/* Floating top-right audio & language controls */}
          <div className="gate-top-controls">
            <button
              type="button"
              className={`cover-glass-pill ${musicPlaying ? "is-playing" : musicAwaiting ? "is-awaiting" : "is-off"}`}
              onClick={handleMusicPillClick}
              aria-pressed={soundOn}
              aria-label={pillLabel}
            >
              {soundOn ? <Music size={15} aria-hidden /> : <VolumeX size={16} aria-hidden />}
              <span>{pillLabel}</span>
            </button>
            <div className="cover-glass-pill cover-lang-pill" role="group" aria-label="Language">
              <Link href="/en" className={lang === "en" ? "active" : ""} onClick={() => playButtonPopSound(0)}>
                EN
              </Link>
              <span className="cover-lang-sep" aria-hidden>|</span>
              <Link href="/id" className={lang === "id" ? "active" : ""} onClick={() => playButtonPopSound(0)}>
                ID
              </Link>
            </div>
          </div>

          {/* Warm golden light beam peeking out as the gate doors swing open */}
          <div className="gate-arch-frame">
            <div className="gate-golden-portal" aria-hidden="true">
              <div className="gate-portal-preview">
                <span>☀️</span>
                <span>🪐</span>
                <span>🚀</span>
                <span>✈️</span>
                <span>🐘</span>
                <span>🌸</span>
                <span>⛵</span>
                <span>🐋</span>
                <span>❤️</span>
              </div>
            </div>

            {/* Left & Right 3D Swinging Fairytale Wooden Doors */}
            <div className="gate-door gate-door-left" aria-hidden="true">
              <div className="gate-door-panel">
                <div className="gate-emblem-mini">☀️</div>
                <div className="gate-emblem-mini">🌳</div>
                <div className="gate-emblem-mini">🐘</div>
                <div className="gate-emblem-mini">⛵</div>
              </div>
              <span className="gate-brass-ring" />
            </div>
            <div className="gate-door gate-door-right" aria-hidden="true">
              <div className="gate-door-panel">
                <div className="gate-emblem-mini">🪐</div>
                <div className="gate-emblem-mini">🚀</div>
                <div className="gate-emblem-mini">❤️</div>
                <div className="gate-emblem-mini">🐋</div>
              </div>
              <span className="gate-brass-ring" />
            </div>

            {/* Central Storybook Parchment Invitation Plaque */}
            <div className="gate-invitation-card">
              <div className="gate-crest" aria-hidden="true">
                <span>✨</span>
                <Compass size={26} strokeWidth={2.2} />
                <span>✨</span>
              </div>
              <h1 className="gate-title">{ui.gateTitle}</h1>
              <p className="gate-invitation-copy">{ui.coverWelcome}</p>
              <p className="gate-whisper">{ui.gateWhisper}</p>

              <button
                type="button"
                className="gate-open-btn"
                onClick={handleOpenGate}
                onPointerEnter={() => playCtaHoverSound()}
                disabled={viewState === "opening"}
              >
                <Sparkles size={20} aria-hidden />
                <span>{ui.openCoverBtn}</span>
                <ArrowRight size={20} aria-hidden />
              </button>
            </div>
          </div>
        </section>
      )}

      {/* =====================================================================
          STEP 2: LIVING THREE.JS 3D STORYBOOK WORLD PANORAMA
          Everything from the book shines right on the opening world!
         ===================================================================== */}
      {viewState === "panorama" && (
        <section className="panorama-shell" aria-label={ui.gateTitle}>
          {/* Storybook Top Navigation Bar */}
          <header className="panorama-topbar">
            <div className="panorama-brand-group">
              <button type="button" className="panorama-gate-btn" onClick={handleCloseGate}>
                <DoorClosed size={16} aria-hidden />
                <span>{ui.closeGateBtn}</span>
              </button>
              <div className="panorama-brand">
                <strong>
                  {ui.brandTitle} <sup>✦</sup>
                </strong>
              </div>
            </div>

            <div className="panorama-actions">
              <button
                type="button"
                className="panorama-chapters-btn"
                onClick={() => {
                  playButtonPopSound(2);
                  setChaptersOpen(true);
                }}
              >
                <BookOpen size={18} aria-hidden />
                <span>{ui.openChaptersBtn}</span>
              </button>

              <button
                type="button"
                className="panorama-surprise-btn"
                onClick={openSurprisePage}
                title={ui.surpriseMe}
                aria-label={ui.surpriseMe}
              >
                <Shuffle size={17} aria-hidden />
              </button>

              <button
                type="button"
                className={`hub-sound-toggle ${soundOn ? "is-on" : "is-off"}`}
                onClick={handleToggleSound}
                aria-pressed={soundOn}
                aria-label={soundOn ? ui.soundOn : ui.soundOff}
              >
                {soundOn ? <Volume2 size={18} aria-hidden /> : <VolumeX size={18} aria-hidden />}
              </button>

              <div className="lang-toggle" role="group" aria-label="Language">
                <Link href="/en?open=1" className={lang === "en" ? "active" : ""}>
                  EN
                </Link>
                <Link href="/id?open=1" className={lang === "id" ? "active" : ""}>
                  ID
                </Link>
              </div>
            </div>
          </header>

          {/* Main Living 3D Storybook World Canvas */}
          <div className="panorama-window-frame">
            <div className="panorama-prompt-pill">
              <Sparkles size={14} aria-hidden />
              <span>{ui.panoramaPrompt}</span>
            </div>

            <StorybookPanorama3D
              localeCode={locale.code}
              lang={lang}
              paused={chaptersOpen || Boolean(directoryRealmSlug)}
              onSelectWonder={handleSelectWonder}
            />
          </div>

          {/* Touch-Friendly Bottom Wonder Quick-Jump Strip */}
          <nav className="panorama-wonder-dock" aria-label={ui.panoramaQuickStrip}>
            <div className="wonder-dock-scroll">
              {PANORAMA_WONDERS.map((wonder) => {
                const theme = getChapterTheme(wonder.themeSlug);
                return (
                  <button
                    key={wonder.id}
                    type="button"
                    className="wonder-dock-chip"
                    style={{ "--chip-accent": theme.accent, "--chip-soft": theme.soft } as React.CSSProperties}
                    onClick={() => handleSelectWonder(wonder)}
                  >
                    <span aria-hidden>{wonder.emoji}</span>
                    <b>{lang === "id" ? wonder.labelId : wonder.labelEn}</b>
                  </button>
                );
              })}
            </div>
          </nav>
        </section>
      )}

      {/* =====================================================================
          FAIRYTALE CHAPTER TOME OVERLAY ("PILIH BAB PETUALANGAN")
          Consistent theme with detailed distinct color per chapter!
         ===================================================================== */}
      {chaptersOpen && (
        <div
          className="modal-backdrop chapter-tome-backdrop"
          role="presentation"
          onMouseDown={() => setChaptersOpen(false)}
        >
          <section
            className="chapter-tome-modal"
            role="dialog"
            aria-modal="true"
            aria-label={ui.bookShelfHeading}
            onMouseDown={(e) => e.stopPropagation()}
          >
            <header className="tome-header">
              <div className="tome-title-wrap">
                <span className="tome-kicker">
                  <Sparkles size={14} aria-hidden /> {realms.length + 2} {ui.statWorlds} · {totalSpecimens}+ {ui.statSpecimens}
                </span>
                <h2>{ui.bookShelfHeading}</h2>
                <p>{ui.bookShelfSub}</p>
              </div>
              <button
                type="button"
                className="directory-close-btn"
                onClick={() => setChaptersOpen(false)}
                aria-label={ui.close}
              >
                <X size={20} />
              </button>
            </header>

            <div className="tome-toolbar">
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
                    onClick={() => setQuery("")}
                    aria-label={ui.close}
                  >
                    <X size={15} />
                  </button>
                )}
              </label>

              <button type="button" className="book-cta-surprise" onClick={openSurprisePage}>
                <Shuffle size={16} aria-hidden />
                <span>{ui.surpriseMe}</span>
              </button>
            </div>

            <nav className="hub-filters" aria-label={ui.bookShelfHeading}>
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

            <div className="hub-grid popup-grid tome-grid">
              {filteredRealms.map((realm, index) => {
                const Icon = REALM_ICONS[realm.iconName] ?? Sparkles;
                const loc = localizeRealm(realm, lang);
                const displayTitle = formatRealmTitle(realm, loc.title);
                const collage = REALM_COLLAGE[realm.slug];
                const theme = getChapterTheme(realm.slug);
                const volNumber = String(index + 1).padStart(2, "0");
                const previewSpecs = realm.specimenPreviews.slice(0, 3);
                const extraCount = Math.max(0, realm.specimenPreviews.length - previewSpecs.length);

                return (
                  <article
                    key={realm.slug}
                    className="hub-card popup-category-card tome-card"
                    style={chapterCssVars(realm.slug)}
                  >
                    <div className="card-color-ribbon" aria-hidden />
                    <div className="book-cover-body">
                      <div className="hub-card-top">
                        <span className="book-vol-badge">
                          <Icon size={14} aria-hidden />
                          <span>
                            {theme.emoji} {ui.volPrefix} {volNumber}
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

                      <div className="hub-specimen-chips">
                        {previewSpecs.map((spec) => (
                          <Link
                            key={spec.slug}
                            href={specimenHref(realm, locale.code, spec.slug)}
                            className="hub-chip"
                            onClick={() => playButtonPopSound(1)}
                          >
                            {localizeSpecimenName(spec.slug, spec.name, lang)}
                          </Link>
                        ))}
                        {extraCount > 0 && (
                          <button
                            type="button"
                            className="hub-chip hub-chip-more"
                            onClick={() => dispatch(openDirectoryAction(realm.slug))}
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
                          onClick={() => dispatch(openDirectoryAction(realm.slug))}
                          title={ui.browseList}
                        >
                          <List size={15} aria-hidden />
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}

              {showAnimalsAtlasCard && (
                <article className="hub-card popup-category-card tome-card" style={chapterCssVars("global-animals")}>
                  <div className="card-color-ribbon" aria-hidden />
                  <div className="book-cover-body">
                    <div className="hub-card-top">
                      <span className="book-vol-badge">
                        <PawPrint size={14} aria-hidden />
                        <span>🦁 {lang === "id" ? "Satwa Dunia" : "World Wildlife"}</span>
                      </span>
                      <span className="hub-card-count">94 {lang === "id" ? "spesies" : "species"}</span>
                    </div>
                    <Link href={`/${locale.code}/animals`} className="popup-stage-link">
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
                      <em className="hub-card-sub">{lang === "id" ? "Menurut benua & samudra" : "By continent & ocean"}</em>
                    </div>
                    <div className="hub-card-actions" style={{ marginTop: "auto" }}>
                      <Link href={`/${locale.code}/animals`} className="hub-card-cta">
                        <span>{ui.openChapter}</span>
                        <ArrowRight size={16} aria-hidden />
                      </Link>
                    </div>
                  </div>
                </article>
              )}

              {showGeographyCard && (
                <article className="hub-card popup-category-card tome-card" style={chapterCssVars("atlas")}>
                  <div className="card-color-ribbon" aria-hidden />
                  <div className="book-cover-body">
                    <div className="hub-card-top">
                      <span className="book-vol-badge">
                        <Compass size={14} aria-hidden />
                        <span>🌍 {lang === "id" ? "Atlas Dunia" : "World Atlas"}</span>
                      </span>
                      <span className="hub-card-count">250 {lang === "id" ? "negara" : "countries"}</span>
                    </div>
                    <Link href={`/${locale.code}/atlas`} className="popup-stage-link">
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
                      <h3>{lang === "id" ? "Atlas & Geografi Dunia" : "World Geography Atlas"}</h3>
                      <em className="hub-card-sub">{lang === "id" ? "Benua, samudra & negara" : "Continents, oceans & countries"}</em>
                    </div>
                    <div className="hub-card-actions" style={{ marginTop: "auto" }}>
                      <Link href={`/${locale.code}/atlas`} className="hub-card-cta">
                        <span>{ui.openChapter}</span>
                        <ArrowRight size={16} aria-hidden />
                      </Link>
                    </div>
                  </div>
                </article>
              )}
            </div>
          </section>
        </div>
      )}

      {/* =====================================================================
          CONTENTS DIRECTORY MODAL
         ===================================================================== */}
      {directoryRealm && (
        <div
          className="modal-backdrop"
          role="presentation"
          onMouseDown={() => setDirectoryRealmSlug(null)}
        >
          <section
            className="learning-modal directory-modal"
            role="dialog"
            aria-modal="true"
            aria-label={localizeRealm(directoryRealm, lang).title}
            style={chapterCssVars(directoryRealm.slug)}
            onMouseDown={(e) => e.stopPropagation()}
          >
            {(() => {
              const DirIcon = REALM_ICONS[directoryRealm.iconName] ?? Sparkles;
              const loc = localizeRealm(directoryRealm, lang);
              const theme = getChapterTheme(directoryRealm.slug);
              return (
                <>
                  <header className="directory-header">
                    <div className="directory-title-group">
                      <span className="directory-icon" style={{ background: theme.accent }}>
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
                        style={{ background: theme.accent }}
                      >
                        <span>{ui.enterAtlas}</span>
                        <ArrowRight size={15} aria-hidden />
                      </Link>
                      <button
                        type="button"
                        className="directory-close-btn"
                        onClick={() => setDirectoryRealmSlug(null)}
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
                          onClick={() => setDirectoryRealmSlug(null)}
                        >
                          <span className="directory-item-idx">{String(idx + 1).padStart(2, "0")}</span>
                          <div>
                            <strong>{localizeSpecimenName(spec.slug, spec.name, lang)}</strong>
                            <small>{spec.scientificName}</small>
                          </div>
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
    </main>
  );
}
