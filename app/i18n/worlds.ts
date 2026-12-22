import { ANIMAL_NAMES_ID, PLACE_ID } from "@/db/animals/specimens";
export type WorldLang = "en" | "id";

export function resolveWorldLang(code: string): WorldLang {
  return code === "id" ? "id" : "en";
}

export const WORLD_UI = {
  en: {
    metaTitle: "Window of the World — Interactive 3D Natural Science & Cosmos Atlas",
    metaDescription:
      "Explore human anatomy, staple seeds, plants, planets, constellations, land wildlife, ocean life, and nocturnal ecosystems in interactive 3D.",
    tagline: "Interactive 3D Natural Science & Cosmos Atlas",
    searchPlaceholder: "Search worlds or specimens (Heart, Cotton, Saturn, Whale, Owl…)",
    dbConnected: "PostgreSQL Connected",
    dbFallback: "Local Catalog",
    eyebrow: "Choose a World to Explore in 3D",
    heroTitle: "Curious about anything? Look closer.",
    heroDesc:
      "Start from human organs and staple crop seeds, or step into botany, planets, zodiac constellations, land wildlife, ocean ecosystems, and nocturnal life.",
    statWorlds: "3D Worlds",
    statSpecimens: "Specimens",
    statLanguages: "Languages",
    specimensUnit: "specimens",
    enterAtlas: "Enter 3D Atlas",
    browseList: "List",
    allGroups: "All",
    directorySearchPlaceholder: "Filter by name, Latin name, or group…",
    noResults: "No matching specimens found.",
    close: "Close",
    // WorldRealmExplorer
    allWorlds: "All Worlds",
    explore: "Explore",
    lesson: "Lesson",
    library: "Library",
    notes: "Notes",
    realmSearchPlaceholder: "Search",
    libraryHeading: "Library",
    allSubGroups: "All categories",
    viewAll: "View all",
    storedInDb: "Stored in PostgreSQL",
    keyFacts: "Key Facts",
    scienceInsight: "Science Insight",
    didYouKnow: "Did you know?",
    viewLesson: "View Lesson",
    structureQuiz: "Structure Quiz",
    studyNotes: "Study Notes",
    allInRealm: "All in",
    traitPrefix: "Trait",
    inspectInLesson: "Inspect in Lesson",
    continueExploring: "Continue Exploring",
    all11Worlds: "All 11 Worlds",
    all11WorldsDesc:
      "Jump back to the Window of the World hub to switch between Anatomy, Seeds, Plants, Planets, Ocean, and Night Life.",
    openWorldHub: "Open World Hub",
    interactiveStructures: "Interactive 3D Structures",
    deepDive: "Deep Dive",
    returnTo3d: "Return to 3D Viewer",
    continueBtn: "Continue Exploring",
    doneBtn: "Done",
    saving: "Saving...",
    savedToDb: "Saved to PostgreSQL",
    savedLocally: "Saved locally",
    notesPlaceholder: "Write your study notes for",
    gallerySuffix: "Directory",
    lessonSuffix: "Lesson",
    notesSuffix: "Notes",
    seedsAndCrops: "Seeds & Crops",
    // RealmThreeViewer
    rotate: "Rotate",
    zoom: "Zoom",
    mesh: "Mesh",
    reset: "Reset",
    tip: "Tip",
    tipDrag: "Drag to rotate",
    tipScroll: "Scroll to zoom",
    tipClick: "Click a dot to inspect",
    autoRotate: "Auto rotate",
    caption: "3D Interactive Specimen · Click a dot to explore",
    findStructure: "Find structure",
    quizHint: "Click the matching dot on the 3D specimen",
    correct: "Correct!",
    notQuite: "Not quite",
    pickedPrefix: "You picked",
    targetPrefix: "target",
    quizComplete: "Quiz Complete",
    quizScoreOf: "out of",
    quizScorePrefix: "You scored",
    tryAgain: "Try again",
    exitQuiz: "Exit quiz",
    closeCallout: "Close callout",
  },
  id: {
    metaTitle: "Window of the World — Atlas Sains Alam & Kosmos 3D Interaktif",
    metaDescription:
      "Jelajahi anatomi manusia, benih tanaman pangan, botani, planet, rasi bintang, satwa darat, ekosistem laut, dan kehidupan malam dalam 3D interaktif.",
    tagline: "Atlas Sains Alam & Kosmos 3D Interaktif",
    searchPlaceholder: "Cari dunia atau spesimen (Jantung, Kapas, Saturnus, Paus, Burung Hantu…)",
    dbConnected: "PostgreSQL Terhubung",
    dbFallback: "Katalog Lokal",
    eyebrow: "Pilih Dunia untuk Dijelajahi dalam 3D",
    heroTitle: "Penasaran? Ayo lihat lebih dekat.",
    heroDesc:
      "Mulai dari organ manusia dan benih pangan utama, atau jelajahi botani, planet, rasi zodiak, satwa darat, ekosistem laut, hingga kehidupan malam.",
    statWorlds: "Dunia 3D",
    statSpecimens: "Spesimen",
    statLanguages: "Bahasa",
    specimensUnit: "spesimen",
    enterAtlas: "Masuk Atlas 3D",
    browseList: "Daftar",
    allGroups: "Semua",
    directorySearchPlaceholder: "Cari nama, nama ilmiah, atau kelompok…",
    noResults: "Tidak ada spesimen yang cocok.",
    close: "Tutup",
    // WorldRealmExplorer
    allWorlds: "Semua Dunia",
    explore: "Jelajahi",
    lesson: "Pelajaran",
    library: "Pustaka",
    notes: "Catatan",
    realmSearchPlaceholder: "Cari",
    libraryHeading: "Pustaka",
    allSubGroups: "Semua kategori",
    viewAll: "Lihat semua",
    storedInDb: "Tersimpan di PostgreSQL",
    keyFacts: "Fakta Utama",
    scienceInsight: "Wawasan Sains",
    didYouKnow: "Tahukah kamu?",
    viewLesson: "Lihat Pelajaran",
    structureQuiz: "Kuis Struktur",
    studyNotes: "Catatan Belajar",
    allInRealm: "Semua di",
    traitPrefix: "Ciri",
    inspectInLesson: "Pelajari Detail",
    continueExploring: "Terus Menjelajah",
    all11Worlds: "Semua 11 Dunia",
    all11WorldsDesc:
      "Kembali ke beranda Window of the World untuk berpindah antara Anatomi, Benih, Tumbuhan, Planet, Laut, dan Kehidupan Malam.",
    openWorldHub: "Buka Beranda Dunia",
    interactiveStructures: "Struktur 3D Interaktif",
    deepDive: "Kajian Mendalam",
    returnTo3d: "Kembali ke Penampil 3D",
    continueBtn: "Lanjutkan Menjelajah",
    doneBtn: "Selesai",
    saving: "Menyimpan...",
    savedToDb: "Tersimpan di PostgreSQL",
    savedLocally: "Tersimpan secara lokal",
    notesPlaceholder: "Tulis catatan belajar Anda untuk",
    gallerySuffix: "Daftar Lengkap",
    lessonSuffix: "Pelajaran",
    notesSuffix: "Catatan",
    seedsAndCrops: "Benih & Tanaman",
    // RealmThreeViewer
    rotate: "Putar",
    zoom: "Perbesar",
    mesh: "Rangka",
    reset: "Atur Ulang",
    tip: "Tips",
    tipDrag: "Seret untuk memutar",
    tipScroll: "Gulir untuk memperbesar",
    tipClick: "Ketuk titik untuk melihat penjelasan",
    autoRotate: "Putar otomatis",
    caption: "Spesimen 3D Interaktif · Klik titik untuk menjelajah",
    findStructure: "Temukan struktur",
    quizHint: "Klik titik yang sesuai pada model 3D",
    correct: "Benar!",
    notQuite: "Belum tepat",
    pickedPrefix: "Pilihan Anda",
    targetPrefix: "target",
    quizComplete: "Kuis Selesai",
    quizScoreOf: "dari",
    quizScorePrefix: "Skor Anda",
    tryAgain: "Coba lagi",
    exitQuiz: "Keluar kuis",
    closeCallout: "Tutup info",
  },
} as const;

export const GROUP_LABELS: Record<string, { en: string; id: string }> = {
  "All Worlds": { en: "All Worlds", id: "Semua Dunia" },
  "Human & Botany": { en: "Human & Botany", id: "Manusia & Botani" },
  Cosmos: { en: "Cosmos", id: "Kosmos" },
  "Land & Wildlife": { en: "Land & Wildlife", id: "Darat & Satwa" },
  Ocean: { en: "Ocean", id: "Samudra" },
  Nocturnal: { en: "Nocturnal", id: "Nokturnal" },
};

export const REALM_ID: Record<string, { title: string; subtitle: string; description: string }> = {
  anatomy: {
    title: "Anatomi Manusia",
    subtitle: "9 Organ 3D Berdetail Tinggi",
    description:
      "Amati jantung, otak, paru-paru, hati, ginjal, mata, usus, pankreas, dan kulit dengan potongan melintang serta kuis struktur interaktif.",
  },
  seeds: {
    title: "Benih & Sains Tanaman",
    subtitle: "8 Tanaman Pangan · 24 Tampilan 3D",
    description:
      "Pelajari jagung, gandum, padi, kacang merah, bunga matahari, kacang kapri, kedelai, dan kapas dari biji utuh hingga berkecambah.",
  },
  plants: {
    title: "Tumbuhan & Botani",
    subtitle: "9 Struktur & Divisi Botani",
    description:
      "Telaah penampang daun, bunga angiosperma, sel tumbuhan, akar pembuluh, batang berkayu, pakis, pinus, lumut, dan kantong semar/venus.",
  },
  planets: {
    title: "Planet & Tata Surya",
    subtitle: "Matahari, 8 Planet & Pluto",
    description:
      "Kelilingi Matahari, Merkurius, Venus, Bumi, Mars, Jupiter, Saturnus, Uranus, Neptunus, dan Pluto lengkap dengan lapisan atmosfer dan cincin.",
  },
  astrology: {
    title: "Astrologi & Rasi Bintang",
    subtitle: "12 Zodiak & Rasi Ikonik",
    description:
      "Telusuri 12 rasi zodiak elemen Api, Tanah, Udara, dan Air beserta Orion, Biduk Besar (Ursa Major), dan Cassiopeia dalam ruang bintang 3D.",
  },
  animals: {
    title: "Hewan & Dunia Satwa",
    subtitle: "25 Keajaiban Evolusi & Bioma",
    description:
      "Bandingkan adaptasi luar biasa burung, amfibi, serangga, dan reptil—dari alap-alap kawah hingga kolibri, axolotl, dan bunglon.",
  },
  "ground-animals": {
    title: "Hewan Darat",
    subtitle: "58 Raksasa & Spesialis Daratan",
    description:
      "Pelajari gajah semak Afrika, jerapah, harimau Benggala, citah, komodo, trenggiling, kanguru merah, dan tikus tanah hidung bintang.",
  },
  "sea-animals": {
    title: "Hewan Laut",
    subtitle: "17 Perenang Samudra & Terumbu",
    description:
      "Menyelam bersama paus biru, orca, hiu putih besar, pari manta, gurita Pasifik, penyu hijau, naga laut berdaun, dan ikan pemancing.",
  },
  "sea-life": {
    title: "Kehidupan & Ekosistem Laut",
    subtitle: "8 Zona Samudra & Terumbu Karang",
    description:
      "Ungkap terumbu karang, hutan kelp, bakau pesisir, ubur-ubur bulan, spons kaca, nautilus berbilik, anemon laut, dan ventilasi hidrotermal.",
  },
  "night-animals": {
    title: "Hewan Malam",
    subtitle: "8 Pemburu & Penavigasi Malam",
    description:
      "Jelajahi burung hantu serak, kelelawar tapal kuda, tarsius Filipina, aye-aye, rubah fennec, macan dahan, sanca pohon hijau, dan ngengat bulan.",
  },
  "night-life": {
    title: "Kehidupan & Dunia Malam",
    subtitle: "7 Fenomena Bioluminesensi & Malam",
    description:
      "Saksikan teluk bercahaya, kunang-kunang serempak, jamur hantu, gua cacing pendar, bunga mekar tengah malam, dan tirai aurora kutub.",
  },
};

export const SUBGROUP_ID: Record<string, string> = {
  ...PLACE_ID,
  Cardiovascular: "Kardiovaskular",
  "Nervous System": "Sistem Saraf",
  "Respiratory System": "Sistem Pernapasan",
  "Digestive System": "Sistem Pencernaan",
  "Urinary System": "Sistem Kemih",
  "Sensory System": "Sistem Indra",
  "Endocrine System": "Sistem Endokrin",
  "Integumentary System": "Sistem Integumen",
  Monocot: "Monokotil",
  Dicot: "Dikotil",
  "Photosynthetic & Floral": "Fotosintesis & Bunga",
  "Vascular Axes": "Jaringan Pembuluh",
  "Cellular Botany": "Botani Seluler",
  "Plant Divisions": "Divisi Tumbuhan",
  "Specialized Flora": "Flora Khusus",
  "Host Star": "Bintang Induk",
  "Terrestrial Planets": "Planet Berbatu",
  "Gas Giants": "Raksasa Gas",
  "Ice Giants": "Raksasa Es",
  "Kuiper Belt & Dwarf": "Sabuk Kuiper & Kerdil",
  "Fire Signs": "Zodiak Api",
  "Earth Signs": "Zodiak Tanah",
  "Air Signs": "Zodiak Udara",
  "Water Signs": "Zodiak Air",
  "Iconic Constellations": "Rasi Bintang Ikonik",
  "Birds (Aves)": "Burung (Aves)",
  Amphibians: "Amfibi",
  Insects: "Serangga",
  Reptiles: "Reptil",
  "Savanna Megafauna": "Megafauna Sabana",
  "Apex Land Predators": "Predator Puncak Darat",
  "Armored & Scaled": "Berzirah & Bersisik",
  "Marsupials & Burrowers": "Marsupial & Penggali",
  "Marine Mammals": "Mamalia Laut",
  "Sharks & Rays": "Hiu & Pari",
  "Cephalopods & Reptiles": "Sefalopoda & Reptil",
  "Reef & Deep Specialists": "Spesialis Terumbu & Laut Dalam",
  "Sunlit Zone (0–200 m)": "Zona Terang (0–200 m)",
  "Twilight Zone (200–1,000 m)": "Zona Senja (200–1.000 m)",
  "Abyssal Zone (2,000+ m)": "Zona Abisal (2.000+ m)",
  "Acoustic & Echolocation": "Akustik & Ekolokasi",
  "Extreme Low-Light Vision": "Penglihatan Malam Ekstrem",
  "Desert & Silent Stalkers": "Gurun & Pemburu Senyap",
  "Infrared & Pheromone": "Inframerah & Feromon",
  Bioluminescence: "Bioluminesensi",
  "Night-Blooming Flora": "Flora Mekar Malam",
  "Night Sky Phenomenon": "Fenomena Langit Malam",
};

export const SPECIMEN_ID: Record<string, { name: string; subtitle?: string }> = {
  ...ANIMAL_NAMES_ID,
  // Anatomy
  heart: { name: "Jantung", subtitle: "Kardiovaskular" },
  brain: { name: "Otak", subtitle: "Sistem Saraf" },
  lungs: { name: "Paru-Paru", subtitle: "Sistem Pernapasan" },
  liver: { name: "Hati", subtitle: "Sistem Pencernaan" },
  kidneys: { name: "Ginjal", subtitle: "Sistem Kemih" },
  eyeball: { name: "Mata", subtitle: "Sistem Indra" },
  intestine: { name: "Usus", subtitle: "Sistem Pencernaan" },
  pancreas: { name: "Pankreas", subtitle: "Sistem Endokrin" },
  skin: { name: "Kulit", subtitle: "Sistem Integumen" },
  // Seeds
  maize: { name: "Jagung", subtitle: "Monokotil · Poaceae" },
  wheat: { name: "Gandum", subtitle: "Monokotil · Poaceae" },
  rice: { name: "Padi", subtitle: "Monokotil · Poaceae" },
  bean: { name: "Kacang Merah", subtitle: "Dikotil · Fabaceae" },
  sunflower: { name: "Bunga Matahari", subtitle: "Dikotil · Asteraceae" },
  pea: { name: "Kacang Kapri", subtitle: "Dikotil · Fabaceae" },
  soybean: { name: "Kedelai", subtitle: "Dikotil · Fabaceae" },
  cotton: { name: "Kapas", subtitle: "Dikotil · Malvaceae" },
  // Plants
  "leaf-section": { name: "Penampang Daun", subtitle: "Pabrik gula bertenaga surya" },
  "angiosperm-flower": { name: "Bunga Angiosperma", subtitle: "Arsitektur reproduksi bunga" },
  "root-system": { name: "Sistem Akar Pembuluh", subtitle: "Jangkar penyerap di bawah tanah" },
  "woody-stem": { name: "Batang Berkayu & Lingkar Tahun", subtitle: "Catatan sejarah dalam selulosa" },
  "plant-cell": { name: "Sel Tumbuhan & Kloroplas", subtitle: "Mesin fotosintesis tingkat sel" },
  "fern-frond": { name: "Daun Pakis & Sori", subtitle: "Perintis tumbuhan berspora berpembuluh" },
  "pine-cone": { name: "Runjung Pinus & Jarum", subtitle: "Perisai biji terbuka gymnosperma" },
  "cushion-moss": { name: "Lumut Bantal & Kapsul", subtitle: "Spons air tanpa pembuluh" },
  "venus-flytrap": { name: "Perangkap Lalat Venus", subtitle: "Perangkap jepit botani penghitung" },
  // Planets
  "the-sun": { name: "Matahari", subtitle: "Jantung termonuklir Tata Surya" },
  mercury: { name: "Merkurius", subtitle: "Dunia inti besi yang gesit" },
  venus: { name: "Venus", subtitle: "Dunia efek rumah kaca ekstrem" },
  earth: { name: "Bumi", subtitle: "Planet samudra penopang kehidupan" },
  mars: { name: "Mars", subtitle: "Gurun oksida besi merah" },
  jupiter: { name: "Jupiter", subtitle: "Raja para raksasa gas" },
  saturn: { name: "Saturnus", subtitle: "Permata bercincin es" },
  uranus: { name: "Uranus", subtitle: "Raksasa es yang berputar miring" },
  neptune: { name: "Neptunus", subtitle: "Raksasa es berangin supersonik" },
  pluto: { name: "Pluto", subtitle: "Jantung glasial Sabuk Kuiper" },
  // Astrology & Constellations
  aries: { name: "Aries", subtitle: "Percikan awal zodiak musim semi" },
  leo: { name: "Leo", subtitle: "Jantung Singa Kerajaan" },
  sagittarius: { name: "Sagitarius", subtitle: "Teko bintang penunjuk pusat Galaksi" },
  taurus: { name: "Taurus", subtitle: "Hyades, Aldebaran & Pleiades" },
  virgo: { name: "Virgo", subtitle: "Spica & gugus ribuan galaksi" },
  capricornus: { name: "Capricornus", subtitle: "Mata panah langit musim gugur" },
  gemini: { name: "Gemini", subtitle: "Castor & Pollux di langit musim dingin" },
  libra: { name: "Libra", subtitle: "Satu-satunya zodiak berbentuk neraca" },
  aquarius: { name: "Aquarius", subtitle: "Bejana air langit & Nebula Heliks" },
  cancer: { name: "Cancer", subtitle: "Buaian Gugus Bintang Sarang Lebah" },
  scorpius: { name: "Scorpius", subtitle: "Sengat bintang di inti Bima Sakti" },
  pisces: { name: "Pisces", subtitle: "Dua ikan langit terikat simpul emas" },
  orion: { name: "Orion", subtitle: "Cahaya paling terang langit musim dingin" },
  "ursa-major": { name: "Ursa Major (Biduk Besar)", subtitle: "Kompas belahan langit utara" },
  cassiopeia: { name: "Cassiopeia", subtitle: "Bentuk 'W' di pita Bima Sakti utara" },
  // Animals
  "peregrine-falcon": { name: "Alap-Alap Kawah", subtitle: "Hewan tercepat di Bumi" },
  "poison-dart-frog": { name: "Katak Panah Beracun", subtitle: "Permata aposematik hutan hujan" },
  honeybee: { name: "Lebah Madu Barat", subtitle: "Penyerbuk penavigasi matahari" },
  "emperor-penguin": { name: "Penguin Kaisar", subtitle: "Penyintas musim dingin Antarktika" },
  hummingbird: { name: "Kolibri Leher Rubi", subtitle: "Permata terbang melayang angka delapan" },
  axolotl: { name: "Axolotl", subtitle: "Salamander abadi beregenerasi tinggi" },
  "monarch-butterfly": { name: "Kupu-Kupu Raja", subtitle: "Penjelajah benua empat generasi" },
  "panther-chameleon": { name: "Bunglon Macan", subtitle: "Pengubah warna kristal fotonik" },
  // Ground Animals
  "african-elephant": { name: "Gajah Semak Afrika", subtitle: "Arsitek ekosistem dengan 40.000 otot belalai" },
  "bengal-tiger": { name: "Harimau Benggala", subtitle: "Predator penyergap puncak berbelang" },
  "komodo-dragon": { name: "Komodo", subtitle: "Kadal monitor raksasa berbisa Indonesia" },
  "sunda-pangolin": { name: "Trenggiling Sunda", subtitle: "Pemakan semut berzirah sisik keratin" },
  "reticulated-giraffe": { name: "Jerapah Retikulata", subtitle: "Mamalia tertinggi bertekanan darah tinggi" },
  cheetah: { name: "Citah", subtitle: "Pelari cepat 110 km/jam bertulang belakang pegas" },
  "red-kangaroo": { name: "Kanguru Merah", subtitle: "Pelompat gurun bertendon elastis" },
  "star-nosed-mole": { name: "Tikus Tanah Hidung Bintang", subtitle: "Pencari makan tercepat di dunia" },
  // Sea Animals
  "blue-whale": { name: "Paus Biru", subtitle: "Hewan terbesar sepanjang sejarah" },
  "great-white-shark": { name: "Hiu Putih Besar", subtitle: "Pemburu pelagis pendeteksi listrik" },
  "giant-pacific-octopus": { name: "Gurita Raksasa Pasifik", subtitle: "Kecerdasan terdesentralisasi delapan lengan" },
  "manta-ray": { name: "Pari Manta Samudra", subtitle: "Peluncur anggun lautan terbuka" },
  orca: { name: "Paus Pembunuh (Orca)", subtitle: "Predator puncak berbudaya di semua samudra" },
  "green-sea-turtle": { name: "Penyu Hijau", subtitle: "Pengelana samudra bermagnet bumi" },
  "leafy-seadragon": { name: "Naga Laut Berdaun", subtitle: "Ahli penyamaran rumput laut hidup" },
  anglerfish: { name: "Ikan Pemancing Laut Dalam", subtitle: "Lentera bioluminesensi zona gelap" },
  // Sea Life
  "coral-reef": { name: "Terumbu Karang Tanduk", subtitle: "Hutan hujan di dasar lautan" },
  "giant-kelp": { name: "Hutan Kelp Raksasa", subtitle: "Katedral bawah laut alga cokelat" },
  "chambered-nautilus": { name: "Nautilus Berbilik", subtitle: "Kapal selam berpola spiral logaritmik" },
  "hydrothermal-vent": { name: "Ventilasi Hidrotermal", subtitle: "Kehidupan tanpa sinar matahari" },
  "mangrove-roots": { name: "Akar Bakau Pesisir", subtitle: "Pembibitan ikan penyaring garam laut" },
  "moon-jellyfish": { name: "Ubur-Ubur Bulan", subtitle: "Penjelajah bening pengikut arus laut" },
  "glass-sponge": { name: "Spons Kaca Keranjang Venus", subtitle: "Serat optik silika alami laut dalam" },
  "sea-anemone": { name: "Anemon Laut Raksasa", subtitle: "Bunga penyengat pelindung ikan badut" },
  // Night Animals
  "barn-owl": { name: "Burung Hantu Serak Jawa", subtitle: "Pemburu senyap berteknologi akustik" },
  "horseshoe-bat": { name: "Kelelawar Tapal Kuda Besar", subtitle: "Navigasi sonar penggeser Doppler" },
  "philippine-tarsier": { name: "Tarsius Filipina", subtitle: "Teropong penglihatan malam hidup" },
  "fennec-fox": { name: "Rubah Fennec", subtitle: "Telinga radar malam Gurun Sahara" },
  "aye-aye": { name: "Aye-Aye", subtitle: "Primata pengetuk kayu berjari panjang" },
  "clouded-leopard": { name: "Macan Dahan", subtitle: "Akrobat tajuk hutan bertaring panjang" },
  "green-tree-python": { name: "Sanca Pohon Hijau", subtitle: "Penyergap malam bersensor panas inframerah" },
  "luna-moth": { name: "Ngengat Bulan", subtitle: "Ngengat sutra pengacak radar kelelawar" },
  // Night Life
  "bioluminescent-bay": { name: "Laguna Bioluminesensi", subtitle: "Cahaya bintang hidup di ombak pantai" },
  "queen-of-night": { name: "Bunga Wijaya Kusuma", subtitle: "Kembang satu malam di tengah gelap" },
  "firefly-grove": { name: "Rumpun Kunang-Kunang Serempak", subtitle: "Koreografi lentera musim panas" },
  "ghost-fungus": { name: "Miselium Jamur Hantu", subtitle: "Lentera hijau redup pada kayu lapuk" },
  "glowworm-cave": { name: "Jaring Sutra Cacing Pendar", subtitle: "Rasi bintang di langit-langit gua" },
  "night-water-lily": { name: "Teratai Air Mekar Malam", subtitle: "Bunga penghangat kumbang penyerbuk" },
  "aurora-borealis": { name: "Magnetosfer Aurora", subtitle: "Angin surya melukis tirai langit malam" },
};

export function getWorldUi(localeCode: string) {
  return WORLD_UI[resolveWorldLang(localeCode)];
}

export function localizeGroup(groupName: string, localeCode: string): string {
  const lang = resolveWorldLang(localeCode);
  return GROUP_LABELS[groupName]?.[lang] ?? groupName;
}

export function localizeRealm(
  realm: { slug: string; title: string; subtitle: string; description: string; groupName: string },
  localeCode: string,
) {
  const lang = resolveWorldLang(localeCode);
  const tr = lang === "id" ? REALM_ID[realm.slug] : undefined;
  return {
    title: tr?.title ?? realm.title,
    subtitle: tr?.subtitle ?? realm.subtitle,
    description: tr?.description ?? realm.description,
    groupName: localizeGroup(realm.groupName, localeCode),
  };
}

export function localizeSubGroup(subGroup: string, localeCode: string): string {
  const lang = resolveWorldLang(localeCode);
  if (lang === "id") return SUBGROUP_ID[subGroup] ?? subGroup;
  return subGroup;
}

export function localizeSpecimenName(slug: string, fallbackName: string, localeCode: string): string {
  const lang = resolveWorldLang(localeCode);
  if (lang === "id") return SPECIMEN_ID[slug]?.name ?? fallbackName;
  return fallbackName;
}

export function localizeSpecimenSubtitle(slug: string, fallbackSubtitle: string, localeCode: string): string {
  const lang = resolveWorldLang(localeCode);
  if (lang === "id") return SPECIMEN_ID[slug]?.subtitle ?? fallbackSubtitle;
  return fallbackSubtitle;
}
