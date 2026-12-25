import type { SpecimenRow } from "@/db/schema";

export type StoryLang = "en" | "id";

export interface EvolutionStage {
  id: string;
  eraBadge: string;
  title: string;
  caption: string;
  artKind: string;
  color: string;
  variant3d?: string;
}

export interface EvolutionStoryData {
  kind: "evolution" | "story";
  heading: string;
  subtitle: string;
  stages: EvolutionStage[];
}

const KID_STORIES: Record<string, { en: string; id: string }> = {
  rocket: {
    en: "A giant flying tower that blasts bright orange flames downward so it can zoom straight through the clouds to the stars!",
    id: "Menara terbang raksasa yang menyemburkan api oranye ke bawah agar bisa melesat menembus awan menuju bintang!",
  },
  "electric-car": {
    en: "Today's quietest car! Instead of drinking petrol, it charges a big flat battery under the floor and glides with zero smoke.",
    id: "Mobil paling senyap masa kini! Bukannya minum bensin, ia mengisi daya baterai besar di bawah lantai dan melaju tanpa asap.",
  },
  "petrol-car": {
    en: "A classic engine car that burns tiny drops of petrol inside metal cylinders to push pistons up and down and spin the wheels!",
    id: "Mobil bermesin klasik yang membakar tetesan kecil bensin di dalam silinder logam untuk mendorong piston dan memutar roda!",
  },
  "high-speed-train": {
    en: "A bullet-nosed train shaped like a bird's beak that glides on smooth steel rails at 350 km/h—faster than a race car!",
    id: "Kereta berhidung runcing bak paruh burung yang melesat mulus di atas rel baja hingga 350 km/jam—lebih cepat dari mobil balap!",
  },
  bicycle: {
    en: "Two spoked wheels powered by your own happy legs! Push the pedals and the metal chain carries you silently down the path.",
    id: "Dua roda berjari-jari yang bergerak karena kayuhan kakimu! Putar pedalnya dan rantai logam membawamu meluncur tanpa asap.",
  },
  "city-bus": {
    en: "A friendly giant on wheels that gives 70 neighbors a ride together—keeping busy streets wide open and cleaner!",
    id: "Raksasa ramah beroda yang mengantar 70 penumpang sekaligus—membuat jalanan kota jauh lebih lega dan bersih!",
  },
  pinisi: {
    en: "Indonesia's famous wooden sailing ship with seven soaring sails that catch ocean breezes across shimmering turquoise seas.",
    id: "Kapal layar kayu kebanggaan Indonesia dengan tujuh layar megah penangkap angin samudra di atas laut biru berkilau.",
  },
  ferry: {
    en: "A floating bridge where cars, buses, and families drive straight onto the deck to cross the sea to the next island!",
    id: "Jembatan terapung tempat mobil, bus, dan keluarga langsung naik ke geladak untuk menyeberang ke pulau sebelah!",
  },
  "container-ship": {
    en: "A giant ocean ship that stacks thousands of colorful steel boxes like LEGO bricks to carry toys, food, and clothes worldwide.",
    id: "Kapal samudra raksasa yang menumpuk ribuan kotak baja warna-warni bak balok LEGO untuk mengantar mainan dan makanan ke seluruh dunia.",
  },
  submarine: {
    en: "An underwater boat that fills secret tanks with seawater to dive deep—then blows the water out with air to pop right back up!",
    id: "Kapal bawah laut yang mengisi tangki rahasia dengan air untuk menyelam dalam—lalu meniupnya keluar dengan udara untuk naik kembali!",
  },
  "hot-air-balloon": {
    en: "Humanity's very first flying adventure! Warm air fills the rainbow balloon so it lifts the wicker basket gently into the sky.",
    id: "Petualangan terbang pertama manusia! Udara hangat mengisi balon pelangi sehingga keranjang rotannya melayang lembut di langit.",
  },
  "propeller-plane": {
    en: "An island-hopping airplane whose spinning front blades pull air backward so it can take off even from short grassy runways!",
    id: "Pesawat penjelajah pulau dengan baling-baling berputar yang mendorong udara agar bisa lepas landas dari landasan pendek!",
  },
  helicopter: {
    en: "A flying wonder with whirling wings on top! It lifts straight up like an elevator and hovers completely still in the sky.",
    id: "Keajaiban terbang bersayap putar di atas kepala! Ia bisa naik lurus seperti lift dan melayang diam di tengah awan.",
  },
  "jet-airliner": {
    en: "A mighty winged jet soaring high above the clouds at 900 km/h to carry families across oceans in just a few hours.",
    id: "Pesawat jet bersayap besar yang melesat di atas awan dengan kecepatan 900 km/jam untuk menyeberangi samudra dalam beberapa jam.",
  },
  "space-shuttle": {
    en: "The amazing spaceplane that blasted off like a rocket, visited the stars, and glided home onto a runway like a paper plane!",
    id: "Pesawat antariksa hebat yang meluncur seperti roket, mengunjungi bintang, lalu meluncur pulang mendarat seperti pesawat kertas!",
  },
  "space-station": {
    en: "A glowing science house floating high above Earth where astronauts live, sleep upside-down, and watch 16 sunrises every day!",
    id: "Rumah sains bercahaya di atas Bumi tempat para astronaut tinggal, tidur melayang, dan melihat 16 matahari terbit setiap hari!",
  },
  "mars-rover": {
    en: "A clever six-wheeled robot explorer rolling carefully across red dusty hills on Mars to take photos and hunt for ancient water clues!",
    id: "Robot penjelajah pintar beroda enam yang melaju hati-hati di bukit merah berdebu planet Mars untuk memotret dan mencari jejak air kuno!",
  },
  "the-sun": {
    en: "Our giant golden star that hugs the Solar System with light and warmth so plants can grow and mornings can shine!",
    id: "Bintang emas raksasa kita yang menghangatkan seluruh Tata Surya agar tumbuhan bisa tumbuh dan pagi hari bersinar cerah!",
  },
  earth: {
    en: "Our cozy blue-and-green home floating in space—the only planet we know with oceans, forests, puppies, and smiling kids!",
    id: "Rumah biru-hijau kita yang nyaman di luar angkasa—satu-satunya planet yang punya lautan, hutan, hewan lucu, dan anak-anak ceria!",
  },
  saturn: {
    en: "The jewel of the sky wearing sparkling icy rings like giant hula-hoops spinning around a golden-cream cloud ball!",
    id: "Permata langit yang memakai cincin es berkilau bagaikan simpai hula-hoop raksasa mengelilingi bola awan keemasan!",
  },
  "african-elephant": {
    en: "The gentle giant of the sunny savanna! Its long stretchy trunk works like a nose, shower hose, and friendly helping hand.",
    id: "Raksasa lembut dari padang sabana! Belalainya yang panjang bisa menjadi hidung, selang mandi, sekaligus tangan yang suka membantu.",
  },
  "blue-whale": {
    en: "The biggest animal to ever live on Earth—even larger than the dinosaurs—yet it sings gentle songs across the deep blue sea!",
    id: "Hewan terbesar yang pernah hidup di Bumi—bahkan lebih besar dari dinosaurus—tetapi ia bernyanyi lembut di lautan biru!",
  },
  "angiosperm-flower": {
    en: "Nature's colorful invitation! Bright petals and sweet nectar call busy bees to visit and help make brand-new seeds and fruits.",
    id: "Undangan penuh warna dari alam! Kelopak cerah dan madu manisnya memanggil lebah agar membantu membuat biji dan buah baru.",
  },
  mango: {
    en: "A sunny tropical treasure! Sweet golden flesh hides a big flat seed inside so a whole new mango tree can someday grow.",
    id: "Harta karun tropis secerah matahari! Daging buahnya yang manis keemasan menyimpan satu biji besar yang kelak bisa tumbuh menjadi pohon baru.",
  },
};

/**
 * Returns a crisp, joyful 1–2 sentence story suitable for children under 8.
 */
export function getKidShortStory(specimen: SpecimenRow, lang: StoryLang): string {
  const custom = KID_STORIES[specimen.slug]?.[lang];
  if (custom) return custom;

  const raw = specimen.description.replace(/\s+/g, " ").trim();
  const sentences = raw.match(/[^.!?]+[.!?]+/g) ?? [raw];
  const pick = sentences.slice(0, 2).join(" ").trim();
  if (pick.length <= 210) return pick;
  return sentences[0].trim();
}

export function getVisualFactIcon(label: string): string {
  const l = label.toLowerCase();
  if (l.includes("speed") || l.includes("kecepatan")) return "⚡";
  if (l.includes("size") || l.includes("ukuran") || l.includes("length") || l.includes("panjang") || l.includes("height") || l.includes("tinggi") || l.includes("diameter")) return "📏";
  if (l.includes("weight") || l.includes("berat") || l.includes("mass") || l.includes("massa")) return "⚖️";
  if (l.includes("first") || l.includes("invent") || l.includes("pertama") || l.includes("ditemukan") || l.includes("year") || l.includes("tahun") || l.includes("unesco") || l.includes("heritage")) return "🕰️";
  if (l.includes("power") || l.includes("fuel") || l.includes("tenaga") || l.includes("baterai") || l.includes("bahan bakar") || l.includes("energy")) return "🔋";
  if (l.includes("habitat") || l.includes("origin") || l.includes("asal") || l.includes("home") || l.includes("route") || l.includes("rute") || l.includes("crossing")) return "🌍";
  if (l.includes("vitamin") || l.includes("diet") || l.includes("food") || l.includes("makan") || l.includes("pollinat")) return "🍽️";
  if (l.includes("temp") || l.includes("suhu") || l.includes("heat") || l.includes("panas")) return "🌡️";
  if (l.includes("capacity") || l.includes("kapasitas") || l.includes("fleet") || l.includes("jumlah")) return "👨‍👩‍👧‍👦";
  if (l.includes("creator") || l.includes("penemu") || l.includes("inventor")) return "🧠";
  if (l.includes("type") || l.includes("jenis") || l.includes("tipe") || l.includes("group")) return "🏷️";
  if (l.includes("star") || l.includes("orbit") || l.includes("bintang") || l.includes("distance") || l.includes("jarak") || l.includes("moon") || l.includes("bulan")) return "🔭";
  if (l.includes("depth") || l.includes("kedalaman") || l.includes("ocean") || l.includes("laut") || l.includes("div")) return "🌊";
  return "✨";
}

type RawStage = {
  id: string;
  eraBadge: { en: string; id: string };
  title: { en: string; id: string };
  caption: { en: string; id: string };
  artKind: string;
  color: string;
  variant3d?: string;
};

const CAR_EVOLUTION: RawStage[] = [
  {
    id: "benz-1886",
    eraBadge: { en: "1886 · First Car", id: "1886 · Pertama" },
    title: { en: "Benz Patent-Motorwagen", id: "Mobil Pertama Karl Benz" },
    caption: {
      en: "Only 3 thin wire wheels, a wooden bench, and a chugging brass engine!",
      id: "Hanya 3 roda kawat tipis, kursi bangku, dan mesin kuningan pertama!",
    },
    artKind: "benz-1886",
    color: "#b45309",
    variant3d: "benz-1886",
  },
  {
    id: "petrol-classic",
    eraBadge: { en: "1908 · Petrol Era", id: "1908 · Era Bensin" },
    title: { en: "Petrol Piston Cars", id: "Mobil Bensin" },
    caption: {
      en: "Four rubber tires and strong engines helped families drive far across towns.",
      id: "Empat ban karet dan mesin bensin membawa keluarga bepergian jauh.",
    },
    artKind: "classic-petrol",
    color: "#e11d48",
    variant3d: "petrol-car",
  },
  {
    id: "hybrid-1997",
    eraBadge: { en: "1997 · Hybrid", id: "1997 · Hibrida" },
    title: { en: "Petrol + Electric Helper", id: "Mobil Hybrid" },
    caption: {
      en: "Teamed up a small petrol engine with a battery to sip way less fuel!",
      id: "Menggabungkan mesin bensin dan baterai agar jauh lebih hemat energi!",
    },
    artKind: "hybrid-car",
    color: "#0d9488",
  },
  {
    id: "modern-ev",
    eraBadge: { en: "Today · Clean EV", id: "Kini · Listrik EV" },
    title: { en: "Electric Car (EV)", id: "Mobil Listrik EV" },
    caption: {
      en: "Plugs into electricity, whispers quietly, and keeps city skies fresh!",
      id: "Dicas dengan listrik, sangat senyap, dan menjaga langit tetap bersih!",
    },
    artKind: "modern-ev",
    color: "#5b46e8",
    variant3d: "electric-car",
  },
];

const VEHICLE_EVOLUTION: Record<string, RawStage[]> = {
  "electric-car": CAR_EVOLUTION,
  "petrol-car": CAR_EVOLUTION,
  rocket: [
    {
      id: "fire-arrow",
      eraBadge: { en: "1232 · Ancient", id: "1232 · Kuno" },
      title: { en: "Bamboo Fire Arrows", id: "Panah Api Bambu" },
      caption: { en: "The earliest rockets zoomed with gunpowder inside bamboo tubes.", id: "Roket pertama terbuat dari tabung bambu berisi bubuk api." },
      artKind: "fire-arrow",
      color: "#d97706",
    },
    {
      id: "first-orbit",
      eraBadge: { en: "1957 · First Orbit", id: "1957 · Satelit" },
      title: { en: "First Space Rocket", id: "Roket Satelit Pertama" },
      caption: { en: "Lifted the first shiny silver satellite high above Earth's clouds.", id: "Membawa satelit perak pertama mengorbit di atas awan Bumi." },
      artKind: "sputnik-rocket",
      color: "#3b6ef5",
    },
    {
      id: "moon-rocket",
      eraBadge: { en: "1969 · To the Moon", id: "1969 · Ke Bulan" },
      title: { en: "Giant Moon Rocket", id: "Roket Bulan Saturn V" },
      caption: { en: "As tall as a 36-story building, it carried astronauts all the way to the Moon!", id: "Setinggi gedung 36 lantai, membawa astronaut mendarat di Bulan!" },
      artKind: "saturn-v-1969",
      color: "#dc2626",
    },
    {
      id: "reusable-rocket",
      eraBadge: { en: "Today · Reusable", id: "Kini · Bisa Kembali" },
      title: { en: "Smart Landing Rockets", id: "Roket Modern" },
      caption: { en: "Flies to space and lands back upright so we can launch it again!", id: "Terbang ke antariksa lalu mendarat berdiri lagi agar bisa dipakai ulang!" },
      artKind: "reusable-rocket",
      color: "#7c3aed",
      variant3d: "launch",
    },
  ],
  bicycle: [
    {
      id: "draisine",
      eraBadge: { en: "1817 · Wooden", id: "1817 · Kayu" },
      title: { en: "Running Machine", id: "Sepeda Kayu Draisine" },
      caption: { en: "No pedals yet! Riders pushed along the ground with both feet.", id: "Belum ada pedal! Pengendara mendorong tanah dengan kedua kaki." },
      artKind: "draisine-1817",
      color: "#b45309",
    },
    {
      id: "penny-farthing",
      eraBadge: { en: "1870 · High-Wheel", id: "1870 · Roda Tinggi" },
      title: { en: "Giant Front Wheel", id: "Sepeda Roda Raksasa" },
      caption: { en: "A huge front wheel meant one tiny pedal turn went super far!", id: "Roda depan raksasa membuat sekali kayuh melaju sangat jauh!" },
      artKind: "penny-farthing",
      color: "#ea580c",
    },
    {
      id: "safety-bike",
      eraBadge: { en: "1885 · Chain", id: "1885 · Berantai" },
      title: { en: "Safety Bicycle", id: "Sepeda Aman Modern" },
      caption: { en: "Same-sized wheels plus a metal chain made riding easy for everyone!", id: "Dua roda sama besar dan rantai logam membuat bersepeda jadi mudah!" },
      artKind: "safety-bike",
      color: "#0ea5e9",
    },
    {
      id: "modern-bike",
      eraBadge: { en: "Today · Light", id: "Kini · Super Ringan" },
      title: { en: "Gears & E-Bikes", id: "Sepeda Modern" },
      caption: { en: "Feather-light frames and cheerful gears climb hills with a smile.", id: "Rangka ringan dan banyak gir membuat tanjakan terasa enteng." },
      artKind: "modern-bike",
      color: "#16a34a",
    },
  ],
  "city-bus": [
    {
      id: "horse-bus",
      eraBadge: { en: "1826 · Horse", id: "1826 · Kuda" },
      title: { en: "Horse Omnibus", id: "Bus Kuda Pertama" },
      caption: { en: "Friendly horses pulled a big wooden carriage for many passengers.", id: "Kuda kuat menarik kereta kayu besar berisi banyak penumpang." },
      artKind: "horse-omnibus",
      color: "#92400e",
    },
    {
      id: "early-bus",
      eraBadge: { en: "1895 · Engine", id: "1895 · Bermesin" },
      title: { en: "First Motor Bus", id: "Bus Mesin Pertama" },
      caption: { en: "Swapped hooves for a chugging engine and rubber tires.", id: "Mengganti tenaga kuda dengan mesin dan roda karet." },
      artKind: "early-motorbus",
      color: "#d97706",
    },
    {
      id: "brt-bus",
      eraBadge: { en: "2004 · Dedicated Lane", id: "2004 · Jalur Khusus" },
      title: { en: "Fast City BRT", id: "Bus TransJakarta BRT" },
      caption: { en: "Zooms past traffic jams on its own special city lane!", id: "Melaju bebas macet di jalur khusus bus kota!" },
      artKind: "brt-transjakarta",
      color: "#0284c7",
    },
    {
      id: "electric-bus",
      eraBadge: { en: "Today · Zero Smoke", id: "Kini · Bus Listrik" },
      title: { en: "Quiet Electric Bus", id: "Bus Listrik Ramah Anak" },
      caption: { en: "Carries whole classrooms silently with fresh, clean city air.", id: "Mengantar penumpang tanpa suara bising dan tanpa asap!" },
      artKind: "electric-bus",
      color: "#10b981",
    },
  ],
  "high-speed-train": [
    {
      id: "steam-1804",
      eraBadge: { en: "1804 · Steam", id: "1804 · Uap" },
      title: { en: "Choo-Choo Steam Train", id: "Kereta Uap Pertama" },
      caption: { en: "Boiled water over coal to puff fluffy white clouds along iron tracks!", id: "Merebus air dengan bara api hingga mengepulkan awan putih!" },
      artKind: "steam-1804",
      color: "#475569",
      variant3d: "steam-1804",
    },
    {
      id: "diesel-train",
      eraBadge: { en: "1930s · Diesel", id: "1930-an · Diesel" },
      title: { en: "Strong Diesel Express", id: "Kereta Diesel" },
      caption: { en: "Pulled long passenger trains cleanly across mountains and bridges.", id: "Menarik rangkaian gerbong panjang melintasi gunung dan jembatan." },
      artKind: "diesel-train",
      color: "#ea580c",
    },
    {
      id: "shinkansen",
      eraBadge: { en: "1964 · Bullet", id: "1964 · Peluru" },
      title: { en: "First Bullet Train", id: "Shinkansen Pertama" },
      caption: { en: "Japan's sleek electric train zoomed past 200 km/h on steel rails.", id: "Kereta listrik ramping Jepang yang melesat lebih dari 200 km/jam!" },
      artKind: "shinkansen-1964",
      color: "#2563eb",
    },
    {
      id: "whoosh-2023",
      eraBadge: { en: "Today · 350 km/h", id: "Kini · 350 km/jam" },
      title: { en: "Whoosh High-Speed", id: "Kereta Cepat Whoosh" },
      caption: { en: "Shaped like a kingfisher beak to slice air quietly at 350 km/h!", id: "Berhidung paruh raja udang untuk membelah udara secepat 350 km/jam!" },
      artKind: "whoosh-2023",
      color: "#e11d48",
      variant3d: "high-speed-train",
    },
  ],
  pinisi: [
    {
      id: "canoe",
      eraBadge: { en: "Long Ago", id: "Zaman Dahulu" },
      title: { en: "Wooden Outrigger Canoe", id: "Perahu Kayu Bercadik" },
      caption: { en: "Ancient island explorers paddled brave waves across sunny straits.", id: "Pelaut kuno mendayung perahu bercadik menyeberangi selat biru." },
      artKind: "dugout-canoe",
      color: "#b45309",
    },
    {
      id: "wooden-sail",
      eraBadge: { en: "1500s · Sails", id: "1500-an · Layar" },
      title: { en: "First Tall Sailboats", id: "Kapal Layar Kayu" },
      caption: { en: "Caught ocean winds inside woven cloth sails to travel farther!", id: "Menangkap angin laut dengan layar lebar agar melaju jauh!" },
      artKind: "dugout-canoe",
      color: "#0284c7",
    },
    {
      id: "pinisi-classic",
      eraBadge: { en: "1900s · Iconic", id: "1900-an · Ikonik" },
      title: { en: "Seven-Sail Pinisi", id: "Pinisi Tujuh Layar" },
      caption: { en: "Bugis builders crafted sturdy ironwood hulls with wooden pegs—no blueprints!", id: "Pengrajin Bugis merakit kayu ulin dengan pasak kayu tanpa gambar cetak!" },
      artKind: "pinisi-schooner",
      color: "#0d9488",
    },
    {
      id: "pinisi-unesco",
      eraBadge: { en: "2017 · UNESCO", id: "2017 · Warisan Dunia" },
      title: { en: "World Heritage Pride", id: "Kebanggaan UNESCO" },
      caption: { en: "Celebrated globally as a living masterpiece of Indonesian sailing craft!", id: "Diakui dunia sebagai mahakarya seni perkapalan Indonesia!" },
      artKind: "pinisi-schooner",
      color: "#5b46e8",
    },
  ],
  ferry: [
    {
      id: "raft-ferry",
      eraBadge: { en: "Early", id: "Awal" },
      title: { en: "River Rope Rafts", id: "Rakit Penyeberangan" },
      caption: { en: "Pulled gently across calm rivers carrying villagers and baskets.", id: "Menyeberangkan warga dan hasil kebun melintasi sungai tenang." },
      artKind: "dugout-canoe",
      color: "#0d9488",
    },
    {
      id: "paddle-ferry",
      eraBadge: { en: "1800s · Steam", id: "1800-an · Uap" },
      title: { en: "Paddle-Wheel Ferries", id: "Feri Kincir Uap" },
      caption: { en: "Giant splashing wheels on the sides pushed families across bays.", id: "Kincir besar di sisi kapal mendorong keluarga menyeberangi teluk." },
      artKind: "steamship",
      color: "#475569",
    },
    {
      id: "roro-steel",
      eraBadge: { en: "1960s · Ro-Ro", id: "1960-an · Ro-Ro" },
      title: { en: "Roll-On Car Ferries", id: "Kapal Feri Mobil" },
      caption: { en: "Drop-down ramps let cars and trucks drive right inside the ship!", id: "Rampa baja terbuka agar mobil dan truk langsung masuk ke dek!" },
      artKind: "mega-ship",
      color: "#0284c7",
    },
    {
      id: "modern-ferry",
      eraBadge: { en: "Today · Islands", id: "Kini · Antar Pulau" },
      title: { en: "Fast Island Connectors", id: "Penghubung Kepulauan" },
      caption: { en: "Day and night ferries connect Java, Sumatra, Bali, and beyond!", id: "Siang dan malam menghubungkan Jawa, Sumatra, Bali, dan pulau lainnya!" },
      artKind: "mega-ship",
      color: "#0ea5e9",
    },
  ],
  "container-ship": [
    {
      id: "sacks-barrels",
      eraBadge: { en: "Long Ago", id: "Zaman Dulu" },
      title: { en: "Wooden Crates by Hand", id: "Peti Kayu Manual" },
      caption: { en: "Sailors carried heavy sacks one by one—it took weeks to load!", id: "Pelaut memanggul karung satu per satu hingga berhari-hari!" },
      artKind: "pinisi-schooner",
      color: "#b45309",
    },
    {
      id: "steam-cargo",
      eraBadge: { en: "1850s · Steel", id: "1850-an · Baja" },
      title: { en: "Steam Cargo Ships", id: "Kapal Kargo Uap" },
      caption: { en: "Strong steel ships began steaming across oceans without waiting for wind.", id: "Kapal baja berlayar menembus samudra tanpa menunggu angin." },
      artKind: "steamship",
      color: "#475569",
    },
    {
      id: "ideal-x",
      eraBadge: { en: "1956 · Box Idea", id: "1956 · Ide Kotak" },
      title: { en: "First Shipping Container", id: "Peti Kemas Pertama" },
      caption: { en: "Standard metal boxes snapped neatly like giant building blocks!", id: "Kotak baja seragam yang bisa ditumpuk rapi seperti balok mainan!" },
      artKind: "mega-ship",
      color: "#ea580c",
    },
    {
      id: "mega-ship",
      eraBadge: { en: "Today · 400 m", id: "Kini · 400 m" },
      title: { en: "Floating Cargo Cities", id: "Kapal Kontainer Raksasa" },
      caption: { en: "Longer than 4 football fields, carrying 24,000 colorful boxes!", id: "Sepanjang 4 lapangan bola dengan 24.000 kotak warna-warni!" },
      artKind: "mega-ship",
      color: "#0284c7",
    },
  ],
  submarine: [
    {
      id: "turtle-1775",
      eraBadge: { en: "1775 · Wood", id: "1775 · Kayu" },
      title: { en: "Tiny Egg Submarine", id: "Kapal Selam Kayu" },
      caption: { en: "One brave explorer turned a hand crank inside a wooden barrel!", id: "Satu penjelajah memutar engkol tangan di dalam tong kayu!" },
      artKind: "turtle-1775",
      color: "#92400e",
    },
    {
      id: "periscope-sub",
      eraBadge: { en: "1900s · Periscope", id: "1900-an · Periskop" },
      title: { en: "Steel Diving Subs", id: "Kapal Selam Baja" },
      caption: { en: "Special periscope mirrors peeked safely above the splashing waves.", id: "Cermin periskop membantu kapten mengintip di atas ombak!" },
      artKind: "periscope-sub",
      color: "#334155",
    },
    {
      id: "sonar-sub",
      eraBadge: { en: "1950s · Sonar", id: "1950-an · Sonar" },
      title: { en: "Sound-Wave Navigators", id: "Navigasi Sonar" },
      caption: { en: "Listens to underwater echoes just like a clever dolphin!", id: "Mendengarkan pantulan suara di laut gelap mirip lumba-lumba!" },
      artKind: "periscope-sub",
      color: "#0284c7",
    },
    {
      id: "deep-sub",
      eraBadge: { en: "Today · Deep Sea", id: "Kini · Laut Dalam" },
      title: { en: "Ocean Science Explorers", id: "Penjelajah Samudra" },
      caption: { en: "Lights up glowing jellyfish and coral castles miles beneath the waves!", id: "Menyorot ubur-ubur bercahaya di kedalaman samudra gelap!" },
      artKind: "deep-research-sub",
      color: "#0d9488",
    },
  ],
  "hot-air-balloon": [
    {
      id: "montgolfier",
      eraBadge: { en: "1783 · Paris", id: "1783 · Paris" },
      title: { en: "First Floating Balloon", id: "Balon Udara Pertama" },
      caption: { en: "Lifted humans gently into the sky over a century before airplanes!", id: "Membawa manusia terbang lebih dari seabad sebelum pesawat!" },
      artKind: "montgolfier-1783",
      color: "#e11d48",
    },
    {
      id: "explorer-balloon",
      eraBadge: { en: "1800s · Sky Maps", id: "1800-an · Peta Langit" },
      title: { en: "Weather Explorers", id: "Pengamat Cuaca" },
      caption: { en: "Carried brave scientists to feel clouds and measure mountain winds.", id: "Membawa ilmuwan merasakan awan dan mengukur angin tinggi." },
      artKind: "montgolfier-1783",
      color: "#f59e0b",
    },
    {
      id: "propane-burner",
      eraBadge: { en: "1960s · Burner", id: "1960-an · Pembakar" },
      title: { en: "Ripstop Nylon & Flame", id: "Nilon Ringan & Api" },
      caption: { en: "Strong colorful cloth and propane burners made flight super safe.", id: "Kain warna-warni tahan panas membuat penerbangan jadi aman." },
      artKind: "montgolfier-1783",
      color: "#0ea5e9",
    },
    {
      id: "festival-balloon",
      eraBadge: { en: "Today · Joy", id: "Kini · Festival" },
      title: { en: "Rainbow Sky Festivals", id: "Festival Balon Pelangi" },
      caption: { en: "Hundreds of smiling balloons paint sunrise skies around the world!", id: "Ratusan balon warna-warni menghiasi langit pagi di seluruh dunia!" },
      artKind: "montgolfier-1783",
      color: "#7c3aed",
    },
  ],
  "propeller-plane": [
    {
      id: "wright-1903",
      eraBadge: { en: "1903 · 12 sec", id: "1903 · 12 dtk" },
      title: { en: "Wright Brothers Flyer", id: "Pesawat Pertama Wright" },
      caption: { en: "Wood and fabric wings flew 37 meters—the start of all airplanes!", id: "Sayap kayu dan kain terbang 37 meter—awal semua pesawat!" },
      artKind: "wright-1903",
      color: "#b45309",
    },
    {
      id: "biplane",
      eraBadge: { en: "1920s · Double Wing", id: "1920-an · Dua Sayap" },
      title: { en: "Mail Biplanes", id: "Pesawat Pos Dua Sayap" },
      caption: { en: "Carried letters over snowy mountains with brave smiling pilots.", id: "Mengantar surat melintasi pegunungan tinggi dengan penuh semangat." },
      artKind: "wright-1903",
      color: "#ea580c",
    },
    {
      id: "prop-liner",
      eraBadge: { en: "1940s · Metal", id: "1940-an · Logam" },
      title: { en: "Shiny Metal Planes", id: "Pesawat Logam Baling-baling" },
      caption: { en: "Cozy cabins helped families cross whole countries by air.", id: "Kabin nyaman membawa penumpang melintasi negara demi negara." },
      artKind: "turboprop-atr",
      color: "#0284c7",
    },
    {
      id: "turboprop-today",
      eraBadge: { en: "Today · Islands", id: "Kini · Antar Pulau" },
      title: { en: "Island-Hopping ATR", id: "Turboprop Modern" },
      caption: { en: "Hops effortlessly between sunny tropical islands using short runways!", id: "Terbang hemat energi menghubungkan pulau-pulau di Indonesia!" },
      artKind: "turboprop-atr",
      color: "#0ea5e9",
    },
  ],
  helicopter: [
    {
      id: "bamboo-top",
      eraBadge: { en: "Ancient · Toy", id: "Kuno · Mainan" },
      title: { en: "Spinning Bamboo Toy", id: "Baling-baling Bambu" },
      caption: { en: "Kids noticed spinning blades can fly straight up like little birds!", id: "Anak-anak menemukan bilah berputar bisa terbang lurus ke atas!" },
      artKind: "wright-1903",
      color: "#d97706",
    },
    {
      id: "vs-300",
      eraBadge: { en: "1939 · First", id: "1939 · Pertama" },
      title: { en: "Sikorsky VS-300", id: "Helikopter Pertama" },
      caption: { en: "Added a tiny tail rotor so the body stopped spinning in circles!", id: "Menambahkan rotor ekor kecil agar badan helikopter tetap lurus!" },
      artKind: "turboprop-atr",
      color: "#0284c7",
    },
    {
      id: "rescue-heli",
      eraBadge: { en: "1960s · Rescue", id: "1960-an · Penyelamat" },
      title: { en: "Sky Heroes", id: "Pahlawan Penyelamat" },
      caption: { en: "Lands right on rooftops, mountains, and boats to help people fast.", id: "Mendarat di gunung, atap gedung, dan kapal untuk menolong warga." },
      artKind: "modern-jet",
      color: "#e11d48",
    },
    {
      id: "mars-heli",
      eraBadge: { en: "Today · Even Mars!", id: "Kini · Hingga Mars!" },
      title: { en: "Ingenuity on Mars", id: "Helikopter di Mars" },
      caption: { en: "A tiny solar helicopter even flew on the Red Planet!", id: "Helikopter mini bertenaga surya bahkan berhasil terbang di Mars!" },
      artKind: "perseverance-2021",
      color: "#7c3aed",
    },
  ],
  "jet-airliner": [
    {
      id: "wright-start",
      eraBadge: { en: "1903 · Start", id: "1903 · Awal" },
      title: { en: "First Tiny Flight", id: "Penerbangan Pertama" },
      caption: { en: "Shorter than one wing of today's giant jumbo jet!", id: "Jaraknya lebih pendek dari satu sayap pesawat jet raksasa masa kini!" },
      artKind: "wright-1903",
      color: "#b45309",
    },
    {
      id: "prop-era",
      eraBadge: { en: "1930s · Props", id: "1930-an · Baling-baling" },
      title: { en: "Golden Propeller Age", id: "Era Pesawat Baling-baling" },
      caption: { en: "Crossing an ocean took several bumpy stops along the way.", id: "Menyeberangi samudra masih membutuhkan banyak singgah!" },
      artKind: "turboprop-atr",
      color: "#0ea5e9",
    },
    {
      id: "first-jet",
      eraBadge: { en: "1958 · Jet Age", id: "1958 · Era Jet" },
      title: { en: "Smooth Jet Engines", id: "Pesawat Jet Pertama" },
      caption: { en: "Zoomed smoothly above stormy clouds twice as fast as before!", id: "Terbang tinggi di atas awan badai dua kali lebih cepat!" },
      artKind: "modern-jet",
      color: "#2563eb",
    },
    {
      id: "dream-jet",
      eraBadge: { en: "Today · Eco Wing", id: "Kini · Hemat Bahan" },
      title: { en: "Quiet Twin-Turbofans", id: "Pesawat Jet Modern" },
      caption: { en: "Curved winglets sip less fuel while carrying hundreds of explorers.", id: "Ujung sayap melengkung menghemat bahan bakar di angkasa biru." },
      artKind: "modern-jet",
      color: "#5b46e8",
    },
  ],
  "space-shuttle": [
    {
      id: "capsule",
      eraBadge: { en: "1960s · Capsule", id: "1960-an · Kapsul" },
      title: { en: "Splashdown Capsules", id: "Kapsul Parasut" },
      caption: { en: "One-time spacecraft parachuted gently into the blue ocean.", id: "Wahana sekali pakai yang turun memakai parasut ke samudra." },
      artKind: "sputnik-rocket",
      color: "#3b6ef5",
    },
    {
      id: "shuttle-idea",
      eraBadge: { en: "1981 · First Flight", id: "1981 · Perdana" },
      title: { en: "Winged Spaceplane", id: "Pesawat Ulang-Alik" },
      caption: { en: "Blasted up like a rocket and glided home onto a runway!", id: "Meluncur bak roket lalu mendarat mulus di landasan bak pesawat!" },
      artKind: "shuttle-launch",
      color: "#e11d48",
    },
    {
      id: "hubble-builder",
      eraBadge: { en: "1990s · Builder", id: "1990-an · Pembangun" },
      title: { en: "Telescope & Station Hero", id: "Pembangun Antariksa" },
      caption: { en: "Carried the Hubble Telescope and helped build our Space Station!", id: "Membawa teleskop Hubble dan merakit Stasiun Luar Angkasa!" },
      artKind: "shuttle-launch",
      color: "#7c3aed",
    },
    {
      id: "next-spaceplane",
      eraBadge: { en: "Today · Reusable", id: "Kini · Masa Depan" },
      title: { en: "Next-Gen Spacecraft", id: "Wahana Masa Depan" },
      caption: { en: "Inspires new reusable rockets and winged orbiters today.", id: "Menginspirasi roket dan pesawat antariksa modern masa kini." },
      artKind: "reusable-rocket",
      color: "#0284c7",
    },
  ],
  "space-station": [
    {
      id: "tiny-orbiter",
      eraBadge: { en: "1971 · First", id: "1971 · Pertama" },
      title: { en: "First Tiny Space Home", id: "Stasiun Mini Pertama" },
      caption: { en: "Proved astronauts can safely live and float in orbit for weeks!", id: "Membuktikan astronaut bisa tinggal dan melayang aman di orbit!" },
      artKind: "sputnik-rocket",
      color: "#3b6ef5",
    },
    {
      id: "mir-era",
      eraBadge: { en: "1986 · Rooms", id: "1986 · Modular" },
      title: { en: "Snap-Together Modules", id: "Ruangan Bersambung" },
      caption: { en: "Connected multiple space rooms together like glowing train cars.", id: "Menyambung beberapa ruangan antariksa layaknya gerbong!" },
      artKind: "iss-orbit",
      color: "#0284c7",
    },
    {
      id: "iss-1998",
      eraBadge: { en: "1998 · Teamwork", id: "1998 · Kerja Sama" },
      title: { en: "Building the ISS", id: "Merakit ISS" },
      caption: { en: "Nations teamed up to build a football-field science lab in the sky!", id: "Berbagai negara bersatu membangun lab sains raksasa di angkasa!" },
      artKind: "iss-orbit",
      color: "#7c3aed",
    },
    {
      id: "iss-today",
      eraBadge: { en: "Today · Living Lab", id: "Kini · Lab Hidup" },
      title: { en: "16 Sunrises Every Day", id: "16 Matahari Terbit" },
      caption: { en: "Golden solar wings power research helping Earth and future Moon trips!", id: "Sayap surya emas menyalakan riset untuk Bumi dan perjalanan Bulan!" },
      artKind: "iss-orbit",
      color: "#d97706",
    },
  ],
  "mars-rover": [
    {
      id: "sojourner",
      eraBadge: { en: "1997 · Tiny", id: "1997 · Mungil" },
      title: { en: "Sojourner (Microwave Size!)", id: "Sojourner Mungil" },
      caption: { en: "First cute robot car to roll across Mars's dusty red rocks!", id: "Mobil robot mungil pertama yang berkeliling di batu merah Mars!" },
      artKind: "sojourner-1997",
      color: "#ea580c",
    },
    {
      id: "spirit-opp",
      eraBadge: { en: "2004 · Twins", id: "2004 · Kembar" },
      title: { en: "Spirit & Opportunity", id: "Robot Kembar Mars" },
      caption: { en: "Explored for years and found shiny clues of ancient Martian water.", id: "Menjelajah bertahun-tahun dan menemukan jejak air kuno di Mars." },
      artKind: "sojourner-1997",
      color: "#d97706",
    },
    {
      id: "curiosity",
      eraBadge: { en: "2012 · Lab", id: "2012 · Laboratorium" },
      title: { en: "Curiosity Science Truck", id: "Robot Curiosity" },
      caption: { en: "As big as a family car, carrying a chemistry lab on its back!", id: "Sebesar mobil keluarga dengan laboratorium sains di punggungnya!" },
      artKind: "perseverance-2021",
      color: "#dc2626",
    },
    {
      id: "perseverance",
      eraBadge: { en: "2021 · Today", id: "2021 · Kini" },
      title: { en: "Perseverance & Scout", id: "Perseverance Modern" },
      caption: { en: "Collects tiny rock tubes and even launched the first Mars helicopter!", id: "Mengumpulkan sampel batu dan membawa helikopter kecil pertama di Mars!" },
      artKind: "perseverance-2021",
      color: "#7c3aed",
    },
  ],
};

function natureStoryStages(specimen: SpecimenRow, lang: StoryLang): EvolutionStoryData {
  const name = specimen.name;
  const pick = (en: string, id: string) => (lang === "id" ? id : en);

  if (specimen.realmSlug === "planets") {
    return {
      kind: "story",
      heading: pick("Cosmic Storybook", "Kisah Tata Surya"),
      subtitle: pick("Follow the journey from swirling stardust to amazing worlds!", "Ikuti kisahnya dari debu bintang hingga menjadi planet menakjubkan!"),
      stages: [
        { id: "s1", eraBadge: pick("Step 1", "Tahap 1"), title: pick("Starlight Cloud", "Awan Debu Bintang"), caption: pick("Billions of years ago, dust and gas spun into a bright golden swirl.", "Miliaran tahun lalu, debu dan gas berputar membentuk bola cahaya."), artKind: "story-nebula", color: "#4f46e5" },
        { id: "s2", eraBadge: pick("Step 2", "Tahap 2"), title: pick("Orbit Dance", "Tarian Mengorbit"), caption: pick("Every planet dances steadily around our warm smiling Sun.", "Setiap planet menari teratur mengelilingi Matahari yang hangat."), artKind: "story-orbit", color: "#3b6ef5" },
        { id: "s3", eraBadge: pick("Step 3", "Tahap 3"), title: pick("Unique Weather", "Wajah & Cuaca Unik"), caption: pick("Some worlds wear icy rings, giant storms, or sparkling blue oceans!", "Ada yang memakai cincin es, badai raksasa, atau lautan biru!"), artKind: "story-planet-face", color: specimen.accentColor },
        { id: "s4", eraBadge: pick("Step 4", "Tahap 4"), title: pick("Space Explorers", "Teleskop & Robot"), caption: pick("Curious humans send telescopes and brave probes to say hello!", "Teleskop dan wahana antariksa dikirim untuk memotret rahasianya!"), artKind: "saturn-v-1969", color: "#0ea5e9" },
      ],
    };
  }

  if (specimen.realmSlug === "astrology") {
    return {
      kind: "story",
      heading: pick("Sky Map Storybook", "Kisah Rasi Bintang"),
      subtitle: pick("Connect the glowing stars like a giant picture in the night sky!", "Hubungkan bintang berkilau seperti gambar raksasa di langit malam!"),
      stages: [
        { id: "s1", eraBadge: pick("Step 1", "Tahap 1"), title: pick("Night Falls", "Malam Tiba"), caption: pick("When the Sun sleeps, thousands of twinkling stars wake up!", "Saat Matahari terbenam, ribuan bintang berkelap-kelip menyapa!"), artKind: "story-stars", color: "#4f46e5" },
        { id: "s2", eraBadge: pick("Step 2", "Tahap 2"), title: pick("Connect the Dots", "Hubungkan Titik"), caption: pick("Ancient storytellers drew shapes of lions, hunters, and waves.", "Penjelajah zaman dulu menggambar bentuk singa, kapal, dan ikan."), artKind: "story-constellation", color: "#7c4dff" },
        { id: "s3", eraBadge: pick("Step 3", "Tahap 3"), title: pick("Sailor Compass", "Kompas Pelaut"), caption: pick("Star patterns helped ships find their way home across dark seas.", "Rasi bintang membantu pelaut menemukan arah pulang di malam hari."), artKind: "pinisi-schooner", color: "#0284c7" },
        { id: "s4", eraBadge: pick("Step 4", "Tahap 4"), title: pick("Stargaze Today", "Intip dengan Teleskop"), caption: pick("Look up on clear nights to spot shining star families with your eyes!", "Lihat langit cerah malam ini untuk menemukan rasi bintang favoritmu!"), artKind: "story-telescope", color: "#d97706" },
      ],
    };
  }

  if (specimen.realmSlug === "fruits" || specimen.realmSlug === "plants") {
    return {
      kind: "story",
      heading: pick("Growing Wonder Story", "Kisah Tumbuhnya Tanaman"),
      subtitle: pick("See how sunlight, water, and tiny bees create green magic!", "Lihat bagaimana matahari, air, dan lebah membuat keajaiban hijau!"),
      stages: [
        { id: "s1", eraBadge: pick("Step 1", "Tahap 1"), title: pick("Tiny Seed", "Biji Mungil"), caption: pick("A sleepy baby plant rests safely inside a cozy seed coat.", "Calon tanaman kecil tidur nyenyak di dalam kulit biji."), artKind: "story-seed", color: "#d98a12" },
        { id: "s2", eraBadge: pick("Step 2", "Tahap 2"), title: pick("Sun & Rain", "Matahari & Air"), caption: pick("Warm sunshine and rain wake up roots to drink and leaves to stretch!", "Sinar matahari dan hujan membangunkan akar dan daun hijau."), artKind: "story-sprout", color: "#1f9d63" },
        { id: "s3", eraBadge: pick("Step 3", "Tahap 3"), title: pick("Happy Bees", "Lebah Penolong"), caption: pick("Colorful flowers invite bees to spread golden pollen dust.", "Bunga cerah memanggil lebah untuk menebarkan serbuk sari."), artKind: "story-bee-flower", color: "#f59e0b" },
        { id: "s4", eraBadge: pick("Step 4", "Tahap 4"), title: pick("Sweet Harvest", "Buah & Biji Baru"), caption: pick("Sweet fruit protects brand-new seeds to keep the green story going!", "Buah segar menjaga biji baru agar cerita hijau terus berlanjut!"), artKind: "story-fruit", color: specimen.accentColor },
      ],
    };
  }

  if (specimen.realmSlug === "sea-animals" || specimen.realmSlug === "sea-life") {
    return {
      kind: "story",
      heading: pick("Ocean Adventure Story", "Kisah Dunia Bawah Laut"),
      subtitle: pick("Dive gently through sunlit waves into a sparkling underwater home!", "Menyelam lembut menembus ombak menuju rumah bawah laut yang ceria!"),
      stages: [
        { id: "s1", eraBadge: pick("Step 1", "Tahap 1"), title: pick("Sunlit Surface", "Cahaya Permukaan"), caption: pick("Warm sunbeams dance downward like golden curtains in blue water.", "Sinar matahari menari turun seperti tirai emas di air biru."), artKind: "story-ocean-sun", color: "#0ea5e9" },
        { id: "s2", eraBadge: pick("Step 2", "Tahap 2"), title: pick("Coral Home", "Rumah Terumbu Karang"), caption: pick("Colorful reefs shelter tiny fish, crabs, and swaying sea gardens.", "Terumbu karang melindungi ikan kecil dan taman laut warna-warni."), artKind: "story-coral", color: "#0d9488" },
        { id: "s3", eraBadge: pick("Step 3", "Tahap 3"), title: pick("Super Swimmer", "Jagoan Berenang"), caption: pick(`Look how ${name}'s shape glides smoothly without getting tired!`, "Bentuk tubuhnya yang ramping membuatnya meluncur lincah di laut!"), artKind: "story-whale", color: "#0284c7" },
        { id: "s4", eraBadge: pick("Step 4", "Tahap 4"), title: pick("Keep Seas Clean", "Jaga Laut Bersih"), caption: pick("Throwing trash in bins keeps ocean friends happy and healthy!", "Membuang sampah di tempatnya menjaga teman laut tetap sehat!"), artKind: "story-heart-earth", color: "#16a34a" },
      ],
    };
  }

  if (specimen.realmSlug === "night-animals" || specimen.realmSlug === "night-life") {
    return {
      kind: "story",
      heading: pick("Moonlight Secret Story", "Kisah Ajaib Dunia Malam"),
      subtitle: pick("Discover how nocturnal friends see, listen, and glow in the dark!", "Temukan cara teman malam melihat, mendengar, dan bercahaya di gelap!"),
      stages: [
        { id: "s1", eraBadge: pick("Step 1", "Tahap 1"), title: pick("Moon Rises", "Bulan Muncul"), caption: pick("When bedtime arrives for us, the quiet night world wakes up!", "Saat waktunya kita tidur, dunia malam yang tenang mulai bangun!"), artKind: "story-moon", color: "#4f46e5" },
        { id: "s2", eraBadge: pick("Step 2", "Tahap 2"), title: pick("Night Superpower", "Kekuatan Super Malam"), caption: pick("Big eyes, radar ears, or tiny natural lanterns light up the dark!", "Mata besar, telinga radar, atau cahaya alami menembus gelap!"), artKind: "story-glow", color: "#0f766e" },
        { id: "s3", eraBadge: pick("Step 3", "Tahap 3"), title: pick("Silent Move", "Langkah Senyap"), caption: pick("Soft wings and padded paws move like a gentle whisper.", "Sayap lembut dan kaki empuk bergerak sepelan bisikan angin."), artKind: "story-stars", color: "#6366f1" },
        { id: "s4", eraBadge: pick("Step 4", "Tahap 4"), title: pick("Balanced Nature", "Alam Seimbang"), caption: pick("Night helpers keep forests healthy and sparkling with fireflies!", "Teman malam menjaga hutan tetap sehat dan penuh kunang-kunang!"), artKind: "story-heart-earth", color: "#10b981" },
      ],
    };
  }

  return {
    kind: "story",
    heading: pick("Wildlife Wonder Story", "Kisah Sahabat Satwa"),
    subtitle: pick("See how amazing animals live, eat, and help our Earth!", "Lihat bagaimana hewan hebat hidup, makan, dan menjaga Bumi!"),
    stages: [
      { id: "s1", eraBadge: pick("Step 1", "Tahap 1"), title: pick("Cozy Home", "Rumah Alam"), caption: pick("Forests, grasslands, and rivers give every creature a comfy home.", "Hutan, padang rumput, dan sungai jadi rumah nyaman bagi satwa."), artKind: "story-sprout", color: "#1f9d63" },
      { id: "s2", eraBadge: pick("Step 2", "Tahap 2"), title: pick("Special Body", "Tubuh Istimewa"), caption: pick("Strong legs, clever paws, or bright feathers help them explore!", "Kaki kuat, cakar pintar, atau bulu indah membantu mereka hidup!"), artKind: "story-paw", color: specimen.accentColor },
      { id: "s3", eraBadge: pick("Step 3", "Tahap 3"), title: pick("Nature's Helper", "Penolong Alam"), caption: pick("Every animal spreads seeds, guards trees, or keeps balance.", "Setiap hewan ikut menebar biji dan menjaga keseimbangan alam."), artKind: "story-bee-flower", color: "#f59e0b" },
      { id: "s4", eraBadge: pick("Step 4", "Tahap 4"), title: pick("Protect Friends", "Sayangi Satwa"), caption: pick("Kind humans protect wild forests so baby animals grow safely!", "Kita bisa menjaga hutan agar bayi-bayi satwa tumbuh aman!"), artKind: "story-heart-earth", color: "#e11d48" },
    ],
  };
}

export function getEvolutionOrStoryStages(specimen: SpecimenRow, lang: StoryLang): EvolutionStoryData {
  const vehicleStages = VEHICLE_EVOLUTION[specimen.slug];
  if (vehicleStages) {
    return {
      kind: "evolution",
      heading:
        lang === "id"
          ? `Perjalanan Sejarah ${specimen.name}`
          : `How the ${specimen.name} Evolved`,
      subtitle:
        lang === "id"
          ? "Dari penemuan pertama di masa lalu hingga teknologi hebat hari ini!"
          : "From the very first invention long ago to the amazing machine today!",
      stages: vehicleStages.map((s) => ({
        id: s.id,
        eraBadge: s.eraBadge[lang],
        title: s.title[lang],
        caption: s.caption[lang],
        artKind: s.artKind,
        color: s.color,
        variant3d: s.variant3d,
      })),
    };
  }
  return natureStoryStages(specimen, lang);
}
