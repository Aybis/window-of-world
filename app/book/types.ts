export type Lang = "en" | "id";
export type Text = { en: string; id: string };
type P3 = [number, number, number];

/** Everything the 3D stage needs to draw one subject. */
export type ModelRef =
  | { kind: "animal"; slug: string; pins: number; swims?: boolean }
  | { kind: "organ"; slug: string; pins: P3[] }
  | { kind: "crop"; slug: string; view: "whole" | "germinating" }
  | { kind: "vehicle" | "fruit"; slug: string; pins: string[] }
  | { kind: "planet"; slug: string; pins: P3[] }
  | {
      kind: "constellation"; slug: string; pins: P3[];
      stars: Array<{ id: string; x: number; y: number; z: number; size: number; color: string }>;
      lines: Array<[number, number]>;
    }
  | { kind: "picture"; slug: string; pins: unknown[]; glows?: boolean };

/** The place a subject stands in. */
export type Place =
  | "savanna" | "forest" | "meadow" | "desert" | "ice" | "reef" | "deep" | "night"
  | "garden" | "body" | "road" | "rail" | "sea" | "underwater" | "sky" | "launch" | "space" | "mars";

export type Era = { year: string; name: string; line: string; model: ModelRef; place: Place; thumb: string };
export type Picture = { src: string; caption: string };
export type Quiz = { question: string; options: Array<{ text: string; thumb?: string }>; answer: number };
/** Real length or height, set beside something a child knows. */
export type Size = { label: string; beside: "child" | "earth"; ratio: number };

/** One page of the book, already in the reader's language. */
export type Thing = {
  slug: string;
  name: string;
  latin: string;
  group: string;
  hook: string;
  story: string;
  fun: string;
  facts: Array<{ icon: string; label: string; value: string }>;
  closer: Array<{ label: string; detail: string }>;
  model: ModelRef;
  place: Place;
  thumb: string;
  pictures: Picture[];
  eras: Era[];
  stages: Array<{ name: string; model: ModelRef; thumb: string }>;
  size: Size | null;
  call: { src: string; caption: string; credit: string; link: string } | null;
  quiz: Quiz;
};

/** What the picker needs: enough for a thumbnail and a link. */
export type Card = Pick<Thing, "slug" | "name" | "group" | "thumb">;
