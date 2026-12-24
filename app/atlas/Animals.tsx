"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, LayoutGrid, PawPrint, Sparkles } from "lucide-react";
import type { Animal } from "@/db/animals/types";
import { BookPageNav } from "../components/BookPageNav";
import { BookPageStrip, type BookPageStripItem } from "../components/BookPageStrip";
import { ReadAloudButton } from "../components/ReadAloudButton";
import { getWorldUi } from "../i18n/worlds";
import { LevelTabs, useLevel } from "./Learn";
import type { AtlasLang } from "./ui";

type Words = Record<string, { en: string; id: string }>;

const REGIONS: Words = {
  asia: { en: "Asia", id: "Asia" },
  africa: { en: "Africa", id: "Afrika" },
  europe: { en: "Europe", id: "Eropa" },
  "north-america": { en: "North America", id: "Amerika Utara" },
  "south-america": { en: "South America", id: "Amerika Selatan" },
  oceania: { en: "Oceania", id: "Oseania" },
  antarctica: { en: "Antarctica", id: "Antarktika" },
  arctic: { en: "Arctic Ocean", id: "Samudra Arktik" },
  pacific: { en: "Pacific Ocean", id: "Samudra Pasifik" },
  atlantic: { en: "Atlantic Ocean", id: "Samudra Atlantik" },
  indian: { en: "Indian Ocean", id: "Samudra Hindia" },
  southern: { en: "Southern Ocean", id: "Samudra Selatan" },
};
const GROUPS: Words = {
  mammal: { en: "Mammals", id: "Mamalia" },
  bird: { en: "Birds", id: "Burung" },
  reptile: { en: "Reptiles", id: "Reptil" },
  amphibian: { en: "Amphibians", id: "Amfibi" },
  fish: { en: "Fish", id: "Ikan" },
  insect: { en: "Insects", id: "Serangga" },
  invertebrate: { en: "Other invertebrates", id: "Invertebrata lain" },
};
const HABITATS: Words = {
  forest: { en: "Forest", id: "Hutan" },
  grassland: { en: "Grassland", id: "Padang rumput" },
  mountain: { en: "Mountains", id: "Pegunungan" },
  wetland: { en: "Wetland", id: "Lahan basah" },
  freshwater: { en: "Rivers and lakes", id: "Sungai dan danau" },
  desert: { en: "Desert and dry land", id: "Gurun dan lahan kering" },
  coast: { en: "Coast", id: "Pesisir" },
  polar: { en: "Polar ice", id: "Es kutub" },
  ocean: { en: "Open sea", id: "Laut lepas" },
  reef: { en: "Coral reef", id: "Terumbu karang" },
};
const DIETS: Words = {
  plants: { en: "Plants", id: "Tumbuhan" },
  meat: { en: "Meat or fish", id: "Daging atau ikan" },
  both: { en: "Plants and animals", id: "Tumbuhan dan hewan" },
  insects: { en: "Insects", id: "Serangga" },
};
const STATUS: Words = {
  LC: { en: "Least concern", id: "Risiko rendah" },
  NT: { en: "Near threatened", id: "Hampir terancam" },
  VU: { en: "Vulnerable", id: "Rentan" },
  EN: { en: "Endangered", id: "Terancam" },
  CR: { en: "Critically endangered", id: "Kritis" },
  DD: { en: "Not enough data", id: "Data kurang" },
};
const TEXT: Words = {
  search: { en: "Find an animal…", id: "Cari hewan…" },
  where: { en: "All regions", id: "Semua wilayah" },
  kind: { en: "All kinds", id: "Semua jenis" },
  none: { en: "No animal matches. Try another word or filter.", id: "Tidak ada hewan yang cocok. Coba kata atau saringan lain." },
  habitat: { en: "Habitat", id: "Habitat" },
  eats: { en: "Eats", id: "Makanan" },
  status: { en: "Conservation", id: "Status konservasi" },
  region: { en: "Lives in", id: "Hidup di" },
  open: { en: "Open 3D Interactive Page", id: "Buka Halaman 3D Interaktif" },
  bookView: { en: "Book View", id: "Mode Buku" },
  gridView: { en: "Grid", id: "Galeri" },
};

export function AnimalList({ animals, lang, pages }: { animals: Animal[]; lang: AtlasLang; pages: Record<string, string> }) {
  const bookUi = getWorldUi(lang);
  const [query, setQuery] = useState("");
  const [region, setRegion] = useState("ALL");
  const [group, setGroup] = useState("ALL");
  const [level, setLevel] = useLevel();
  const [activeSlug, setActiveSlug] = useState(animals[0]?.slug ?? "");
  const [turnDir, setTurnDir] = useState<"next" | "prev">("next");
  const [viewMode, setViewMode] = useState<"book" | "grid">("book");

  const q = query.trim().toLowerCase();
  const shown = useMemo(
    () =>
      animals.filter(
        (a) =>
          (region === "ALL" || a.regions.includes(region)) &&
          (group === "ALL" || a.group === group) &&
          (!q || `${a.name.en} ${a.name.id} ${a.scientificName}`.toLowerCase().includes(q)),
      ),
    [animals, region, group, q],
  );

  const currentIndex = Math.max(
    0,
    shown.findIndex((a) => a.slug === activeSlug),
  );
  const activeAnimal = shown[currentIndex] ?? shown[0];
  const prevAnimal = currentIndex > 0 ? shown[currentIndex - 1] : undefined;
  const nextAnimal = currentIndex < shown.length - 1 ? shown[currentIndex + 1] : undefined;

  const goToAnimal = (slug: string, explicitDir?: "next" | "prev") => {
    const nextIdx = shown.findIndex((a) => a.slug === slug);
    setTurnDir(explicitDir ?? (nextIdx >= 0 && nextIdx < currentIndex ? "prev" : "next"));
    setActiveSlug(slug);
    setViewMode("book");
  };

  useEffect(() => {
    if (viewMode !== "book") return;
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.matches("input, textarea, select, [contenteditable='true']")) return;
      if (e.key === "ArrowLeft" && prevAnimal) {
        goToAnimal(prevAnimal.slug, "prev");
      } else if (e.key === "ArrowRight" && nextAnimal) {
        goToAnimal(nextAnimal.slug, "next");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const stripItems = useMemo<BookPageStripItem[]>(
    () =>
      shown.map((a) => ({
        id: a.slug,
        label: a.name[lang],
        sublabel: a.scientificName,
        imageUrl: a.image ?? undefined,
        emoji: a.emoji,
        accent: "#b4632f",
      })),
    [shown, lang],
  );

  const regionOptions = useMemo(
    () => [
      { value: "ALL", label: TEXT.where[lang] },
      ...Object.entries(REGIONS).map(([value, names]) => ({ value, label: names[lang] })),
    ],
    [lang],
  );

  const kindSelect = (
    <select
      className="book-strip-select"
      aria-label={TEXT.kind[lang]}
      value={group}
      onChange={(e) => setGroup(e.target.value)}
    >
      <option value="ALL">{TEXT.kind[lang]}</option>
      {Object.entries(GROUPS).map(([key, names]) => (
        <option key={key} value={key}>
          {names[lang]}
        </option>
      ))}
    </select>
  );

  const viewToggle = (
    <button
      type="button"
      className={`book-view-toggle ${viewMode === "grid" ? "active" : ""}`}
      onClick={() => setViewMode((m) => (m === "book" ? "grid" : "book"))}
    >
      {viewMode === "book" ? <LayoutGrid size={13} aria-hidden /> : <BookOpen size={13} aria-hidden />}
      <span>{viewMode === "book" ? TEXT.gridView[lang] : TEXT.bookView[lang]}</span>
    </button>
  );

  return (
    <div className="book-workspace-frame" style={{ "--book-cover": "#b4632f" } as React.CSSProperties}>
      <BookPageStrip
        items={stripItems}
        activeId={activeAnimal?.slug ?? ""}
        onSelect={(slug) => goToAnimal(slug)}
        title={bookUi.allPagesInChapter}
        totalCount={animals.length}
        pageLabel={bookUi.pageLabel}
        searchQuery={query}
        onSearchChange={setQuery}
        searchPlaceholder={TEXT.search[lang]}
        filterValue={region}
        onFilterChange={setRegion}
        filterOptions={regionOptions}
        extraControls={
          <>
            {kindSelect}
            {viewToggle}
          </>
        }
      />

      {!activeAnimal ? (
        <div className="book-left-page" style={{ borderRadius: 20, minHeight: 340 }}>
          <p>{TEXT.none[lang]}</p>
        </div>
      ) : viewMode === "book" ? (
        <>
          <div className="book-spread-2col">
            {/* Left Page: Illustrated Animal Plate */}
            <section className="book-left-page" key={`plate-${activeAnimal.slug}`}>
              <div className="book-animal-stage-art">
                {activeAnimal.image ? (
                  <img
                    src={activeAnimal.image}
                    alt={activeAnimal.name[lang]}
                    width={520}
                    height={520}
                  />
                ) : (
                  <span className="book-animal-stage-emoji" aria-hidden>
                    {activeAnimal.emoji}
                  </span>
                )}
              </div>
              <div className="bv-tags" style={{ justifyContent: "center", marginTop: 14 }}>
                {activeAnimal.regions.map((r) => (
                  <span key={r}>{REGIONS[r][lang]}</span>
                ))}
                {activeAnimal.status && (
                  <span data-status={activeAnimal.status}>{STATUS[activeAnimal.status][lang]}</span>
                )}
              </div>
            </section>

            {/* Right Page: Story & Quick Facts */}
            <aside
              className="info-panel book-story-page book-right-page"
              key={`story-${activeAnimal.slug}`}
              data-turn={turnDir}
            >
              <div className="info-kicker">
                <span className="info-kicker-label">
                  <PawPrint size={13} aria-hidden /> {GROUPS[activeAnimal.group]?.[lang] ?? activeAnimal.group}
                </span>
                <span className="book-page-tag">
                  {bookUi.pageLabel} {currentIndex + 1}/{shown.length}
                </span>
              </div>

              <div className="info-title-row">
                <div>
                  <h1>{activeAnimal.name[lang]}</h1>
                  <em>{activeAnimal.scientificName}</em>
                </div>
              </div>

              <div className="book-audio-strip" style={{ alignItems: "center" }}>
                <ReadAloudButton
                  text={`${activeAnimal.name[lang]}. ${
                    level === "explorer" ? activeAnimal.explorer[lang] : activeAnimal.student[lang]
                  }`}
                  localeCode={lang}
                  labelRead={bookUi.readAloud}
                  labelStop={bookUi.stopReading}
                />
                <LevelTabs level={level} onChange={setLevel} lang={lang} />
              </div>

              <p className="description">
                {level === "explorer" ? activeAnimal.explorer[lang] : activeAnimal.student[lang]}
              </p>

              <div className="rule" />
              <h2>{bookUi.keyFacts}</h2>
              <dl className="key-facts">
                <div>
                  <dt>
                    <span><Sparkles size={14} aria-hidden /></span> {TEXT.habitat[lang]}
                  </dt>
                  <dd>{HABITATS[activeAnimal.habitat][lang]}</dd>
                </div>
                <div>
                  <dt>
                    <span><Sparkles size={14} aria-hidden /></span> {TEXT.eats[lang]}
                  </dt>
                  <dd>{DIETS[activeAnimal.diet][lang]}</dd>
                </div>
                <div>
                  <dt>
                    <span><Sparkles size={14} aria-hidden /></span> {TEXT.region[lang]}
                  </dt>
                  <dd>{activeAnimal.regions.map((r) => REGIONS[r][lang]).join(", ")}</dd>
                </div>
                {activeAnimal.status && (
                  <div>
                    <dt>
                      <span><Sparkles size={14} aria-hidden /></span> {TEXT.status[lang]}
                    </dt>
                    <dd>{STATUS[activeAnimal.status][lang]}</dd>
                  </div>
                )}
              </dl>

              {pages[activeAnimal.slug] && (
                <Link href={pages[activeAnimal.slug]} className="lesson-button" style={{ textDecoration: "none" }}>
                  <span>{TEXT.open[lang]}</span>
                  <ArrowRight size={16} aria-hidden />
                </Link>
              )}
            </aside>
          </div>

          <BookPageNav
            currentIndex={currentIndex}
            total={shown.length}
            prevName={prevAnimal?.name[lang]}
            nextName={nextAnimal?.name[lang]}
            pageLabel={bookUi.pageLabel}
            ofLabel={bookUi.pageOf}
            prevLabel={bookUi.prevPage}
            nextLabel={bookUi.nextPage}
            onPrev={() => prevAnimal && goToAnimal(prevAnimal.slug, "prev")}
            onNext={() => nextAnimal && goToAnimal(nextAnimal.slug, "next")}
          />
        </>
      ) : (
        <div className="book-right-page" style={{ borderRadius: 20, maxHeight: "74vh" }}>
          <ul className="bv-animals" style={{ marginTop: 0 }}>
            {shown.map((a) => (
              <li
                key={a.slug}
                data-glow={
                  a.regions.length > 1
                    ? "lilac"
                    : a.habitat === "forest"
                      ? "mint"
                      : a.habitat === "grassland" || a.habitat === "desert"
                        ? "peach"
                        : "pink"
                }
              >
                <button
                  type="button"
                  onClick={() => goToAnimal(a.slug)}
                  style={{ border: 0, padding: 0, background: "transparent", textAlign: "left", cursor: "pointer" }}
                >
                  {a.image ? (
                    <img className="bv-animal-pic" src={a.image} alt={a.name[lang]} width={400} height={400} loading="lazy" />
                  ) : (
                    <span className="bv-animal-pic" aria-hidden>{a.emoji}</span>
                  )}
                  <h3>{a.name[lang]}</h3>
                </button>
                <i>{a.scientificName}</i>
                <p>{level === "explorer" ? a.explorer[lang] : a.student[lang]}</p>
                <div className="bv-tags">
                  {a.regions.map((r) => <span key={r}>{REGIONS[r][lang]}</span>)}
                  {a.status && <span data-status={a.status}>{STATUS[a.status][lang]}</span>}
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
