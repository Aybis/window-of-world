import type { Text } from "./types";

/** Colours run through every page of a chapter; see `book.css`. */
export type Tone = { deep: string; main: string; soft: string; glow: string };

export type Chapter = {
  slug: string;
  title: Text;
  /** One line under the title. */
  line: Text;
  tone: Tone;
  /** Catalogue realms gathered here. Empty when the chapter has its own page. */
  realms: string[];
  /** Opening subject, and the three that peek out of its card on the map. */
  cover: string;
  peek: [string, string, string];
  /** Chapters that live outside the storybook template. */
  href?: string;
  /** A longer version for older siblings and parents. */
  deeper?: { href: string; label: Text; only?: string };
};

const t = (en: string, id: string): Text => ({ en, id });

export const CHAPTERS: Chapter[] = [
  {
    slug: "animals", title: t("The Kingdom of Beasts", "Rimba Para Satwa"),
    line: t("Who is hiding behind the leaves?", "Siapa yang bersembunyi di balik daun?"),
    tone: { deep: "#5b2f06", main: "#d97706", soft: "#ffefd2", glow: "#ffc861" },
    realms: ["ground-animals", "animals"], cover: "african-elephant", peek: ["lion", "reticulated-giraffe", "scarlet-macaw"],
  },
  {
    slug: "ocean", title: t("The Kingdom of the Sea", "Kerajaan Samudra"),
    line: t("Take a deep breath. We are diving in!", "Tarik napas dalam-dalam. Kita menyelam!"),
    tone: { deep: "#053a5c", main: "#0a7fb0", soft: "#d8f2fb", glow: "#5ad7f5" },
    realms: ["sea-animals", "sea-life"], cover: "blue-whale", peek: ["clown-anemonefish", "green-sea-turtle", "giant-pacific-octopus"],
  },
  {
    slug: "vehicles", title: t("The City of Wheels and Wings", "Kota Roda dan Sayap"),
    line: t("Roll, sail, fly. Where shall we go?", "Melaju, berlayar, terbang. Mau ke mana kita?"),
    tone: { deep: "#0f2c6b", main: "#2766df", soft: "#e0eaff", glow: "#ffd23f" },
    realms: ["vehicles"], cover: "electric-car", peek: ["rocket", "high-speed-train", "hot-air-balloon"],
  },
  {
    slug: "space", title: t("The Palace of Stars", "Istana Bintang"),
    line: t("Look up. The night is full of stories.", "Lihat ke atas. Malam penuh dengan cerita."),
    tone: { deep: "#1d1147", main: "#6b45d9", soft: "#ebe5ff", glow: "#ffcf5c" },
    realms: ["planets", "astrology"], cover: "the-sun", peek: ["saturn", "earth", "mars"],
  },
  {
    slug: "plants", title: t("The Whispering Garden", "Taman Daun Berbisik"),
    line: t("A tiny seed is about to wake up.", "Sebutir biji kecil sebentar lagi bangun."),
    tone: { deep: "#12401f", main: "#2f8a42", soft: "#e0f5dc", glow: "#b7e35a" },
    realms: ["seeds", "plants"], cover: "sunflower", peek: ["venus-flytrap", "sunflower-germinating", "mangrove-roots"],
    deeper: { href: "/seeds", label: t("Seed lab for older readers", "Laboratorium biji untuk kakak"), only: "seeds" },
  },
  {
    slug: "fruits", title: t("The Sweet Orchard", "Kebun Buah Manis"),
    line: t("Which one smells the sweetest?", "Mana yang wanginya paling manis?"),
    tone: { deep: "#5a0c37", main: "#cf2f77", soft: "#ffe3ef", glow: "#ffd447" },
    realms: ["fruits"], cover: "mango", peek: ["pineapple", "strawberry", "dragon-fruit"],
  },
  {
    slug: "body", title: t("The Wonder Inside You", "Keajaiban di Tubuhmu"),
    line: t("Hold your chest. Someone is knocking!", "Pegang dadamu. Ada yang mengetuk!"),
    tone: { deep: "#6a1420", main: "#d8443f", soft: "#ffe5e0", glow: "#ffb199" },
    realms: ["anatomy"], cover: "heart", peek: ["brain", "lungs", "eyeball"],
    deeper: { href: "/anatomy", label: t("Anatomy studio for older readers", "Studio anatomi untuk kakak") },
  },
  {
    slug: "night", title: t("The Midnight Forest", "Hutan Tengah Malam"),
    line: t("When you sleep, they wake up.", "Saat kamu tidur, mereka bangun."),
    tone: { deep: "#0a2b33", main: "#107a75", soft: "#d6f3ee", glow: "#8dffb0" },
    realms: ["night-animals", "night-life"], cover: "barn-owl", peek: ["philippine-tarsier", "ghost-fungus", "luna-moth"],
  },
  {
    slug: "atlas", title: t("The Land of Many Flags", "Negeri Seribu Bendera"),
    line: t("Spin the globe and stop it with one finger.", "Putar bola dunia, lalu hentikan dengan satu jari."),
    tone: { deep: "#1c4437", main: "#1f8a68", soft: "#dcf5ea", glow: "#ffd98a" },
    realms: [], cover: "earth", peek: ["earth", "komodo-dragon", "pinisi"], href: "/atlas",
  },
];

export const BOOK_CHAPTERS = CHAPTERS.filter((c) => !c.href);
export const chapterOf = (slug: string) => BOOK_CHAPTERS.find((c) => c.slug === slug);
export const chapterOfRealm = (realm: string) => BOOK_CHAPTERS.find((c) => c.realms.includes(realm));
export const chapterHref = (locale: string, c: Chapter) => (c.href ? `/${locale}${c.href}` : `/${locale}/world/${c.slug}`);

export const toneStyle = (tone: Tone) =>
  ({ "--deep": tone.deep, "--main": tone.main, "--soft": tone.soft, "--glow": tone.glow }) as React.CSSProperties;
