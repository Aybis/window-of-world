import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getNames, langOf } from "../book/content";
import { bookFonts } from "../book/fonts";
import { Home } from "../book/Home";
import { SCENE_ITEMS } from "../book/scene-items";
import { wordsFor } from "../book/words";
import { isLocale } from "../i18n/config";
import { getWorldUi } from "../i18n/worlds";
import "../book/book.css";

export const revalidate = 86400;

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const ui = getWorldUi(locale);
  return { title: ui.metaTitle, description: ui.metaDescription };
}

export default async function Page({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const lang = langOf(locale);
  const all = await getNames(lang);
  const names = Object.fromEntries(SCENE_ITEMS.map((i) => [i.id, all[i.id]]).filter(([, name]) => name));
  return (
    <div className={`book ${bookFonts}`} lang={lang}>
      <Home locale={locale} lang={lang} words={wordsFor(lang)} names={names} />
    </div>
  );
}
