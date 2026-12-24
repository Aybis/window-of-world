import {
  Fraunces,
  Lora,
  Nunito,
  Noto_Naskh_Arabic,
  Noto_Sans_Arabic,
  Noto_Sans_Devanagari,
  Noto_Serif_Devanagari,
} from "next/font/google";
import type { ScriptGroup } from "./config";

const fraunces = Fraunces({
  variable: "--font-serif",
  subsets: ["latin"],
  display: "swap",
});
const nunito = Nunito({
  variable: "--font-sans",
  subsets: ["latin"],
  display: "swap",
});

const loraCyrillic = Lora({
  variable: "--font-serif",
  subsets: ["cyrillic", "latin"],
  preload: false,
  display: "swap",
});
const nunitoCyrillic = Nunito({
  variable: "--font-sans",
  subsets: ["cyrillic", "latin"],
  preload: false,
  display: "swap",
});

const devanagariSerif = Noto_Serif_Devanagari({ variable: "--font-serif", subsets: ["devanagari", "latin"], weight: ["400", "500", "600"], preload: false, display: "swap" });
const devanagariSans = Noto_Sans_Devanagari({ variable: "--font-sans", subsets: ["devanagari", "latin"], preload: false, display: "swap" });

const arabicSerif = Noto_Naskh_Arabic({ variable: "--font-serif", subsets: ["arabic"], weight: ["400", "500", "600"], preload: false, display: "swap" });
const arabicSans = Noto_Sans_Arabic({ variable: "--font-sans", subsets: ["arabic"], preload: false, display: "swap" });

const webFonts: Partial<Record<ScriptGroup, { serif?: { variable: string }; sans: { variable: string }; unified?: boolean }>> = {
  latin: { serif: fraunces, sans: nunito },
  cyrillic: { serif: loraCyrillic, sans: nunitoCyrillic },
  devanagari: { serif: devanagariSerif, sans: devanagariSans },
  arabic: { serif: arabicSerif, sans: arabicSans },
};

/**
 * Chinese, Japanese, and Korean use platform fonts rather than web fonts.
 *
 * Two reasons. Practically, Google serves each CJK family as 100+ unicode-range
 * subset files; asking `next/font` for six of them makes the toolchain resolve
 * hundreds of files, which takes down the Cloudflare/vinext dev server.
 * Editorially, a CJK web font is several megabytes even subsetted — far too
 * much for a page that already ships a ~3 MB model — while every CJK platform
 * carries a high-quality system face. These classes live in `globals.css` and
 * set the same `--font-serif` / `--font-sans` variables the web fonts do.
 */
const systemFontClass: Partial<Record<ScriptGroup, string>> = {
  sc: "font-stack-sc",
  jp: "font-stack-jp",
  kr: "font-stack-kr",
};

/** Font classes for a script — only this script's faces are requested. */
export function fontClassName(script: ScriptGroup) {
  const system = systemFontClass[script];
  if (system) return system;
  const pair = webFonts[script] ?? webFonts.latin!;
  if (pair.unified) return `${pair.sans.variable} font-unified-sans`;
  return `${pair.serif!.variable} ${pair.sans.variable}`;
}
