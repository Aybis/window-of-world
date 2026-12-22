import type { SpecimenRow } from "@/db/schema";

// Illustrative sound design for species without an available field recording.
// Quiet species get a habitat soundscape, never a made-up vocalization.
const profiles: Record<string, keyof typeof voices> = {
  "african-elephant": "trumpet",
  "white-stork": "clatter",
  "common-ostrich": "boom",
  "poison-dart-frog": "croak",
  honeybee: "buzz",
  "bottlenose-dolphin": "whistle",
  narwhal: "click",
  "weddell-seal": "whistle",
  walrus: "boom",
  "horseshoe-bat": "click",
  "philippine-tarsier": "chirp",
  "scarlet-macaw": "squawk",
  "emperor-penguin": "squawk",
  "southern-cassowary": "boom",
  "green-tree-python": "hiss",
  "reticulated-python": "hiss",
  "green-anaconda": "hiss",
  "komodo-dragon": "hiss",
  "gila-monster": "hiss",
  "nile-crocodile": "boom",
  "silvery-gibbon": "whistle",
  "proboscis-monkey": "honk",
  "plains-zebra": "honk",
  "red-kangaroo": "grunt",
  "giant-panda": "honk",
  "giant-anteater": "rustle",
  "bali-myna": "whistle",
  "peregrine-falcon": "squawk",
  "javan-hawk-eagle": "whistle",
  "eastern-gorilla": "grunt",
  raccoon: "chirp",
  meerkat: "chirp",
  "aye-aye": "clatter",
  "sumatran-orangutan": "boom",
  "bornean-orangutan": "boom",
  koala: "grunt",
  "star-nosed-mole": "rustle",
  "galapagos-tortoise": "rustle",
  "sunda-pangolin": "rustle",
  "brown-throated-sloth": "rustle",
  "eurasian-otter": "chirp",
  "north-american-beaver": "water",
  "snow-leopard": "hiss",
  "iberian-lynx": "growl",
  "clouded-leopard": "growl",
  jaguar: "growl",
  puma: "growl",
  "polar-bear": "growl",
  "tasmanian-devil": "squawk",
  hippopotamus: "honk",
  "panther-chameleon": "rustle",
  axolotl: "water",
  "electric-eel": "water",
};
// Start and end frequency, duration, repetitions, breath noise, tremolo.
const voices = {
  chirp: [2200, 3700, 0.14, 5, 0.03, 15],
  whistle: [850, 2100, 0.54, 3, 0.015, 6],
  squawk: [870, 410, 0.37, 4, 0.42, 38],
  trumpet: [390, 820, 1.45, 1, 0.24, 24],
  croak: [370, 280, 0.3, 4, 0.12, 42],
  buzz: [210, 265, 1.85, 1, 0.035, 5],
  click: [3900, 750, 0.019, 19, 0.58, 3],
  clatter: [740, 250, 0.042, 16, 0.85, 3],
  grunt: [155, 84, 0.55, 3, 0.46, 27],
  growl: [118, 65, 1.62, 1, 0.62, 23],
  boom: [96, 65, 0.82, 2, 0.18, 11],
  honk: [370, 230, 0.54, 3, 0.12, 19],
  hiss: [3500, 1600, 1.65, 1, 1, 3],
  water: [270, 130, 2.9, 1, 1, 0.7],
  rustle: [2450, 1300, 1.2, 2, 1, 6],
};
export function soundProfile(s: SpecimenRow) {
  return (
    profiles[s.slug] ??
    (s.realmSlug.startsWith("sea-")
      ? "water"
      : s.systemCategory.startsWith("Bird") || s.systemCategory.startsWith("Burung")
        ? "chirp"
        : s.realmSlug === "ground-animals"
          ? "grunt"
          : "rustle")
  );
}

export function playIllustration(slug: string, profile: keyof typeof voices, onEnd: () => void) {
  const context = new AudioContext();
  const [from, to, length, count, noise, rate] = voices[profile];
  const seed = [...slug].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 997, 1);
  const pitch = 0.78 + seed / 2100;
  const gap = count > 10 ? 0.048 : 0.09 + seed / 6000;
  const hz = context.sampleRate;
  const buffer = context.createBuffer(1, Math.ceil(hz * count * (length + gap)), hz);
  const samples = buffer.getChannelData(0);
  let phase = 0,
    wind = 0;
  for (let n = 0; n < count; n++) {
    const start = Math.round(hz * n * (length + gap));
    for (let i = 0; i < length * hz; i++) {
      const t = i / hz,
        u = t / length,
        pulse = Math.sin(2 * Math.PI * rate * t);
      const freq =
        pitch *
        (from + (to - from) * u + from * 0.19 * Math.sin(u * Math.PI)) *
        (1 + 0.046 * pulse + 0.055 * Math.sin(n * seed));
      phase += (2 * Math.PI * freq) / hz;
      const voice =
        (Math.sin(phase) +
          0.47 * Math.sin(phase * 2) +
          0.26 * Math.sin(phase * 3) +
          0.18 * Math.sin(phase * 4)) *
        0.48;
      wind += (Math.random() * 2 - 1 - wind) * Math.min(0.95, (9 * freq) / hz);
      const shape = Math.sin(Math.PI * u) ** 0.52 * (0.77 + 0.22 * pulse);
      samples[start + i] = shape * (voice * (1 - noise) + wind * noise) * 0.53;
    }
  }
  const source = context.createBufferSource();
  source.buffer = buffer;
  source.connect(context.destination);
  source.onended = onEnd;
  source.start();
  return () => {
    source.onended = null;
    source.stop();
    void context.close();
  };
}
