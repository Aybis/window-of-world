"use client";

import { useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import {
  Apple,
  ArrowLeft,
  ArrowRight,
  Bookmark,
  CircleHelp,
  Feather,
  Fish,
  Globe,
  Heart,
  LibraryBig,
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
import { SOLAR_SLUGS } from "../lib/solarSlugs";
import { LessonDock } from "../learn/LessonDock";
import { BookPageNav } from "./BookPageNav";
import { BookPageStrip, type BookPageStripItem } from "./BookPageStrip";
import { ReadAloudButton } from "./ReadAloudButton";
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
  // A planet page added by an admin has no place in the solar-system view.
  const [systemOpen, setSystemOpen] = useState(
    planets && (!initialSpecimenSlug || SOLAR_SLUGS.includes(initialSpecimenSlug)),
  );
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
    if (planets && systemOpen && SOLAR_SLUGS.includes(slug)) {
      setSolarZoomedSlug(slug);
    } else {
      setSystemOpen(false);
    }
    setQuizActive(false);
  };

  const solarView = planets && systemOpen && Boolean(specimen) && SOLAR_SLUGS.includes(specimen.slug);
  const solarSpecimen = specimens.find((item) => SOLAR_SLUGS.includes(item.slug));

  const selection = solarView || !specimen ? "" : `?specimen=${specimen.slug}`;
  const RealmIcon = REALM_ICONS[realm.iconName] ?? Sparkles;

  const specimenDisplayName = specimen
    ? localizeSpecimenName(specimen.slug, specimen.name, lang, specimen.translations)
    : "";
  const specimenDisplaySubtitle = specimen
    ? localizeSpecimenSubtitle(specimen.slug, specimen.subtitle, lang, specimen.translations)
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
      label: localizeSpecimenName(item.slug, item.name, lang, item.translations),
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

  const topbar = (
    <header className="topbar">
      <div className="topbar-left">
        <Link href={`/${locale.code}?open=1`} className="hub-back-pill" aria-label={ui.allWorlds} title={ui.allWorlds}>
          <ArrowLeft size={14} aria-hidden />
          <span>{ui.allWorlds}</span>
        </Link>
        <span className="brand" style={{ cursor: "default" }}>
          <strong style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
            <RealmIcon size={20} style={{ color: realm.accentColor }} aria-hidden />
            {locRealm.title}
          </strong>
        </span>
      </div>

      <div style={{ marginInlineStart: "auto", display: "flex", alignItems: "center", gap: 8 }}>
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
  );

  if (!specimen) {
    return (
      <main className="app-shell world-explorer">
        {topbar}
        <p className="description" style={{ textAlign: "center" }}>
          {lang === "id" ? "Belum ada halaman di dunia ini." : "No pages in this world yet."}
        </p>
      </main>
    );
  }

  return (
    <main className="app-shell world-explorer">
      {topbar}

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
          {solarView && !quizActive ? (
            <SolarSystem
              id={lang === "id"}
              translations={Object.fromEntries(specimens.map((s) => [s.slug, s.translations]))}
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
                planets && solarSpecimen
                  ? () => {
                      if (!SOLAR_SLUGS.includes(specimen.slug)) setActiveSlug(solarSpecimen.slug);
                      setSolarZoomedSlug(null);
                      setSystemOpen(true);
                    }
                  : undefined
              }
              key={`${specimen.slug}-${quizActive}`}
              specimen={specimen}
              autoRotate={autoRotate}
              onAutoRotate={setAutoRotate}
              quizActive={quizActive}
              onQuizExit={() => setQuizActive(false)}
              localeCode={locale.code}
            />
          )}

          <aside className="info-panel book-story-page" key={specimen.slug} data-turn={turnDir}>
          <div className="info-kicker">
            <span className="info-kicker-label">
              <RealmIcon size={13} /> {specimen.systemCategory}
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
              <em>{specimen.scientificName}</em>
            </div>
          </div>
          <div className="book-audio-strip">
            <ReadAloudButton
              text={`${specimenDisplayName}. ${specimen.description} ${ui.didYouKnow} ${specimen.funFact}`}
              localeCode={locale.code}
              labelRead={ui.readAloud}
              labelStop={ui.stopReading}
            />
          </div>
          <p className="description">{specimen.description}</p>
          <div className="rule" />
          <h2>{ui.keyFacts}</h2>
          <dl className="key-facts">
            {specimen.facts.map((fact) => (
              <div key={fact.label}>
                <dt>
                  <span><Sparkles size={15} aria-hidden /></span> {fact.label}
                </dt>
                <dd>{fact.value}</dd>
              </div>
            ))}
          </dl>
          <div className="medical-note">
            <Sparkles size={16} />
            <p>
              <b>{ui.scienceInsight}</b>
              {specimen.deepNote}
            </p>
          </div>
          <div className="fun-note">
            <Sparkles size={15} />
            <p>
              <b>{ui.didYouKnow}</b>
              {specimen.funFact}
            </p>
          </div>
          <button className="lesson-button" onClick={() => setModal("lesson")}>
            {ui.viewLesson} <ArrowRight size={16} />
          </button>
          <div className="action-grid">
            <button onClick={() => setQuizActive(true)}>
              <CircleHelp size={15} /> {ui.structureQuiz}
            </button>
            <button onClick={() => setModal("notes")}>
              <NotebookPen size={15} /> {ui.studyNotes}
            </button>
            <button onClick={() => setModal("library")}>
              <LibraryBig size={15} /> {ui.allInRealm} {locRealm.title}
            </button>
          </div>
        </aside>
      </div>

      <BookPageNav
        currentIndex={currentIndex}
        total={orderedSpecimens.length}
        prevName={prevSpecimen ? localizeSpecimenName(prevSpecimen.slug, prevSpecimen.name, lang, prevSpecimen.translations) : undefined}
        nextName={nextSpecimen ? localizeSpecimenName(nextSpecimen.slug, nextSpecimen.name, lang, nextSpecimen.translations) : undefined}
        pageLabel={ui.pageLabel}
        ofLabel={ui.pageOf}
        prevLabel={ui.prevPage}
        nextLabel={ui.nextPage}
        onPrev={() => prevSpecimen && goToSpecimen(prevSpecimen.slug, "prev")}
        onNext={() => nextSpecimen && goToSpecimen(nextSpecimen.slug, "next")}
      />
      </div>

      <section className="learning-cards" aria-label={lang === "id" ? `Ciri ${specimenDisplayName}` : `${specimenDisplayName} highlights`}>
        <article className="curiosity-card">
          <span>✦</span>
          <p>{specimenDisplaySubtitle}</p>
          <em>{specimen.scientificName}</em>
        </article>
        {specimen.traits.slice(0, 4).map((trait, index) => (
          <article key={trait}>
            <header>
              <div>
                <em>{ui.traitPrefix} 0{index + 1}</em>
                <h3>{trait}</h3>
              </div>
              <RealmIcon size={17} />
            </header>
            <p style={{ fontSize: 12.5, color: "var(--muted)", lineHeight: 1.5, marginTop: 12 }}>
              {specimen.hotspots[index]?.detail ?? specimen.deepNote}
            </p>
            <button onClick={() => setModal("lesson")}>
              {ui.inspectInLesson} <ArrowRight size={14} />
            </button>
          </article>
        ))}
        <article className="system-card">
          <header>
            <div>
              <em>{ui.continueExploring}</em>
              <h3>{ui.all11Worlds}</h3>
            </div>
            <Globe size={17} />
          </header>
          <p style={{ fontSize: 12.5, color: "var(--muted)", lineHeight: 1.5, marginTop: 12 }}>
            {ui.all11WorldsDesc}
          </p>
          <Link href={`/${locale.code}?open=1`} className="lesson-button" style={{ marginTop: "auto" }}>
            {ui.openWorldHub} <ArrowRight size={14} />
          </Link>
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
                              <strong>{localizeSpecimenName(item.slug, item.name, lang, item.translations)}</strong>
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
