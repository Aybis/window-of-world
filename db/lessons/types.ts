import type { Localized, QuizQuestion } from "../atlas/types";

/** One specimen's three reading levels. */
export type Lesson = {
  explorer: Localized;
  student: Localized;
  discussion: Localized;
  activity: Localized;
  quiz: QuizQuestion[];
};

/**
 * Compact authoring row, each pair being [English, Indonesian]:
 * explorer text, question, right answer, two wrong answers, discussion prompt,
 * then the Indonesian student paragraph (the English one already exists in the
 * specimen catalogue) and an optional one-line note on the answer.
 */
export type Pair = [string, string];
export type Row = {
  e: Pair;
  q: Pair;
  a: [Pair, Pair, Pair];
  d: Pair;
  s?: string;
};
