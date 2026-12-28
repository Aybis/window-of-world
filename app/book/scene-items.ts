import type { ModelRef } from "./types";

type At = [x: number, y: number, z: number];
export type SceneItem = {
  /** `chapter/thing`, or `atlas` for the globe. */
  id: string;
  model: ModelRef;
  scale: number;
  wide: At;
  /** Position on a portrait screen. */
  tall: At;
  yaw?: number;
  /** Motion handled by the world; everything else stands still. */
  moves?: "drive" | "rail" | "fly" | "launch" | "float" | "breach" | "leap" | "sail" | "flutter";
  /** Skipped on weak devices. */
  extra?: boolean;
};

const animal = (slug: string, swims = false): ModelRef => ({ kind: "animal", slug, pins: 0, swims });
const craft = (slug: string): ModelRef => ({ kind: "vehicle", slug, pins: [] });

/** Everything on the first page that can be tapped. */
export const SCENE_ITEMS: SceneItem[] = [
  { id: "space/the-sun", model: { kind: "planet", slug: "the-sun", pins: [] }, scale: 1.05, wide: [-13.5, 13.4, -22], tall: [-6.2, 18.5, -22] },
  { id: "space/saturn", model: { kind: "planet", slug: "saturn", pins: [] }, scale: 0.9, wide: [12.5, 14, -22], tall: [4.6, 21, -22] },
  { id: "space/mars", model: { kind: "planet", slug: "mars", pins: [] }, scale: 0.42, wide: [6.4, 16.2, -22], tall: [-0.4, 22.4, -22] },
  { id: "vehicles/rocket", model: craft("rocket"), scale: 1.25, wide: [2.6, 6.6, -9], tall: [1, 9.6, -9], moves: "launch" },
  { id: "vehicles/jet-airliner", model: craft("jet-airliner"), scale: 1.05, wide: [-4.4, 10, -9], tall: [-2.6, 14.6, -9], yaw: 0.35, moves: "fly" },
  { id: "vehicles/hot-air-balloon", model: craft("hot-air-balloon"), scale: 0.95, wide: [8.4, 6.6, -5], tall: [3.7, 10.4, -6], moves: "float" },
  { id: "animals/reticulated-giraffe", model: animal("reticulated-giraffe"), scale: 1.5, wide: [-9.6, 0, 1.6], tall: [-4.2, 0, 0.4], yaw: 0.25 },
  { id: "animals/african-elephant", model: animal("african-elephant"), scale: 1.12, wide: [-6, 0, 4.3], tall: [-2.7, 0, 4], yaw: 0.2 },
  { id: "animals/lion", model: animal("lion"), scale: 0.72, wide: [-2.5, 0, 6.5], tall: [-0.5, 0, 6.9], yaw: 0.1 },
  { id: "vehicles/electric-car", model: craft("electric-car"), scale: 0.56, wide: [-3, 0, -3.4], tall: [-1.4, 0, -3.4], moves: "drive" },
  { id: "vehicles/high-speed-train", model: craft("high-speed-train"), scale: 1.05, wide: [-6, 0, -9.4], tall: [-3, 0, -9.4], moves: "rail" },
  { id: "plants/bean", model: { kind: "crop", slug: "bean", view: "germinating" }, scale: 0.6, wide: [-9.3, 0, 7.2], tall: [-3.4, 0, 8.6], yaw: 0.3 },
  { id: "body/heart", model: { kind: "organ", slug: "heart", pins: [] }, scale: 0.34, wide: [0.35, 1.25, 4.1], tall: [0.55, 1.25, 2.6] },
  { id: "fruits/pineapple", model: { kind: "fruit", slug: "pineapple", pins: [] }, scale: 0.6, wide: [-5.6, 0.2, 8.1], tall: [-1.9, 0.2, 9.6] },
  { id: "fruits/mango", model: { kind: "fruit", slug: "mango", pins: [] }, scale: 0.36, wide: [-4.75, 0.22, 8.7], tall: [-1.25, 0.22, 10], yaw: 0.5 },
  { id: "atlas", model: { kind: "planet", slug: "earth", pins: [] }, scale: 0.5, wide: [2.75, 0.75, 6.9], tall: [1.6, 0.75, 7.2] },
  { id: "ocean/blue-whale", model: animal("blue-whale", true), scale: 2.3, wide: [10, 0, 1.2], tall: [3.9, 0, 0.6], yaw: 0.3, moves: "breach" },
  { id: "ocean/clown-anemonefish", model: animal("clown-anemonefish", true), scale: 0.4, wide: [7.3, 0, 7.4], tall: [3.6, 0, 8.6], yaw: 0.1, moves: "leap" },
  { id: "vehicles/pinisi", model: craft("pinisi"), scale: 1.2, wide: [13, -0.4, -7], tall: [4.6, -0.4, -7], yaw: 2.8, moves: "sail" },
  { id: "night/barn-owl", model: animal("barn-owl"), scale: 0.5, wide: [-12.4, 2.15, 4.4], tall: [-4.7, 2.6, 5], yaw: 0.5 },
  { id: "animals/monarch-butterfly", model: animal("monarch-butterfly"), scale: 0.24, wide: [-0.2, 3.3, 7.2], tall: [0.6, 3.9, 6], moves: "flutter", extra: true },
];

/** The flat picture of an item, for devices without 3D. */
export const stillOf = ({ id, model }: SceneItem) =>
  `/book/thumb/${model.kind === "crop" ? `${model.slug}-${model.view}` : id.split("/")[1] ?? "earth"}.webp`;
