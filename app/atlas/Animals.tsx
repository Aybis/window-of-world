"use client";

import { useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import type { Animal } from "@/db/animals/types";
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
  search: { en: "Search an animal", id: "Cari hewan" },
  where: { en: "Where it lives", id: "Tempat hidup" },
  kind: { en: "Kind of animal", id: "Jenis hewan" },
  all: { en: "All", id: "Semua" },
  count: { en: "animals", id: "hewan" },
  none: { en: "No animal matches. Try another word or filter.", id: "Tidak ada hewan yang cocok. Coba kata atau saringan lain." },
  habitat: { en: "Habitat", id: "Habitat" },
  eats: { en: "Eats", id: "Makanan" },
  open: { en: "Open full page", id: "Buka halaman lengkap" },
};

function Chips({ label, words, value, onChange, lang }: {
  label: string; words: Words; value: string; onChange: (v: string) => void; lang: AtlasLang;
}) {
  return (
    <div className="bv-chips" role="group" aria-label={label}>
      {["", ...Object.keys(words)].map((key) => (
        <button key={key || "all"} type="button" aria-pressed={value === key} onClick={() => onChange(key)}>
          {key ? words[key][lang] : TEXT.all[lang]}
        </button>
      ))}
    </div>
  );
}

export function AnimalList({ animals, lang, pages }: { animals: Animal[]; lang: AtlasLang; pages: Record<string, string> }) {
  const [query, setQuery] = useState("");
  const [region, setRegion] = useState("");
  const [group, setGroup] = useState("");
  const [level, setLevel] = useLevel();

  const q = query.trim().toLowerCase();
  const shown = animals.filter(
    (a) =>
      (!region || a.regions.includes(region)) &&
      (!group || a.group === group) &&
      (!q || `${a.name.en} ${a.name.id} ${a.scientificName}`.toLowerCase().includes(q)),
  );

  return (
    <section className="bv-section" id="list">
      <label className="bv-search bv-search-solo">
        <Search size={20} aria-hidden />
        <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={TEXT.search[lang]} aria-label={TEXT.search[lang]} />
      </label>
      <Chips label={TEXT.where[lang]} words={REGIONS} value={region} onChange={setRegion} lang={lang} />
      <Chips label={TEXT.kind[lang]} words={GROUPS} value={group} onChange={setGroup} lang={lang} />
      <div className="bv-level-row">
        <LevelTabs level={level} onChange={setLevel} lang={lang} />
      </div>
      <p aria-live="polite">{shown.length ? `${shown.length} ${TEXT.count[lang]}` : TEXT.none[lang]}</p>
      <ul className="bv-animals">
        {shown.map((a) => (
          <li key={a.slug} data-glow={a.regions.length > 1 ? "lilac" : a.habitat === "forest" ? "mint" : a.habitat === "grassland" || a.habitat === "desert" ? "peach" : "pink"}>
            {a.image ? (
              <img className="bv-animal-pic" src={a.image} alt={a.name[lang]} width={1024} height={1024} loading="lazy" />
            ) : (
              <span className="bv-animal-pic" aria-hidden>{a.emoji}</span>
            )}
            <h3>{pages[a.slug] ? <Link href={pages[a.slug]}>{a.name[lang]}</Link> : a.name[lang]}</h3>
            <i>{a.scientificName}</i>
            <p>{level === "explorer" ? a.explorer[lang] : a.student[lang]}</p>
            {level !== "explorer" && (
              <dl>
                <dt>{TEXT.habitat[lang]}</dt><dd>{HABITATS[a.habitat][lang]}</dd>
                <dt>{TEXT.eats[lang]}</dt><dd>{DIETS[a.diet][lang]}</dd>
              </dl>
            )}
            <div className="bv-tags">
              {a.regions.map((r) => <span key={r}>{REGIONS[r][lang]}</span>)}
              {a.status && <span data-status={a.status}>{STATUS[a.status][lang]}</span>}
            </div>
            {pages[a.slug] && (
              <Link className="bv-button bv-button-small" href={pages[a.slug]}>{TEXT.open[lang]}</Link>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
