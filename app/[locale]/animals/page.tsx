import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { animalSlug } from "@/db/animals";
import { getAnimals } from "@/db/animals/queries";
import { SEED_SPECIMENS } from "@/db/seed-data";
import { AnimalList } from "../../atlas/Animals";
import { atlasLang } from "../../atlas/ui";
import { ChapterQuickSwitcher } from "../../components/ChapterQuickSwitcher";
import { chapterCssVars } from "../../lib/storybookTheme";
import { isLocale } from "../../i18n/config";
import "../../atlas/atlas.css";

export const dynamic = "force-dynamic";

const COPY = {
  en: {
    title: "Animals of the World",
    support: "Meet 94 animals by continent and ocean, from giant pandas to blue whales.",
    home: "Bookshelf",
    sources: "Conservation status follows the IUCN Red List, mostly as recorded on Wikidata. It can change, so check iucnredlist.org for the latest.",
  },
  id: {
    title: "Hewan Dunia",
    support: "Kenali 94 hewan menurut benua dan samudra, dari panda raksasa sampai paus biru.",
    home: "Rak Buku",
    sources: "Status konservasi mengikuti Daftar Merah IUCN, sebagian besar seperti tercatat di Wikidata. Status bisa berubah, jadi cek iucnredlist.org untuk yang terbaru.",
  },
};

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const copy = COPY[atlasLang((await params).locale)];
  return { title: copy.title, description: copy.support };
}

export default async function AnimalsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const lang = atlasLang(locale);
  const copy = COPY[lang];
  const animals = await getAnimals();

  const realms = ["animals", "ground-animals", "sea-animals", "sea-life", "night-animals"];
  const specimens = SEED_SPECIMENS.filter((s) => realms.includes(s.realmSlug));
  const pages: Record<string, string> = {};
  for (const animal of animals) {
    const found = specimens.find((s) => {
      const key = animalSlug(s.scientificName);
      return key === animal.slug || key.startsWith(`${animal.slug}-`) ||
        (animal.slug === "giraffa-camelopardalis" && key === "giraffa-reticulata");
    });
    if (found) pages[animal.slug] = `/${locale}/world/${found.realmSlug}?specimen=${found.slug}`;
  }

  return (
    <main className="app-shell world-explorer storybook-chapter-shell" style={chapterCssVars("global-animals")}>
      <header className="topbar">
        <div className="topbar-left">
          <Link href={`/${locale}?open=1`} className="hub-back-pill" title={copy.home}>
            <ArrowLeft size={14} aria-hidden />
            <span>🏰 {lang === "id" ? "Dunia Dongeng" : "Story World"}</span>
          </Link>
          <span className="brand" style={{ cursor: "default" }}>
            <strong style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
              <span aria-hidden>🦁</span>
              {copy.title}
            </strong>
          </span>
        </div>

        <div style={{ marginInlineStart: "auto", display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          <ChapterQuickSwitcher localeCode={locale} activeSlug="global-animals" />
          <div className="lang-toggle" role="group" aria-label="Language">
            <Link href="/en/animals" className={lang === "en" ? "active" : ""}>EN</Link>
            <Link href="/id/animals" className={lang === "id" ? "active" : ""}>ID</Link>
          </div>
        </div>
      </header>

      <AnimalList animals={animals} lang={lang} pages={pages} />

      <footer className="bv-footer" style={{ paddingTop: 28 }}>{copy.sources}</footer>
    </main>
  );
}
