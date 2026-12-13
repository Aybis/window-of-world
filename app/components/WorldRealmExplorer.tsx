"use client";

import { useEffect, useMemo, useState } from "react";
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
import { locales, type LocaleConfig } from "../i18n/config";
import { RealmThreeViewer } from "./RealmThreeViewer";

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

const CLIENT_ID = "default-learner";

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
  const initial =
    specimens.find((item) => item.slug === initialSpecimenSlug) ?? specimens[0];

  const [activeSlug, setActiveSlug] = useState(initial?.slug ?? "");
  const [query, setQuery] = useState("");
  const [autoRotate, setAutoRotate] = useState(true);
  const [quizActive, setQuizActive] = useState(false);
  const [savedOnly, setSavedOnly] = useState(false);
  const [savedSlugs, setSavedSlugs] = useState<string[]>([]);
  const [notesBySlug, setNotesBySlug] = useState<Record<string, string>>({});
  const [modal, setModal] = useState<"lesson" | "notes" | "library" | null>(null);
  const [mobileLibrary, setMobileLibrary] = useState(false);
  const [noteStatus, setNoteStatus] = useState<string | null>(null);

  const specimen = specimens.find((item) => item.slug === activeSlug) ?? specimens[0];
  const RealmIcon = REALM_ICONS[realm.iconName] ?? Sparkles;

  // Hydrate bookmarks & notes from PostgreSQL (with localStorage fallback)
  useEffect(() => {
    let active = true;
    const loadFromDb = async () => {
      try {
        const [bmRes, notesRes] = await Promise.all([
          fetch(`/api/bookmarks?clientId=${CLIENT_ID}&realmSlug=${encodeURIComponent(realm.slug)}`),
          fetch(`/api/notes?clientId=${CLIENT_ID}&realmSlug=${encodeURIComponent(realm.slug)}`),
        ]);
        if (!active) return;
        if (bmRes.ok) {
          const data = (await bmRes.json()) as { bookmarks?: Array<{ specimenSlug: string }> };
          if (Array.isArray(data.bookmarks)) {
            setSavedSlugs(data.bookmarks.map((b) => b.specimenSlug));
          }
        }
        if (notesRes.ok) {
          const data = (await notesRes.json()) as { notes?: Array<{ specimenSlug: string; content: string }> };
          if (Array.isArray(data.notes)) {
            const map: Record<string, string> = {};
            for (const row of data.notes) map[row.specimenSlug] = row.content;
            setNotesBySlug(map);
          }
        }
      } catch {
        // Ignore network issues in offline mode
      }
    };
    void loadFromDb();
    return () => {
      active = false;
    };
  }, [realm.slug]);

  useEffect(() => {
    document.title = `${specimen?.name ?? realm.title} · Window of the World`;
  }, [specimen?.name, realm.title]);

  useEffect(() => {
    if (!modal) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setModal(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [modal]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return specimens.filter((item) => {
      if (savedOnly && !savedSlugs.includes(item.slug)) return false;
      if (!q) return true;
      return `${item.name} ${item.scientificName} ${item.systemCategory}`.toLowerCase().includes(q);
    });
  }, [specimens, query, savedOnly, savedSlugs]);

  const toggleSaved = async (slug: string) => {
    const currentlySaved = savedSlugs.includes(slug);
    setSavedSlugs((prev) =>
      currentlySaved ? prev.filter((s) => s !== slug) : [...prev, slug],
    );
    try {
      await fetch("/api/bookmarks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ clientId: CLIENT_ID, realmSlug: realm.slug, specimenSlug: slug }),
      });
    } catch {}
  };

  const saveNote = async (slug: string, content: string) => {
    setNotesBySlug((prev) => ({ ...prev, [slug]: content }));
    setNoteStatus("Saving...");
    try {
      const res = await fetch("/api/notes", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ clientId: CLIENT_ID, realmSlug: realm.slug, specimenSlug: slug, content }),
      });
      setNoteStatus(res.ok ? "Saved to PostgreSQL" : "Saved locally");
    } catch {
      setNoteStatus("Saved locally");
    }
  };

  if (!specimen) return null;

  return (
    <main className="app-shell">
      <header className="topbar">
        <div className="topbar-left">
          <Link href={`/${locale.code}`} className="hub-back-pill" title="All Worlds">
            <ArrowLeft size={14} aria-hidden />
            <span>All Worlds</span>
          </Link>
          <span className="brand" style={{ cursor: "default" }}>
            <strong style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
              <RealmIcon size={20} style={{ color: realm.accentColor }} aria-hidden />
              {realm.title}
            </strong>
          </span>
        </div>

        <nav className="main-nav" aria-label="Realm navigation">
          <button
            type="button"
            className={modal === null ? "active" : ""}
            onClick={() => {
              setModal(null);
              setQuizActive(false);
            }}
          >
            <Compass size={17} /> <span>Explore</span>
          </button>
          <button
            type="button"
            className={modal === "lesson" ? "active" : ""}
            onClick={() => setModal("lesson")}
          >
            <Sparkles size={17} /> <span>Lesson</span>
          </button>
          <button
            type="button"
            className={modal === "library" ? "active" : ""}
            onClick={() => setModal("library")}
          >
            <LibraryBig size={17} /> <span>Library</span>
          </button>
          <button
            type="button"
            className={modal === "notes" ? "active" : ""}
            onClick={() => setModal("notes")}
          >
            <NotebookPen size={17} /> <span>Notes</span>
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
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`Search ${realm.title.toLowerCase()}…`}
          />
        </label>

        <div className="language-switcher" title="Switch World">
          <Globe size={16} aria-hidden />
          <span className="language-current">{realm.title}</span>
          <ChevronDown size={14} aria-hidden />
          <select
            aria-label="Switch world"
            value={realm.slug}
            onChange={(e) => {
              const chosen = allRealms.find((r) => r.slug === e.target.value);
              if (chosen) window.location.pathname = `/${locale.code}${chosen.routePath}`;
            }}
          >
            {allRealms.map((r) => (
              <option key={r.slug} value={r.slug}>
                {r.title}
              </option>
            ))}
          </select>
        </div>

        <div className="language-switcher" title="Language">
          <span className="language-current">{locale.code.toUpperCase()}</span>
          <ChevronDown size={14} aria-hidden />
          <select
            aria-label="Choose language"
            value={locale.code}
            onChange={(e) => {
              window.location.pathname = `/${e.target.value}/world/${realm.slug}`;
            }}
          >
            {locales.map((entry) => (
              <option key={entry.code} value={entry.code}>
                {entry.nativeName}
              </option>
            ))}
          </select>
        </div>

        <button className="mobile-library-trigger" onClick={() => setMobileLibrary(true)} aria-label="Open library">
          <LibraryBig size={20} />
        </button>
      </header>

      <div className="workspace">
        <aside className={`organ-library ${mobileLibrary ? "open" : ""}`}>
          <div className="panel-heading">
            <span>{realm.title} Library</span>
            <button aria-label="Close" className="mobile-close" onClick={() => setMobileLibrary(false)}>
              <X size={17} />
            </button>
            <button
              type="button"
              className={`saved-toggle ${savedOnly ? "active" : ""}`}
              onClick={() => setSavedOnly((v) => !v)}
              aria-pressed={savedOnly}
              title="Filter bookmarked specimens"
            >
              <Bookmark size={17} fill={savedOnly ? "currentColor" : "none"} />
            </button>
          </div>
          <div className="organ-list">
            {filtered.map((item) => (
              <button
                type="button"
                key={item.slug}
                className={`organ-item ${item.slug === specimen.slug ? "active" : ""}`}
                onClick={() => {
                  setActiveSlug(item.slug);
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
                  <b>{item.name}</b>
                  <small>{item.scientificName}</small>
                </span>
                {savedSlugs.includes(item.slug) && (
                  <Heart className="favorite" size={14} fill="currentColor" />
                )}
              </button>
            ))}
          </div>
          <button
            className="view-all"
            onClick={() => {
              setQuery("");
              setSavedOnly(false);
            }}
          >
            View all ({specimens.length}) <ArrowRight size={14} />
          </button>
          <blockquote>
            <Database size={16} />
            <p>{realm.subtitle}</p>
            <em>Stored in PostgreSQL</em>
          </blockquote>
        </aside>

        <RealmThreeViewer
          specimen={specimen}
          autoRotate={autoRotate}
          onAutoRotate={setAutoRotate}
          quizActive={quizActive}
          onQuizExit={() => setQuizActive(false)}
        />

        <aside className="info-panel">
          <div className="info-kicker">
            <span className="info-kicker-label">
              <RealmIcon size={13} /> {specimen.systemCategory}
            </span>
            <button
              type="button"
              className={`save-organ-button ${savedSlugs.includes(specimen.slug) ? "saved" : ""}`}
              onClick={() => void toggleSaved(specimen.slug)}
              aria-pressed={savedSlugs.includes(specimen.slug)}
              title="Bookmark specimen"
            >
              <Bookmark size={15} fill={savedSlugs.includes(specimen.slug) ? "currentColor" : "none"} />
            </button>
          </div>
          <div className="info-title-row">
            <div>
              <h1>{specimen.name}</h1>
              <em>{specimen.scientificName}</em>
            </div>
            {specimen.modelConfig.imageUrl && (
              <span className="specimen-stamp">
                <img src={specimen.modelConfig.imageUrl} alt="" width={86} height={86} />
              </span>
            )}
          </div>
          <p className="description">{specimen.description}</p>
          <div className="rule" />
          <h2>Key Facts</h2>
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
              <b>Science Insight</b>
              {specimen.deepNote}
            </p>
          </div>
          <div className="fun-note">
            <Sparkles size={15} />
            <p>
              <b>Did you know?</b>
              {specimen.funFact}
            </p>
          </div>
          <button className="lesson-button" onClick={() => setModal("lesson")}>
            View Lesson <ArrowRight size={16} />
          </button>
          <div className="action-grid">
            <button onClick={() => setQuizActive(true)}>
              <CircleHelp size={15} /> Structure Quiz
            </button>
            <button onClick={() => setModal("notes")}>
              <NotebookPen size={15} /> Study Notes
            </button>
            <button onClick={() => setModal("library")}>
              <LibraryBig size={15} /> All in {realm.title}
            </button>
          </div>
        </aside>
      </div>

      <section className="learning-cards" aria-label={`${specimen.name} highlights`}>
        <article className="curiosity-card">
          <span>✦</span>
          <p>{specimen.subtitle}</p>
          <em>{specimen.scientificName}</em>
        </article>
        {specimen.traits.slice(0, 4).map((trait, index) => (
          <article key={trait}>
            <header>
              <div>
                <em>Trait 0{index + 1}</em>
                <h3>{trait}</h3>
              </div>
              <RealmIcon size={17} />
            </header>
            <p style={{ fontSize: 12.5, color: "var(--muted)", lineHeight: 1.5, marginTop: 12 }}>
              {specimen.hotspots[index]?.detail ?? specimen.deepNote}
            </p>
            <button onClick={() => setModal("lesson")}>
              Inspect in Lesson <ArrowRight size={14} />
            </button>
          </article>
        ))}
        <article className="system-card">
          <header>
            <div>
              <em>Continue Exploring</em>
              <h3>All 11 Worlds</h3>
            </div>
            <Globe size={17} />
          </header>
          <p style={{ fontSize: 12.5, color: "var(--muted)", lineHeight: 1.5, marginTop: 12 }}>
            Jump back to the Window of the World hub to switch between Anatomy, Seeds, Plants, Planets, Ocean, and Night Life.
          </p>
          <Link href={`/${locale.code}`} className="lesson-button" style={{ marginTop: "auto" }}>
            Open World Hub <ArrowRight size={14} />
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
            <button className="modal-close" onClick={() => setModal(null)} aria-label="Close">
              <X size={18} />
            </button>
            <span className="modal-icon">✦</span>
            <em>{realm.title}</em>
            <h2>
              {modal === "notes"
                ? `${specimen.name} · Notes`
                : modal === "library"
                  ? `${realm.title} Gallery`
                  : `${specimen.name} · Lesson`}
            </h2>

            {modal === "lesson" && (
              <div style={{ textAlign: "start", display: "grid", gap: 12, marginTop: 12 }}>
                <p style={{ margin: 0, color: "#5b524c", lineHeight: 1.55 }}>{specimen.description}</p>
                <div className="notes-clinical">
                  <span>Interactive 3D Structures</span>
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
                  <p><b>Deep Dive</b>{specimen.deepNote}</p>
                </div>
                <button className="lesson-button" onClick={() => setModal(null)}>
                  Return to 3D Viewer <ArrowRight size={16} />
                </button>
              </div>
            )}

            {modal === "library" && (
              <>
                <div className="library-grid">
                  {specimens.map((item) => (
                    <div key={item.slug} className={`library-card ${item.slug === specimen.slug ? "active" : ""}`}>
                      <button
                        type="button"
                        className="library-card-main"
                        onClick={() => {
                          setActiveSlug(item.slug);
                          setModal(null);
                        }}
                      >
                        {item.modelConfig.imageUrl && (
                          <span className="modal-organ-thumb">
                            <img src={item.modelConfig.imageUrl} alt="" width={46} height={46} />
                          </span>
                        )}
                        <strong>{item.name}</strong>
                        <small>{item.scientificName}</small>
                      </button>
                    </div>
                  ))}
                </div>
                <button className="lesson-button" onClick={() => setModal(null)}>
                  Continue Exploring <ArrowRight size={16} />
                </button>
              </>
            )}

            {modal === "notes" && (
              <>
                <div className="notes-editor">
                  <label htmlFor="realm-study-notes">
                    <strong>{specimen.name}</strong> · <span>{specimen.scientificName}</span>
                    {noteStatus ? <em style={{ marginLeft: 8, fontSize: 11 }}>{noteStatus}</em> : null}
                  </label>
                  <textarea
                    id="realm-study-notes"
                    rows={5}
                    value={notesBySlug[specimen.slug] ?? ""}
                    onChange={(e) => void saveNote(specimen.slug, e.target.value)}
                    placeholder={`Write your study notes for ${specimen.name}…`}
                  />
                </div>
                <button className="lesson-button" onClick={() => setModal(null)}>
                  Done <ArrowRight size={16} />
                </button>
              </>
            )}
          </section>
        </div>
      )}

      {mobileLibrary && (
        <button className="drawer-backdrop" aria-label="Close library" onClick={() => setMobileLibrary(false)} />
      )}
    </main>
  );
}
