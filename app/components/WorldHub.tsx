"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowRight,
  Book,
  BookMarked,
  BookOpen,
  Compass,
  Feather,
  Fish,
  GraduationCap,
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
  Waves,
  Wheat,
  X,
} from "lucide-react";
import type { RealmOverview } from "@/db/queries";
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

/** Verified multi-item illustration collages for each category pop-up diorama. */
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

export function WorldHub({
  locale,
  realms,
  dbSource,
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

  const [bookState, setBookState] = useState<"closed" | "opening" | "open">(
    initialOpen ? "open" : "closed",
  );

  const group = useAppSelector((s) => s.hub.group);
  const query = useAppSelector((s) => s.hub.query);
  const directoryRealmSlug = useAppSelector((s) => s.hub.directoryRealmSlug);
  const directoryQuery = useAppSelector((s) => s.hub.directoryQuery);
  const directorySubGroup = useAppSelector((s) => s.hub.directorySubGroup);
  const learningLevel = useAppSelector((s) => s.preferences.learningLevel);

  const setGroup = (value: string) => dispatch(setHubGroup(value));
  const setQuery = (value: string) => {
    dispatch(setHubQuery(value));
    if (value.trim() && bookState === "closed") {
      setBookState("open");
    }
  };
  const setDirectoryRealmSlug = (value: string | null) =>
    value ? dispatch(openDirectoryAction(value)) : dispatch(closeDirectory());
  const setDirectoryQuery = (value: string) => dispatch(setDirectoryQueryAction(value));
  const setDirectorySubGroup = (value: string) => dispatch(setDirectorySubGroupAction(value));

  const openTheBook = () => {
    if (bookState !== "closed") return;
    setBookState("opening");
    window.setTimeout(() => {
      setBookState("open");
    }, 680);
  };

  const closeTheBook = () => {
    setBookState("closed");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  useEffect(() => {
    document.title = ui.metaTitle;
  }, [ui.metaTitle]);

  useEffect(() => {
    dispatch(hydrateLearningLevel());
  }, [dispatch]);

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
    dispatch(openDirectoryAction(realmSlug));
  };

  const openSurprisePage = () => {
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

  const coverShowcase = [
    {
      label: lang === "id" ? "Anatomi" : "Anatomy",
      img: "/anatomy/heart/organ.webp",
      bg: "#fdece7",
      href: `/${locale.code}/anatomy`,
    },
    {
      label: lang === "id" ? "Hewan" : "Animals",
      img: "/worlds/ground-animals/african-elephant.jpg",
      bg: "#f7efe1",
      href: `/${locale.code}/world/ground-animals`,
    },
    {
      label: lang === "id" ? "Tumbuhan" : "Plants",
      img: "/worlds/plants/angiosperm-flower.jpg",
      bg: "#eaf4ec",
      href: `/${locale.code}/world/plants`,
    },
    {
      label: lang === "id" ? "Sayuran & Biji" : "Vegetables & Seeds",
      img: "/seeds/pea/hero.webp",
      bg: "#f4f6e4",
      href: `/${locale.code}/seeds`,
    },
    {
      label: lang === "id" ? "Astronomi" : "Astronomy",
      img: "/worlds/planets/earth.jpg",
      bg: "#151d38",
      dark: true,
      href: `/${locale.code}/world/planets`,
    },
    {
      label: lang === "id" ? "Samudra" : "Ocean",
      img: "/worlds/sea-animals/blue-whale.jpg",
      bg: "#e6f2f7",
      href: `/${locale.code}/world/sea-animals`,
    },
  ];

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

  return (
    <main className="hub-shell">
      <header className="hub-topbar">
        <div className="hub-brand">
          <span className="book-emblem" aria-hidden>
            <BookOpen size={20} />
          </span>
          <div>
            <strong>
              Window of the World<sup>✦</sup>
            </strong>
            <em>{ui.tagline}</em>
          </div>
        </div>

        <label className="hub-search">
          <Search size={16} aria-hidden />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={ui.searchPlaceholder}
          />
          {query && (
            <button
              type="button"
              className="hub-search-clear"
              onClick={() => setQuery("")}
              aria-label={ui.close}
            >
              <X size={14} />
            </button>
          )}
        </label>

        <div className="hub-header-right">
          {bookState === "open" && (
            <button
              type="button"
              className="hub-cover-toggle"
              onClick={closeTheBook}
              title={ui.closeCoverBtn}
            >
              <Book size={14} aria-hidden />
              <span>{ui.closeCoverBtn}</span>
            </button>
          )}

          <span
            className="hub-db-badge"
            title={dbSource === "postgres" ? ui.dbConnected : ui.dbFallback}
          >
            <BookMarked size={13} aria-hidden />
            <span>{dbSource === "postgres" ? ui.dbConnected : ui.dbFallback}</span>
          </span>

          <div className="lang-toggle" role="group" aria-label="Language">
            <Link href={bookState === "open" ? "/en?open=1" : "/en"} className={lang === "en" ? "active" : ""}>
              EN
            </Link>
            <Link href={bookState === "open" ? "/id?open=1" : "/id"} className={lang === "id" ? "active" : ""}>
              ID
            </Link>
          </div>
        </div>
      </header>

      {/* =====================================================================
          STATE 1: CLOSED HARDCOVER FRONT COVER WITH 3D OPENING ANIMATION
         ===================================================================== */}
      {bookState !== "open" && (
        <section className="closed-book-stage" aria-label={ui.heroTitle}>
          <div className={`closed-book-3d ${bookState === "opening" ? "is-opening" : ""}`}>
            {/* Inside peeking page revealed underneath as the cover swings open */}
            <div className="book-under-page" aria-hidden>
              <div className="under-page-inner">
                <span className="under-page-badge">✦ {ui.bookShelfHeading}</span>
                <p>{ui.heroDesc}</p>
                <div className="under-page-thumbs">
                  <img src="/anatomy/heart/organ.webp" alt="" />
                  <img src="/worlds/ground-animals/african-elephant.jpg" alt="" />
                  <img src="/worlds/plants/angiosperm-flower.jpg" alt="" />
                  <img src="/seeds/sunflower/hero.webp" alt="" />
                </div>
              </div>
            </div>

            {/* Layered paper edges on right side of closed book */}
            <div className="closed-book-pages-edge" aria-hidden />

            {/* Silk ribbon hanging out bottom */}
            <span className="closed-book-ribbon" aria-hidden />

            {/* Front Hardcover Flap (swings open in 3D on click!) */}
            <div className="closed-book-cover">
              <div className="cover-spine" aria-hidden>
                <span className="cover-spine-gold" />
                <span className="cover-spine-text">WINDOW OF THE WORLD · VOL. I–XIII</span>
                <span className="cover-spine-gold" />
              </div>

              <div className="cover-front-face">
                <div className="cover-gold-border">
                  <div className="cover-top-strip">
                    <span className="cover-edition-pill">
                      <Sparkles size={13} aria-hidden /> {ui.eyebrow}
                    </span>
                    <span className="cover-volume-count">
                      {realms.length + 2} {ui.statWorlds} · {totalSpecimens}+ {ui.statSpecimens}
                    </span>
                  </div>

                  <div className="cover-title-block">
                    <h1>{lang === "id" ? "Jendela Dunia" : "Window of the World"}</h1>
                    <p>{ui.heroTitle}</p>
                  </div>

                  {/* Cover Illustrated Collage of Everything Inside the Book */}
                  <div className="cover-medallion-frame">
                    <span className="cover-inside-label">{ui.coverInsideLabel}</span>
                    <div className="cover-collage-grid">
                      {coverShowcase.map((item) => (
                        <button
                          key={item.label}
                          type="button"
                          className={`cover-collage-tile ${item.dark ? "dark" : ""}`}
                          style={{ "--tile-bg": item.bg } as React.CSSProperties}
                          onClick={openTheBook}
                        >
                          <span className="cover-tile-art">
                            <img src={item.img} alt={item.label} width={110} height={110} />
                          </span>
                          <strong>{item.label}</strong>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="cover-actions">
                    <button
                      type="button"
                      className="cover-open-btn"
                      onClick={openTheBook}
                    >
                      <BookOpen size={19} aria-hidden />
                      <span>{ui.openCoverBtn}</span>
                      <ArrowRight size={17} aria-hidden />
                    </button>
                    <button
                      type="button"
                      className="cover-surprise-btn"
                      onClick={openSurprisePage}
                    >
                      <Shuffle size={16} aria-hidden />
                      <span>{ui.surpriseMe}</span>
                    </button>
                  </div>

                  <small className="cover-hint">{ui.coverHint}</small>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* =====================================================================
          STATE 2: OPEN POP-UP ILLUSTRATED ENCYCLOPEDIA BOOK SPREAD
         ===================================================================== */}
      {bookState === "open" && (
        <section className="open-popup-book" aria-label={ui.bookShelfHeading}>
          <div className="book-hardcover-frame open-book-reveal">
            <span className="book-ribbon" aria-hidden />

            {/* Top Index Tabs sticking cleanly inside the open book header */}
            <div className="open-book-paper">
              <div className="open-book-header-spread">
                <div className="open-book-intro-left">
                  <div className="book-page-header">
                    <span className="book-eyebrow">
                      <Sparkles size={13} aria-hidden /> {ui.bookShelfHeading}
                    </span>
                    <span className="book-folio">I</span>
                  </div>
                  <h1>{ui.heroTitle}</h1>
                  <p className="book-lead">{ui.heroDesc}</p>
                </div>

                <div className="open-book-intro-right">
                  <div className="book-page-header">
                    <span className="book-page-kicker">{ui.readerModeLabel}</span>
                    <span className="book-folio">II</span>
                  </div>
                  <div className="book-reader-pills" role="group" aria-label={ui.readerModeLabel}>
                    {readerLevels.map((lvl) => (
                      <button
                        key={lvl.id}
                        type="button"
                        className={`book-reader-pill ${learningLevel === lvl.id ? "active" : ""}`}
                        aria-pressed={learningLevel === lvl.id}
                        onClick={() => dispatch(setLearningLevel(lvl.id))}
                      >
                        <span aria-hidden>{lvl.emoji}</span>
                        <span>{lvl.label}</span>
                      </button>
                    ))}
                  </div>
                  <div className="open-book-quick-row">
                    <button type="button" className="book-cta-surprise" onClick={openSurprisePage}>
                      <Shuffle size={15} aria-hidden />
                      <span>{ui.surpriseMe}</span>
                    </button>
                    <div className="open-book-mini-stats">
                      <span><strong>{realms.length + 2}</strong> {ui.statWorlds}</span>
                      <span>·</span>
                      <span><strong>{totalSpecimens}+</strong> {ui.statSpecimens}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Chapter Category Tabs */}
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

              {/* Pop-Up Category Diorama Cards with Multi-Item Collages */}
              <div className="hub-grid popup-grid" aria-label="Pop-up illustrated book categories">
                {filteredRealms.map((realm, index) => {
                  const Icon = REALM_ICONS[realm.iconName] ?? Sparkles;
                  const loc = localizeRealm(realm, lang);
                  const displayTitle = formatRealmTitle(realm, loc.title);
                  const collage = REALM_COLLAGE[realm.slug];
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
                          "--realm-accent": realm.accentColor,
                          "--realm-tint": realm.bgTint,
                          "--popup-delay": `${Math.min(index * 45, 360)}ms`,
                        } as React.CSSProperties
                      }
                    >
                      <div className="book-spine" aria-hidden>
                        <span className="book-spine-band" />
                        <span className="book-spine-vol">{volNumber}</span>
                        <span className="book-spine-band" />
                      </div>

                      <div className="book-cover-body">
                        <div className="hub-card-top">
                          <span className="book-vol-badge">
                            <Icon size={14} aria-hidden />
                            <span>
                              {ui.volPrefix} {volNumber} · {loc.groupName}
                            </span>
                          </span>
                          <span className="hub-card-count">
                            {realm.specimenCount} {ui.specimensUnit}
                          </span>
                        </div>

                        {/* 3D Pop-Up Illustration Cluster of Contents inside this Category */}
                        <Link
                          href={`/${locale.code}${realm.routePath}`}
                          className="popup-stage-link"
                          aria-label={displayTitle}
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
                          <Link href={`/${locale.code}${realm.routePath}`} className="hub-card-cta">
                            <span>{ui.openChapter}</span>
                            <ArrowRight size={15} aria-hidden />
                          </Link>
                          <button
                            type="button"
                            className="hub-card-list-btn"
                            onClick={() => openDirectory(realm.slug)}
                            title={`${ui.browseList} (${realm.specimenCount})`}
                          >
                            <List size={14} aria-hidden />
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
                        "--realm-accent": "#b4632f",
                        "--realm-tint": "#f8efe4",
                        "--popup-delay": "240ms",
                      } as React.CSSProperties
                    }
                  >
                    <div className="book-spine" aria-hidden>
                      <span className="book-spine-band" />
                      <span className="book-spine-vol">12</span>
                      <span className="book-spine-band" />
                    </div>
                    <div className="book-cover-body">
                      <div className="hub-card-top">
                        <span className="book-vol-badge">
                          <PawPrint size={14} aria-hidden />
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
                        <Link href={`/${locale.code}/animals`} className="hub-chip">
                          🐼 Asia
                        </Link>
                        <Link href={`/${locale.code}/animals`} className="hub-chip">
                          🦁 {lang === "id" ? "Afrika" : "Africa"}
                        </Link>
                        <Link href={`/${locale.code}/animals`} className="hub-chip">
                          🐋 {lang === "id" ? "Samudra" : "Oceans"}
                        </Link>
                        <Link href={`/${locale.code}/animals`} className="hub-chip">
                          🦜 {lang === "id" ? "Amerika" : "Americas"}
                        </Link>
                      </div>
                      <div className="hub-card-actions">
                        <Link href={`/${locale.code}/animals`} className="hub-card-cta">
                          <span>{ui.openChapter}</span>
                          <ArrowRight size={15} aria-hidden />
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
                        "--realm-accent": "#2c7964",
                        "--realm-tint": "#e9f3ee",
                        "--popup-delay": "285ms",
                      } as React.CSSProperties
                    }
                  >
                    <div className="book-spine" aria-hidden>
                      <span className="book-spine-band" />
                      <span className="book-spine-vol">13</span>
                      <span className="book-spine-band" />
                    </div>
                    <div className="book-cover-body">
                      <div className="hub-card-top">
                        <span className="book-vol-badge">
                          <Compass size={14} aria-hidden />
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
                        <Link href={`/${locale.code}/atlas/asia`} className="hub-chip">
                          🏔️ Asia
                        </Link>
                        <Link href={`/${locale.code}/atlas/africa`} className="hub-chip">
                          🦁 {lang === "id" ? "Afrika" : "Africa"}
                        </Link>
                        <Link href={`/${locale.code}/atlas/europe`} className="hub-chip">
                          🏰 {lang === "id" ? "Eropa" : "Europe"}
                        </Link>
                        <Link href={`/${locale.code}/atlas/pacific`} className="hub-chip">
                          🌊 {lang === "id" ? "Samudra" : "Oceans"}
                        </Link>
                      </div>
                      <div className="hub-card-actions">
                        <Link href={`/${locale.code}/atlas`} className="hub-card-cta">
                          <span>{ui.openChapter}</span>
                          <ArrowRight size={15} aria-hidden />
                        </Link>
                      </div>
                    </div>
                  </article>
                )}
              </div>

              <footer className="open-book-footer">
                <p>{ui.bookColophon}</p>
              </footer>
            </div>
          </div>
        </section>
      )}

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
            style={{ "--realm-accent": directoryRealm.accentColor } as React.CSSProperties}
            onMouseDown={(e) => e.stopPropagation()}
          >
            {(() => {
              const DirIcon = REALM_ICONS[directoryRealm.iconName] ?? Sparkles;
              const loc = localizeRealm(directoryRealm, lang);
              return (
                <>
                  <header className="directory-header">
                    <div className="directory-title-group">
                      <span className="directory-icon" style={{ background: directoryRealm.accentColor }}>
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
                        style={{ background: directoryRealm.accentColor }}
                      >
                        <span>{ui.enterAtlas}</span>
                        <ArrowRight size={14} aria-hidden />
                      </Link>
                      <button
                        type="button"
                        className="directory-close-btn"
                        onClick={() => setDirectoryRealmSlug(null)}
                        aria-label={ui.close}
                      >
                        <X size={17} />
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
