import { ANIMAL_ROWS } from "./list";
import { IUCN_STATUS } from "./status";
import type { Animal } from "./types";

/** Studio renders the app already had before the animal list existed. */
const EXISTING_PICTURES: Record<string, string> = {
  "dendrobates-tinctorius": "/worlds/animals/poison-dart-frog.jpg",
  "loxodonta-africana": "/worlds/ground-animals/african-elephant.jpg",
  "panthera-tigris": "/worlds/ground-animals/bengal-tiger.jpg",
  "varanus-komodoensis": "/worlds/ground-animals/komodo-dragon.jpg",
  "balaenoptera-musculus": "/worlds/sea-animals/blue-whale.jpg",
  "carcharodon-carcharias": "/worlds/sea-animals/great-white-shark.jpg",
  "enteroctopus-dofleini": "/worlds/sea-animals/giant-pacific-octopus.jpg",
};

export const animalSlug = (scientificName: string) => scientificName.toLowerCase().replaceAll(" ", "-");

export function buildAnimals(): Animal[] {
  return ANIMAL_ROWS.map(([sci, emoji, group, regions, habitat, diet, en, id, ke, ki, se, si]) => ({
    slug: animalSlug(sci),
    scientificName: sci,
    emoji,
    image: EXISTING_PICTURES[animalSlug(sci)] ?? `/animals/${animalSlug(sci)}.jpg`,
    group,
    regions: regions.split(","),
    habitat,
    diet,
    status: IUCN_STATUS[sci] ?? null,
    name: { en, id },
    explorer: { en: ke, id: ki },
    student: { en: se, id: si },
  }));
}
