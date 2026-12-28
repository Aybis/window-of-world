import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { chapterHref, chapterOf } from "../../../../book/chapters";
import { getThings, langOf } from "../../../../book/content";
import { ThingPage } from "../../../../book/ThingPage";
import type { Card, Thing } from "../../../../book/types";
import { wordsFor } from "../../../../book/words";
import { isLocale } from "../../../../i18n/config";

export const revalidate = 86400;
/** Pages are written the first time someone opens them, then kept. */
export const generateStaticParams = () => [];

type Props = { params: Promise<{ locale: string; slug: string; thing: string }> };
const card = ({ slug, name, group, thumb }: Thing): Card => ({ slug, name, group, thumb });

async function find({ params }: Props) {
  const { locale, slug, thing } = await params;
  const chapter = chapterOf(slug);
  if (!isLocale(locale) || !chapter) return null;
  const lang = langOf(locale);
  const things = await getThings(chapter, lang);
  const at = things.findIndex((t) => t.slug === thing);
  return at < 0 ? null : { locale, chapter, lang, things, at };
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const found = await find(props);
  if (!found) return {};
  const { name, hook, thumb } = found.things[found.at];
  return { title: name, description: hook, openGraph: { title: name, description: hook, images: [thumb] } };
}

export default async function Page(props: Props) {
  const found = await find(props);
  if (!found) notFound();
  const { locale, chapter, lang, things, at } = found;
  const thing = things[at], n = things.length;
  // The nearest neighbours on the same shelf, without the two already offered.
  const near = [2, -2, 3, -3, 4, -4, 5, -5].map((d) => things[(at + d + n * 5) % n]);
  const friends = [...new Set(near)].filter((t) => t !== thing && t !== things[(at + 1) % n] && t !== things[(at - 1 + n) % n]).slice(0, 6);
  return (
    <ThingPage
      key={thing.slug}
      thing={thing}
      lang={lang}
      words={wordsFor(lang)}
      chapter={{ title: chapter.title[lang], href: chapterHref(locale, chapter) }}
      prev={card(things[(at - 1 + n) % n])}
      next={card(things[(at + 1) % n])}
      friends={friends.map(card)}
    />
  );
}
