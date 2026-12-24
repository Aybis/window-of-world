"use client";

import { useState } from "react";
import type { AtlasRegion, AtlasStory, QuizQuestion } from "@/db/atlas/types";
import { ReadAloudButton } from "../components/ReadAloudButton";
import { getWorldUi } from "../i18n/worlds";
import { atlasUi, type AtlasLang } from "./ui";

export type Level = "explorer";

/** Explorer-focused story body with read-aloud narration for young explorers. */
export function RegionLessonBody({
  explorer,
  lang,
}: {
  explorer: string;
  student?: string;
  discussion?: string[];
  activity?: string;
  lang: AtlasLang;
}) {
  const bookUi = getWorldUi(lang);
  return (
    <div className="bv-lesson">
      <div className="bv-lesson-controls">
        <ReadAloudButton
          text={explorer}
          localeCode={lang}
          labelRead={bookUi.readAloud}
          labelStop={bookUi.stopReading}
        />
      </div>
      <p className="bv-lead bv-lead-big">{explorer}</p>
    </div>
  );
}

export function RegionLesson({ region, lang }: { region: AtlasRegion; lang: AtlasLang }) {
  return (
    <RegionLessonBody
      explorer={region.explorer[lang]}
      lang={lang}
    />
  );
}

export function CountryStory({ story, lang }: { story: AtlasStory; lang: AtlasLang }) {
  const bookUi = getWorldUi(lang);
  const storyText = story.explorer[lang];
  return (
    <div className="bv-lesson">
      <div className="bv-lesson-controls">
        <ReadAloudButton
          text={storyText}
          localeCode={lang}
          labelRead={bookUi.readAloud}
          labelStop={bookUi.stopReading}
        />
      </div>
      <p className="bv-lead bv-lead-big">{storyText}</p>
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
