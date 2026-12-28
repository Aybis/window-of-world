"use client";

import {
  ArrowLeft, ArrowRight, Baby, Check, ChevronLeft, Clock, Gauge, House, Lightbulb, Ruler, Sparkles, Square, Star, Thermometer, Users, Utensils, Volume2, Weight, Zap, type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ReadAloudButton } from "../components/ReadAloudButton";
import { playButtonPopSound, playOpenWindowSound } from "@/utils/soundEffects";
import { useStage } from "./StageFrame";
import type { Card, Lang, Thing } from "./types";
import type { Words } from "./words";

const ICON: Record<string, LucideIcon> = {
  weight: Weight, food: Utensils, baby: Baby, speed: Gauge, heat: Thermometer, time: Clock, home: House, ruler: Ruler, people: Users, power: Zap, star: Star, spark: Sparkles,
};

type Props = {
  thing: Thing; lang: Lang; words: Words;
  chapter: { title: string; href: string };
  prev: Card; next: Card; friends: Card[];
};

/* eslint-disable @next/next/no-img-element -- book pictures are already sized and compressed at build time */

export function ThingPage({ thing, lang, words, chapter, prev, next, friends }: Props) {
  const stage = useStage();
  const [pin, setPin] = useState<number | null>(null);
  const [era, setEra] = useState<number | null>(null);
  const [step, setStep] = useState<number | null>(null);
  const first = useRef(thing);

  useEffect(() => {
    const t = first.current;
    stage.show({ model: t.model, place: t.place, thumb: t.thumb, name: t.name });
  }, [stage]);

  const { model, place, thumb, name } = thing;
  const home = { model, place, thumb, name };
  const look = (i: number) => {
    playButtonPopSound();
    if (era !== null || step !== null) stage.show(home);
    setEra(null), setStep(null);
    const on = pin === i ? null : i;
    setPin(on);
    stage.pin(on);
  };
  const travel = (i: number) => {
    playButtonPopSound();
    setPin(null), setEra(i);
    stage.show(thing.eras[i]);
  };
  const grow = (i: number) => {
    playButtonPopSound();
    setPin(null), setStep(i);
    stage.show({ ...thing.stages[i], place });
  };
  const canPin = model.kind !== "crop" && model.kind !== "picture";

  return (
    <article className="page-of-thing">
      <Link href={chapter.href} className="back-chip"><ChevronLeft size={20} aria-hidden />{chapter.title}</Link>
      <header>
        <h1>{thing.name}</h1>
        <p className="hook">{thing.hook}</p>
        <div className="voice-row">
          <ReadAloudButton className="voice" text={`${thing.name}. ${thing.hook} ${thing.fun}`} localeCode={lang} labelRead={words.read} labelStop={words.stop} />
          {thing.call && <CallButton call={thing.call} words={words} />}
        </div>
      </header>

      <ul className="facts">
        {thing.facts.map((f) => {
          const Icon = ICON[f.icon] ?? Sparkles;
          return (
            <li key={f.label} data-long={f.value.length > 24 || undefined}>
              <Icon size={34} aria-hidden />
              <strong>{f.value}</strong>
              <span>{f.label}</span>
            </li>
          );
        })}
      </ul>

      {thing.eras.length > 0 && (
        <section>
          <h2>{words.eras}</h2>
          <p className="hint">{words.erasHint}</p>
          <ol className="eras">
            {thing.eras.map((e, i) => (
              <li key={e.year + e.name}>
                <button type="button" onClick={() => travel(i)} aria-pressed={era === i}>
                  <img src={e.thumb} alt="" loading="lazy" width={110} height={110} />
                  <span><b>{e.year}</b><strong>{e.name}</strong><span>{e.line}</span></span>
                </button>
              </li>
            ))}
          </ol>
        </section>
      )}

      {thing.stages.length > 0 && (
        <section>
          <h2>{words.stages}</h2>
          <ol className="steps">
            {thing.stages.map((s, i) => (
              <li key={s.name}>
                <button type="button" onClick={() => grow(i)} aria-pressed={(step ?? thing.stages.length - 1) === i}>
                  <img src={s.thumb} alt="" loading="lazy" width={130} height={130} />
                  <strong>{s.name}</strong>
                </button>
              </li>
            ))}
          </ol>
        </section>
      )}

      {thing.closer.length > 0 && (
        <section>
          <h2>{words.closer}</h2>
          {canPin && <p className="hint">{words.closerHint}</p>}
          <ul className="closer">
            {thing.closer.map((c, i) => (
              <li key={c.label}>
                {canPin ? (
                  <button type="button" onClick={() => look(i)} aria-pressed={pin === i}><strong>{c.label}</strong><span>{c.detail}</span></button>
                ) : (
                  <div><strong>{c.label}</strong><span>{c.detail}</span></div>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}

      {thing.size && (
        <section>
          <h2>{words.size}</h2>
          <SizeBeside thing={thing} words={words} />
        </section>
      )}

      {thing.pictures.length > 0 && (
        <section>
          <h2>{words.pictures}</h2>
          <div className="pictures">
            {thing.pictures.map((p) => (
              <figure key={p.src}><img src={p.src} alt={p.caption} loading="lazy" decoding="async" /><figcaption>{p.caption}</figcaption></figure>
            ))}
          </div>
        </section>
      )}

      {thing.story && <p className="story">{thing.story}</p>}

      <aside className="fun"><Lightbulb size={44} aria-hidden /><div><h2>{words.fun}</h2><p>{thing.fun}</p></div></aside>

      <QuizCard thing={thing} words={words} onRight={() => (playOpenWindowSound(), stage.cheer())} />

      <nav className="turn-pages" aria-label={words.next}>
        <Link href={`${chapter.href}/${prev.slug}`} aria-label={`${words.prev}: ${prev.name}`}><ArrowLeft size={26} aria-hidden /><img src={prev.thumb} alt="" width={72} height={72} loading="lazy" /></Link>
        <Link href={`${chapter.href}/${next.slug}`} className="onward"><img src={next.thumb} alt="" width={96} height={96} loading="lazy" /><span><small>{words.next}</small><strong>{next.name}</strong></span><ArrowRight size={28} aria-hidden /></Link>
      </nav>

      {friends.length > 0 && (
        <section>
          <h2>{words.friends}</h2>
          <Shelf cards={friends} base={chapter.href} />
        </section>
      )}
    </article>
  );
}

export function Shelf({ cards, base }: { cards: Card[]; base: string }) {
  return (
    <ul className="shelf">
      {cards.map((c) => (
        <li key={c.slug}>
          <Link href={`${base}/${c.slug}`} prefetch={false}>
            <img src={c.thumb} alt="" width={130} height={130} loading="lazy" decoding="async" />
            <strong>{c.name}</strong>
          </Link>
        </li>
      ))}
    </ul>
  );
}

function CallButton({ call, words }: { call: NonNullable<Thing["call"]>; words: Words }) {
  const audio = useRef<HTMLAudioElement | null>(null);
  const [state, setState] = useState<"idle" | "on" | "failed">("idle");
  useEffect(() => () => audio.current?.pause(), []);
  const toggle = () => {
    if (state === "on") return audio.current?.pause(), setState("idle");
    const a = (audio.current ??= new Audio(call.src));
    a.currentTime = 0;
    a.onended = () => setState("idle");
    a.play().then(() => setState("on"), () => setState("failed"));
  };
  return (
    <>
      <button type="button" className="voice" onClick={toggle} title={call.caption || undefined}>
        {state === "on" ? <Square size={20} aria-hidden /> : <Volume2 size={24} aria-hidden />}
        {state === "on" ? words.stopListen : words.listen}
      </button>
      <small className="credit" role="status">
        {state === "failed" ? words.soundFail : <a href={call.link} target="_blank" rel="noreferrer">{words.soundFrom}: {call.credit}</a>}
      </small>
    </>
  );
}

/** Both pictures share one scale, so the gap is the lesson. */
function SizeBeside({ thing, words }: { thing: Thing; words: Words }) {
  const { ratio, label, beside } = thing.size!;
  const H = 210, subject = ratio >= 1 ? H : Math.max(5, H * ratio), other = ratio >= 1 ? Math.max(4, H / ratio) : H;
  return (
    <figure className="size">
      <div>
        <img src={thing.thumb} alt={thing.name} style={{ width: subject, height: subject }} loading="lazy" />
        <span className="beside">
          {beside === "earth" ? (
            <img src="/book/thumb/earth.webp" alt="" style={{ width: other, height: other }} loading="lazy" />
          ) : (
            <svg viewBox="0 0 40 100" height={other} aria-hidden><circle cx="20" cy="15" r="14" /><path d="M8 34q12-7 24 0l6 26-6 2-4-14 1 50h-7l-2-28-2 28h-7l1-50-4 14-6-2Z" /></svg>
          )}
          <b>{beside === "earth" ? words.earth : words.you}</b>
        </span>
      </div>
      <figcaption>{label}</figcaption>
    </figure>
  );
}

function QuizCard({ thing, words, onRight }: { thing: Thing; words: Words; onRight: () => void }) {
  const [tried, setTried] = useState<number[]>([]);
  const { question, options, answer } = thing.quiz;
  const won = tried.includes(answer);
  const pick = (i: number) => {
    if (won) return;
    setTried((t) => [...t, i]);
    if (i === answer) onRight();
    else playButtonPopSound(-4);
  };
  return (
    <section className="quiz">
      <h2>{words.quiz}</h2>
      <p>{question}</p>
      <div>
        {options.map((o, i) => (
          <button key={o.text} type="button" onClick={() => pick(i)} data-is={tried.includes(i) ? (i === answer ? "right" : "wrong") : undefined} disabled={tried.includes(i) && i !== answer}>
            {won && i === answer && <Check size={24} aria-hidden />}{o.text}
          </button>
        ))}
      </div>
      <p role="status" className="verdict">{won ? words.right : tried.length ? words.wrong : ""}</p>
    </section>
  );
}
