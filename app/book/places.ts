import type { Place } from "./types";

const list = (s: string) => s.trim().split(/\s+/);
const BY_SLUG: Record<string, Place> = {};
const put = (place: Place, slugs: string) => list(slugs).forEach((s) => (BY_SLUG[s] = place));

put("savanna", "african-elephant lion cheetah reticulated-giraffe plains-zebra black-rhinoceros hippopotamus common-ostrich nile-crocodile greater-flamingo red-kangaroo giant-anteater american-bison puma");
put("desert", "bactrian-camel meerkat gila-monster andean-condor llama");
put("ice", "emperor-penguin adelie-penguin polar-bear weddell-seal walrus snow-leopard");
put("meadow", "honeybee monarch-butterfly white-stork european-bison european-hedgehog red-fox alpine-ibex capybara north-american-beaver eurasian-otter hummingbird atlantic-puffin bald-eagle peregrine-falcon star-nosed-mole indian-peafowl moose");
put("reef", "clown-anemonefish green-sea-turtle leafy-seadragon coral-reef sea-anemone giant-pacific-octopus giant-kelp moon-jellyfish electric-eel axolotl mangrove-roots");
put("underwater", "blue-whale great-white-shark manta-ray orca humpback-whale bottlenose-dolphin whale-shark leatherback-turtle narwhal");
put("deep", "anglerfish indonesian-coelacanth chambered-nautilus hydrothermal-vent glass-sponge");
put("road", "bicycle electric-car city-bus");
put("rail", "high-speed-train");
put("sea", "pinisi ferry container-ship");
put("sky", "hot-air-balloon propeller-plane helicopter jet-airliner");
put("launch", "rocket");
put("space", "space-shuttle space-station");
put("mars", "mars-rover");
BY_SLUG.submarine = "underwater";

const BY_REALM: Record<string, Place> = {
  anatomy: "body", seeds: "garden", plants: "garden", fruits: "garden", planets: "space", astrology: "space",
  "night-animals": "night", "night-life": "night", "sea-animals": "underwater", "sea-life": "reef",
};

export const placeOf = (realm: string, slug: string): Place =>
  realm.startsWith("night") ? "night" : (BY_SLUG[slug] ?? BY_REALM[realm] ?? "forest");

/** Bodies that bend as they move. Rigid or many-armed ones do not. */
export const SWIMMERS = new Set(
  list("blue-whale great-white-shark manta-ray orca humpback-whale bottlenose-dolphin whale-shark narwhal clown-anemonefish indonesian-coelacanth leafy-seadragon anglerfish electric-eel moon-jellyfish weddell-seal"),
);
/** Photographed on black, so they glow instead of standing on the ground. */
export const GLOWING = new Set(list("aurora-borealis bioluminescent-bay ghost-fungus night-water-lily queen-of-night"));
/** Subjects with an illustration but no mesh. They stand up as pop-up pages. */
export const FLAT = new Set(
  list(`leaf-section angiosperm-flower root-system woody-stem plant-cell fern-frond pine-cone cushion-moss venus-flytrap
    giant-kelp hydrothermal-vent mangrove-roots firefly-grove glowworm-cave aurora-borealis bioluminescent-bay ghost-fungus night-water-lily queen-of-night`),
);
