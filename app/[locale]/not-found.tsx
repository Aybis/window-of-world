"use client";

import { Map } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { bookFonts } from "../book/fonts";
import { wordsFor } from "../book/words";
import "../book/book.css";

export default function NotFound() {
  const locale = String(useParams()?.locale ?? "en");
  const words = wordsFor(locale === "id" ? "id" : "en");
  return (
    <main className={`book blank ${bookFonts}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/book/thumb/barn-owl.webp" alt="" width={200} height={200} />
      <h1>{words.notFound}</h1>
      <p>{words.notFoundLine}</p>
      <Link href={`/${locale}?open=1`} className="map-button"><Map size={26} aria-hidden />{words.brand}</Link>
    </main>
  );
}
