"use client";

import { useState, useSyncExternalStore } from "react";
import type { AtlasRegion, AtlasStory, QuizQuestion } from "@/db/atlas/types";
import { atlasUi, type AtlasLang } from "./ui";

export type Level = "explorer" | "student" | "teacher";
const LEVELS: Level[] = ["explorer", "student", "teacher"];
const STORAGE_KEY = "atlas-level";

const listeners = new Set<() => void>();
let memory: Level = "explorer";

function readLevel(): Level {
  try {
    const saved = localStorage.getItem(STORAGE_KEY) as Level | null;
    if (saved && LEVELS.includes(saved)) return saved;
  } catch {
    // Storage can be blocked; the in-memory choice still works.
  }
  return memory;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function choose(next: Level) {
  memory = next;
  try {
    localStorage.setItem(STORAGE_KEY, next);
  } catch {
    // Not remembered across visits, which is fine.
  }
  listeners.forEach((listener) => listener());
}

/** The reader's chosen level, remembered on this device. */
export function useLevel() {
  const level = useSyncExternalStore(subscribe, readLevel, () => "explorer" as Level);
  return [level, choose] as const;
}

export function LevelTabs({ level, onChange, lang }: { level: Level; onChange: (l: Level) => void; lang: AtlasLang }) {
  const ui = atlasUi(lang);
  return (
    <div className="bv-tabs" role="group" aria-label={ui.levels}>
      {LEVELS.map((l) => (
        <button key={l} type="button" aria-pressed={level === l} onClick={() => onChange(l)}>
          {ui[l]}
        </button>
      ))}
    </div>
  );
}

export function RegionLessonBody({
  explorer,
  student,
  discussion,
  activity,
  lang,
}: {
  explorer: string;
  student: string;
  discussion: string[];
  activity: string;
  lang: AtlasLang;
}) {
  const ui = atlasUi(lang);
  const [level, setLevel] = useLevel();
  return (
    <div className="bv-lesson">
      <LevelTabs level={level} onChange={setLevel} lang={lang} />
      <p className={level === "explorer" ? "bv-lead bv-lead-big" : "bv-lead"}>
        {level === "explorer" ? explorer : student}
      </p>
      {level === "teacher" && (
        <div className="bv-teacher">
          <section>
            <h3>{ui.discussion}</h3>
            <ol>{discussion.map((d) => <li key={d}>{d}</li>)}</ol>
          </section>
          <section>
            <h3>{ui.activity}</h3>
            <p>{activity}</p>
          </section>
        </div>
      )}
    </div>
  );
}

export function RegionLesson({ region, lang }: { region: AtlasRegion; lang: AtlasLang }) {
  return (
    <RegionLessonBody
      explorer={region.explorer[lang]}
      student={region.student[lang]}
      discussion={region.teacher.discussion.map((d) => d[lang])}
      activity={region.teacher.activity[lang]}
      lang={lang}
    />
  );
}

export function CountryStory({ story, lang }: { story: AtlasStory; lang: AtlasLang }) {
  const [level, setLevel] = useLevel();
  return (
    <div className="bv-lesson">
      <LevelTabs level={level} onChange={setLevel} lang={lang} />
      <p className={level === "explorer" ? "bv-lead bv-lead-big" : "bv-lead"}>
        {level === "explorer" ? story.explorer[lang] : story.student[lang]}
      </p>
    </div>
  );
}

export function Quiz({ questions, lang }: { questions: QuizQuestion[]; lang: AtlasLang }) {
  const ui = atlasUi(lang);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const done = Object.keys(answers).length === questions.length;
  const score = questions.filter((item, i) => answers[i] === item.answer).length;
  return (
    <div className="bv-quiz">
      {questions.map((item, i) => {
        const picked = answers[i];
        const answered = picked !== undefined;
        return (
          <fieldset key={item.question.en}>
            <legend>{item.question[lang]}</legend>
            {item.options.map((option, j) => (
              <button
                key={option.en}
                type="button"
                disabled={answered}
                data-state={answered ? (j === item.answer ? "right" : j === picked ? "wrong" : "idle") : undefined}
                onClick={() => setAnswers((a) => ({ ...a, [i]: j }))}
              >
                {option[lang]}
              </button>
            ))}
            <p role="status">
              {answered && `${picked === item.answer ? ui.correct : ui.notQuite} ${item.explain[lang]}`}
            </p>
          </fieldset>
        );
      })}
      {done && (
        <div className="bv-score">
          <strong>{ui.score}: {score}/{questions.length}</strong>
          <button type="button" className="bv-button bv-button-small" onClick={() => setAnswers({})}>{ui.again}</button>
        </div>
      )}
    </div>
  );
}
