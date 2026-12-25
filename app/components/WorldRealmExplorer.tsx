"use client";

import { useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import {
  Apple,
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Feather,
  Fish,
  Heart,
  Moon,
  NotebookPen,
  Orbit,
  PawPrint,
  Rocket,
  Sparkles,
  Sprout,
  Stars,
  Waves,
  Wheat,
  X,
} from "lucide-react";
import type { RealmRow, SpecimenRow } from "@/db/schema";
import { type LocaleConfig } from "../i18n/config";
import {
  getWorldUi,
  localizeRealm,
  localizeSpecimenName,
  localizeSpecimenSubtitle,
  localizeSubGroup,
  resolveWorldLang,
  SPECIMEN_ID,
  SUBGROUP_ID,
} from "../i18n/worlds";
import { LessonDock } from "../learn/LessonDock";
import { BookPageNav } from "./BookPageNav";
import { BookPageStrip, type BookPageStripItem } from "./BookPageStrip";
import { ChapterQuickSwitcher } from "./ChapterQuickSwitcher";
import { EvolutionTimeline } from "./EvolutionTimeline";
import { ReadAloudButton } from "./ReadAloudButton";
import { getEvolutionOrStoryStages, getKidShortStory, getVisualFactIcon } from "../lib/kidStoryData";
import { chapterCssVars, getChapterTheme } from "../lib/storybookTheme";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import {
  hydrateRealmStudy,
  saveRealmNote,
  toggleRealmBookmark,
} from "../store/slices/studySlice";

const SolarSystem = dynamic(() => import("./SolarSystem"), { ssr: false });

const RealmThreeViewer = dynamic(
  () => import("./RealmThreeViewer").then((m) => m.RealmThreeViewer),
  {
    ssr: false,
    loading: () => <section className="viewer-shell" aria-hidden />,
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

const EMPTY_SLUGS: string[] = [];
const EMPTY_NOTES: Record<string, string> = {};

type Props = {
  locale: LocaleConfig;
  realm: RealmRow;
  specimens: SpecimenRow[];
  allRealms: Array<{ slug: string; title: string; routePath: string; accentColor: string }>;
  initialSpecimenSlug?: string;
  extraLink?: { href: string; label: string };
};

export function WorldRealmExplorer({
  locale,
  realm,
  specimens,
  initialSpecimenSlug,
  extraLink,
}: Props) {
  const lang = resolveWorldLang(locale.code);
  const ui = getWorldUi(lang);
  const locRealm = localizeRealm(realm, lang);

  const initial =
    specimens.find((item) => item.slug === initialSpecimenSlug) ?? specimens[0];

  const dispatch = useAppDispatch();
  const planets = realm.slug === "planets";
  const [systemOpen, setSystemOpen] = useState(planets);
  const [solarZoomedSlug, setSolarZoomedSlug] = useState<string | null>(
    planets && initialSpecimenSlug ? initialSpecimenSlug : null,
  );
  const [activeSlug, setActiveSlug] = useState(initial?.slug ?? "");
  const [query, setQuery] = useState("");
  const [subGroupFilter, setSubGroupFilter] = useState<string>("ALL");
  const [autoRotate, setAutoRotate] = useState(true);
  const [quizActive, setQuizActive] = useState(false);
  const [savedOnly, setSavedOnly] = useState(false);
  const [modal, setModal] = useState<"lesson" | "notes" | "library" | null>(null);
  const [turnDir, setTurnDir] = useState<"next" | "prev">("next");
  const [activeVariant3d, setActiveVariant3d] = useState<string>(initial?.slug ?? "");
  const [focusedHotspotId, setFocusedHotspotId] = useState<string | null>(null);
  const [launchSignal, setLaunchSignal] = useState(0);

  const chapterTheme = getChapterTheme(realm.slug);

  const savedSlugs = useAppSelector((s) => s.study.bookmarksByRealm[realm.slug] ?? EMPTY_SLUGS);
  const notesBySlug = useAppSelector((s) => s.study.notesByRealm[realm.slug] ?? EMPTY_NOTES);
  const noteStatusKey = useAppSelector((s) => s.study.noteStatusByRealm[realm.slug] ?? "idle");

  const noteStatus =
    noteStatusKey === "saving"
      ? ui.saving
      : noteStatusKey === "savedDb"
        ? ui.savedToDb
        : noteStatusKey === "savedLocal"
          ? ui.savedLocally
          : null;

  const specimen = specimens.find((item) => item.slug === activeSlug) ?? specimens[0];

  const orderedSpecimens = useMemo(() => {
    const groups = new Map<string, SpecimenRow[]>();
    for (const item of specimens) {
      const key = item.subGroup || "Featured";
      const list = groups.get(key) ?? [];
      list.push(item);
      groups.set(key, list);
    }
    return Array.from(groups.values()).flat();
  }, [specimens]);

  const currentIndex = Math.max(
    0,
    orderedSpecimens.findIndex((item) => item.slug === specimen?.slug),
  );
  const prevSpecimen = currentIndex > 0 ? orderedSpecimens[currentIndex - 1] : undefined;
  const nextSpecimen =
    currentIndex < orderedSpecimens.length - 1 ? orderedSpecimens[currentIndex + 1] : undefined;

  const goToSpecimen = (slug: string, explicitDir?: "next" | "prev") => {
    const nextIdx = orderedSpecimens.findIndex((item) => item.slug === slug);
    setTurnDir(explicitDir ?? (nextIdx >= 0 && nextIdx < currentIndex ? "prev" : "next"));
    setActiveSlug(slug);
    setActiveVariant3d(slug);
    setFocusedHotspotId(null);
    if (planets && systemOpen) {
      setSolarZoomedSlug(slug);
    } else {
      setSystemOpen(false);
    }
    setQuizActive(false);
  };

  const selection = systemOpen ? "" : `?specimen=${specimen.slug}`;
  const RealmIcon = REALM_ICONS[realm.iconName] ?? Sparkles;
  void RealmIcon;

  const specimenDisplayName = specimen
    ? localizeSpecimenName(specimen.slug, specimen.name, lang)
    : "";
  const specimenDisplaySubtitle = specimen
    ? localizeSpecimenSubtitle(specimen.slug, specimen.subtitle, lang)
    : "";

  // Hydrate bookmarks, notes, and sidebar state via Redux studySlice
  useEffect(() => {
    void dispatch(hydrateRealmStudy({ realmSlug: realm.slug }));
  }, [dispatch, realm.slug]);

  useEffect(() => {
    document.title = `${specimenDisplayName || locRealm.title} · Window of the World`;
  }, [specimenDisplayName, locRealm.title]);

  useEffect(() => {
    if (!modal) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setModal(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [modal]);

  useEffect(() => {
    const onPageTurn = (e: KeyboardEvent) => {
      if (modal || quizActive) return;
      const target = e.target as HTMLElement | null;
      if (target?.matches("input, textarea, select, [contenteditable='true']")) return;
      if (document.querySelector("dialog[open]")) return;
      if (e.key === "ArrowLeft" && prevSpecimen) {
        goToSpecimen(prevSpecimen.slug, "prev");
      } else if (e.key === "ArrowRight" && nextSpecimen) {
        goToSpecimen(nextSpecimen.slug, "next");
      }
    };
    window.addEventListener("keydown", onPageTurn);
    return () => window.removeEventListener("keydown", onPageTurn);
  }, [modal, quizActive, prevSpecimen, nextSpecimen]);

  const allSubGroups = useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of specimens) {
      const key = item.subGroup || "Featured";
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
    return Array.from(counts.entries());
  }, [specimens]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return specimens.filter((item) => {
      if (savedOnly && !savedSlugs.includes(item.slug)) return false;
      if (subGroupFilter !== "ALL" && (item.subGroup || "Featured") !== subGroupFilter) return false;
      if (!q) return true;
      const idName = SPECIMEN_ID[item.slug]?.name ?? "";
      const idSub = SUBGROUP_ID[item.subGroup] ?? "";
      return `${item.slug.replaceAll("-", " ")} ${item.name} ${idName} ${item.scientificName} ${item.systemCategory} ${item.subGroup} ${idSub}`
        .toLowerCase()
        .includes(q);
    });
  }, [specimens, query, savedOnly, savedSlugs, subGroupFilter]);

  const toggleSaved = (slug: string) => {
    void dispatch(toggleRealmBookmark({ realmSlug: realm.slug, specimenSlug: slug }));
  };

  const saveNote = (slug: string, content: string) => {
    void dispatch(saveRealmNote({ realmSlug: realm.slug, specimenSlug: slug, content }));
  };

  const groupedFiltered = useMemo(() => {
    const groups = new Map<string, SpecimenRow[]>();
    for (const item of filtered) {
      const key = item.subGroup || "Featured";
      const list = groups.get(key) ?? [];
      list.push(item);
      groups.set(key, list);
    }
    return Array.from(groups.entries());
  }, [filtered]);

  const isDarkRealm = realm.slug === "planets" || realm.slug === "astrology" || realm.slug === "night-life";

  const stripItems = useMemo<BookPageStripItem[]>(() => {
    const list = groupedFiltered.flatMap(([, items]) => items);
    return list.map((item) => ({
      id: item.slug,
      label: localizeSpecimenName(item.slug, item.name, lang),
      sublabel: item.scientificName,
      imageUrl: item.modelConfig.imageUrl,
      accent: item.accentColor,
      saved: savedSlugs.includes(item.slug),
      darkImage: isDarkRealm,
    }));
  }, [groupedFiltered, lang, savedSlugs, isDarkRealm]);

  const stripFilterOptions = useMemo(() => {
    if (allSubGroups.length <= 1) return undefined;
    return [
      { value: "ALL", label: `${ui.allSubGroups} (${specimens.length})` },
      ...allSubGroups.map(([sg, count]) => ({
        value: sg,
        label: `${localizeSubGroup(sg, lang)} (${count})`,
      })),
    ];
  }, [allSubGroups, specimens.length, ui.allSubGroups, lang]);

  if (!specimen) return null;

  const kidStory = getKidShortStory(specimen, lang);
  const evolutionData = getEvolutionOrStoryStages(specimen, lang);
  const isIllustrationAvailable =
    Boolean(specimen.modelConfig.imageUrl) && !specimen.modelConfig.imageUrl?.endsWith(".svg");

  const handleTriggerVariant = (variant: string) => {
    if (variant === "launch") {
      setLaunchSignal((n) => n + 1);
    } else {
      setActiveVariant3d(variant);
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleFocusHotspot = (hotspotId: string) => {
    setFocusedHotspotId(hotspotId);
    setSystemOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <main className="app-shell world-explorer storybook-chapter-shell" style={chapterCssVars(realm.slug)}>
      <header className="topbar">
        <div className="topbar-left">
          <Link href={`/${locale.code}?open=1`} className="hub-back-pill" aria-label={ui.storyWorldBtn} title={ui.storyWorldBtn}>
            <ArrowLeft size={14} aria-hidden />
            <span>🏰 {ui.storyWorldBtn}</span>
          </Link>
          <span className="brand" style={{ cursor: "default" }}>
            <strong style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
              <span aria-hidden>{chapterTheme.emoji}</span>
              {locRealm.title}
            </strong>
          </span>
        </div>

        <div style={{ marginInlineStart: "auto", display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          <ChapterQuickSwitcher localeCode={locale.code} activeSlug={realm.slug} />
          {extraLink && (
            <Link href={extraLink.href} className="hub-back-pill">
              <span>{extraLink.label}</span>
              <ArrowRight size={13} aria-hidden />
            </Link>
          )}
          <div className="lang-toggle" role="group" aria-label={lang === "id" ? "Bahasa" : "Language"}>
            <Link href={`/en/world/${realm.slug}${selection}`} className={lang === "en" ? "active" : ""}>
              EN
            </Link>
            <Link href={`/id/world/${realm.slug}${selection}`} className={lang === "id" ? "active" : ""}>
              ID
            </Link>
          </div>
        </div>
      </header>

      <div
        className="book-workspace-frame"
        style={{ "--book-cover": realm.accentColor } as React.CSSProperties}
      >
        <BookPageStrip
          items={stripItems}
          activeId={specimen.slug}
          onSelect={(slug) => goToSpecimen(slug)}
          title={ui.allPagesInChapter}
          totalCount={specimens.length}
          pageLabel={ui.pageLabel}
          searchQuery={query}
          onSearchChange={setQuery}
          searchPlaceholder={`${ui.realmSearchPlaceholder} ${locRealm.title.toLowerCase()}…`}
          filterValue={subGroupFilter}
          onFilterChange={setSubGroupFilter}
          filterOptions={stripFilterOptions}
          savedOnly={savedOnly}
          onToggleSavedOnly={() => setSavedOnly((v) => !v)}
          savedLabel={lang === "id" ? "Ditandai" : "Saved"}
        />

        <div className="book-spread-2col">
          {planets && systemOpen && !quizActive ? (
            <SolarSystem
              id={lang === "id"}
              zoomedSlug={solarZoomedSlug}
              onSelect={(slug) => goToSpecimen(slug)}
              onZoomOut={() => setSolarZoomedSlug(null)}
              onInspectHotspots={(slug) => {
                setActiveSlug(slug);
                setSystemOpen(false);
              }}
            />
          ) : (
            <RealmThreeViewer
              onShowSystem={
                planets
                  ? () => {
                      setSolarZoomedSlug(null);
                      setSystemOpen(true);
                    }
                  : undefined
              }
              key={realm.slug}
              specimen={specimen}
              autoRotate={autoRotate}
              onAutoRotate={setAutoRotate}
              quizActive={quizActive}
              onQuizExit={() => setQuizActive(false)}
              localeCode={locale.code}
              activeVariant3d={activeVariant3d}
              onVariant3dChange={setActiveVariant3d}
              focusedHotspotId={focusedHotspotId}
              onSelectHotspot={(h) => setFocusedHotspotId(h?.id ?? null)}
              launchSignal={launchSignal}
            />
          )}

          <aside className="info-panel book-story-page kid-story-panel" key={specimen.slug} data-turn={turnDir}>
          <div className="info-kicker">
            <span className="info-kicker-label chapter-badge-pill">
              <span aria-hidden>{chapterTheme.emoji}</span> {lang === "id" ? chapterTheme.badgeId : chapterTheme.badgeEn}
            </span>
            <div className="book-kicker-actions">
              <span className="book-page-tag">
                {ui.pageLabel} {currentIndex + 1}/{specimens.length}
              </span>
              <button
                type="button"
                className={`save-organ-button ${savedSlugs.includes(specimen.slug) ? "saved" : ""}`}
                onClick={() => void toggleSaved(specimen.slug)}
                aria-pressed={savedSlugs.includes(specimen.slug)}
                title={lang === "id" ? "Tandai halaman" : "Bookmark page"}
              >
                <Bookmark size={15} fill={savedSlugs.includes(specimen.slug) ? "currentColor" : "none"} />
              </button>
            </div>
          </div>

          <div className="info-title-row">
            <div>
              <h1>{specimenDisplayName}</h1>
              <em className="kid-subtitle-tag">{specimenDisplaySubtitle}</em>
            </div>
          </div>

          <div className="book-audio-strip">
            <ReadAloudButton
              text={`${specimenDisplayName}. ${kidStory} ${ui.didYouKnow} ${specimen.funFact}`}
              localeCode={locale.code}
              labelRead={ui.readAloud}
              labelStop={ui.stopReading}
            />
          </div>

          {/* Crisp 1–2 sentence joyful story for children under 8 */}
          <p className="description kid-short-story">{kidStory}</p>

          {/* 2x2 Visual Icon Fact Tiles */}
          <div className="visual-fact-grid">
            {specimen.facts.slice(0, 4).map((fact) => (
              <div key={fact.label} className="visual-fact-tile">
                <span className="visual-fact-icon" aria-hidden>{getVisualFactIcon(fact.label)}</span>
                <div>
                  <small>{fact.label}</small>
                  <strong>{fact.value}</strong>
                </div>
              </div>
            ))}
          </div>

          {/* Tap-to-spotlight 3D part chips */}
          <div className="kid-hotspot-chips-wrap">
            <small className="kid-section-micro">👆 {ui.tap3dParts}:</small>
            <div className="kid-hotspot-chips">
              {specimen.hotspots.map((h) => (
                <button
                  key={h.id}
                  type="button"
                  className={`kid-hotspot-chip ${focusedHotspotId === h.id ? "active" : ""}`}
                  onClick={() => setFocusedHotspotId(h.id)}
                >
                  <span>●</span> {h.label}
                </button>
              ))}
            </div>
          </div>

          <div className="fun-note kid-wow-box">
            <Sparkles size={16} aria-hidden />
            <p>
              <b>{ui.didYouKnow}</b> {specimen.funFact}
            </p>
          </div>

          <div className="kid-cta-row">
            <button type="button" className="lesson-button" onClick={() => setQuizActive(true)}>
              🎯 {ui.structureQuiz}
            </button>
            <button type="button" className="kid-secondary-btn" onClick={() => setModal("notes")}>
              <NotebookPen size={15} /> {ui.studyNotes}
            </button>
          </div>

          <p className="kid-scroll-cue">⬇️ {ui.scrollForStory}</p>
        </aside>
      </div>

      <BookPageNav
        currentIndex={currentIndex}
        total={orderedSpecimens.length}
        prevName={prevSpecimen ? localizeSpecimenName(prevSpecimen.slug, prevSpecimen.name, lang) : undefined}
        nextName={nextSpecimen ? localizeSpecimenName(nextSpecimen.slug, nextSpecimen.name, lang) : undefined}
        pageLabel={ui.pageLabel}
        ofLabel={ui.pageOf}
        prevLabel={ui.prevPage}
        nextLabel={ui.nextPage}
        onPrev={() => prevSpecimen && goToSpecimen(prevSpecimen.slug, "prev")}
        onNext={() => nextSpecimen && goToSpecimen(nextSpecimen.slug, "next")}
      />
      </div>

      {/* Below-the-fold Scrollable Visual Story & Historical Evolution */}
      <EvolutionTimeline
        data={evolutionData}
        lang={lang}
        activeVariant3d={activeVariant3d}
        onTriggerVariant={handleTriggerVariant}
      />

      <section className="learning-cards kid-visual-details" aria-label={lang === "id" ? `Mengenal bagian ${specimenDisplayName}` : `${specimenDisplayName} parts`}>
        {isIllustrationAvailable && (
          <article className="kid-art-companion-card">
            <img src={specimen.modelConfig.imageUrl} alt={specimenDisplayName} loading="lazy" decoding="async" />
            <div>
              <em>{lang === "id" ? "Ilustrasi Pendamping" : "Picture Companion"}</em>
              <h3>{specimenDisplayName}</h3>
              <p>{specimen.scientificName}</p>
            </div>
          </article>
        )}
        {specimen.hotspots.slice(0, 4).map((hotspot, index) => (
          <article key={hotspot.id} className="kid-part-card">
            <header>
              <div>
                <em>{ui.traitPrefix} 0{index + 1}</em>
                <h3>{hotspot.label}</h3>
              </div>
              <span className="kid-part-dot" style={{ background: hotspot.color }} aria-hidden />
            </header>
            <p style={{ fontSize: 13.5, color: "var(--muted)", lineHeight: 1.55, marginTop: 10 }}>
              {hotspot.detail}
            </p>
            <button type="button" onClick={() => handleFocusHotspot(hotspot.id)}>
              {lang === "id" ? "Lihat di 3D ✨" : "Spot in 3D ✨"} <ArrowRight size={14} />
            </button>
          </article>
        ))}
        <article className="system-card kid-secret-card">
          <header>
            <div>
              <em>💡 {ui.littleScientistSecret}</em>
              <h3>{ui.scienceInsight}</h3>
            </div>
            <Sparkles size={18} />
          </header>
          <p style={{ fontSize: 13.5, color: "var(--ink)", lineHeight: 1.58, marginTop: 10 }}>
            {specimen.deepNote}
          </p>
          <button type="button" className="lesson-button" style={{ marginTop: "auto" }} onClick={() => setModal("lesson")}>
            {ui.viewLesson} <ArrowRight size={14} />
          </button>
        </article>
      </section>

      {modal && (
        <div className="modal-backdrop" role="presentation" onMouseDown={() => setModal(null)}>
          <section
            className="learning-modal wide"
            role="dialog"
            aria-modal="true"
            onMouseDown={(e) => e.stopPropagation()}
          >
            <button className="modal-close" onClick={() => setModal(null)} aria-label={ui.close}>
              <X size={18} />
            </button>
            <span className="modal-icon">✦</span>
            <em>{locRealm.title}</em>
            <h2>
              {modal === "notes"
                ? `${specimenDisplayName} · ${ui.notesSuffix}`
                : modal === "library"
                  ? `${locRealm.title} · ${ui.gallerySuffix}`
                  : `${specimenDisplayName} · ${ui.lessonSuffix}`}
            </h2>

            {modal === "lesson" && (
              <div style={{ textAlign: "start", display: "grid", gap: 12, marginTop: 12 }}>
                <p style={{ margin: 0, color: "#5b524c", lineHeight: 1.55 }}>{specimen.description}</p>
                <div className="notes-clinical">
                  <span>{ui.interactiveStructures}</span>
                  <ul>
                    {specimen.hotspots.map((h) => (
                      <li key={h.id}>
                        <strong>{h.label}</strong>
                        {h.latin ? ` (${h.latin})` : ""}: {h.detail}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="medical-note" style={{ marginTop: 0 }}>
                  <Sparkles size={16} />
                  <p><b>{ui.deepDive}</b>{specimen.deepNote}</p>
                </div>
                <button className="lesson-button" onClick={() => setModal(null)}>
                  {ui.returnTo3d} <ArrowRight size={16} />
                </button>
              </div>
            )}

            {modal === "library" && (
              <>
                <div style={{ display: "grid", gap: 14, marginTop: 14, textAlign: "start" }}>
                  {groupedFiltered.map(([groupTitle, items]) => (
                    <div key={groupTitle}>
                      {groupedFiltered.length > 1 && (
                        <div className="library-group-heading" style={{ paddingInlineStart: 0, marginBottom: 6 }}>
                          <span>{localizeSubGroup(groupTitle, lang)}</span>
                          <span>{items.length}</span>
                        </div>
                      )}
                      <div className="library-grid" style={{ marginTop: 0 }}>
                        {items.map((item) => (
                          <div key={item.slug} className={`library-card ${item.slug === specimen.slug ? "active" : ""}`}>
                            <button
                              type="button"
                              className="library-card-main"
                              onClick={() => {
                                setActiveSlug(item.slug);
                                setSystemOpen(false);
                                setQuizActive(false);
                                setModal(null);
                              }}
                            >
                              {item.modelConfig.imageUrl && (
                                <span className="modal-organ-thumb">
                                  <img src={item.modelConfig.imageUrl} alt="" width={46} height={46} loading="lazy" decoding="async" />
                                </span>
                              )}
                              <strong>{localizeSpecimenName(item.slug, item.name, lang)}</strong>
                              <small>{item.scientificName}</small>
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
                <button className="lesson-button" onClick={() => setModal(null)}>
                  {ui.continueBtn} <ArrowRight size={16} />
                </button>
              </>
            )}

            {modal === "notes" && (
              <>
                <div className="notes-editor">
                  <label htmlFor="realm-study-notes">
                    <strong>{specimenDisplayName}</strong> · <span>{specimen.scientificName}</span>
                    {noteStatus ? <em style={{ marginLeft: 8, fontSize: 11 }}>{noteStatus}</em> : null}
                  </label>
                  <textarea
                    id="realm-study-notes"
                    rows={5}
                    value={notesBySlug[specimen.slug] ?? ""}
                    onChange={(e) => void saveNote(specimen.slug, e.target.value)}
                    placeholder={`${ui.notesPlaceholder} ${specimenDisplayName}…`}
                  />
                </div>
                <button className="lesson-button" onClick={() => setModal(null)}>
                  {ui.doneBtn} <ArrowRight size={16} />
                </button>
              </>
            )}
          </section>
        </div>
      )}

      {specimen && (
        <LessonDock realm={realm.slug} slug={specimen.slug} name={specimenDisplayName} locale={locale.code} />
      )}
    </main>
  );
}
