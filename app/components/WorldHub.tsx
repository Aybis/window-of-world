"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Compass,
  Feather,
  Fish,
  Heart,
  List,
  Moon,
  Orbit,
  PawPrint,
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
  getSoundEnabledServerSnapshot,
  isSoundEnabled,
  playBackToCoverSound,
  playButtonPopSound,
  playOpenWindowSound,
  setSoundEnabled as persistSoundEnabled,
  subscribeSoundEnabled,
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
import {
  hydrateLearningLevel,
  setLearningLevel,
  type LearningLevel,
} from "../store/slices/preferencesSlice";

const REALM_ICONS: Record<string, typeof Heart> = {
  Heart,
  Wheat,
  Sprout,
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
};

/** Verified multi-item illustration collages for each category card. */
const REALM_COLLAGE: Record<string, { images: string[]; dark?: boolean }> = {
  anatomy: {
    images: [
      "/anatomy/heart/organ.webp",
      "/anatomy/brain/organ.webp",
      "/anatomy/lungs/organ.webp",
      "/anatomy/eyeball/organ.webp",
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
      "/worlds/plants/angiosperm-flower.jpg",
      "/worlds/plants/leaf-section.jpg",
      "/worlds/plants/fern-frond.jpg",
      "/worlds/plants/pine-cone.jpg",
    ],
  },
  planets: {
    dark: true,
    images: [
      "/worlds/planets/earth.jpg",
      "/worlds/planets/jupiter.jpg",
      "/worlds/planets/mars.jpg",
      "/worlds/planets/neptune.jpg",
    ],
  },
  astrology: {
    dark: true,
    images: [
      "/worlds/astrology/cassiopeia.jpg",
      "/worlds/astrology/leo.jpg",
      "/worlds/astrology/aries.jpg",
      "/worlds/astrology/gemini.jpg",
    ],
  },
  animals: {
    images: [
      "/worlds/animals/emperor-penguin.jpg",
      "/worlds/animals/peregrine-falcon.jpg",
      "/worlds/animals/poison-dart-frog.jpg",
      "/worlds/animals/honeybee.jpg",
    ],
  },
  "ground-animals": {
    images: [
      "/worlds/ground-animals/african-elephant.jpg",
      "/worlds/ground-animals/bengal-tiger.jpg",
      "/worlds/ground-animals/komodo-dragon.jpg",
      "/worlds/ground-animals/sunda-pangolin.jpg",
    ],
  },
  "sea-animals": {
    images: [
      "/worlds/sea-animals/blue-whale.jpg",
      "/worlds/sea-animals/great-white-shark.jpg",
      "/worlds/sea-animals/giant-pacific-octopus.jpg",
      "/worlds/sea-animals/manta-ray.jpg",
    ],
  },
  "sea-life": {
    images: [
      "/worlds/sea-life/coral-reef.jpg",
      "/worlds/sea-life/giant-kelp.jpg",
      "/worlds/sea-life/chambered-nautilus.jpg",
      "/worlds/sea-life/mangrove-roots.jpg",
    ],
  },
  "night-animals": {
    images: [
      "/worlds/night-animals/barn-owl.jpg",
      "/worlds/night-animals/fennec-fox.jpg",
      "/worlds/night-animals/horseshoe-bat.jpg",
      "/worlds/night-animals/philippine-tarsier.jpg",
    ],
  },
  "night-life": {
    dark: true,
    images: [
      "/worlds/night-life/aurora-borealis.jpg",
      "/worlds/night-life/bioluminescent-bay.jpg",
      "/worlds/night-life/night-water-lily.jpg",
      "/worlds/night-life/ghost-fungus.jpg",
    ],
  },
};

const GROUPS = ["All Worlds", "Human & Botany", "Cosmos", "Land & Wildlife", "Ocean", "Nocturnal"] as const;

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

function PopupCollage({
  images,
  dark = false,
}: {
  images: string[];
  dark?: boolean;
}) {
  return (
    <div className={`popup-collage ${dark ? "dark" : ""}`} aria-hidden>
      <div className="popup-floor-shadow" />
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

  const transitionTimerRef = useRef<number | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const group = useAppSelector((s) => s.hub.group);
  const query = useAppSelector((s) => s.hub.query);
  const directoryRealmSlug = useAppSelector((s) => s.hub.directoryRealmSlug);
  const directoryQuery = useAppSelector((s) => s.hub.directoryQuery);
  const directorySubGroup = useAppSelector((s) => s.hub.directorySubGroup);
  const learningLevel = useAppSelector((s) => s.preferences.learningLevel);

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

  const handleOpenWindow = () => {
    if (viewState !== "cover") return;
    playOpenWindowSound();
    setViewState("entering");

    const duration = prefersReducedMotion ? 260 : 650;
    if (transitionTimerRef.current !== null) {
      window.clearTimeout(transitionTimerRef.current);
    }
    transitionTimerRef.current = window.setTimeout(() => {
      transitionTimerRef.current = null;
      setViewState("world");
      if (typeof window !== "undefined") {
        window.history.replaceState(null, "", `/${locale.code}?open=1`);
      }
    }, duration);
  };

  const handleBackToCover = () => {
    if (transitionTimerRef.current !== null) {
      window.clearTimeout(transitionTimerRef.current);
      transitionTimerRef.current = null;
    }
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
    dispatch(hydrateLearningLevel());
  }, [dispatch]);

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
    return () => {
      if (transitionTimerRef.current !== null) {
        window.clearTimeout(transitionTimerRef.current);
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

  const readerLevels: Array<{ id: LearningLevel; label: string; emoji: string }> = [
    { id: "explorer", label: ui.readerExplorer, emoji: "🌱" },
    { id: "student", label: ui.readerStudent, emoji: "🔭" },
    { id: "teacher", label: ui.readerTeacher, emoji: "📚" },
  ];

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

  return (
    <main className={`hub-shell ${isCoverView ? "is-cover-mode" : "is-world-mode"}`}>
      {/* =====================================================================
          TOP NAVIGATION BAR (Clean & unobtrusive on cover, lively inside world)
         ===================================================================== */}
      <header
        className={`hub-topbar ${isCoverView ? "is-cover-topbar" : ""} ${
          viewState === "entering" ? "is-fading-out" : ""
        }`}
      >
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
              href={viewState === "world" ? "/en?open=1" : "/en"}
              className={lang === "en" ? "active" : ""}
              onClick={() => playButtonPopSound(0)}
            >
              EN
            </Link>
            <Link
              href={viewState === "world" ? "/id?open=1" : "/id"}
              className={lang === "id" ? "active" : ""}
              onClick={() => playButtonPopSound(0)}
            >
              ID
            </Link>
          </div>
        </div>
      </header>

      {/* =====================================================================
          STEP 1: ILLUSTRATED COVER EXPERIENCE ("JENDELA DUNIA")
         ===================================================================== */}
      {isCoverView && (
        <section
          className={`window-cover-stage ${viewState === "entering" ? "is-entering" : ""}`}
          aria-label={ui.brandTitle}
        >
          <div className="window-cover-card">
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

              {/* Warm sunlit portal flash synced with zoom-in entering transition */}
              <div className="window-portal-bloom" aria-hidden="true" />
            </div>

            {/* Compact Lower Safe-Area UI Overlay (never blocks center characters) */}
            <div className="window-cover-overlay">
              <p className="window-cover-welcome">{ui.coverWelcome}</p>

              <button
                type="button"
                className="window-open-cta"
                onClick={handleOpenWindow}
                disabled={viewState === "entering"}
              >
                <Sparkles size={20} className="cta-icon-left" aria-hidden />
                <span>{ui.openCoverBtn}</span>
                <Compass size={20} className="cta-icon-right" aria-hidden />
              </button>
            </div>
          </div>
        </section>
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
                <div className="book-reader-pills" role="group" aria-label={ui.readerModeLabel}>
                  {readerLevels.map((lvl) => (
                    <button
                      key={lvl.id}
                      type="button"
                      className={`book-reader-pill ${learningLevel === lvl.id ? "active" : ""}`}
                      aria-pressed={learningLevel === lvl.id}
                      onClick={() => {
                        playButtonPopSound(2);
                        dispatch(setLearningLevel(lvl.id));
                      }}
                    >
                      <span aria-hidden>{lvl.emoji}</span>
                      <span>{lvl.label}</span>
                    </button>
                  ))}
                </div>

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
                      {collage && <PopupCollage images={collage.images} dark={collage.dark} />}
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
                          {localizeSpecimenName(spec.slug, spec.name, lang)}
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
                        {ui.volPrefix} 12 · {lang === "id" ? "Satwa Global" : "Global Wildlife"}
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
                        "/animals/ailuropoda-melanoleuca.jpg",
                        "/animals/acinonyx-jubatus.jpg",
                        "/animals/ara-macao.jpg",
                        "/animals/amphiprion-ocellaris.jpg",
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
                        {ui.volPrefix} 13 · {lang === "id" ? "Atlas Dunia" : "World Atlas"}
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
                        "/atlas/asia.jpg",
                        "/atlas/africa.jpg",
                        "/atlas/europe.jpg",
                        "/atlas/pacific.jpg",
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
                          <strong>{localizeSpecimenName(spec.slug, spec.name, lang)}</strong>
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
    </main>
  );
}
