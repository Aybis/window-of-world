import Link from "next/link";
import { atlasUi, type AtlasLang } from "./ui";

/** Floating glass navigation, shared by every atlas page. */
export function AtlasNav({ lang, locale, path = "" }: { lang: AtlasLang; locale: string; path?: string }) {
  const ui = atlasUi(lang);
  return (
    <nav className="bv-nav" aria-label="Atlas">
      <Link href={`/${locale}/atlas`} className="bv-brand">
        <span aria-hidden>◎</span> {ui.navAtlas}
      </Link>
      <Link href={`/${locale}?open=1`}>{ui.navWorlds}</Link>
      <span className="bv-lang">
        <Link href={`/en${path}`} aria-current={lang === "en" ? "true" : undefined}>EN</Link>
        <Link href={`/id${path}`} aria-current={lang === "id" ? "true" : undefined}>ID</Link>
      </span>
    </nav>
  );
}

export function AtlasFooter({ lang }: { lang: AtlasLang }) {
  return <footer className="bv-footer">{atlasUi(lang).sources}</footer>;
}
