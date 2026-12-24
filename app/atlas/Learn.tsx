"use client";

import { useCallback, useState } from "react";
import type { AtlasRegion, AtlasStory, QuizQuestion } from "@/db/atlas/types";
import { ReadAloudButton } from "../components/ReadAloudButton";
import { getWorldUi } from "../i18n/worlds";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import {
  LEARNING_LEVELS,
  setLearningLevel,
  type LearningLevel,
} from "../store/slices/preferencesSlice";
import { atlasUi, type AtlasLang } from "./ui";

export type Level = LearningLevel;
const LEVELS = LEARNING_LEVELS;

/** The reader's chosen level, backed by Redux preferencesSlice and localStorage. */
export function useLevel() {
  const dispatch = useAppDispatch();
  const level = useAppSelector((s) => s.preferences.learningLevel);
  const choose = useCallback(
    (next: Level) => {
      dispatch(setLearningLevel(next));
    },
    [dispatch],
  );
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
  const bookUi = getWorldUi(lang);
  const [level, setLevel] = useLevel();
  const storyText = level === "explorer" ? explorer : student;
  return (
    <div className="bv-lesson">
      <div className="bv-lesson-controls">
        <LevelTabs level={level} onChange={setLevel} lang={lang} />
        <ReadAloudButton
          text={storyText}
          localeCode={lang}
          labelRead={bookUi.readAloud}
          labelStop={bookUi.stopReading}
        />
      </div>
      <p className={level === "explorer" ? "bv-lead bv-lead-big" : "bv-lead"}>
        {storyText}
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
  const bookUi = getWorldUi(lang);
  const storyText = level === "explorer" ? story.explorer[lang] : story.student[lang];
  return (
    <div className="bv-lesson">
      <div className="bv-lesson-controls">
        <LevelTabs level={level} onChange={setLevel} lang={lang} />
        <ReadAloudButton
          text={storyText}
          localeCode={lang}
          labelRead={bookUi.readAloud}
          labelStop={bookUi.stopReading}
        />
      </div>
      <p className={level === "explorer" ? "bv-lead bv-lead-big" : "bv-lead"}>
        {storyText}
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
