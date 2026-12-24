"use client";

import { useEffect, useRef, useState } from "react";
import { BookOpen, X } from "lucide-react";
import type { Lesson } from "@/db/lessons/types";
import { Quiz, RegionLessonBody } from "../atlas/Learn";
import { atlasLang } from "../atlas/ui";
import "../atlas/atlas.css";

const TEXT = {
  en: { open: "Story Lesson:", close: "Close", loading: "Opening story page…", missing: "This lesson could not be loaded. Close and try again.", quiz: "Fun Quick Quiz" },
  id: { open: "Kisah Belajar:", close: "Tutup", loading: "Membuka halaman kisah…", missing: "Pelajaran tidak dapat dimuat. Tutup lalu coba lagi.", quiz: "Kuis Singkat Seru" },
};

/** A floating action that opens the current specimen's three-level lesson. */
export function LessonDock({ realm, slug, name, locale }: { realm: string; slug: string; name: string; locale: string }) {
  const lang = atlasLang(locale);
  const text = TEXT[lang];
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [loaded, setLoaded] = useState<{ key: string; lesson: Lesson | null } | null>(null);
  const key = `${realm}/${slug}`;

  useEffect(() => {
    if (!open) return;
    let active = true;
    fetch(`/api/lessons?realm=${encodeURIComponent(realm)}&slug=${encodeURIComponent(slug)}`)
      .then((r) => (r.ok ? r.json() : null))
      .catch(() => null)
      .then((body: { lesson?: Lesson } | null) => {
        if (active) setLoaded({ key: `${realm}/${slug}`, lesson: body?.lesson ?? null });
      });
    return () => {
      active = false;
    };
  }, [open, realm, slug]);

  const current = loaded?.key === key ? loaded : null;
  const lesson = current?.lesson;

  return (
    <div className="bv-dock">
      <button
        type="button"
        className="bv-button"
        onClick={() => {
          setOpen(true);
          dialog.current?.showModal();
        }}
      >
        <BookOpen size={18} aria-hidden /> {text.open} {name}
      </button>
      <dialog ref={dialog} className="bv-sheet" onClose={() => setOpen(false)} aria-label={name}>
        <header>
          <h2>{name}</h2>
          <button type="button" className="bv-close" aria-label={text.close} onClick={() => dialog.current?.close()}>
            <X size={20} aria-hidden />
          </button>
        </header>
        {!current && <p>{text.loading}</p>}
        {current && !lesson && <p>{text.missing}</p>}
        {lesson && (
          <div key={key}>
            <RegionLessonBody
              explorer={lesson.explorer[lang]}
              student={lesson.student[lang]}
              discussion={[lesson.discussion[lang]]}
              activity={lesson.activity[lang]}
              lang={lang}
            />
            <h3>{text.quiz}</h3>
            <Quiz questions={lesson.quiz} lang={lang} />
          </div>
        )}
      </dialog>
    </div>
  );
}
