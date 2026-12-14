import type { Localized } from "../atlas/types";

export type Animal = {
  slug: string;
  scientificName: string;
  emoji: string;
  image: string | null;
  group: string;
  regions: string[];
  habitat: string;
  diet: string;
  status: "LC" | "NT" | "VU" | "EN" | "CR" | "DD" | null;
  name: Localized;
  explorer: Localized;
  student: Localized;
};
