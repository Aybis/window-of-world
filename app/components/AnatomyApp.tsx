"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { LessonDock } from "../learn/LessonDock";
import Link from "next/link";
import gsap from "gsap";
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Bookmark,
  BrainCircuit,
  ChevronDown,
  CircleHelp,
  Compass,
  Droplets,
  FileText,
  Globe,
  Heart,
  LibraryBig,
  MapPin,
  Microscope,
  NotebookPen,
  Play,
  Ruler,
  Scale,
  Search,
  Share2,
  Sparkles,
  Sprout,
  Stethoscope,
  Wheat,
  X,
  Zap,
} from "lucide-react";
import { OrganViewer } from "./OrganViewer";
import type { OrganId } from "../lib/anatomy-data";
import type { LocaleConfig } from "../i18n/config";
import { locales } from "../i18n/config";
import { buildOrgans, indexOrgans, type Organ } from "../i18n/merge";
import { format, type Dictionary, type UiDictionary } from "../i18n/types";

type Modal = "lesson" | "quiz" | "animation" | "system" | "systems" | "library" | "notes" | "profile" | null;

const SAVED_STORAGE_KEY = "wow-saved-organs";
const NOTES_STORAGE_KEY = "wow-organ-notes";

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
 * Switches language by swapping the leading path segment, so the current
 * document is preserved rather than bouncing through the root redirect.
 *
 * The native <select> is stretched transparently over the whole pill rather
 * than sitting inline. A <label> only *focuses* a select when clicked — it does
 * not open it — so anything outside the select's own box (the globe, the
 * chevron, the padding) would otherwise be a dead zone. Overlaying it means a
 * click anywhere on the control opens the picker, while the visible row
 * underneath stays fully styleable.
 */
function LanguageSwitcher({ locale, t }: { locale: LocaleConfig; t: UiDictionary }) {
  return (
    <div className="language-switcher" title={t.language.label}>
      <Globe size={16} aria-hidden />
      <span className="language-current">{locale.nativeName}</span>
      <ChevronDown size={14} aria-hidden />
      <select
        aria-label={t.language.choose}
        value={locale.code}
        onChange={(event) => {
          window.location.pathname = `/${event.target.value}/anatomy`;
        }}
      >
        {locales.map((entry) => (
          <option key={entry.code} value={entry.code} lang={entry.code}>
            {entry.nativeName}
          </option>
        ))}
      </select>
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

  const [organId, setOrganId] = useState<OrganId>(
    initialOrganId && initialOrganId in organById ? (initialOrganId as OrganId) : "heart",
  );
  const [autoRotate, setAutoRotate] = useState(true);
  const [compare, setCompare] = useState(false);
  const [modal, setModal] = useState<Modal>(null);
  const [query, setQuery] = useState("");
  const [mobileLibrary, setMobileLibrary] = useState(false);
  const [quizActive, setQuizActive] = useState(false);
  const [savedOnly, setSavedOnly] = useState(false);
  const [savedIds, setSavedIds] = useState<OrganId[]>(["heart"]);
  const [notesByOrgan, setNotesByOrgan] = useState<Partial<Record<OrganId, string>>>({});
  const contentRef = useRef<HTMLDivElement>(null);
  const prefetched = useRef(new Set<OrganId>());
  const organ = organById[organId];
  const reference = organById[organId === "heart" ? "brain" : "heart"];

  useEffect(() => {
    try {
      const rawSaved = window.localStorage.getItem(SAVED_STORAGE_KEY);
      if (rawSaved) {
        const parsed = JSON.parse(rawSaved);
        if (Array.isArray(parsed)) setSavedIds(parsed.filter((id): id is OrganId => id in organById));
      }
      const rawNotes = window.localStorage.getItem(NOTES_STORAGE_KEY);
      if (rawNotes) {
        const parsed = JSON.parse(rawNotes);
        if (parsed && typeof parsed === "object") setNotesByOrgan(parsed as Partial<Record<OrganId, string>>);
      }
    } catch {
      // Ignore storage errors in restricted browsing contexts.
    }

    // Hydrate from PostgreSQL if available
    void Promise.all([
      fetch("/api/bookmarks?clientId=default-learner&realmSlug=anatomy").then((r) => (r.ok ? r.json() : null)),
      fetch("/api/notes?clientId=default-learner&realmSlug=anatomy").then((r) => (r.ok ? r.json() : null)),
    ])
      .then(([bmData, notesData]) => {
        const bmList = (bmData as { bookmarks?: Array<{ specimenSlug: string }> } | null)?.bookmarks;
        if (Array.isArray(bmList) && bmList.length > 0) {
          const ids = bmList.map((b) => b.specimenSlug).filter((id): id is OrganId => id in organById);
          if (ids.length > 0) setSavedIds(ids);
        }
        const noteList = (notesData as { notes?: Array<{ specimenSlug: string; content: string }> } | null)?.notes;
        if (Array.isArray(noteList) && noteList.length > 0) {
          setNotesByOrgan((prev) => {
            const merged = { ...prev };
            for (const row of noteList) {
              if (row.specimenSlug in organById) merged[row.specimenSlug as OrganId] = row.content;
            }
            return merged;
          });
        }
      })
      .catch(() => {});
  }, [organById]);

  useEffect(() => {
    if (!modal) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setModal(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [modal]);

  const toggleSaved = (id: OrganId) => {
    setSavedIds((prev) => {
      const next = prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id];
      try {
        window.localStorage.setItem(SAVED_STORAGE_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
    void fetch("/api/bookmarks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ clientId: "default-learner", realmSlug: "anatomy", specimenSlug: id }),
    }).catch(() => {});
  };

  const updateNote = (id: OrganId, text: string) => {
    setNotesByOrgan((prev) => {
      const next = { ...prev, [id]: text };
      try {
        window.localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
    void fetch("/api/notes", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ clientId: "default-learner", realmSlug: "anatomy", specimenSlug: id, content: text }),
    }).catch(() => {});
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

  const selectOrgan = (id: OrganId) => {
    if (organById[id].illustrated) {
      ["organ", "microscopic", "compare", "location"].forEach((asset) => {
        const image = new Image();
        image.src = `/anatomy/${id}/${asset}.webp`;
      });
    }
    setOrganId(id);
    setMobileLibrary(false);
    setCompare(false);
    setQuizActive(false);
  };

  // Warms the model in the HTTP cache while the pointer is still travelling,
  // so the switch usually renders without a visible loading pass.
  const prefetchOrgan = (id: OrganId) => {
    if (id === organId || prefetched.current.has(id)) return;
    prefetched.current.add(id);
    void fetch(organById[id].model, { priority: "low" } as RequestInit).catch(() => {});
  };

  return (
    <main className="app-shell">
      <header className="topbar">
        <div className="topbar-left">
          <Link href={`/${locale.code}`} className="hub-back-pill" title="All Worlds">
            <ArrowLeft size={14} aria-hidden />
            <span>All Worlds</span>
          </Link>
          <button className="brand" type="button" onClick={() => selectOrgan("heart")} aria-label={t.brand.home}>
            <strong>Human Anatomy</strong>
            <em>{t.brand.tagline}</em>
          </button>
          <div className="subject-switcher" role="group" aria-label="Lesson subject">
            <span className="subject-pill active" aria-current="page">
              <Heart size={13} fill="currentColor" aria-hidden /> Human
            </span>
            <Link href={`/${locale.code}/seeds`} className="subject-pill">
              <Wheat size={14} aria-hidden /> Seeds
            </Link>
            <Link href={`/${locale.code}/plants`} className="subject-pill">
              <Sprout size={14} aria-hidden /> Plants
            </Link>
          </div>
        </div>
        <nav className="main-nav" aria-label="Primary navigation">
          <button
            type="button"
            className={modal === null ? "active" : ""}
            onClick={() => { setModal(null); setQuizActive(false); }}
          >
            <Compass size={17} /> <span>{t.nav.explore}</span>
          </button>
          <button
            type="button"
            className={modal === "systems" || modal === "system" ? "active" : ""}
            onClick={() => setModal("systems")}
          >
            <BrainCircuit size={17} /> <span>{t.nav.systems}</span>
          </button>
          <button
            type="button"
            className={modal === "lesson" ? "active" : ""}
            onClick={() => setModal("lesson")}
          >
            <BookOpen size={17} /> <span>{t.nav.lessons}</span>
          </button>
          <button
            type="button"
            className={modal === "library" ? "active" : ""}
            onClick={() => setModal("library")}
          >
            <LibraryBig size={17} /> <span>{t.nav.library}</span>
          </button>
          <button
            type="button"
            className={modal === "notes" ? "active" : ""}
            onClick={() => setModal("notes")}
          >
            <NotebookPen size={17} /> <span>{t.nav.notes}</span>
          </button>
        </nav>
        <label className="search-box">
          <Search size={17} />
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t.search.placeholder} />
        </label>
        <LanguageSwitcher locale={locale} t={t} />
        <button
          type="button"
          className={`profile ${modal === "profile" ? "active" : ""}`}
          onClick={() => setModal(modal === "profile" ? null : "profile")}
          aria-label={t.profile.open}
          aria-expanded={modal === "profile"}
        >
          <span>MA</span><ChevronDown size={15} />
        </button>
        <button className="mobile-library-trigger" onClick={() => setMobileLibrary(true)} aria-label={t.library.open}><LibraryBig size={20} /></button>
      </header>

      <div className="workspace">
        <aside className={`organ-library ${mobileLibrary ? "open" : ""}`}>
          <div className="panel-heading">
            <span>{t.library.title}</span>
            <button aria-label={t.library.close} className="mobile-close" onClick={() => setMobileLibrary(false)}><X size={17} /></button>
            <button
              type="button"
              className={`saved-toggle ${savedOnly ? "active" : ""}`}
              onClick={() => setSavedOnly((value) => !value)}
              aria-label={t.library.saved}
              aria-pressed={savedOnly}
              title={t.library.saved}
            >
              <Bookmark size={17} fill={savedOnly ? "currentColor" : "none"} />
            </button>
          </div>
          <div className="organ-list">
            {filteredOrgans.map((item) => (
              <button
                type="button"
                key={item.id}
                className={`organ-item ${organId === item.id ? "active" : ""}`}
                onClick={() => selectOrgan(item.id)}
                onPointerEnter={() => prefetchOrgan(item.id)}
                onFocus={() => prefetchOrgan(item.id)}
                style={{ "--item-accent": item.accent } as React.CSSProperties}
              >
                <span className="organ-glyph">
                  <OrganArt organ={item} asset="thumb" alt="" size={47} />
                </span>
                <span><b>{item.name}</b><small>{item.system}</small></span>
                {savedIds.includes(item.id) && <Heart className="favorite" size={14} fill="currentColor" />}
              </button>
            ))}
          </div>
          <button className="view-all" onClick={() => { setQuery(""); setSavedOnly(false); }}>{t.library.viewAll} <ArrowRight size={14} /></button>
          <blockquote>
            <Sparkles size={18} />
            <p>{t.library.quoteLine1}<br />{t.library.quoteLine2}</p>
            <em>{t.library.quoteSign}</em>
          </blockquote>
        </aside>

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

        <aside className="info-panel" ref={contentRef}>
          <div className="info-kicker" data-reveal>
            <span className="info-kicker-label"><Heart size={13} fill="currentColor" /> {format(t.info.kicker, { organ: organ.name })}</span>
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
          <div className="info-title-row" data-reveal>
            <div><h1>{organ.name}</h1><em>{organ.poetic}</em></div>
            <span className="specimen-stamp">
              <OrganArt organ={organ} asset="organ" alt="" size={92} />
            </span>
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
            <button onClick={() => setCompare(!compare)} className={compare ? "active" : ""}><Share2 size={15} /> {t.info.compare}</button>
          </div>
        </aside>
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
      {mobileLibrary && <button className="drawer-backdrop" aria-label={t.library.close} onClick={() => setMobileLibrary(false)} />}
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
                  <span>Human Anatomy</span>
                  <strong>{organ.name} ({organ.scientificName})</strong>
                </div>
                <Link href={`/${localeCode}/seeds`} className="lesson-track-link" onClick={onClose}>
                  <span className="lesson-track-badge"><Wheat size={16} aria-hidden /></span>
                  <span>
                    <strong>Seeds &amp; Crop Science</strong>
                    <small>8 staple crops &amp; germination in 3D</small>
                  </span>
                  <ArrowRight size={15} aria-hidden />
                </Link>
                <Link href={`/${localeCode}`} className="lesson-track-link" onClick={onClose}>
                  <span className="lesson-track-badge"><Globe size={16} aria-hidden /></span>
                  <span>
                    <strong>Explore All 11 Worlds</strong>
                    <small>Plants, Planets, Astrology, Sea &amp; Night Life</small>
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
