import type { Metadata } from "next";
import { GraduationCap } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BOOK_CHAPTERS, chapterHref, chapterOf } from "../../../book/chapters";
import { getThings, langOf } from "../../../book/content";
import { ShowInWindow } from "../../../book/StageFrame";
import { Shelf } from "../../../book/ThingPage";
import { isLocale } from "../../../i18n/config";

export const revalidate = 86400;
export const generateStaticParams = () => BOOK_CHAPTERS.map((c) => ({ slug: c.slug }));

type Props = { params: Promise<{ locale: string; slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const chapter = chapterOf(slug), lang = langOf(locale);
  return chapter ? { title: chapter.title[lang], description: chapter.line[lang] } : {};
}

export default async function ChapterPage({ params }: Props) {
  const { locale, slug } = await params;
  const chapter = chapterOf(slug);
  if (!isLocale(locale) || !chapter) notFound();
  const lang = langOf(locale);
  const things = await getThings(chapter, lang);
  const cover = things.find((t) => t.slug === chapter.cover) ?? things[0];
  const base = chapterHref(locale, chapter);
  return (
    <article className="page-of-chapter">
      <ShowInWindow model={cover.model} place={cover.place} thumb={cover.thumb} name={cover.name} />
      <header>
        <h1>{chapter.title[lang]}</h1>
        <p className="hook">{chapter.line[lang]}</p>
      </header>
      {[...new Set(things.map((t) => t.group))].map((group) => (
        <section key={group}>
          <h2>{group}</h2>
          <Shelf base={base} cards={things.filter((t) => t.group === group).map(({ slug, name, group, thumb }) => ({ slug, name, group, thumb }))} />
        </section>
      ))}
      {chapter.deeper && <Link href={`/${locale}${chapter.deeper.href}`} className="deeper"><GraduationCap size={26} aria-hidden />{chapter.deeper.label[lang]}</Link>}
    </article>
  );
}
