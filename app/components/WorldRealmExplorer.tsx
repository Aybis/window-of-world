"use client";

import { useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  ChevronDown,
  CircleHelp,
  Compass,
  Database,
  Feather,
  Fish,
  Globe,
  Heart,
  LibraryBig,
  Moon,
  NotebookPen,
  Orbit,
  PanelLeftClose,
  PanelLeftOpen,
  PawPrint,
  Search,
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
  REALM_ID,
  resolveWorldLang,
  SPECIMEN_ID,
  SUBGROUP_ID,
} from "../i18n/worlds";
import { LessonDock } from "../learn/LessonDock";
import { BookPageNav } from "./BookPageNav";
import { ReadAloudButton } from "./ReadAloudButton";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import {
  hydrateRealmStudy,
  saveRealmNote,
  setSidebarCollapsed,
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
  allRealms,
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
  const [systemOpen, setSystemOpen] = useState(planets && !initialSpecimenSlug);
  const [activeSlug, setActiveSlug] = useState(initial?.slug ?? "");
  const [query, setQuery] = useState("");
  const [subGroupFilter, setSubGroupFilter] = useState<string>("ALL");
  const [autoRotate, setAutoRotate] = useState(true);
  const [quizActive, setQuizActive] = useState(false);
  const [savedOnly, setSavedOnly] = useState(false);
  const [modal, setModal] = useState<"lesson" | "notes" | "library" | null>(null);
  const [mobileLibrary, setMobileLibrary] = useState(false);

  const savedSlugs = useAppSelector((s) => s.study.bookmarksByRealm[realm.slug] ?? EMPTY_SLUGS);
  const notesBySlug = useAppSelector((s) => s.study.notesByRealm[realm.slug] ?? EMPTY_NOTES);
  const collapsed = useAppSelector((s) => s.study.sidebarCollapsedByRealm[realm.slug] ?? false);
  const noteStatusKey = useAppSelector((s) => s.study.noteStatusByRealm[realm.slug] ?? "idle");

  const sidebarLabel = collapsed
    ? (lang === "id" ? "Tampilkan daftar" : "Show list")
    : (lang === "id" ? "Sembunyikan daftar" : "Hide list");

  function changeSidebar(next: boolean) {
    dispatch(setSidebarCollapsed({ realmSlug: realm.slug, collapsed: next }));
  }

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

  const goToSpecimen = (slug: string) => {
    setActiveSlug(slug);
    setSystemOpen(false);
    setMobileLibrary(false);
    setQuizActive(false);
  };

  const selection = systemOpen ? "" : `?specimen=${specimen.slug}`;
  const RealmIcon = REALM_ICONS[realm.iconName] ?? Sparkles;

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
        goToSpecimen(prevSpecimen.slug);
      } else if (e.key === "ArrowRight" && nextSpecimen) {
        goToSpecimen(nextSpecimen.slug);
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

  if (!specimen) return null;

  return (
    <main className="app-shell world-explorer">
      <header className="topbar">
        <div className="topbar-left">
          <Link href={`/${locale.code}`} className="hub-back-pill" aria-label={ui.allWorlds} title={ui.allWorlds}>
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

        <nav className="main-nav" aria-label={lang === "id" ? "Navigasi dunia" : "Realm navigation"}>
          <button
            type="button"
            className={modal === null ? "active" : ""}
            onClick={() => {
              setModal(null);
              setQuizActive(false);
            }}
          >
            <Compass size={17} /> <span>{ui.explore}</span>
          </button>
          <button
            type="button"
            className={modal === "lesson" ? "active" : ""}
            onClick={() => setModal("lesson")}
          >
            <Sparkles size={17} /> <span>{ui.lesson}</span>
          </button>
          <button
            type="button"
            className={modal === "library" ? "active" : ""}
            onClick={() => setModal("library")}
          >
            <LibraryBig size={17} /> <span>{ui.library}</span>
          </button>
          <button
            type="button"
            className={modal === "notes" ? "active" : ""}
            onClick={() => setModal("notes")}
          >
            <NotebookPen size={17} /> <span>{ui.notes}</span>
          </button>
          {extraLink && (
            <Link href={extraLink.href} className="subject-pill" style={{ border: "1px solid var(--line)", background: "rgba(255,255,255,0.65)" }}>
              {extraLink.label} <ArrowRight size={13} aria-hidden />
            </Link>
          )}
        </nav>

        <label className="search-box">
          <Search size={17} />
          <input
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              if (collapsed && e.target.value) changeSidebar(false);
            }}
            placeholder={`${ui.realmSearchPlaceholder} ${locRealm.title.toLowerCase()}…`}
          />
        </label>

        <div className="language-switcher" title={locRealm.title}>
          <Globe size={16} aria-hidden />
          <span className="language-current">{locRealm.title}</span>
          <ChevronDown size={14} aria-hidden />
          <select
            aria-label={lang === "id" ? "Ganti dunia" : "Switch world"}
            value={realm.slug}
            onChange={(e) => {
              const chosen = allRealms.find((r) => r.slug === e.target.value);
              if (chosen) window.location.pathname = `/${locale.code}${chosen.routePath}`;
            }}
          >
            {allRealms.map((r) => (
              <option key={r.slug} value={r.slug}>
                {lang === "id" ? (REALM_ID[r.slug]?.title ?? r.title) : r.title}
              </option>
            ))}
          </select>
        </div>

        <div className="lang-toggle" role="group" aria-label={lang === "id" ? "Bahasa" : "Language"}>
          <Link href={`/en/world/${realm.slug}${selection}`} className={lang === "en" ? "active" : ""}>
            EN
          </Link>
          <Link href={`/id/world/${realm.slug}${selection}`} className={lang === "id" ? "active" : ""}>
            ID
          </Link>
        </div>

        <button className="mobile-library-trigger" onClick={() => setMobileLibrary(true)} aria-label={ui.library}>
          <LibraryBig size={20} />
        </button>
      </header>

      <div
        className="book-workspace-frame"
        style={{ "--book-cover": realm.accentColor } as React.CSSProperties}
      >
        <div className={`workspace${collapsed ? " list-collapsed" : ""}`}>
        <aside className={`organ-library ${mobileLibrary ? "open" : ""}`}>
          <div className="panel-heading">
            <span>{locRealm.title} ({filtered.length})</span>
            <button aria-label={ui.close} className="mobile-close" onClick={() => setMobileLibrary(false)}>
              <X size={17} />
            </button>
            <button
              type="button"
              className={`saved-toggle ${savedOnly ? "active" : ""}`}
              onClick={() => setSavedOnly((v) => !v)}
              aria-pressed={savedOnly}
              title={lang === "id" ? "Penanda" : "Bookmark"}
            >
              <Bookmark size={17} fill={savedOnly ? "currentColor" : "none"} />
            </button>
            <button
              type="button"
              className="list-toggle"
              aria-label={sidebarLabel}
              title={sidebarLabel}
              aria-expanded={!collapsed}
              aria-controls="world-list"
              onClick={() => changeSidebar(!collapsed)}
            >
              {collapsed ? <PanelLeftOpen size={17} /> : <PanelLeftClose size={17} />}
            </button>
          </div>

          {allSubGroups.length > 1 && (
            <div className="library-subgroup-filter">
              <select
                aria-label={ui.allSubGroups}
                value={subGroupFilter}
                onChange={(e) => setSubGroupFilter(e.target.value)}
              >
                <option value="ALL">
                  {ui.allSubGroups} ({specimens.length})
                </option>
                {allSubGroups.map(([sg, count]) => (
                  <option key={sg} value={sg}>
                    {localizeSubGroup(sg, lang)} ({count})
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="organ-list" id="world-list">
            {groupedFiltered.map(([groupTitle, items]) => (
              <div key={groupTitle} className="library-group">
                {groupedFiltered.length > 1 && (
                  <div className="library-group-heading">
                    <span>{localizeSubGroup(groupTitle, lang)}</span>
                    <span>{items.length}</span>
                  </div>
                )}
                {items.map((item) => (
                  <button
                    type="button"
                    key={item.slug}
                    className={`organ-item ${item.slug === specimen.slug ? "active" : ""}`}
                    onClick={() => {
                      setActiveSlug(item.slug);
                      setSystemOpen(false);
                      setMobileLibrary(false);
                      setQuizActive(false);
                    }}
                    style={{ "--item-accent": item.accentColor } as React.CSSProperties}
                  >
                    <span className="organ-glyph">
                      {item.modelConfig.imageUrl ? (
                        <img
                          src={item.modelConfig.imageUrl}
                          alt=""
                          width={47}
                          height={47}
                          loading="lazy"
                          decoding="async"
                          style={{ width: "100%", height: "100%", objectFit: "contain", mixBlendMode: "multiply" }}
                        />
                      ) : (
                        <span
                          className="art-fallback"
                          style={{ "--art-accent": item.accentColor } as React.CSSProperties}
                        >
                          <RealmIcon size={20} />
                        </span>
                      )}
                    </span>
                    <span>
                      <b>{localizeSpecimenName(item.slug, item.name, lang)}</b>
                      <small>{item.scientificName}</small>
                    </span>
                    {savedSlugs.includes(item.slug) && (
                      <Heart className="favorite" size={14} fill="currentColor" />
                    )}
                  </button>
                ))}
              </div>
            ))}
          </div>
          <button
            className="view-all"
            onClick={() => {
              setQuery("");
              setSavedOnly(false);
              setSubGroupFilter("ALL");
            }}
          >
            {ui.viewAll} ({specimens.length}) <ArrowRight size={14} />
          </button>
          <blockquote>
            <Database size={16} />
            <p>{locRealm.subtitle}</p>
            <em>{ui.storedInDb}</em>
          </blockquote>
        </aside>

        {planets && systemOpen && !quizActive ? (
          <SolarSystem
            id={lang === "id"}
            onSelect={(slug) => {
              setActiveSlug(slug);
              setSystemOpen(false);
            }}
          />
        ) : (
          <RealmThreeViewer
            onShowSystem={planets ? () => setSystemOpen(true) : undefined}
            key={`${specimen.slug}-${quizActive}`}
            specimen={specimen}
            autoRotate={autoRotate}
            onAutoRotate={setAutoRotate}
            quizActive={quizActive}
            onQuizExit={() => setQuizActive(false)}
            localeCode={locale.code}
          />
        )}

        <aside className="info-panel book-story-page" key={specimen.slug}>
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
            {specimen.modelConfig.imageUrl && (
              <span className="specimen-stamp">
                <img src={specimen.modelConfig.imageUrl} alt="" width={86} height={86} loading="lazy" decoding="async" />
              </span>
            )}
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
        total={specimens.length}
        prevName={prevSpecimen ? localizeSpecimenName(prevSpecimen.slug, prevSpecimen.name, lang) : undefined}
        nextName={nextSpecimen ? localizeSpecimenName(nextSpecimen.slug, nextSpecimen.name, lang) : undefined}
        pageLabel={ui.pageLabel}
        ofLabel={ui.pageOf}
        prevLabel={ui.prevPage}
        nextLabel={ui.nextPage}
        onPrev={() => prevSpecimen && goToSpecimen(prevSpecimen.slug)}
        onNext={() => nextSpecimen && goToSpecimen(nextSpecimen.slug)}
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
          <Link href={`/${locale.code}`} className="lesson-button" style={{ marginTop: "auto" }}>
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

      {mobileLibrary && (
        <button className="drawer-backdrop" aria-label={ui.close} onClick={() => setMobileLibrary(false)} />
      )}
      {specimen && (
        <LessonDock realm={realm.slug} slug={specimen.slug} name={specimenDisplayName} locale={locale.code} />
      )}
    </main>
  );
}
