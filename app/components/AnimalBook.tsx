import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { BookOpen, ChevronLeft, ChevronRight, ExternalLink, Square, Volume2, X } from "lucide-react";
import type { SpecimenRow } from "@/db/schema";
import recordings from "../../public/calls/credits.json";
import { localizeSpecimenName } from "../i18n/worlds";

type Credit = {
  page: string;
  name: string;
  caption?: { id: string; en: string };
  by?: string;
  license?: string;
  link?: string;
  speed?: number;
  stream?: string;
  provider?: string;
  original?: boolean;
  extension?: string;
};
const credits: Record<string, Credit> = recordings;

// These sources contain commentary alongside the animal sounds.
const listening: Record<string, { url: string; kind: string; by: string; id: string; en: string }> = {
  "monarch-butterfly": {
    url: "https://www.youtube.com/watch?v=u7SSt0hqu6Y",
    kind: "Video",
    by: "Phil Torres",
    id: "Dengarkan kepakan sayap ribuan kupu-kupu di Meksiko.",
    en: "Listen to thousands of butterflies beating their wings in Mexico.",
  },
  "javan-rhinoceros": {
    url: "https://news.mongabay.com/podcast/2017/10/audio-taking-a-closer-look-at-the-evidence-for-conservation-effectiveness/",
    kind: "Podcast",
    by: "Mongabay",
    id: "Dalam wawancara ini, peneliti memutar rekaman suara badak jawa.",
    en: "The researcher plays Javan rhino calls during this interview.",
  },
};

export function AnimalBook({ specimen: s, id }: { specimen: SpecimenRow; id: boolean }) {
  const name = localizeSpecimenName(s.slug, s.name, id ? "id" : "en", s.translations);
  const book = useRef<HTMLDialogElement>(null);
  const cancel = useRef<(() => void) | null>(null);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const [page, setPage] = useState(0);
  const credit = credits[s.slug];
  const source = listening[s.slug];
  const sourceLink = source && (
    <a href={source.url} target="_blank" rel="noreferrer">
      {source.kind} <ExternalLink size={14} />
    </a>
  );
  function audioLabel() {
    if (!credit) return id ? "Belum ada rekaman" : "No recording yet";
    if (credit.stream) return id ? "Rekaman daring" : "Online recording";
    if (credit.speed) return id ? "Rekaman · 0,1×" : "Recording · 0.1×";
    return id ? "Rekaman" : "Recording";
  }
  const label = audioLabel();
  const stop = () => {
    cancel.current?.();
    cancel.current = null;
    setPlaying(false);
  };
  useEffect(() => () => cancel.current?.(), []);
  function toggle() {
    if (!credit) return;
    if (playing) {
      stop();
      return;
    }
    setFailed(false);
    setPlaying(true);
    try {
      const player = new Audio(credit.stream ?? `/calls/${s.slug}.${credit.extension ?? "mp3"}`);
      cancel.current = () => {
        player.onerror = null;
        player.onended = null;
        player.pause();
        player.removeAttribute("src");
        player.load();
      };
      player.onended = stop;
      const fail = () => {
        if (player.onended) {
          stop();
          setFailed(true);
        }
      };
      player.onerror = fail;
      void player.play().catch(fail);
    } catch {
      stop();
      setFailed(true);
    }
  }
  const pages = [
    { title: id ? "Kenalan dulu" : "Meet the animal", text: s.description, extra: s.funFact },
    ...s.hotspots.map((h) => ({ title: h.label, text: h.detail, extra: "" })),
    { title: id ? "Lebih dekat" : "A closer look", text: s.deepNote, extra: "" },
  ];
  const audioButton = (compact = false) => (
    <button
      type="button"
      className={compact ? "" : "book-audio"}
      onClick={toggle}
      aria-pressed={playing}
      aria-label={playing ? (id ? "Hentikan suara" : "Stop sound") : label + " · " + name}
    >
      {playing ? <Square size={15} fill="currentColor" /> : <Volume2 size={17} />}
      {playing ? (id ? "Hentikan" : "Stop") : compact ? (id ? "Suara" : "Sound") : label}
    </button>
  );
  const current = pages[page];
  return (
    <>
      <div className="field-actions">
        <button
          type="button"
          className="book-open"
          onClick={() => {
            setPage(0);
            book.current?.showModal();
          }}
        >
          <BookOpen size={16} />
          {id ? "Buku" : "Book"}
        </button>
        {credit ? audioButton(true) : sourceLink}
        <small aria-live="polite">{failed ? (id ? "Gagal memutar" : "Playback failed") : source?.by ?? label}</small>
      </div>
      <dialog
        ref={book}
        className="animal-book"
        aria-label={name}
        onClose={stop}
        onClick={(e) => {
          if (e.target === book.current) book.current.close();
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") setPage((p) => Math.min(p + 1, pages.length - 1));
          if (e.key === "ArrowLeft") setPage((p) => Math.max(p - 1, 0));
        }}
      >
        <div className="book-spread" style={{ "--habitat": s.accentColor } as React.CSSProperties}>
          <button
            className="book-close"
            onClick={() => book.current?.close()}
            aria-label={id ? "Tutup" : "Close"}
          >
            <X size={18} />
          </button>
          <section className="book-plate">
            <h2>{name}</h2>
            <em>{s.scientificName}</em>
            <div className="paper-animal">
              <Image src={s.modelConfig.imageUrl!} alt={name} width={500} height={500} unoptimized />
            </div>
            {credit ? audioButton() : source ? (
              <small className="book-credit">
                {id ? source.id : source.en}<br />
                {sourceLink} · {source.by}
              </small>
            ) : <small>{label}</small>}
            {failed && (
              <small role="alert">
                {id ? "Suara gagal diputar. Coba lagi." : "Playback failed. Try again."}
              </small>
            )}
            {credit && (
              <small className="book-credit">
                {credit.caption && (
                  <>
                    <span>{id ? credit.caption.id : credit.caption.en}</span>
                    <br />
                  </>
                )}
                <a href={credit.page} target="_blank" rel="noreferrer" title={credit.name}>
                  {credit.by || credit.name}
                  {credit.original && !credit.caption && " · " + credit.name}
                </a>{" "}
                ·{" "}
                {credit.link ? (
                  <a href={credit.link} target="_blank" rel="noreferrer">
                    {credit.license}
                  </a>
                ) : (
                  (credit.license ?? credit.provider)
                )}
                {!credit.original &&
                  !credit.stream &&
                  (id ? " · Cuplikan MP3, volume disesuaikan" : " · MP3 excerpt, volume adjusted")}
                {credit.speed &&
                  (id
                    ? " · Diperlambat 10 kali agar terdengar"
                    : " · Slowed down tenfold to make ultrasound audible")}
              </small>
            )}
          </section>
          <section className="book-leaf">
            <article key={page} aria-live="polite">
              <small>{s.systemCategory}</small>
              <h3>{current.title}</h3>
              <p>{current.text}</p>
              {current.extra && <blockquote>{current.extra}</blockquote>}
              {page > 0 && page <= s.hotspots.length && (
                <div className="book-index">
                  {s.hotspots.map((h, i) => (
                    <button
                      key={h.id}
                      onClick={() => setPage(i + 1)}
                      aria-current={page === i + 1 ? "page" : undefined}
                    >
                      {h.label}
                    </button>
                  ))}
                </div>
              )}
              {page === pages.length - 1 && (
                <dl>
                  {s.facts.map((f) => (
                    <div key={f.label}>
                      <dt>{f.label}</dt>
                      <dd>{f.value}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </article>
            <footer>
              <button
                disabled={!page}
                aria-label={id ? "Sebelumnya" : "Previous page"}
                onClick={() => setPage(page - 1)}
              >
                <ChevronLeft size={19} />
              </button>
              <span>
                {page + 1} / {pages.length}
              </span>
              <button
                disabled={page === pages.length - 1}
                aria-label={id ? "Berikutnya" : "Next page"}
                onClick={() => setPage(page + 1)}
              >
                <ChevronRight size={19} />
              </button>
            </footer>
          </section>
        </div>
      </dialog>
    </>
  );
}
