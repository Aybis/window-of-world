import { VEHICLES, type ModeId, type VehicleInfo } from "../app/transport/data";
import type { SeedSpecimen } from "./seed-data";
import type { SpecimenIdCatalogueEntry } from "./fruits-data";
import type { Row } from "./lessons/types";

const MODE_META: Record<
  ModeId,
  {
    subGroup: string;
    categoryEn: string;
    categoryId: string;
    accent: string;
    secondary: string;
    darkStage?: boolean;
  }
> = {
  land: {
    subGroup: "Land Transport",
    categoryEn: "Land Mobility · Wheels & Rail",
    categoryId: "Mobilitas Darat · Roda & Rel",
    accent: "#d97706",
    secondary: "#f59e0b",
  },
  sea: {
    subGroup: "Water Transport",
    categoryEn: "Maritime & Subsea · Buoyancy",
    categoryId: "Transportasi Air & Laut · Daya Apung",
    accent: "#0284c7",
    secondary: "#38bdf8",
  },
  air: {
    subGroup: "Air Transport",
    categoryEn: "Aviation · Lift & Flight",
    categoryId: "Penerbangan · Gaya Angkat & Terbang",
    accent: "#0ea5e9",
    secondary: "#6366f1",
  },
  space: {
    subGroup: "Aerospace",
    categoryEn: "Aerospace & Orbital Engineering",
    categoryId: "Dirgantara & Teknik Antariksa",
    accent: "#7c3aed",
    secondary: "#a855f7",
    darkStage: true,
  },
};

const VEHICLE_DESIGNATIONS: Record<
  string,
  {
    designation: string;
    deepNoteEn: string;
    deepNoteId: string;
    fallbackPositions: Record<string, [number, number, number]>;
  }
> = {
  bicycle: {
    designation: "Human-Powered Two-Wheeler · Est. 1885",
    deepNoteEn:
      "A rolling bicycle wheel converts leg torque into forward motion with over 95% drivetrain efficiency, making cyclists the most energy-efficient travelers on Earth.",
    deepNoteId:
      "Roda sepeda yang berputar mengubah tenaga kayuhan menjadi gerak maju dengan efisiensi transmisi lebih dari 95%, menjadikannya alat gerak paling hemat energi di Bumi.",
    fallbackPositions: {
      "chain-gears": [-0.35, -0.1, 0.12],
      pedals: [-0.1, -0.1, 0.16],
      "handlebar-brakes": [0.55, 0.72, 0.2],
      tires: [0.68, -0.15, 0.08],
    },
  },
  "electric-car": {
    designation: "Battery Electric Vehicle (BEV) · Zero Exhaust",
    deepNoteEn:
      "Electric motors deliver maximum torque from 0 RPM and run in reverse during braking to recover kinetic energy back into the under-floor battery pack.",
    deepNoteId:
      "Motor listrik menghasilkan torsi penuh sejak 0 RPM dan berbalik menjadi generator saat pengereman untuk mengembalikan energi gerak ke baterai bawah lantai.",
    fallbackPositions: {
      battery: [0.0, -0.2, 0.65],
      motor: [0.82, 0.08, 0.0],
      headlights: [1.15, 0.15, 0.35],
      "charging-port": [-0.72, 0.25, 0.58],
      tires: [0.72, -0.22, 0.62],
    },
  },
  "petrol-car": {
    designation: "Internal Combustion Automobile · 1886 Heritage",
    deepNoteEn:
      "Four-stroke petrol engines follow four repeating beats—intake, compression, spark power, and exhaust—converting chemical energy in gasoline into steady wheel torque.",
    deepNoteId:
      "Mesin bensin empat tak bekerja dalam empat irama berulang—isap, kompresi, percikan tenaga, dan buang—mengubah energi kimia bensin menjadi putaran roda.",
    fallbackPositions: {
      engine: [0.72, 0.25, 0.18],
      "fuel-tank": [-0.72, 0.18, 0.52],
      exhaust: [-1.15, -0.22, 0.22],
      tires: [0.68, -0.24, 0.58],
    },
  },
  "city-bus": {
    designation: "Bus Rapid Transit (BRT) · 60–80 Passengers",
    deepNoteEn:
      "Dedicated BRT corridors move thousands of commuters per hour per lane while replacing dozens of single-occupant cars and sharply lowering urban emissions.",
    deepNoteId:
      "Koridor BRT khusus mengangkut ribuan penumpang per jam per lajur sambil menggantikan puluhan mobil pribadi dan menekan emisi perkotaan.",
    fallbackPositions: {
      doors: [0.75, 0.0, 0.48],
      engine: [-1.1, -0.15, 0.0],
      "destination-sign": [1.15, 0.45, 0.0],
      "roof-ac": [-0.05, 0.68, 0.0],
    },
  },
  "high-speed-train": {
    designation: "Electric Multiple Unit (EMU) · 350 km/h",
    deepNoteEn:
      "Hard steel wheels on continuously welded steel rails shrink rolling resistance to a tiny fraction of rubber tires, letting electric trains glide smoothly at 350 km/h.",
    deepNoteId:
      "Roda baja keras di atas rel baja las menerus memangkas hambatan gulir hingga sangat kecil, membuat kereta listrik melaju halus pada kecepatan 350 km/jam.",
    fallbackPositions: {
      pantograph: [-0.85, 0.65, 0.0],
      "aero-nose": [1.18, 0.02, 0.0],
      bogies: [0.35, -0.35, 0.32],
      cabin: [-0.08, 0.18, 0.38],
    },
  },
  pinisi: {
    designation: "Bugis–Makassar Schooner · UNESCO 2017",
    deepNoteEn:
      "Curved canvas sails act like vertical airplane wings, creating a pressure difference from side winds that lets skilled Bugis sailors tack across open seas.",
    deepNoteId:
      "Layar kain yang menggembung bekerja layaknya sayap pesawat vertikal, menciptakan beda tekanan angin samping agar pelaut Bugis bisa berlayar menembus samudra.",
    fallbackPositions: {
      masts: [0.28, 0.55, 0.1],
      sails: [0.68, 0.42, 0.14],
      hull: [0.05, -0.42, 0.35],
      rudder: [-0.95, -0.45, 0.25],
    },
  },
  ferry: {
    designation: "Roll-on / Roll-off (Ro-Ro) Vessel",
    deepNoteEn:
      "Wide hollow steel hulls displace vast volumes of seawater—satisfying Archimedes' Principle so hundreds of tons of cars, trucks, and passengers float steadily.",
    deepNoteId:
      "Lambung baja berongga lebar memindahkan air laut dalam jumlah besar sesuai Prinsip Archimedes sehingga ratusan ton mobil, truk, dan penumpang tetap mengapung stabil.",
    fallbackPositions: {
      "car-ramp": [1.05, -0.15, 0.0],
      bridge: [0.62, 0.52, 0.35],
      lifeboats: [-0.08, 0.22, 0.42],
      funnel: [-0.42, 0.68, 0.12],
    },
  },
  "container-ship": {
    designation: "Ultra Large Container Vessel (ULCV) · 24,000 TEU",
    deepNoteEn:
      "Standardized 20-foot and 40-foot intermodal containers let cargo leap straight from ocean ships to freight trains and trucks without ever unpacking a box.",
    deepNoteId:
      "Peti kemas standar 20 dan 40 kaki memungkinkan muatan berpindah langsung dari kapal laut ke kereta barang dan truk tanpa perlu membongkar isi kotak.",
    fallbackPositions: {
      containers: [0.32, 0.28, 0.25],
      bridge: [-0.72, 0.56, 0.32],
      "bulbous-bow": [1.22, -0.35, 0.0],
      propeller: [-1.15, -0.38, 0.12],
    },
  },
  submarine: {
    designation: "Submersible Watercraft · Variable Buoyancy",
    deepNoteEn:
      "By controlling the ratio of seawater and compressed air inside ballast tanks, a submarine matches seawater density exactly to hover weightlessly at any chosen depth.",
    deepNoteId:
      "Dengan mengatur perbandingan air laut dan udara bertekanan di tangki pemberat, kapal selam menyamakan massa jenisnya dengan air laut agar bisa melayang di kedalaman pilihan.",
    fallbackPositions: {
      sail: [0.22, 0.42, 0.12],
      periscope: [0.28, 0.85, 0.04],
      ballast: [-0.08, -0.05, 0.35],
      propeller: [-1.12, -0.15, 0.12],
    },
  },
  "hot-air-balloon": {
    designation: "Montgolfier Thermal Aerostat · Est. 1783",
    deepNoteEn:
      "Heating air inside the envelope makes air molecules spread farther apart, lowering density below the cooler outside air so thermal buoyancy lifts the entire craft.",
    deepNoteId:
      "Memanaskan udara di dalam balon membuat molekul udara merenggang sehingga lebih ringan dari udara sejuk di luar dan daya apung termal mengangkat balon ke langit.",
    fallbackPositions: {
      envelope: [0.65, 0.38, 0.22],
      burner: [0.1, -0.45, 0.14],
      basket: [0.22, -0.88, 0.18],
      vent: [0.0, 0.98, 0.0],
    },
  },
  "propeller-plane": {
    designation: "Regional Turboprop Aircraft · Short Runway",
    deepNoteEn:
      "Turboprop engines use a compact jet turbine to spin multi-blade propellers, generating tremendous low-speed thrust ideal for short island runways and regional hops.",
    deepNoteId:
      "Mesin turboprop memanfaatkan turbin gas untuk memutar baling-baling banyak bilah, menghasilkan gaya dorong besar di kecepatan rendah untuk landasan pulau yang pendek.",
    fallbackPositions: {
      propellers: [0.42, 0.12, 0.52],
      "high-wing": [0.1, 0.2, 0.78],
      tail: [-0.95, 0.55, 0.08],
      "landing-gear": [0.08, -0.18, 0.24],
    },
  },
  helicopter: {
    designation: "Rotary-Wing Aircraft · Vertical Takeoff (VTOL)",
    deepNoteEn:
      "Each spinning main rotor blade is a miniature airfoil wing; tilting the rotor disc via the swashplate steers thrust forward, backward, or sideways while the tail rotor cancels body spin.",
    deepNoteId:
      "Setiap bilah rotor utama adalah sayap aerodinamis mini; memiringkan piringan rotor mengarahkan gerak maju, mundur, atau menyamping sementara rotor ekor menahan putaran badan.",
    fallbackPositions: {
      "main-rotor": [0.05, 0.62, 0.55],
      "tail-rotor": [-1.18, 0.38, 0.1],
      cockpit: [0.52, 0.12, 0.22],
      skids: [0.12, -0.42, 0.32],
    },
  },
  "jet-airliner": {
    designation: "Commercial Twin-Turbofan Jet · ~900 km/h",
    deepNoteEn:
      "High-bypass turbofan engines push a huge cool air stream around a hot jet core, flying efficiently near 11 km altitude where thin air slashes aerodynamic drag.",
    deepNoteId:
      "Mesin turbofan bypass tinggi mendorong aliran udara dingin besar di sekitar inti jet panas, terbang efisien di ketinggian 11 km tempat udara tipis mengurangi hambatan.",
    fallbackPositions: {
      turbofan: [0.22, -0.18, 0.52],
      "wing-flaps": [-0.14, -0.02, 0.62],
      winglet: [-0.38, 0.22, 1.05],
      cockpit: [0.95, 0.1, 0.14],
    },
  },
  rocket: {
    designation: "Two-Stage Orbital Launch Vehicle · 28,000 km/h",
    deepNoteEn:
      "Staged rockets shed empty lower tanks mid-ascent to drop dead weight, enabling the upper stage to accelerate payloads to orbital velocity (~7.8 km/s) in minutes.",
    deepNoteId:
      "Roket bertingkat melepaskan tangki bawah yang kosong di tengah peluncuran demi memangkas beban, memungkinkan tingkat atas mengejar kecepatan orbit (~7,8 km/detik) dalam hitungan menit.",
    fallbackPositions: {
      "payload-fairing": [0.22, 0.92, 0.1],
      "fuel-tanks": [0.2, -0.05, 0.08],
      "grid-fins": [0.25, 0.32, 0.15],
      engines: [0.16, -0.88, 0.12],
    },
  },
  "space-shuttle": {
    designation: "Reusable Winged Spaceplane · 1981–2011",
    deepNoteEn:
      "Reentering Earth's atmosphere at Mach 25 compresses air into incandescent plasma; insulating silica tiles dissipate 1,650 °C heat while double-delta wings glide to a runway touchdown.",
    deepNoteId:
      "Saat masuk kembali ke atmosfer pada kecepatan Mach 25, udara terkompresi menjadi plasma membara; ubin silika menahan panas 1.650 °C sementara sayap delta meluncur ke landasan.",
    fallbackPositions: {
      "heat-tiles": [0.18, -0.22, 0.42],
      "cargo-bay": [-0.08, 0.28, 0.0],
      "main-engines": [-1.05, 0.04, 0.14],
      "delta-wing": [-0.48, -0.05, 0.72],
    },
  },
  "space-station": {
    designation: "International Space Station (ISS) · LEO 400 km",
    deepNoteEn:
      "Orbiting in continuous free fall at 27,600 km/h, the ISS creates a microgravity laboratory where astronauts study medicine, materials, crystal growth, and Earth's climate.",
    deepNoteId:
      "Mengorbit dalam gerak jatuh bebas pada 27.600 km/jam, ISS menghadirkan laboratorium gravitasi mikro tempat astronaut meneliti kesehatan, material, dan iklim Bumi.",
    fallbackPositions: {
      "solar-arrays": [0.42, 0.06, 0.95],
      modules: [0.26, 0.12, -0.25],
      radiators: [-0.12, -0.28, 0.32],
      "robot-arm": [0.1, 0.32, 0.25],
    },
  },
  "mars-rover": {
    designation: "Planetary Surface Rover · Perseverance (2021)",
    deepNoteEn:
      "Because radio light takes 5 to 20 minutes one way between Earth and Mars, Mars rovers use onboard stereo vision and autonomous navigation software to dodge rocks safely.",
    deepNoteId:
      "Karena sinyal radio butuh 5 hingga 20 menit satu arah antara Bumi dan Mars, penjelajah Mars memakai kamera stereo dan navigasi otonom agar bisa menghindari batu secara mandiri.",
    fallbackPositions: {
      "mast-camera": [0.32, 0.85, 0.16],
      "robot-arm": [0.78, 0.28, -0.08],
      wheels: [0.42, -0.22, 0.42],
      rtg: [-0.52, 0.38, 0.12],
    },
  },
};

function toSeedSpecimen(v: VehicleInfo, index: number): SeedSpecimen {
  const meta = MODE_META[v.mode];
  const extra = VEHICLE_DESIGNATIONS[v.slug];
  return {
    realmSlug: "vehicles",
    slug: v.slug,
    name: v.name.en,
    scientificName: extra.designation,
    subtitle: v.tagline.en,
    systemCategory: meta.categoryEn,
    subGroup: meta.subGroup,
    description: v.description.en,
    accentColor: meta.accent,
    archetype: "vehicle",
    modelConfig: {
      primaryColor: meta.accent,
      secondaryColor: meta.secondary,
      accentColor: meta.accent,
      pattern: "vehicle-3d",
      darkStage: meta.darkStage,
      imageUrl: `/worlds/vehicles/${v.slug}.svg`,
    },
    facts: v.facts.map((f) => ({ label: f.label.en, value: f.value.en })),
    hotspots: v.hotspots.map((h) => ({
      id: h.id,
      label: h.label.en,
      detail: h.detail.en,
      position: extra.fallbackPositions[h.id] ?? [0, 0.2, 0.5],
      color: meta.accent,
    })),
    traits: v.hotspots.map((h) => h.label.en),
    deepNote: extra.deepNoteEn,
    funFact: v.funFact.en,
    sortOrder: index + 1,
  };
}

export const VEHICLE_SPECIMENS: SeedSpecimen[] = VEHICLES.map(toSeedSpecimen);

export const VEHICLE_NAMES_ID: Record<string, { name: string; subtitle: string }> = Object.fromEntries(
  VEHICLES.map((v) => [v.slug, { name: v.name.id, subtitle: v.tagline.id }]),
);

export const VEHICLES_ID_CATALOGUE: Record<string, SpecimenIdCatalogueEntry> = Object.fromEntries(
  VEHICLES.map((v) => {
    const meta = MODE_META[v.mode];
    const extra = VEHICLE_DESIGNATIONS[v.slug];
    return [
      v.slug,
      {
        systemCategory: meta.categoryId,
        description: v.description.id,
        funFact: v.funFact.id,
        deepNote: extra.deepNoteId,
        facts: v.facts.map((f) => ({ label: f.label.id, value: f.value.id })),
        hotspots: Object.fromEntries(
          v.hotspots.map((h) => [h.id, { label: h.label.id, detail: h.detail.id }]),
        ),
      },
    ];
  }),
);

export const VEHICLE_LESSONS: Record<string, Row> = {
  bicycle: {
    e: [
      "Push the pedals and the metal chain spins the rear wheel—zero fuel and zero smoke!",
      "Kayuh pedalnya dan rantai logam memutar roda belakang—tanpa bensin dan tanpa asap!",
    ],
    s: VEHICLES_ID_CATALOGUE.bicycle.description,
    q: [
      "Which part carries your pedaling power to the bicycle's rear wheel?",
      "Bagian mana yang menyalurkan tenaga kayuhan ke roda belakang sepeda?",
    ],
    a: [
      ["The chain and gears", "Rantai dan gir"],
      ["The front headlight", "Lampu depan"],
      ["The rear saddle", "Sadel belakang"],
    ],
    d: [
      "Why is riding a bicycle both healthy for people and kind to city air?",
      "Mengapa bersepeda menyehatkan tubuh sekaligus menjaga kebersihan udara kota?",
    ],
  },
  "electric-car": {
    e: [
      "Electric cars glide quietly using a big flat battery under the floor instead of burning petrol!",
      "Mobil listrik melaju senyap memakai baterai datar besar di bawah lantai tanpa membakar bensin!",
    ],
    s: VEHICLES_ID_CATALOGUE["electric-car"].description,
    q: [
      "Where is the heavy battery pack usually placed in a modern electric car?",
      "Di mana posisi baterai berat biasanya diletakkan pada mobil listrik modern?",
    ],
    a: [
      ["Flat underneath the cabin floor", "Datar di bawah lantai kabin"],
      ["Stacked on top of the roof", "Ditumpuk di atas atap"],
      ["Inside the front headlights", "Di dalam lampu depan"],
    ],
    d: [
      "How does regenerative braking help an electric car travel farther on one charge?",
      "Bagaimana pengereman regeneratif membantu mobil listrik melaju lebih jauh dalam sekali isi daya?",
    ],
  },
  "petrol-car": {
    e: [
      "Inside a petrol car's hood, tiny metal pistons dance up and down to turn fuel into zooming wheels!",
      "Di balik kap mobil bensin, piston logam menari naik-turun untuk mengubah bahan bakar menjadi putaran roda!",
    ],
    s: VEHICLES_ID_CATALOGUE["petrol-car"].description,
    q: [
      "How many wheels did Karl Benz's very first car in 1886 have?",
      "Berapa jumlah roda pada mobil pertama buatan Karl Benz tahun 1886?",
    ],
    a: [
      ["Three thin wire wheels", "Tiga roda kawat tipis"],
      ["Eight giant monster wheels", "Delapan roda raksasa"],
      ["Zero wheels — it floated", "Tanpa roda karena melayang"],
    ],
    d: [
      "Why are modern cities slowly adding more electric cars alongside petrol cars?",
      "Mengapa kota-kota modern mulai beralih dari mobil bensin ke mobil listrik?",
    ],
  },
  "city-bus": {
    e: [
      "One big city bus can carry 70 neighbors at once, freeing up whole streets from traffic jams!",
      "Satu bus kota besar bisa mengangkut 70 orang sekaligus sehingga jalanan lebih lega dari macet!",
    ],
    s: VEHICLES_ID_CATALOGUE["city-bus"].description,
    q: [
      "Roughly how many passengers can a single standard city bus carry?",
      "Kira-kira berapa banyak penumpang yang bisa diangkut satu bus kota standar?",
    ],
    a: [
      ["60 to 80 passengers", "60 hingga 80 penumpang"],
      ["Only 4 passengers", "Hanya 4 penumpang"],
      ["Over 1,000 passengers", "Lebih dari 1.000 penumpang"],
    ],
    d: [
      "How many private cars could one full city bus replace during morning rush hour?",
      "Berapa banyak mobil pribadi yang bisa digantikan oleh satu bus kota penuh saat jam sibuk pagi?",
    ],
  },
  "high-speed-train": {
    e: [
      "Shaped like a kingfisher's beak, high-speed electric trains zoom smoothly across steel rails at 350 km/h!",
      "Berhidung runcing bak paruh raja udang, kereta listrik cepat melesat mulus di rel baja hingga 350 km/jam!",
    ],
    s: VEHICLES_ID_CATALOGUE["high-speed-train"].description,
    q: [
      "What is the roof arm called that collects electricity from overhead wires?",
      "Apa nama lengan di atap kereta yang mengambil listrik dari kabel aliran atas?",
    ],
    a: [
      ["Pantograph", "Pantograf"],
      ["Periscope", "Periskop"],
      ["Propeller", "Baling-baling"],
    ],
    d: [
      "Why do bullet trains have long pointed noses when entering mountain tunnels?",
      "Mengapa kereta cepat memiliki hidung panjang meruncing saat memasuki terowongan?",
    ],
  },
  pinisi: {
    e: [
      "Master Bugis shipbuilders handcraft wooden Pinisi schooners with seven sweeping sails to catch ocean winds!",
      "Pengrajin Bugis membuat kapal kayu Pinisi dengan tangan dan tujuh layar megah penangkap angin samudra!",
    ],
    s: VEHICLES_ID_CATALOGUE.pinisi.description,
    q: [
      "How many traditional sails power an Indonesian Pinisi ship?",
      "Berapa jumlah layar tradisional yang menggerakkan kapal Pinisi Indonesia?",
    ],
    a: [
      ["Seven sails on two masts", "Tujuh layar di dua tiang"],
      ["One tiny sail", "Satu layar kecil"],
      ["Jet engines instead of sails", "Mesin jet tanpa layar"],
    ],
    d: [
      "Why did UNESCO recognize Pinisi boatbuilding as Intangible Cultural Heritage in 2017?",
      "Mengapa UNESCO mengakui tradisi pembuatan kapal Pinisi sebagai Warisan Budaya Takbenda pada 2017?",
    ],
  },
  ferry: {
    e: [
      "Cars, buses, and trucks roll straight onto a Ro-Ro ferry to cross the sea to the next island!",
      "Mobil, bus, dan truk langsung naik ke geladak kapal feri Ro-Ro untuk menyeberang ke pulau sebelah!",
    ],
    s: VEHICLES_ID_CATALOGUE.ferry.description,
    q: [
      "What does 'Ro-Ro' stand for on a vehicle ferry?",
      "Apa kepanjangan 'Ro-Ro' pada kapal feri penyeberangan?",
    ],
    a: [
      ["Roll-on / Roll-off", "Roll-on / Roll-off (naik dan turun langsung)"],
      ["Row-only / Row-out", "Dayung terus"],
      ["Rocket-on / Rocket-off", "Roket naik-turun"],
    ],
    d: [
      "Why can a heavy steel ferry loaded with trucks still float on seawater?",
      "Mengapa kapal feri baja berat yang penuh truk tetap bisa mengapung di air laut?",
    ],
  },
  "container-ship": {
    e: [
      "Giant container ships stack thousands of colorful steel boxes like LEGO bricks to carry goods across oceans!",
      "Kapal kontainer raksasa menumpuk ribuan kotak baja warna-warni bak balok LEGO melintasi samudra!",
    ],
    s: VEHICLES_ID_CATALOGUE["container-ship"].description,
    q: [
      "What does the rounded bulbous bow under a container ship's waterline do?",
      "Apa fungsi haluan bulbous yang bulat di bawah garis air kapal kontainer?",
    ],
    a: [
      ["Reduces wave drag and saves fuel", "Mengurangi hambatan gelombang dan menghemat bahan bakar"],
      ["Stores extra passengers", "Menyimpan penumpang tambahan"],
      ["Acts as a submarine periscope", "Berfungsi sebagai periskop kapal selam"],
    ],
    d: [
      "How did standardized shipping containers change the way food, toys, and clothes travel around the world?",
      "Bagaimana peti kemas standar mengubah cara makanan, mainan, dan pakaian dikirim ke seluruh dunia?",
    ],
  },
  submarine: {
    e: [
      "Submarines fill special tanks with seawater to sink down deep—and blow the water out with air to pop back up!",
      "Kapal selam mengisi tangki khusus dengan air laut untuk menyelam—lalu mendorongnya keluar dengan udara untuk naik!",
    ],
    s: VEHICLES_ID_CATALOGUE.submarine.description,
    q: [
      "How does a submarine control whether it dives underwater or rises to the surface?",
      "Bagaimana kapal selam mengatur kapan harus menyelam dan kapan naik ke permukaan?",
    ],
    a: [
      ["Flooding or emptying ballast tanks", "Mengisi atau mengosongkan tangki pemberat"],
      ["Flapping underwater wings", "Mengepakkan sayap bawah air"],
      ["Dropping anchors to the seafloor", "Menjatuhkan jangkar ke dasar laut"],
    ],
    d: [
      "How do submarines 'see' underwater mountains in the pitch-dark ocean?",
      "Bagaimana kapal selam 'melihat' gunung bawah laut di samudra yang gelap gulita?",
    ],
  },
  "hot-air-balloon": {
    e: [
      "Warm air rises! A roaring burner heats air inside the colorful balloon so it floats gently over the clouds!",
      "Udara panas naik ke atas! Pembakar memanaskan udara di dalam balon warna-warni agar melayang lembut!",
    ],
    s: VEHICLES_ID_CATALOGUE["hot-air-balloon"].description,
    q: [
      "Why does heating the air inside a balloon make it float upward?",
      "Mengapa memanaskan udara di dalam balon membuatnya terbang naik?",
    ],
    a: [
      ["Warm air expands and becomes lighter than cool air", "Udara panas mengembang dan lebih ringan dari udara dingin"],
      ["The wicker basket has hidden propellers", "Keranjang rotannya punya baling-baling tersembunyi"],
      ["Heat turns air into solid metal", "Panas mengubah udara menjadi logam"],
    ],
    d: [
      "Since hot-air balloons have no steering wheel, how do pilots choose which way to drift?",
      "Karena balon udara tidak punya setir, bagaimana pilot memilih arah terbangnya?",
    ],
  },
  "propeller-plane": {
    e: [
      "Spinning propeller blades pull air backward so island-hopping planes can take off from short runways!",
      "Bilah baling-baling yang berputar mendorong udara ke belakang agar pesawat antar-pulau bisa terbang dari landasan pendek!",
    ],
    s: VEHICLES_ID_CATALOGUE["propeller-plane"].description,
    q: [
      "Why are regional turboprop planes especially helpful across Indonesia's islands?",
      "Mengapa pesawat baling-baling turboprop sangat cocok untuk kepulauan Indonesia?",
    ],
    a: [
      ["They save fuel and use shorter runways", "Hemat bahan bakar dan mampu mendarat di landasan pendek"],
      ["They can dive underwater like submarines", "Bisa menyelam seperti kapal selam"],
      ["They fly in the vacuum of space", "Bisa terbang di ruang hampa antariksa"],
    ],
    d: [
      "Why does mounting the wing high on top of the cabin help on gravel or island runways?",
      "Mengapa posisi sayap tinggi di atas kabin sangat membantu di landasan pendek atau berkerikil?",
    ],
  },
  helicopter: {
    e: [
      "A helicopter's overhead spinning blades act like whirling wings, letting it lift straight up and hover in mid-air!",
      "Bilah berputar di atas helikopter bekerja seperti sayap berputar sehingga bisa naik lurus dan melayang diam!",
    ],
    s: VEHICLES_ID_CATALOGUE.helicopter.description,
    q: [
      "Why does a single-rotor helicopter need a smaller spinning rotor on its tail?",
      "Mengapa helikopter ber-rotor utama tunggal membutuhkan rotor kecil di ekornya?",
    ],
    a: [
      ["To stop the helicopter body from spinning", "Untuk menahan badan helikopter agar tidak ikut berputar"],
      ["To cool down the passengers", "Untuk mendinginkan penumpang"],
      ["To make extra noise in the sky", "Untuk membuat suara lebih keras"],
    ],
    d: [
      "In what rescue situations can a helicopter reach places an ordinary airplane cannot?",
      "Dalam situasi penyelamatan apa helikopter bisa menjangkau tempat yang tak bisa dicapai pesawat biasa?",
    ],
  },
  "jet-airliner": {
    e: [
      "Twin turbofan jet engines zoom travelers high above the weather at 900 km/h across whole oceans!",
      "Sepasang mesin jet turbofan melesatkan penumpang tinggi di atas awan dengan kecepatan 900 km/jam melintasi samudra!",
    ],
    s: VEHICLES_ID_CATALOGUE["jet-airliner"].description,
    q: [
      "What do the upturned winglets at the tips of a jetliner's wings help do?",
      "Apa manfaat ujung sayap melengkung (winglet) pada pesawat jet penumpang?",
    ],
    a: [
      ["Reduce swirling air drag and save fuel", "Mengurangi pusaran udara dan menghemat bahan bakar"],
      ["Hold extra passenger luggage", "Menyimpan koper tambahan penumpang"],
      ["Spin like helicopter blades", "Berputar seperti baling-baling helikopter"],
    ],
    d: [
      "Why do big passenger jets cruise at 11 kilometers high where the outside air is −55 °C?",
      "Mengapa pesawat jet penumpang terbang jelajah di ketinggian 11 km padahal suhu luar −55 °C?",
    ],
  },
  rocket: {
    e: [
      "Rockets blast super-hot gas downward to push themselves skyward—even where there is no air at all!",
      "Roket menyemburkan gas super panas ke bawah untuk mendorong dirinya ke langit—bahkan di ruang tanpa udara!",
    ],
    s: VEHICLES_ID_CATALOGUE.rocket.description,
    q: [
      "Which law of physics explains how a rocket pushes itself forward in the vacuum of space?",
      "Hukum fisika apa yang menjelaskan cara roket melaju di ruang hampa antariksa?",
    ],
    a: [
      ["Newton's Third Law (Action–Reaction)", "Hukum III Newton (Aksi–Reaksi)"],
      ["Archimedes' Water Buoyancy", "Gaya Apung Archimedes"],
      ["Simple air wings", "Sayap penangkap angin"],
    ],
    d: [
      "Why must orbital rockets carry liquid oxygen along with their fuel?",
      "Mengapa roket antariksa harus membawa oksigen cair sendiri bersama bahan bakarnya?",
    ],
  },
  "space-shuttle": {
    e: [
      "The Space Shuttle blasted off like a rocket, orbited Earth, and glided home onto a runway like an airplane!",
      "Pesawat Ulang-alik meluncur bak roket, mengorbit Bumi, lalu meluncur pulang mendarat di landasan bak pesawat!",
    ],
    s: VEHICLES_ID_CATALOGUE["space-shuttle"].description,
    q: [
      "What protected the Space Shuttle's belly from 1,650 °C heat when returning to Earth?",
      "Apa yang melindungi perut Pesawat Ulang-alik dari panas 1.650 °C saat masuk kembali ke atmosfer?",
    ],
    a: [
      ["Over 24,000 black silica heat-shield tiles", "Lebih dari 24.000 ubin silika perisai panas"],
      ["Thick layers of ice", "Lapisan es yang tebal"],
      ["Giant paper umbrellas", "Payung kertas raksasa"],
    ],
    d: [
      "Why did the Space Shuttle glide home without turning on jet engines for landing?",
      "Mengapa Pesawat Ulang-alik meluncur mendarat tanpa menyalakan mesin jet?",
    ],
  },
  "space-station": {
    e: [
      "The International Space Station is a floating science home 400 km above Earth powered by giant golden solar wings!",
      "Stasiun Luar Angkasa Internasional adalah rumah riset melayang 400 km di atas Bumi bertenaga sayap panel surya emas!",
    ],
    s: VEHICLES_ID_CATALOGUE["space-station"].description,
    q: [
      "How many sunrises do astronauts aboard the ISS see every single day?",
      "Berapa kali astronaut di ISS melihat matahari terbit setiap harinya?",
    ],
    a: [
      ["16 sunrises per day", "16 matahari terbit per hari"],
      ["Only 1 sunrise per week", "Hanya 1 kali seminggu"],
      ["Zero sunrises", "Tidak pernah melihat matahari terbit"],
    ],
    d: [
      "Why do astronauts float inside the ISS even though Earth's gravity is still strong at 400 km altitude?",
      "Mengapa astronaut melayang di dalam ISS padahal gravitasi Bumi masih kuat di ketinggian 400 km?",
    ],
  },
  "mars-rover": {
    e: [
      "Mars rovers are six-wheeled robot scientists that zap rocks with lasers and drive very carefully on the Red Planet!",
      "Penjelajah Mars adalah robot ilmuwan beroda enam yang menembak batu dengan laser dan melaju hati-hati di Planet Merah!",
    ],
    s: VEHICLES_ID_CATALOGUE["mars-rover"].description,
    q: [
      "Why does the Perseverance Mars rover drive slower than a garden tortoise?",
      "Mengapa penjelajah Mars Perseverance melaju lebih lambat dari kura-kura?",
    ],
    a: [
      ["Radio signals from Earth take 5–20 minutes, so it drives cautiously", "Sinyal radio dari Bumi butuh 5–20 menit sehingga harus sangat hati-hati"],
      ["Mars has too much traffic", "Lalu lintas di Mars terlalu macet"],
      ["It has no wheels", "Ia tidak memiliki roda"],
    ],
    d: [
      "Why does Perseverance use a nuclear RTG battery instead of relying only on solar panels on Mars?",
      "Mengapa Perseverance memakai baterai nuklir RTG alih-alih hanya mengandalkan panel surya di Mars?",
    ],
  },
};
