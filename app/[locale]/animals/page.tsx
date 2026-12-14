import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { animalSlug } from "@/db/animals";
import { getAnimals } from "@/db/animals/queries";
import { SEED_SPECIMENS } from "@/db/seed-data";
import { AnimalList } from "../../atlas/Animals";
import { atlasLang } from "../../atlas/ui";
import { isLocale } from "../../i18n/config";
import "../../atlas/atlas.css";

export const dynamic = "force-dynamic";

const COPY = {
  en: {
    title: "Animals of the world",
    support: "Meet them by continent and ocean, from orangutans to blue whales.",
    home: "All worlds",
    sources: "Conservation status follows the IUCN Red List, mostly as recorded on Wikidata. It can change, so check iucnredlist.org for the latest.",
  },
  id: {
    title: "Hewan di seluruh dunia",
    support: "Kenali mereka menurut benua dan samudra, dari orangutan sampai paus biru.",
    home: "Semua dunia",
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
    // A subspecies page (Bengal tiger) or a split species (reticulated giraffe) still counts.
    const found = specimens.find((s) => {
      const key = animalSlug(s.scientificName);
      return key === animal.slug || key.startsWith(`${animal.slug}-`) ||
        (animal.slug === "giraffa-camelopardalis" && key === "giraffa-reticulata");
    });
    if (found) pages[animal.slug] = `/${locale}/world/${found.realmSlug}?specimen=${found.slug}`;
  }

  return (
    <main className="bv">
      <header className="bv-hero">
        <div className="bv-rays" aria-hidden />
        <nav className="bv-nav">
          <Link href={`/${locale}`}>{copy.home}</Link>
          <span className="bv-lang">
            <Link href="/en/animals" aria-current={lang === "en" ? "true" : undefined}>EN</Link>
            <Link href="/id/animals" aria-current={lang === "id" ? "true" : undefined}>ID</Link>
          </span>
        </nav>
        <h1>{copy.title}</h1>
        <p>{copy.support}</p>
      </header>
      <AnimalList animals={animals} lang={lang} pages={pages} />
      <footer className="bv-footer">{copy.sources}</footer>
    </main>
  );
}
