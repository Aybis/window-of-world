"use client";

import { useState } from "react";
import Link from "next/link";
import { BookOpen, X } from "lucide-react";
import { CHAPTER_THEMES, chapterCssVars } from "../lib/storybookTheme";

const CHAPTER_LINKS: Array<{
  slug: string;
  href: (locale: string) => string;
  en: string;
  id: string;
}> = [
  { slug: "anatomy", href: (l) => `/${l}/anatomy`, en: "Our Body", id: "Tubuh Kita" },
  { slug: "seeds", href: (l) => `/${l}/seeds`, en: "Seeds & Sprouts", id: "Biji & Tunas" },
  { slug: "plants", href: (l) => `/${l}/world/plants`, en: "Forest & Plants", id: "Hutan & Tumbuhan" },
  { slug: "fruits", href: (l) => `/${l}/world/fruits`, en: "Sweet Fruits", id: "Buah Segar" },
  { slug: "vehicles", href: (l) => `/${l}/world/vehicles`, en: "Vehicles & Rockets", id: "Kendaraan & Roket" },
  { slug: "planets", href: (l) => `/${l}/world/planets`, en: "Solar System", id: "Tata Surya" },
  { slug: "astrology", href: (l) => `/${l}/world/astrology`, en: "Stars & Sky", id: "Bintang & Rasi" },
  { slug: "animals", href: (l) => `/${l}/world/animals`, en: "Amazing Critters", id: "Satwa Unik" },
  { slug: "ground-animals", href: (l) => `/${l}/world/ground-animals`, en: "Land Animals", id: "Binatang Darat" },
  { slug: "sea-animals", href: (l) => `/${l}/world/sea-animals`, en: "Ocean Swimmers", id: "Penghuni Laut" },
  { slug: "sea-life", href: (l) => `/${l}/world/sea-life`, en: "Coral World", id: "Terumbu & Laut" },
  { slug: "night-animals", href: (l) => `/${l}/world/night-animals`, en: "Night Friends", id: "Satwa Malam" },
  { slug: "night-life", href: (l) => `/${l}/world/night-life`, en: "Glowing Night", id: "Keajaiban Malam" },
  { slug: "global-animals", href: (l) => `/${l}/animals`, en: "World Wildlife", id: "Hewan Dunia" },
  { slug: "atlas", href: (l) => `/${l}/atlas`, en: "World Atlas", id: "Atlas Bumi" },
];

export function ChapterQuickSwitcher({
  localeCode,
  activeSlug,
}: {
  localeCode: string;
  activeSlug?: string;
}) {
  const [open, setOpen] = useState(false);
  const isId = localeCode === "id";

  return (
    <>
      <button
        type="button"
        className="chapter-switcher-btn"
        onClick={() => setOpen(true)}
      >
        <BookOpen size={15} aria-hidden />
        <span>{isId ? "Pilih Bab Petualangan" : "Story Chapters"}</span>
      </button>

      {open && (
        <div className="modal-backdrop" role="presentation" onMouseDown={() => setOpen(false)}>
          <section
            className="chapter-quick-modal"
            role="dialog"
            aria-modal="true"
            aria-label={isId ? "Pilih Bab Petualangan" : "Choose a Story Chapter"}
            onMouseDown={(e) => e.stopPropagation()}
          >
            <header className="chapter-quick-header">
              <div>
                <small>{isId ? "Buku Dongeng Pengetahuan" : "Fairytale Knowledge Book"}</small>
                <h2>{isId ? "Pilih Bab Petualangan" : "Choose a Story Chapter"}</h2>
              </div>
              <button
                type="button"
                className="directory-close-btn"
                onClick={() => setOpen(false)}
                aria-label={isId ? "Tutup" : "Close"}
              >
                <X size={18} />
              </button>
            </header>

            <div className="chapter-quick-grid">
              {CHAPTER_LINKS.map((item) => {
                const theme = CHAPTER_THEMES[item.slug];
                const isActive = activeSlug === item.slug;
                return (
                  <Link
                    key={item.slug}
                    href={item.href(localeCode)}
                    className={`chapter-quick-tile ${isActive ? "is-current" : ""}`}
                    style={chapterCssVars(item.slug)}
                    onClick={() => setOpen(false)}
                  >
                    <span className="chapter-quick-emoji" aria-hidden>{theme?.emoji ?? "📖"}</span>
                    <strong>{isId ? item.id : item.en}</strong>
                  </Link>
                );
              })}
            </div>
          </section>
        </div>
      )}
    </>
  );
}
