/** Atlas content is written in English and Indonesian; other locales fall back to English. */
export type Localized = { en: string; id: string };

export type QuizQuestion = {
  question: Localized;
  options: Localized[];
  /** Index into `options`. */
  answer: number;
  explain: Localized;
};

export type AtlasRegion = {
  slug: string;
  kind: "continent" | "ocean";
  sortOrder: number;
  /** Pastel atmosphere used behind this region's stage. */
  glow: "lilac" | "peach" | "pink" | "mint";
  /** Where the globe turns to. */
  lat: number;
  lon: number;
  name: Localized;
  tagline: Localized;
  /** Short, plain sentences for children. */
  explorer: Localized;
  /** A fuller paragraph for older learners. */
  student: Localized;
  teacher: { discussion: Localized[]; activity: Localized };
  facts: Array<{ label: Localized; value: Localized }>;
  highlights: Array<{ title: Localized; detail: Localized }>;
  quiz: QuizQuestion[];
};

export type AtlasStory = { explorer: Localized; student: Localized };

export type AtlasCountry = {
  /** ISO 3166-1 alpha-3. */
  code: string;
  iso2: string;
  /** ISO numeric code, which is how the border shapes identify countries. */
  numeric: string;
  regionSlug: string;
  name: Localized;
  officialName: string;
  capital: Localized[];
  subregion: string;
  languages: Localized[];
  currencies: Localized[];
  areaKm2: number;
  borders: string[];
  lat: number;
  lon: number;
  capitalLat: number;
  capitalLon: number;
  landlocked: boolean;
  unMember: boolean;
  flag: string;
  story: AtlasStory | null;
};
