import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { BookOpen, ChevronLeft, ChevronRight, Square, Volume2, X } from "lucide-react";
import type { SpecimenRow } from "@/db/schema";
import recordings from "../../public/calls/credits.json";
import { localizeSpecimenName } from "../i18n/worlds";
import { soundProfile, playIllustration } from "../lib/animalAudio";

type Credit = { page: string; name: string; by?: string; license: string; link?: string };
const credits: Record<string, Credit> = recordings;

export function AnimalBook({ specimen: s, id }: { specimen: SpecimenRow; id: boolean }) {
  const name = localizeSpecimenName(s.slug, s.name, id ? "id" : "en");
  const book = useRef<HTMLDialogElement>(null);
  const cancel = useRef<(() => void) | null>(null);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const [page, setPage] = useState(0);
  const credit = credits[s.slug];
  const profile = soundProfile(s);
  const label = credit
    ? id
      ? "Rekaman"
      : "Recording"
    : profile === "water" || profile === "rustle"
      ? id
        ? "Simulasi habitat"
        : "Habitat simulation"
      : id
        ? "Simulasi suara"
        : "Sound simulation";
  const stop = () => {
    cancel.current?.();
    cancel.current = null;
    setPlaying(false);
  };
  useEffect(() => () => cancel.current?.(), []);
  function toggle() {
    if (playing) {
      stop();
      return;
    }
    setFailed(false);
    setPlaying(true);
    try {
      if (credit) {
        const player = new Audio("/calls/" + s.slug + ".mp3");
        cancel.current = () => {
          player.onended = null;
          player.pause();
        };
        player.onended = stop;
        void player.play().catch(() => {
          if (player.onended) {
            stop();
            setFailed(true);
          }
        });
      } else {
        cancel.current = playIllustration(s.slug, profile, stop);
      }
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
        {audioButton(true)}
        <small aria-live="polite">{failed ? (id ? "Gagal memutar" : "Playback failed") : label}</small>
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
            {audioButton()}
            {failed && (
              <small role="alert">
                {id ? "Suara gagal diputar. Coba lagi." : "Playback failed. Try again."}
              </small>
            )}
            {credit && (
              <small className="book-credit">
                <a href={credit.page} target="_blank" rel="noreferrer">
                  {credit.by || credit.name}
                </a>{" "}
                ·{" "}
                {credit.link ? (
                  <a href={credit.link} target="_blank" rel="noreferrer">
                    {credit.license}
                  </a>
                ) : (
                  credit.license
                )}
                {" · "}
                {id ? "Cuplikan MP3, volume disesuaikan" : "MP3 excerpt, volume adjusted"}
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
