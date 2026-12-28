import { notFound } from "next/navigation";
import { chapterOf, toneStyle } from "../../../book/chapters";
import { ChapterBar, MagicMap } from "../../../book/Chrome";
import { langOf } from "../../../book/content";
import { bookFonts } from "../../../book/fonts";
import { StageFrame } from "../../../book/StageFrame";
import { wordsFor } from "../../../book/words";
import { isLocale } from "../../../i18n/config";
import "../../../book/book.css";

type Props = { children: React.ReactNode; params: Promise<{ locale: string; slug: string }> };

export default async function ChapterLayout({ children, params }: Props) {
  const { locale, slug } = await params;
  const chapter = chapterOf(slug);
  if (!isLocale(locale) || !chapter) notFound();
  const lang = langOf(locale), words = wordsFor(lang);
  return (
    <div className={`book ${bookFonts}`} lang={lang} style={toneStyle(chapter.tone)}>
      <ChapterBar locale={locale} lang={lang} words={words} />
      <StageFrame words={words} tools={<MagicMap locale={locale} lang={lang} words={words} current={slug} />}>
        {children}
      </StageFrame>
    </div>
  );
}
