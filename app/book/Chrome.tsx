"use client";

import { Map as MapIcon, Music, VolumeX, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, useSyncExternalStore } from "react";
import { getSoundEnabledServerSnapshot, isSoundEnabled, playButtonPopSound, setSoundEnabled, startCoverMusic, stopCoverMusic, subscribeSoundEnabled, unlockAudioContext } from "@/utils/soundEffects";
import { chapterHref, CHAPTERS, toneStyle } from "./chapters";
import type { Lang } from "./types";
import type { Words } from "./words";

/** The gunungan: the leaf that opens and closes every shadow-puppet story. */
export function Leaf({ size = 30 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden className="leaf-mark">
      <path d="M16 1c2 6 11 9 9.500 19C24.800 26 21 29 21 29H11s-3.800-3-4.500-9C5 10 14 7 16 1Z" fill="var(--glow,#ffc861)" />
      <path d="M16 28V9m0 14c3 0 5-2 5.500-5M16 23c-3 0-5-2-5.500-5M16 17c2 0 3.600-1.400 4-3.600M16 17c-2 0-3.600-1.400-4-3.600" fill="none" stroke="var(--deep,#5b2f06)" strokeWidth="1.700" strokeLinecap="round" />
    </svg>
  );
}

const swapLocale = (path: string, to: string) => path.replace(/^\/[^/]+/, `/${to}`);

export function TopBar({ locale, lang, words, path, music = false }: { locale: string; lang: Lang; words: Words; path: string; music?: boolean }) {
  const on = useSyncExternalStore(subscribeSoundEnabled, isSoundEnabled, getSoundEnabledServerSnapshot);
  const toggle = () => {
    const next = !on;
    setSoundEnabled(next);
    if (next) void unlockAudioContext().then(() => music && startCoverMusic());
    else stopCoverMusic();
  };
  return (
    <header className="topbar-book">
      <Link href={`/${locale}`} className="brand-book" aria-label={`${words.brand}, ${words.home}`}>
        <Leaf />
        <span>{words.brand}</span>
      </Link>
      <div className="topbar-tools">
        <button type="button" className="round-tool" onClick={toggle} aria-pressed={on} aria-label={on ? words.musicOn : words.musicOff}>
          {on ? <Music size={20} aria-hidden /> : <VolumeX size={20} aria-hidden />}
        </button>
        <nav className="lang-pick" aria-label={words.language}>
          {(["id", "en"] as const).map((l) => (
            <Link key={l} href={swapLocale(path, l)} hrefLang={l} aria-current={lang === l ? "true" : undefined} scroll={false}>
              {l.toUpperCase()}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}

/** The map button and the sheet of nine lands it unfolds. */
export function MagicMap({ locale, lang, words, current, className = "" }: { locale: string; lang: Lang; words: Words; current?: string; className?: string }) {
  const sheet = useRef<HTMLDialogElement>(null);
  const open = () => {
    playButtonPopSound();
    sheet.current?.showModal();
  };
  const close = () => sheet.current?.close();
  return (
    <>
      <button type="button" className={`map-button ${className}`} onClick={open} aria-haspopup="dialog">
        <MapIcon size={24} aria-hidden />
        <span>{words.map}</span>
      </button>
      <dialog ref={sheet} className="map-sheet" aria-labelledby="map-title" onClick={(e) => e.target === sheet.current && close()}>
        <div className="map-inner">
          <div className="map-head">
            <h2 id="map-title">{words.mapTitle}</h2>
            <button type="button" className="round-tool" onClick={close} aria-label={words.mapClose}>
              <X size={22} aria-hidden />
            </button>
          </div>
          <ul className="lands">
            {CHAPTERS.map((c) => (
              <li key={c.slug}>
                <Link href={chapterHref(locale, c)} className="land-card" style={toneStyle(c.tone)} aria-current={c.slug === current ? "page" : undefined} onClick={close}>
                  <span className="land-window" aria-hidden>
                    {c.peek.map((p) => (
                      // eslint-disable-next-line @next/next/no-img-element -- already sized and compressed at build time
                      <img key={p} src={`/book/thumb/${p}.webp`} alt="" loading="lazy" decoding="async" width={120} height={120} />
                    ))}
                  </span>
                  <strong>{c.title[lang]}</strong>
                  <small>{c.line[lang]}</small>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </dialog>
    </>
  );
}

/** The same bar on chapter pages, which know their own address. */
export function ChapterBar(props: { locale: string; lang: Lang; words: Words }) {
  return <TopBar {...props} path={usePathname()} />;
}
