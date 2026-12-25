"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { LessonDock } from "../learn/LessonDock";
import Link from "next/link";
import gsap from "gsap";
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BrainCircuit,
  CircleHelp,
  Droplets,
  FileText,
  Globe,
  Heart,
  MapPin,
  Microscope,
  NotebookPen,
  Play,
  Ruler,
  Scale,
  Share2,
  Sparkles,
  Stethoscope,
  Wheat,
  X,
  Zap,
} from "lucide-react";
import { OrganViewer } from "./OrganViewer";
import { BookPageNav } from "./BookPageNav";
import { BookPageStrip, type BookPageStripItem } from "./BookPageStrip";
import { ChapterQuickSwitcher } from "./ChapterQuickSwitcher";
import { ReadAloudButton } from "./ReadAloudButton";
import { chapterCssVars } from "../lib/storybookTheme";
import { getWorldUi } from "../i18n/worlds";
import type { OrganId } from "../lib/anatomy-data";
import type { LocaleConfig } from "../i18n/config";
import { buildOrgans, indexOrgans, type Organ } from "../i18n/merge";
import { format, type Dictionary, type UiDictionary } from "../i18n/types";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import { hydrateRealmStudy, saveRealmNote, toggleRealmBookmark } from "../store/slices/studySlice";

type Modal = "lesson" | "quiz" | "animation" | "system" | "systems" | "library" | "notes" | "profile" | null;

const EMPTY_SAVED: string[] = ["heart"];
const EMPTY_NOTES: Record<string, string> = {};

/**
 * Renders an organ illustration, or its accent glyph for organs that ship as a
 * 3D model without the painted asset set. Keeps every image slot filled instead
 * of leaving a broken `<img>` behind.
 */
function OrganArt({
  organ,
  asset,
  alt,
  size,
}: {
  organ: Organ;
  asset: "thumb" | "organ" | "microscopic" | "compare" | "location";
  alt: string;
  size?: number;
}) {
  if (!organ.illustrated) {
    // An empty alt means a surrounding control already names this, so the
    // glyph should be skipped rather than announced with no label.
    const labelling = alt ? { role: "img", "aria-label": alt } : { "aria-hidden": true };
    return (
      <span className="art-fallback" style={{ "--art-accent": organ.accent } as React.CSSProperties} {...labelling}>
        {organ.icon}
      </span>
    );
  }
  return (
    <img
      key={`${organ.id}-${asset}`}
      src={`/anatomy/${organ.id}/${asset}.webp`}
      alt={alt}
      width={size}
      height={size}
      loading={asset === "thumb" ? "eager" : "lazy"}
      decoding="async"
    />
  );
}


/**
 * Measurements like "250–350 g" begin with a digit, which Unicode treats as
 * neutral — inside an RTL paragraph the range gets visually reversed. Digits
 * are not "strong" characters, so `unicode-bidi: plaintext` cannot rescue it;
 * the run has to be isolated as LTR explicitly.
 */
function Measure({ children }: { children: string }) {
  return <bdi dir={/^[\d(]/.test(children.trim()) ? "ltr" : "auto"}>{children}</bdi>;
}

/**
 * Clean EN | ID language toggle matching every other book in Window of the World.
 */
function LanguageSwitcher({ locale, organId }: { locale: LocaleConfig; organId: OrganId }) {
  const isId = locale.code === "id";
  const query = `?organ=${organId}`;
  return (
    <div className="lang-toggle" role="group" aria-label={isId ? "Bahasa" : "Language"}>
      <Link href={`/en/anatomy${query}`} className={!isId ? "active" : ""}>
        EN
      </Link>
      <Link href={`/id/anatomy${query}`} className={isId ? "active" : ""}>
        ID
      </Link>
    </div>
  );
}

export function AnatomyApp({
  locale,
  dictionary,
  initialOrganId,
}: {
  locale: LocaleConfig;
  dictionary: Dictionary;
  initialOrganId?: string;
}) {
  const t = dictionary.ui;
  const organs = useMemo(() => buildOrgans(dictionary.organs), [dictionary.organs]);
  const organById = useMemo(() => indexOrgans(organs), [organs]);

  const dispatch = useAppDispatch();
  const [organId, setOrganId] = useState<OrganId>(
    initialOrganId && initialOrganId in organById ? (initialOrganId as OrganId) : "heart",
  );
  const [autoRotate, setAutoRotate] = useState(true);
  const [compare, setCompare] = useState(false);
  const [modal, setModal] = useState<Modal>(null);
  const [query, setQuery] = useState("");
  const [quizActive, setQuizActive] = useState(false);
  const [savedOnly, setSavedOnly] = useState(false);
  const [turnDir, setTurnDir] = useState<"next" | "prev">("next");

  const rawSavedIds = useAppSelector((s) => s.study.bookmarksByRealm.anatomy ?? EMPTY_SAVED);
  const rawNotesByOrgan = useAppSelector((s) => s.study.notesByRealm.anatomy ?? EMPTY_NOTES);

  const savedIds = useMemo(
    () => rawSavedIds.filter((id): id is OrganId => id in organById),
    [rawSavedIds, organById],
  );
  const notesByOrgan = rawNotesByOrgan as Partial<Record<OrganId, string>>;

  const contentRef = useRef<HTMLDivElement>(null);
  const prefetched = useRef(new Set<OrganId>());
  const organ = organById[organId];
  const reference = organById[organId === "heart" ? "brain" : "heart"];
  const bookUi = getWorldUi(locale.code);
  const currentIndex = Math.max(0, organs.findIndex((item) => item.id === organ.id));
  const prevOrgan = currentIndex > 0 ? organs[currentIndex - 1] : undefined;
  const nextOrgan = currentIndex < organs.length - 1 ? organs[currentIndex + 1] : undefined;

  useEffect(() => {
    void dispatch(hydrateRealmStudy({ realmSlug: "anatomy", defaultBookmarks: ["heart"] }));
  }, [dispatch]);

  useEffect(() => {
    if (!modal) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setModal(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [modal]);

  const toggleSaved = (id: OrganId) => {
    void dispatch(toggleRealmBookmark({ realmSlug: "anatomy", specimenSlug: id }));
  };

  const updateNote = (id: OrganId, text: string) => {
    void dispatch(saveRealmNote({ realmSlug: "anatomy", specimenSlug: id, content: text }));
  };

  const filteredOrgans = useMemo(
    () =>
      organs.filter((item) => {
        if (savedOnly && !savedIds.includes(item.id)) return false;
        return `${item.name} ${item.system}`.toLocaleLowerCase(locale.code).includes(query.toLocaleLowerCase(locale.code));
      }),
    [organs, query, locale.code, savedOnly, savedIds],
  );

  useEffect(() => {
    if (!contentRef.current) return;
    gsap.fromTo(contentRef.current.querySelectorAll("[data-reveal]"),
      { opacity: 0, y: 8 },
      { opacity: 1, y: 0, duration: 0.48, stagger: 0.035, ease: "power2.out", overwrite: true },
    );
  }, [organId]);

  const selectOrgan = (id: OrganId, explicitDir?: "next" | "prev") => {
    const nextIdx = organs.findIndex((item) => item.id === id);
    setTurnDir(explicitDir ?? (nextIdx >= 0 && nextIdx < currentIndex ? "prev" : "next"));
    if (organById[id].illustrated) {
      ["organ", "microscopic", "compare", "location"].forEach((asset) => {
        const image = new Image();
        image.src = `/anatomy/${id}/${asset}.webp`;
      });
    }
    setOrganId(id);
    setCompare(false);
    setQuizActive(false);
  };

  useEffect(() => {
    const onPageTurn = (e: KeyboardEvent) => {
      if (modal || quizActive) return;
      const target = e.target as HTMLElement | null;
      if (target?.matches("input, textarea, select, [contenteditable='true']")) return;
      if (document.querySelector("dialog[open]")) return;
      if (e.key === "ArrowLeft" && prevOrgan) {
        selectOrgan(prevOrgan.id, "prev");
      } else if (e.key === "ArrowRight" && nextOrgan) {
        selectOrgan(nextOrgan.id, "next");
      }
    };
    window.addEventListener("keydown", onPageTurn);
    return () => window.removeEventListener("keydown", onPageTurn);
  });

  const stripItems = useMemo<BookPageStripItem[]>(
    () =>
      filteredOrgans.map((item) => ({
        id: item.id,
        label: item.name,
        sublabel: item.system,
        imageUrl: item.illustrated ? `/anatomy/${item.id}/thumb.webp` : undefined,
        emoji: item.icon,
        accent: item.accent,
        saved: savedIds.includes(item.id),
      })),
    [filteredOrgans, savedIds],
  );

  // Warms the model in the HTTP cache while the pointer is still travelling,
  // so the switch usually renders without a visible loading pass.
  const prefetchOrgan = (id: OrganId) => {
    if (id === organId || prefetched.current.has(id)) return;
    prefetched.current.add(id);
    void fetch(organById[id].model, { priority: "low" } as RequestInit).catch(() => {});
  };

  return (
    <main className="app-shell storybook-chapter-shell" style={chapterCssVars("anatomy")}>
      <header className="topbar">
        <div className="topbar-left">
          <Link href={`/${locale.code}?open=1`} className="hub-back-pill" title={bookUi.storyWorldBtn}>
            <ArrowLeft size={14} aria-hidden />
            <span>🏰 {bookUi.storyWorldBtn}</span>
          </Link>
          <button className="brand" type="button" onClick={() => selectOrgan("heart")} aria-label={t.brand.home}>
            <strong style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
              <span aria-hidden>❤️</span>
              {locale.code === "id" ? "Tubuh Kita" : "Human Anatomy"}
            </strong>
          </button>
        </div>

        <div style={{ marginInlineStart: "auto", display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          <ChapterQuickSwitcher localeCode={locale.code} activeSlug="anatomy" />
          <LanguageSwitcher locale={locale} organId={organ.id} />
        </div>
      </header>

      <div className="book-workspace-frame" style={{ "--book-cover": organ.accent } as React.CSSProperties}>
        <BookPageStrip
          items={stripItems}
          activeId={organ.id}
          onSelect={(id) => selectOrgan(id as OrganId)}
          onPrefetch={(id) => prefetchOrgan(id as OrganId)}
          title={bookUi.allPagesInChapter}
          totalCount={organs.length}
          pageLabel={bookUi.pageLabel}
          searchQuery={query}
          onSearchChange={setQuery}
          searchPlaceholder={t.search.placeholder}
          savedOnly={savedOnly}
          onToggleSavedOnly={() => setSavedOnly((v) => !v)}
          savedLabel={t.library.saved}
        />

        <div className="book-spread-2col">
          <OrganViewer
            organ={organ}
            t={t}
            autoRotate={autoRotate}
            onAutoRotate={setAutoRotate}
            compare={compare}
            onCompare={() => setCompare(!compare)}
            quizActive={quizActive}
            onQuizExit={() => setQuizActive(false)}
          />

          <aside className="info-panel book-story-page" ref={contentRef} key={organ.id} data-turn={turnDir}>
          <div className="info-kicker" data-reveal>
            <span className="info-kicker-label"><Heart size={13} fill="currentColor" /> {format(t.info.kicker, { organ: organ.name })}</span>
            <div className="book-kicker-actions">
              <span className="book-page-tag">
                {bookUi.pageLabel} {currentIndex + 1}/{organs.length}
              </span>
              <button
                type="button"
                className={`save-organ-button ${savedIds.includes(organ.id) ? "saved" : ""}`}
                onClick={() => toggleSaved(organ.id)}
                aria-label={t.library.saved}
                aria-pressed={savedIds.includes(organ.id)}
                title={t.library.saved}
              >
                <Bookmark size={15} fill={savedIds.includes(organ.id) ? "currentColor" : "none"} />
              </button>
            </div>
          </div>
          <div className="info-title-row" data-reveal>
            <div><h1>{organ.name}</h1><em>{organ.poetic}</em></div>
          </div>
          <div className="book-audio-strip" data-reveal>
            <ReadAloudButton
              text={`${organ.name}. ${organ.description} ${t.info.didYouKnow} ${organ.funFact}`}
              localeCode={locale.code}
              labelRead={bookUi.readAloud}
              labelStop={bookUi.stopReading}
            />
          </div>
          <p className="description" data-reveal>{organ.description}</p>
          <div className="rule" />
          <h2 data-reveal>{t.info.keyFacts}</h2>
          <dl className="key-facts">
            <div data-reveal><dt><span><Ruler size={18} strokeWidth={1.85} aria-hidden /></span> {t.info.size}</dt><dd><Measure>{organ.size}</Measure></dd></div>
            <div data-reveal><dt><span><Scale size={18} strokeWidth={1.85} aria-hidden /></span> {t.info.weight}</dt><dd><Measure>{organ.weight}</Measure></dd></div>
            <div data-reveal><dt><span><Activity size={18} strokeWidth={1.85} aria-hidden /></span> {t.info.daily}</dt><dd><Measure>{organ.dailyFact}</Measure></dd></div>
            <div data-reveal><dt><span><MapPin size={18} strokeWidth={1.85} aria-hidden /></span> {t.info.location}</dt><dd><Measure>{organ.location}</Measure></dd></div>
            <div data-reveal><dt><span><Droplets size={18} strokeWidth={1.85} aria-hidden /></span> {t.info.bloodSupply}</dt><dd><Measure>{organ.bloodSupply}</Measure></dd></div>
            <div data-reveal><dt><span><Zap size={18} strokeWidth={1.85} aria-hidden /></span> {t.info.function}</dt><dd><Measure>{organ.function}</Measure></dd></div>
          </dl>
          <div className="medical-note" data-reveal><Stethoscope size={16} /><p><b>{t.info.medical}</b>{organ.medical}</p></div>
          <div className="fun-note" data-reveal><Sparkles size={15} /><p><b>{t.info.didYouKnow}</b>{organ.funFact}</p></div>
          <button className="lesson-button" data-reveal onClick={() => setModal("lesson")}>{t.info.viewLesson} <ArrowRight size={16} /></button>
          <div className="action-grid" data-reveal>
            <button onClick={() => setModal("animation")}><Play size={15} /> {t.info.animate}</button>
            <button onClick={() => { setQuizActive(true); setModal(null); }}><CircleHelp size={15} /> {t.info.quiz}</button>
            <button onClick={() => setModal("notes")}><NotebookPen size={15} /> {t.nav.notes}</button>
            <button onClick={() => setCompare(!compare)} className={compare ? "active" : ""}><Share2 size={15} /> {t.info.compare}</button>
          </div>
        </aside>
      </div>

      <BookPageNav
        currentIndex={currentIndex}
        total={organs.length}
        prevName={prevOrgan?.name}
        nextName={nextOrgan?.name}
        pageLabel={bookUi.pageLabel}
        ofLabel={bookUi.pageOf}
        prevLabel={bookUi.prevPage}
        nextLabel={bookUi.nextPage}
        onPrev={() => prevOrgan && selectOrgan(prevOrgan.id, "prev")}
        onNext={() => nextOrgan && selectOrgan(nextOrgan.id, "next")}
      />
      </div>

      {compare && (
        <section className="compare-strip" aria-label={t.compare.title}>
          <div className="compare-organ"><OrganArt organ={organ} asset="thumb" alt="" /><span>{t.compare.comparing}</span><strong>{organ.name}</strong><small>{organ.system}</small></div>
          <b>{t.compare.vs}</b>
          <div className="compare-organ"><OrganArt organ={reference} asset="thumb" alt="" /><span>{t.compare.reference}</span><strong>{reference.name}</strong><small>{reference.system}</small></div>
          <dl><div><dt>{t.compare.primaryRole}</dt><dd><Measure>{organ.function}</Measure></dd></div><div><dt>{t.compare.scale}</dt><dd><Measure>{organ.size}</Measure></dd></div></dl>
          <button onClick={() => setCompare(false)} aria-label={t.compare.close}><X size={16} /></button>
        </section>
      )}

      <section className="learning-cards" aria-label={format(t.cards.resources, { organ: organ.name })}>
        <article className="curiosity-card">
          <span>✿</span><p>{t.library.quoteLine1}<br />{t.library.quoteLine2}</p><em>{t.library.quoteSign}</em>
        </article>
        <article>
          <header><div><em>{t.cards.microscopic}</em><h3>{organ.tissue}</h3></div><Microscope size={17} /></header>
          <div className="microscope-visual organ-card-image"><OrganArt organ={organ} asset="microscopic" alt="" /></div>
          <button onClick={() => setModal("lesson")}>{t.cards.exploreTissue} <ArrowRight size={14} /></button>
        </article>
        <article>
          <header><div><em>{t.cards.compareOrgans}</em><h3>{organ.comparison}</h3></div><Share2 size={17} /></header>
          <div className="comparison-visual organ-card-image"><OrganArt organ={organ} asset="compare" alt="" /></div>
          <button onClick={() => setCompare(true)}>{t.cards.openComparison} <ArrowRight size={14} /></button>
        </article>
        <article>
          <header><div><em>{t.cards.functionAnimation}</em><h3>{organ.function}</h3></div><Play size={17} /></header>
          {/* The artwork itself is the control, so the play badge inside it is
              decorative rather than a nested button. */}
          <button
            type="button"
            className="function-visual organ-card-image"
            onClick={() => setModal("animation")}
            aria-label={format(t.cards.playAria, { organ: organ.name })}
          >
            <OrganArt organ={organ} asset="organ" alt="" />
            <i className="function-pulse" />
            <span className="play-badge"><Play size={18} fill="currentColor" /></span>
          </button>
          <button onClick={() => setModal("animation")}>{t.cards.playAnimation} <ArrowRight size={14} /></button>
        </article>
        <article>
          <header><div><em>{t.cards.clinicalNotes}</em><h3>{t.cards.commonConditions}</h3></div><FileText size={17} /></header>
          <ul>{organ.conditions.map((condition) => <li key={condition}>{condition}</li>)}</ul>
          <button onClick={() => setModal("lesson")}>{t.cards.seeAll} <ArrowRight size={14} /></button>
        </article>
        <article className="system-card">
          <header><div><em>{t.cards.whereItWorks}</em><h3>{organ.system}</h3></div><BrainCircuit size={17} /></header>
          <button
            type="button"
            className="system-visual organ-card-image"
            onClick={() => setModal("system")}
            aria-label={format(t.cards.systemAria, { organ: organ.name })}
          >
            <OrganArt organ={organ} asset="location" alt="" />
          </button>
          <button onClick={() => setModal("system")}>{t.cards.seeSystem} <ArrowRight size={14} /></button>
        </article>
      </section>

      {modal && (
        <LearningModal
          type={modal}
          localeCode={locale.code}
          organ={organ}
          organs={organs}
          savedIds={savedIds}
          notesByOrgan={notesByOrgan}
          autoRotate={autoRotate}
          t={t}
          onSelectOrgan={(id) => {
            selectOrgan(id);
            setModal(null);
          }}
          onFocusOrgan={(id) => selectOrgan(id)}
          onToggleSaved={toggleSaved}
          onUpdateNote={updateNote}
          onToggleAutoRotate={() => setAutoRotate((value) => !value)}
          onOpenModal={setModal}
          onClose={() => setModal(null)}
        />
      )}
      <LessonDock realm="anatomy" slug={organ.id} name={organ.name} locale={locale.code} />
    </main>
  );
}

const MODAL_ICON: Record<Exclude<Modal, null>, string> = {
  quiz: "?",
  animation: "▶",
  system: "⌖",
  lesson: "✦",
  systems: "◈",
  library: "▤",
  notes: "✎",
  profile: "MA",
};

function LearningModal({
  type,
  localeCode,
  organ,
  organs,
  savedIds,
  notesByOrgan,
  autoRotate,
  t,
  onSelectOrgan,
  onFocusOrgan,
  onToggleSaved,
  onUpdateNote,
  onToggleAutoRotate,
  onOpenModal,
  onClose,
}: {
  type: Exclude<Modal, null>;
  localeCode: string;
  organ: Organ;
  organs: Organ[];
  savedIds: OrganId[];
  notesByOrgan: Partial<Record<OrganId, string>>;
  autoRotate: boolean;
  t: UiDictionary;
  onSelectOrgan: (id: OrganId) => void;
  onFocusOrgan: (id: OrganId) => void;
  onToggleSaved: (id: OrganId) => void;
  onUpdateNote: (id: OrganId, text: string) => void;
  onToggleAutoRotate: () => void;
  onOpenModal: (next: Modal) => void;
  onClose: () => void;
}) {
  const vars = { organ: organ.name, location: organ.location };
  const title =
    type === "quiz" ? format(t.modal.quizTitle, vars)
    : type === "animation" ? format(t.modal.motionTitle, vars)
    // Avoids gluing onto `system`, whose wording varies per organ, and stays
    // grammatical for the plural organs too.
    : type === "system" ? format(t.modal.bodyTitle, vars)
    : type === "systems" ? t.nav.systems
    : type === "library" ? t.library.title
    : type === "notes" ? t.nav.notes
    : type === "profile" ? t.profile.open
    : format(t.modal.insideTitle, vars);

  const isWide = type === "system" || type === "systems" || type === "library" || type === "notes";

  const systemGroups = useMemo(() => {
    const groups = new Map<string, Organ[]>();
    for (const item of organs) {
      const list = groups.get(item.system) ?? [];
      list.push(item);
      groups.set(item.system, list);
    }
    return Array.from(groups.entries());
  }, [organs]);

  const notesCount = Object.values(notesByOrgan).filter((value) => value && value.trim().length > 0).length;

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={onClose}>
      <section
        className={`learning-modal ${isWide ? "wide" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <button className="modal-close" onClick={onClose} aria-label={t.modal.close}><X size={18} /></button>
        <span className="modal-icon">{MODAL_ICON[type]}</span>
        <em>{t.modal.guided}</em>
        <h2 id="modal-title">{title}</h2>
        {type === "quiz" ? (
          <div className="quiz-options">
            <p>{format(t.modal.quizPrompt, vars)}</p>
            <button onClick={onClose}>{t.modal.quizA}</button>
            <button onClick={onClose}>{t.modal.quizB}</button>
            <button onClick={onClose}>{t.modal.quizC}</button>
          </div>
        ) : type === "system" ? (
          <>
            <p>{format(t.modal.systemIntro, vars)}</p>
            {/* Shown whole rather than cropped into the circular demo — the
                point of this view is the figure and its vessels. */}
            <figure className="modal-figure">
              <OrganArt organ={organ} asset="location" alt="" />
            </figure>
            <dl className="modal-facts">
              <div><dt>{t.modal.system}</dt><dd>{organ.system}</dd></div>
              <div><dt>{t.modal.primaryRole}</dt><dd><Measure>{organ.function}</Measure></dd></div>
              <div><dt>{t.modal.bloodSupply}</dt><dd><Measure>{organ.bloodSupply}</Measure></dd></div>
            </dl>
            <button className="lesson-button" onClick={onClose}>{t.modal.continueExploring} <ArrowRight size={16} /></button>
          </>
        ) : type === "systems" ? (
          <>
            <div className="systems-list">
              {systemGroups.map(([systemName, items]) => (
                <div key={systemName} className="system-group">
                  <h3>{systemName}</h3>
                  <div className="system-organs">
                    {items.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        className={`modal-organ-card ${item.id === organ.id ? "active" : ""}`}
                        onClick={() => onSelectOrgan(item.id)}
                      >
                        <span className="modal-organ-thumb"><OrganArt organ={item} asset="thumb" alt="" size={40} /></span>
                        <span>
                          <strong>{item.name}</strong>
                          <small>{item.scientificName}</small>
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            <button className="lesson-button" onClick={() => onOpenModal("system")}>
              {t.cards.seeSystem}: {organ.name} <ArrowRight size={16} />
            </button>
          </>
        ) : type === "library" ? (
          <>
            <div className="library-grid">
              {organs.map((item) => {
                const isSaved = savedIds.includes(item.id);
                return (
                  <div key={item.id} className={`library-card ${item.id === organ.id ? "active" : ""}`}>
                    <button type="button" className="library-card-main" onClick={() => onSelectOrgan(item.id)}>
                      <span className="modal-organ-thumb"><OrganArt organ={item} asset="thumb" alt="" size={46} /></span>
                      <strong>{item.name}</strong>
                      <small>{item.system}</small>
                    </button>
                    <button
                      type="button"
                      className={`library-card-save ${isSaved ? "saved" : ""}`}
                      onClick={() => onToggleSaved(item.id)}
                      aria-label={t.library.saved}
                      aria-pressed={isSaved}
                    >
                      <Bookmark size={14} fill={isSaved ? "currentColor" : "none"} />
                    </button>
                  </div>
                );
              })}
            </div>
            <button className="lesson-button" onClick={onClose}>{t.modal.continueExploring} <ArrowRight size={16} /></button>
          </>
        ) : type === "notes" ? (
          <>
            <div className="notes-organ-tabs">
              {organs.map((item) => {
                const hasNote = Boolean(notesByOrgan[item.id]?.trim());
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`notes-tab ${item.id === organ.id ? "active" : ""} ${hasNote ? "has-note" : ""}`}
                    onClick={() => onFocusOrgan(item.id)}
                  >
                    {item.name}
                  </button>
                );
              })}
            </div>
            <div className="notes-editor">
              <label htmlFor="organ-study-notes">
                <strong>{organ.name}</strong> · <span>{organ.scientificName}</span>
              </label>
              <textarea
                id="organ-study-notes"
                rows={5}
                value={notesByOrgan[organ.id] ?? ""}
                onChange={(event) => onUpdateNote(organ.id, event.target.value)}
                placeholder={`${organ.name} — ${organ.function}`}
              />
              <div className="notes-clinical">
                <span>{t.cards.commonConditions}</span>
                <ul>
                  {organ.conditions.map((condition) => <li key={condition}>{condition}</li>)}
                </ul>
              </div>
            </div>
            <button className="lesson-button" onClick={onClose}>{t.modal.continueExploring} <ArrowRight size={16} /></button>
          </>
        ) : type === "profile" ? (
          <>
            <dl className="profile-stats">
              <div><dt>{t.library.title}</dt><dd>{organs.length}</dd></div>
              <div><dt>{t.library.saved}</dt><dd>{savedIds.length}</dd></div>
              <div><dt>{t.nav.notes}</dt><dd>{notesCount}</dd></div>
            </dl>
            <div className="profile-actions">
              <button type="button" onClick={onToggleAutoRotate}>
                <span>{t.viewer.autoRotate}</span>
                <span className={`switch ${autoRotate ? "on" : ""}`}><i /></span>
              </button>
              <button type="button" onClick={() => onOpenModal("library")}>
                <span>{t.nav.library}</span>
                <ArrowRight size={15} />
              </button>
              <button type="button" onClick={() => onOpenModal("notes")}>
                <span>{t.nav.notes}</span>
                <ArrowRight size={15} />
              </button>
            </div>
            <button className="lesson-button" onClick={onClose}>{t.modal.continueExploring} <ArrowRight size={16} /></button>
          </>
        ) : (
          <>
            <p>{t.modal.lessonBody}</p>
            <div className={`modal-demo ${type === "animation" ? "moving" : ""}`}><OrganArt organ={organ} asset="organ" alt="" /></div>
            {type === "lesson" && (
              <div className="lesson-track-switch">
                <div className="lesson-track-current">
                  <span>{localeCode === "id" ? "Anatomi Manusia" : "Human Anatomy"}</span>
                  <strong>{organ.name} ({organ.scientificName})</strong>
                </div>
                <Link href={`/${localeCode}/seeds`} className="lesson-track-link" onClick={onClose}>
                  <span className="lesson-track-badge"><Wheat size={16} aria-hidden /></span>
                  <span>
                    <strong>{localeCode === "id" ? "Biji & Sayuran" : "Seeds & Vegetables"}</strong>
                    <small>{localeCode === "id" ? "8 tanaman pangan & sayuran dalam 3D" : "8 staple crops & germination in 3D"}</small>
                  </span>
                  <ArrowRight size={15} aria-hidden />
                </Link>
                <Link href={`/${localeCode}?open=1`} className="lesson-track-link" onClick={onClose}>
                  <span className="lesson-track-badge"><Globe size={16} aria-hidden /></span>
                  <span>
                    <strong>{localeCode === "id" ? "Jelajahi Semua Buku" : "Explore All Books"}</strong>
                    <small>{localeCode === "id" ? "Hewan, Tumbuhan, Planet, Laut & Geografi" : "Animals, Plants, Planets, Ocean & Geography"}</small>
                  </span>
                  <ArrowRight size={15} aria-hidden />
                </Link>
              </div>
            )}
            <button className="lesson-button" onClick={onClose}>{t.modal.continueExploring} <ArrowRight size={16} /></button>
          </>
        )}
      </section>
    </div>
  );
}
