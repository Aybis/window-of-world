import type { Translations } from "@/db/schema";
import { ANIMAL_NAMES_ID, PLACE_ID } from "@/db/animals/specimens";
import { FRUIT_NAMES_ID } from "@/db/fruits-data";
import { VEHICLE_NAMES_ID } from "@/db/vehicles-data";
export type WorldLang = "en" | "id";

export function resolveWorldLang(code: string): WorldLang {
  return code === "id" ? "id" : "en";
}

export const WORLD_UI = {
  en: {
    metaTitle: "Window of the World — Interactive 3D Picture Book for Young Explorers",
    metaDescription:
      "An illustrated 3D digital picture book made just for young explorers — discover animals, human anatomy, plants, seeds, planets, oceans, and geography!",
    tagline: "Illustrated 3D Digital Book for Young Explorers",
    searchPlaceholder: "Search animals, fruits, vehicles, organs, planets…",
    dbConnected: "Library Ready",
    dbFallback: "Offline Book",
    eyebrow: "Interactive 3D Illustrated Encyclopedia · Young Explorers",
    heroTitle: "Open a Window to the World!",
    heroDesc:
      "Flip through living 3D picture pages! Meet wild animals, peek inside the human body, watch seeds sprout, sail across oceans, and visit the stars.",
    statWorlds: "Book Volumes",
    statSpecimens: "Illustrated Pages",
    statLanguages: "Languages",
    specimensUnit: "pages",
    enterAtlas: "Open Book",
    browseList: "Contents",
    allGroups: "All Chapters",
    directorySearchPlaceholder: "Search pages by name, scientific name, or chapter…",
    noResults: "No matching pages found in this book.",
    close: "Close",
    // Digital book additions
    bookShelfHeading: "Choose a Book from the Shelf",
    bookShelfSub: "Pick any hardcover volume to turn its interactive 3D pages.",
    surpriseMe: "Surprise Me!",
    startReading: "Start Reading",
    featuredSpread: "Peek Inside the Pages",
    volPrefix: "Vol.",
    chapterPrefix: "Chapter",
    pageLabel: "Page",
    pageOf: "of",
    prevPage: "Previous page",
    nextPage: "Next page",
    readAloud: "Read to Me",
    stopReading: "Stop Reading",
    readerModeLabel: "Reading mode",
    readerExplorer: "Young Explorer",
    readerStudent: "Student",
    readerTeacher: "Teacher & Parent",
    bookColophon: "Illustrated Digital Edition · Flip, Spin, Listen & Learn",
    brandTitle: "Window of the World",
    openCoverBtn: "Open Window",
    coverWelcome: "Open the window and explore the world!",
    closeCoverBtn: "Back to Cover",
    soundOn: "Sound On",
    soundOff: "Sound Off",
    coverMusicOn: "Music On",
    coverMusicTap: "Tap for Music",
    coverMusicOff: "Sound Off",
    coverHint: "Tap to open the window and explore",
    coverInsideLabel: "Inside this Book",
    openChapter: "Open Book",
    allPagesInChapter: "All Pages in this Book",
    jumpToPage: "Jump to any page or turn one page at a time",
    // WorldRealmExplorer
    allWorlds: "Bookshelf",
    explore: "Read Page",
    lesson: "Story Lesson",
    library: "Contents",
    notes: "My Notebook",
    realmSearchPlaceholder: "Find a page in",
    libraryHeading: "Table of Contents",
    allSubGroups: "All chapters",
    viewAll: "Show all pages",
    storedInDb: "Illustrated Edition",
    keyFacts: "Quick Facts",
    scienceInsight: "Look Closer",
    didYouKnow: "Did You Know?",
    viewLesson: "Read Story Lesson",
    structureQuiz: "Pop Quiz!",
    studyNotes: "My Notebook",
    allInRealm: "All Pages in",
    traitPrefix: "Discovery",
    inspectInLesson: "Read More",
    continueExploring: "Back to the Bookshelf",
    all11Worlds: "All Book Volumes",
    all11WorldsDesc:
      "Return to the Window of the World bookshelf to pick another book on Anatomy, Fruits, Vehicles & Aerospace, Animals, Plants, Seeds, Planets, Oceans, or Geography.",
    openWorldHub: "Open Bookshelf",
    interactiveStructures: "Tap-to-Explore Parts",
    deepDive: "Closer Look",
    returnTo3d: "Back to the Picture Page",
    continueBtn: "Keep Reading",
    doneBtn: "Save & Close",
    saving: "Saving...",
    savedToDb: "Saved to Notebook",
    savedLocally: "Saved on this device",
    notesPlaceholder: "Write what you discovered about",
    gallerySuffix: "Table of Contents",
    lessonSuffix: "Story Lesson",
    notesSuffix: "My Notebook",
    seedsAndCrops: "Seeds & Crops",
    // RealmThreeViewer
    rotate: "Spin",
    zoom: "Zoom",
    mesh: "X-Ray",
    reset: "Reset",
    tip: "Book Tip",
    tipDrag: "Drag to spin in 3D",
    tipScroll: "Scroll to zoom in",
    tipClick: "Tap a glowing dot!",
    autoRotate: "Auto spin",
    caption: "3D Picture Page · Tap a dot",
    findStructure: "Can you find",
    quizHint: "Tap the matching glowing dot on the picture!",
    correct: "Awesome! You got it!",
    notQuite: "Almost! Try the next one",
    pickedPrefix: "You tapped",
    targetPrefix: "answer",
    quizComplete: "Great Job! Quiz Finished",
    quizScoreOf: "out of",
    quizScorePrefix: "You got",
    tryAgain: "Play Again",
    exitQuiz: "Back to Page",
    closeCallout: "Close note",
  },
  id: {
    metaTitle: "Jendela Dunia — Buku Digital Bergambar 3D untuk Penjelajah Cilik",
    metaDescription:
      "Buku digital bergambar 3D khusus untuk penjelajah cilik — jelajahi hewan, tubuh manusia, tumbuhan, benih, planet, laut, dan geografi dengan seru!",
    tagline: "Buku Digital Bergambar 3D untuk Penjelajah Cilik",
    searchPlaceholder: "Cari hewan, buah, kendaraan, organ, planet…",
    dbConnected: "Pustaka Siap",
    dbFallback: "Buku Luring",
    eyebrow: "Ensiklopedia Bergambar 3D Interaktif · Penjelajah Cilik",
    heroTitle: "Buka Jendela ke Seluruh Dunia!",
    heroDesc:
      "Balik halaman bergambar 3D yang hidup! Kenali hewan liar, intip isi tubuh manusia, lihat biji tumbuh, jelajahi samudra, dan kunjungi bintang-bintang.",
    statWorlds: "Jilid Buku",
    statSpecimens: "Halaman Bergambar",
    statLanguages: "Bahasa",
    specimensUnit: "halaman",
    enterAtlas: "Buka Buku",
    browseList: "Daftar Isi",
    allGroups: "Semua Bab",
    directorySearchPlaceholder: "Cari halaman menurut nama, nama ilmiah, atau bab…",
    noResults: "Belum ada halaman yang cocok di buku ini.",
    close: "Tutup",
    // Digital book additions
    bookShelfHeading: "Pilih Buku dari Rak Pustaka",
    bookShelfSub: "Ketuk jilid buku mana saja untuk mulai membalik halaman 3D interaktifnya.",
    surpriseMe: "Kejutan Halaman!",
    startReading: "Mulai Membaca",
    featuredSpread: "Intip Halaman Bergambar",
    volPrefix: "Jilid",
    chapterPrefix: "Bab",
    pageLabel: "Halaman",
    pageOf: "dari",
    prevPage: "Halaman sebelumnya",
    nextPage: "Halaman berikutnya",
    readAloud: "Bacakan",
    stopReading: "Berhenti",
    readerModeLabel: "Mode baca",
    readerExplorer: "Penjelajah Cilik",
    readerStudent: "Pelajar",
    readerTeacher: "Guru & Orang Tua",
    bookColophon: "Edisi Buku Digital Bergambar · Balik, Putar, Dengarkan & Belajar",
    brandTitle: "Jendela Dunia",
    openCoverBtn: "Buka Jendela",
    coverWelcome: "Yuk, buka jendela dan jelajahi dunia!",
    closeCoverBtn: "Kembali ke Sampul",
    soundOn: "Suara Aktif",
    soundOff: "Suara Mati",
    coverMusicOn: "Musik Aktif",
    coverMusicTap: "Ketuk untuk Musik",
    coverMusicOff: "Suara Mati",
    coverHint: "Ketuk untuk membuka jendela dan menjelajah",
    coverInsideLabel: "Isi di Dalam Buku Ini",
    openChapter: "Buka Buku",
    allPagesInChapter: "Semua Halaman di Buku Ini",
    jumpToPage: "Pilih halaman langsung atau balik satu per satu",
    // WorldRealmExplorer
    allWorlds: "Rak Buku",
    explore: "Baca Halaman",
    lesson: "Kisah Belajar",
    library: "Daftar Isi",
    notes: "Buku Catatanku",
    realmSearchPlaceholder: "Cari halaman di",
    libraryHeading: "Daftar Isi",
    allSubGroups: "Semua bab",
    viewAll: "Lihat semua halaman",
    storedInDb: "Edisi Bergambar",
    keyFacts: "Fakta Seru",
    scienceInsight: "Lihat Lebih Dekat",
    didYouKnow: "Tahukah Kamu?",
    viewLesson: "Baca Kisah Belajar",
    structureQuiz: "Kuis Seru!",
    studyNotes: "Buku Catatanku",
    allInRealm: "Semua Halaman",
    traitPrefix: "Temuan",
    inspectInLesson: "Baca Selengkapnya",
    continueExploring: "Kembali ke Rak Buku",
    all11Worlds: "Semua Jilid Buku",
    all11WorldsDesc:
      "Kembali ke rak buku Window of the World untuk memilih buku lain tentang Anatomi, Buah-buahan, Kendaraan & Antariksa, Hewan, Tumbuhan, Benih, Planet, Laut, atau Geografi.",
    openWorldHub: "Buka Rak Buku",
    interactiveStructures: "Bagian yang Bisa Diketuk",
    deepDive: "Lebih Dekat",
    returnTo3d: "Kembali ke Halaman Gambar",
    continueBtn: "Lanjut Membaca",
    doneBtn: "Simpan & Tutup",
    saving: "Menyimpan...",
    savedToDb: "Tersimpan di Catatan",
    savedLocally: "Tersimpan di perangkat ini",
    notesPlaceholder: "Tulis hal seru yang kamu temukan tentang",
    gallerySuffix: "Daftar Isi",
    lessonSuffix: "Kisah Belajar",
    notesSuffix: "Buku Catatanku",
    seedsAndCrops: "Benih & Tanaman",
    // RealmThreeViewer
    rotate: "Putar",
    zoom: "Perbesar",
    mesh: "Rangka",
    reset: "Ulang",
    tip: "Tips Buku",
    tipDrag: "Seret untuk memutar 3D",
    tipScroll: "Gulir untuk memperbesar",
    tipClick: "Ketuk titik bercahaya!",
    autoRotate: "Putar otomatis",
    caption: "Halaman 3D · Ketuk titik",
    findStructure: "Coba temukan",
    quizHint: "Ketuk titik bercahaya yang sesuai pada gambar!",
    correct: "Hebat! Jawabanmu benar!",
    notQuite: "Hampir benar! Coba lagi ya",
    pickedPrefix: "Kamu memilih",
    targetPrefix: "jawaban",
    quizComplete: "Keren! Kuis Selesai",
    quizScoreOf: "dari",
    quizScorePrefix: "Skor kamu",
    tryAgain: "Main Lagi",
    exitQuiz: "Kembali ke Halaman",
    closeCallout: "Tutup catatan",
  },
} as const;

export const GROUP_LABELS: Record<string, { en: string; id: string }> = {
  "All Worlds": { en: "All Worlds", id: "Semua Dunia" },
  "Human & Botany": { en: "Human & Botany", id: "Manusia & Botani" },
  Cosmos: { en: "Cosmos", id: "Kosmos" },
  "Land & Wildlife": { en: "Land & Wildlife", id: "Darat & Satwa" },
  Ocean: { en: "Ocean", id: "Samudra" },
  Nocturnal: { en: "Nocturnal", id: "Nokturnal" },
  "Transport & Aerospace": { en: "Transport & Aerospace", id: "Kendaraan & Antariksa" },
};

export const REALM_ID: Record<string, { title: string; subtitle: string; description: string }> = {
  anatomy: {
    title: "Anatomi Manusia",
    subtitle: "9 Organ 3D Berdetail Tinggi",
    description:
      "Amati jantung, otak, paru-paru, hati, ginjal, mata, usus, pankreas, dan kulit dengan potongan melintang serta kuis struktur interaktif.",
  },
  seeds: {
    title: "Biji, Sayuran & Tanaman Pangan",
    subtitle: "8 Tanaman Pangan & Sayuran · 24 Tampilan 3D",
    description:
      "Pelajari jagung, gandum, padi, kacang merah, kacang polong, kedelai, bunga matahari, dan kapas dari biji utuh hingga berkecambah.",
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
  fruits: {
    title: "Dunia Buah-buahan",
    subtitle: "12 Buah 3D Interaktif · Tropis hingga Sitrus",
    description:
      "Putar dan amati 12 buah 3D Three.js interaktif—dari mangga, durian, manggis, pisang, nanas, dan buah naga hingga apel, alpukat, jeruk, semangka, stroberi, dan kelapa.",
  },
  vehicles: {
    title: "Kendaraan & Antariksa",
    subtitle: "16 Kendaraan 3D · Darat, Air, Udara & Aerospace",
    description:
      "Jelajahi 16 kendaraan 3D Three.js beranimasi di darat, air, udara, hingga antariksa—dari sepeda, mobil listrik, bus, dan kereta cepat hingga Pinisi, kapal selam, pesawat jet, roket, ISS, dan penjelajah Mars.",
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
  "Tropical & Nusantara": "Tropis & Nusantara",
  "Orchard & Temperate": "Buah Kebun",
  Citrus: "Buah Sitrus",
  "Melons & Berries": "Melon & Beri",
  "Land Transport": "Transportasi Darat",
  "Water Transport": "Transportasi Air & Laut",
  "Air Transport": "Transportasi Udara",
  Aerospace: "Antariksa & Dirgantara",
};

export const SPECIMEN_ID: Record<string, { name: string; subtitle?: string }> = {
  ...ANIMAL_NAMES_ID,
  ...FRUIT_NAMES_ID,
  ...VEHICLE_NAMES_ID,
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

/** Keeps only the text an admin actually filled in, so blanks fall back. */
export function filled<T extends object>(source: T | null | undefined): Partial<T> {
  return Object.fromEntries(
    Object.entries(source ?? {}).filter(([, v]) => (typeof v === "string" ? v.trim() !== "" : v != null)),
  ) as Partial<T>;
}

export function localizeRealm(
  realm: {
    slug: string;
    title: string;
    subtitle: string;
    description: string;
    groupName: string;
    translations?: Translations | null;
  },
  localeCode: string,
) {
  const lang = resolveWorldLang(localeCode);
  const tr = lang === "id" ? { ...REALM_ID[realm.slug], ...filled(realm.translations?.id) } : undefined;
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

export function localizeSpecimenName(
  slug: string,
  fallbackName: string,
  localeCode: string,
  translations?: Translations | null,
): string {
  if (resolveWorldLang(localeCode) !== "id") return fallbackName;
  return filled(translations?.id).name ?? SPECIMEN_ID[slug]?.name ?? fallbackName;
}

export function localizeSpecimenSubtitle(
  slug: string,
  fallbackSubtitle: string,
  localeCode: string,
  translations?: Translations | null,
): string {
  if (resolveWorldLang(localeCode) !== "id") return fallbackSubtitle;
  return filled(translations?.id).subtitle ?? SPECIMEN_ID[slug]?.subtitle ?? fallbackSubtitle;
}
