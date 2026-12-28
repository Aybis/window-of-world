import { Andika, Grandstander } from "next/font/google";

/** Hand-lettered titles, and a text face drawn for people learning to read. */
const title = Grandstander({ variable: "--font-title", subsets: ["latin"], display: "swap" });
const text = Andika({ variable: "--font-text", subsets: ["latin"], weight: ["400", "700"], display: "swap" });
export const bookFonts = `${title.variable} ${text.variable}`;
