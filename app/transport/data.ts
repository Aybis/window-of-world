export type ModeId = "land" | "sea" | "air" | "space";

export type EnvKind = "road" | "rail" | "sea" | "sky" | "orbit" | "mars";

export type L = { en: string; id: string };

export interface ModeInfo {
  id: ModeId;
  emoji: string;
  color: string;
  soft: string;
  title: L;
  shortTitle: L;
  intro: L;
  science: {
    title: L;
    body: L;
  };
}

export interface VehicleFact {
  label: L;
  value: L;
}

export interface VehicleHotspot {
  id: string;
  label: L;
  detail: L;
}

export interface VehicleInfo {
  slug: string;
  mode: ModeId;
  env: EnvKind;
  emoji: string;
  name: L;
  tagline: L;
  description: L;
  facts: VehicleFact[];
  hotspots: VehicleHotspot[];
  funFact: L;
  speedKmh: number;
}

export const MODES: ModeInfo[] = [
  {
    id: "land",
    emoji: "🚗",
    color: "#d97706",
    soft: "#fff6e5",
    title: { en: "Land Transport", id: "Transportasi Darat" },
    shortTitle: { en: "Land", id: "Darat" },
    intro: {
      en: "From humble bicycles to gleaming bullet trains, land vehicles carry billions of people across cities and continents every day. Clever wheels, motors, and steel rails turn energy into smooth motion over Earth's surface.",
      id: "Dari sepeda sederhana hingga kereta cepat berkilau, kendaraan darat mengantar miliaran orang melintasi kota dan benua setiap hari. Roda pintar, motor, dan rel baja mengubah energi menjadi gerak yang mulus di permukaan Bumi.",
    },
    science: {
      title: { en: "Wheels, Friction & Steel Rails", id: "Roda, Gesekan & Rel Baja" },
      body: {
        en: "A rolling wheel shrinks sliding friction so vehicles glide farther with less energy. Rubber tires grip asphalt so cars can steer and brake safely, while hard steel wheels on smooth steel rails create almost zero rolling resistance so high-speed trains can cruise effortlessly.",
        id: "Roda yang berputar mengurangi gaya gesek geser sehingga kendaraan melaju lebih jauh dengan energi lebih hemat. Ban karet mencengkeram aspal agar mobil bisa berbelok dan mengerem aman, sedangkan roda baja di atas rel baja hampir tanpa hambatan sehingga kereta cepat bisa melesat mulus.",
      },
    },
  },
  {
    id: "sea",
    emoji: "🚢",
    color: "#0284c7",
    soft: "#e8f6ff",
    title: { en: "Sea Transport", id: "Transportasi Laut" },
    shortTitle: { en: "Sea", id: "Laut" },
    intro: {
      en: "More than 70% of Earth is covered by water, and ships have connected distant islands and nations for thousands of years. Today, wooden schooners, car ferries, giant container ships, and submarines all harness the oceans in different ways.",
      id: "Lebih dari 70% permukaan Bumi tertutup air, dan kapal telah menghubungkan pulau-pulau serta bangsa selama ribuan tahun. Kini, kapal layar kayu, feri penyeberangan, kapal kontainer raksasa, dan kapal selam memanfaatkan samudra dengan cara berbeda.",
    },
    science: {
      title: { en: "Buoyancy (Archimedes' Principle)", id: "Gaya Apung (Prinsip Archimedes)" },
      body: {
        en: "An object floats when it pushes aside water weighing at least as much as the object itself. Steel ships float because their hollow hulls trap huge amounts of air, making their average density lower than seawater. Submarines flood ballast tanks with water to dive and pump it out with air to rise.",
        id: "Benda mengapung jika ia memindahkan air yang beratnya sama dengan berat benda itu. Kapal baja tetap mengapung karena lambungnya yang berongga menyimpan banyak udara, sehingga massa jenis rata-ratanya lebih kecil dari air laut. Kapal selam mengisi tangki pemberat dengan air untuk menyelam dan memompanya keluar dengan udara untuk naik.",
      },
    },
  },
  {
    id: "air",
    emoji: "✈️",
    color: "#0ea5e9",
    soft: "#ebf8ff",
    title: { en: "Air Transport", id: "Transportasi Udara" },
    shortTitle: { en: "Air", id: "Udara" },
    intro: {
      en: "Ever since the first balloon drifted over Paris, humans have dreamed of soaring through the clouds. Modern aircraft shrink oceans into hours, carrying travelers, medicine, and rescue teams across mountains and seas.",
      id: "Sejak balon udara pertama melayang di atas Paris, manusia bermimpi terbang menembus awan. Pesawat modern memangkas perjalanan melintasi samudra menjadi hitungan jam, membawa penumpang, obat-obatan, dan tim penyelamat.",
    },
    science: {
      title: { en: "The Four Forces of Flight", id: "Empat Gaya Penerbangan" },
      body: {
        en: "Every aircraft balances four forces: Lift pushes upward from curved wings or spinning blades, Weight pulls downward from gravity, Thrust pushes forward from engines or propellers, and Drag pulls backward through the air. When lift beats weight, the craft climbs!",
        id: "Setiap pesawat menyeimbangkan empat gaya: Gaya Angkat (Lift) mendorong ke atas dari sayap melengkung atau baling-baling, Berat (Weight) menarik ke bawah karena gravitasi, Gaya Dorong (Thrust) dari mesin, dan Hambatan (Drag) dari udara. Saat gaya angkat mengalahkan berat, pesawat pun naik!",
      },
    },
  },
  {
    id: "space",
    emoji: "🚀",
    color: "#7c3aed",
    soft: "#f4efff",
    title: { en: "Aerospace & Space", id: "Antariksa & Dirgantara" },
    shortTitle: { en: "Space", id: "Antariksa" },
    intro: {
      en: "Beyond Earth's sky there is no air for wings or propellers, so spacecraft must carry their own power and oxygen. From reusable rockets to space stations and Martian rovers, aerospace engineering lets humanity explore new worlds.",
      id: "Di luar langit Bumi tidak ada udara untuk sayap atau baling-baling, sehingga wahana antariksa harus membawa bahan bakar dan oksigen sendiri. Dari roket yang bisa dipakai ulang hingga stasiun luar angkasa dan penjelajah Mars, teknik dirgantara membuka penjelajahan dunia baru.",
    },
    science: {
      title: { en: "Action–Reaction & Orbital Speed", id: "Aksi–Reaksi & Kecepatan Orbit" },
      body: {
        en: "By Newton's Third Law, rockets shoot hot gas downward at huge speed, which pushes the rocket upward—even in the vacuum of space! To stay in orbit around Earth without falling back, a spacecraft must fly sideways at roughly 28,000 km/h (7.8 km/s) so Earth curves away beneath it.",
        id: "Menurut Hukum III Newton, roket menyemburkan gas panas ke bawah dengan sangat cepat sehingga mendorong roket naik—bahkan di ruang hampa! Agar tetap mengorbit tanpa jatuh ke Bumi, wahana harus melaju ke samping sekitar 28.000 km/jam (7,8 km/detik) mengikuti kelengkungan Bumi.",
      },
    },
  },
];

export const VEHICLES: VehicleInfo[] = [
  // ===================== LAND =====================
  {
    slug: "bicycle",
    mode: "land",
    env: "road",
    emoji: "🚲",
    name: { en: "Bicycle", id: "Sepeda" },
    tagline: { en: "Clean, human-powered two-wheeler", id: "Kendaraan roda dua bertenaga manusia" },
    description: {
      en: "The bicycle is one of the most efficient machines ever invented, turning leg power directly into forward speed through a simple chain and gears. It evolved from the wooden Draisine of 1817 into the classic diamond-frame safety bicycle of 1885.",
      id: "Sepeda adalah salah satu mesin paling efisien yang pernah dibuat, mengubah tenaga kayuhan kaki langsung menjadi kecepatan lewat rantai dan gir. Ia berkembang dari Draisine kayu tahun 1817 menjadi sepeda aman berangka berlian pada tahun 1885.",
    },
    facts: [
      { label: { en: "First / Invented", id: "Ditemukan" }, value: { en: "1817 (Draisine) · 1885 (Safety bike)", id: "1817 (Draisine) · 1885 (Sepeda modern)" } },
      { label: { en: "Inventors", id: "Penemu" }, value: { en: "Karl von Drais · John Kemp Starley", id: "Karl von Drais · John Kemp Starley" } },
      { label: { en: "Cruising Speed", id: "Kecepatan" }, value: { en: "~15–25 km/h", id: "~15–25 km/jam" } },
      { label: { en: "Real Size", id: "Ukuran Asli" }, value: { en: "~1.75 m long · 10–14 kg", id: "~1,75 m panjang · 10–14 kg" } },
      { label: { en: "Power / Fleet", id: "Tenaga / Jumlah" }, value: { en: "Pedal power · ~1 billion worldwide", id: "Tenaga kayuh · ~1 miliar di dunia" } },
    ],
    hotspots: [
      {
        id: "chain-gears",
        label: { en: "Chain & Gears", id: "Rantai & Gir" },
        detail: {
          en: "The metal chain transfers spinning force from the front chainring to the rear wheel hub. Different gear sizes make climbing steep hills or sprinting on flat roads much easier.",
          id: "Rantai logam menyalurkan putaran dari gir depan ke hub roda belakang. Ukuran gir berbeda membantu saat menanjak curam atau melaju cepat di jalan datar.",
        },
      },
      {
        id: "pedals",
        label: { en: "Pedals & Crank", id: "Pedal & Engkol" },
        detail: {
          en: "Each pedal sits on a lever arm called a crank. Pushing downward spins the crank in a circle, giving riders steady mechanical leverage.",
          id: "Setiap pedal terpasang pada lengan tuas bernama engkol. Kayuhan kaki ke bawah memutar engkol dan melipatgandakan tenaga.",
        },
      },
      {
        id: "handlebar-brakes",
        label: { en: "Handlebar & Brakes", id: "Setang & Rem" },
        detail: {
          en: "Turning the drop handlebar pivots the front fork to steer. Squeezing the brake levers pulls cables that clamp rubber pads or discs to stop the wheels safely.",
          id: "Memutar setang menggerakkan garpu depan untuk berbelok. Menekan tuas rem menarik kabel yang menjepit roda agar sepeda berhenti aman.",
        },
      },
      {
        id: "tires",
        label: { en: "Spoked Wheels & Tires", id: "Roda Berjari-jari & Ban" },
        detail: {
          en: "Dozens of thin tensioned spokes keep each wheel super strong yet remarkably light, while air-filled rubber tires cushion bumps and grip the road.",
          id: "Puluhan jari-jari tipis yang tegang membuat roda sangat kuat tetapi ringan, sementara ban karet berisi angin meredam guncangan.",
        },
      },
    ],
    funFact: {
      en: "There are roughly 1 billion bicycles in the world—about twice as many as passenger cars! A cyclist uses far less energy per kilometer than even a walking human.",
      id: "Ada sekitar 1 miliar sepeda di dunia—kurang lebih dua kali lipat jumlah mobil penumpang! Pengendara sepeda bahkan lebih hemat energi per kilometer dibandingkan orang yang berjalan kaki.",
    },
    speedKmh: 25,
  },
  {
    slug: "electric-car",
    mode: "land",
    env: "road",
    emoji: "🚗",
    name: { en: "Electric Car", id: "Mobil Listrik" },
    tagline: { en: "Quiet, zero-exhaust modern automobile", id: "Mobil modern senyap tanpa asap knalpot" },
    description: {
      en: "Modern cars descend from Karl Benz's 1886 Patent-Motorwagen, the first petrol automobile. Electric cars replace fuel tanks and noisy pistons with a flat under-floor battery pack and a whisper-quiet electric motor that produces zero tailpipe exhaust.",
      id: "Mobil modern bermula dari Benz Patent-Motorwagen tahun 1886, mobil bensin pertama di dunia. Mobil listrik mengganti tangki bensin dan piston bising dengan baterai datar di bawah lantai serta motor listrik yang sangat senyap tanpa asap knalpot.",
    },
    facts: [
      { label: { en: "First Car", id: "Mobil Pertama" }, value: { en: "1886 (Benz Patent-Motorwagen)", id: "1886 (Benz Patent-Motorwagen)" } },
      { label: { en: "Inventor", id: "Penemu" }, value: { en: "Karl Benz (Germany)", id: "Karl Benz (Jerman)" } },
      { label: { en: "Top Speed", id: "Kecepatan Maks." }, value: { en: "~180 km/h", id: "~180 km/jam" } },
      { label: { en: "Real Size", id: "Ukuran Asli" }, value: { en: "~4.6 m long · 5 seats", id: "~4,6 m panjang · 5 kursi" } },
      { label: { en: "Power System", id: "Sumber Tenaga" }, value: { en: "Lithium-ion battery · 400–550 km range", id: "Baterai litium-ion · jarak 400–550 km" } },
    ],
    hotspots: [
      {
        id: "battery",
        label: { en: "Under-Floor Battery", id: "Baterai Bawah Lantai" },
        detail: {
          en: "Thousands of rechargeable lithium-ion cells sit flat under the cabin floor. Placing this heavy weight low gives the car super stable cornering and extra cabin room.",
          id: "Ribuan sel baterai litium-ion tersusun datar di bawah lantai kabin. Posisi bobot yang rendah membuat mobil sangat stabil saat berbelok.",
        },
      },
      {
        id: "motor",
        label: { en: "Electric Motor", id: "Motor Listrik" },
        detail: {
          en: "Compact magnets and copper coils spin the wheels instantly with no gearbox lag. When you slow down, the motor acts as a generator (regenerative braking) to recharge the battery.",
          id: "Magnet dan lilitan tembaga memutar roda secara instan tanpa jeda transmisi. Saat mengerem, motor berubah menjadi generator (pengereman regeneratif) yang mengisi ulang baterai.",
        },
      },
      {
        id: "headlights",
        label: { en: "LED Headlights", id: "Lampu Depan LED" },
        detail: {
          en: "Bright LED light bars light up dark roads clearly while sipping far less electricity than old halogen bulbs, helping extend driving range.",
          id: "Lampu LED terang menerangi jalan di malam hari dengan konsumsi listrik jauh lebih hemat dibandingkan lampu pijar lama.",
        },
      },
      {
        id: "charging-port",
        label: { en: "Charging Port", id: "Port Pengisian Daya" },
        detail: {
          en: "Instead of filling up with petrol, drivers plug in at home overnight or use a fast DC charger to top up from 10% to 80% in about 20–30 minutes.",
          id: "Alih-alih mengisi bensin, pengemudi mencolokkan kabel daya di rumah atau stasiun pengisian cepat (10% ke 80% dalam sekitar 20–30 menit).",
        },
      },
      {
        id: "tires",
        label: { en: "Alloy Wheels & Tires", id: "Velg & Ban" },
        detail: {
          en: "Low-rolling-resistance rubber tires and aerodynamic wheel covers reduce drag and keep highway rides smooth and quiet.",
          id: "Ban dengan hambatan gulir rendah dan desain velg aerodinamis mengurangi hambatan udara sekaligus membuat perjalanan tenang.",
        },
      },
    ],
    funFact: {
      en: "When an electric car coasts downhill, regenerative braking captures kinetic energy back into electricity—saving up to 20% more range in stop-and-go city traffic!",
      id: "Saat mobil listrik menuruni bukit, pengereman regeneratif mengubah energi gerak kembali menjadi listrik—menghemat hingga 20% daya baterai di kemacetan kota!",
    },
    speedKmh: 180,
  },
  {
    slug: "petrol-car",
    mode: "land",
    env: "road",
    emoji: "🚘",
    name: { en: "Petrol Car", id: "Mobil Bensin" },
    tagline: { en: "Classic piston-engine road traveler", id: "Mobil klasik bermesin piston pembakaran" },
    description: {
      en: "Inspired by Karl Benz's 1886 Patent-Motorwagen, petrol cars powered the 20th century by burning tiny drops of fuel inside metal cylinders. Pushing pistons turn the wheels smoothly while drivers steer across towns and mountain highways.",
      id: "Terinspirasi dari Benz Patent-Motorwagen tahun 1886, mobil bensin menggerakkan dunia modern dengan membakar tetesan kecil bahan bakar di dalam silinder logam. Gerakan piston memutar roda dengan kuat untuk menjelajahi kota dan pegunungan.",
    },
    facts: [
      { label: { en: "First Car", id: "Mobil Pertama" }, value: { en: "1886 (Benz Patent-Motorwagen)", id: "1886 (Benz Patent-Motorwagen)" } },
      { label: { en: "Engine Type", id: "Jenis Mesin" }, value: { en: "4-cylinder petrol piston engine", id: "Mesin bensin 4 silinder piston" } },
      { label: { en: "Top Speed", id: "Kecepatan Maks." }, value: { en: "~180–210 km/h", id: "~180–210 km/jam" } },
      { label: { en: "Real Size", id: "Ukuran Asli" }, value: { en: "~4.5 m long · 5 seats", id: "~4,5 m panjang · 5 kursi" } },
      { label: { en: "Fuel System", id: "Bahan Bakar" }, value: { en: "Gasoline tank · ~600 km range", id: "Tangki bensin · jarak ~600 km" } },
    ],
    hotspots: [
      {
        id: "engine",
        label: { en: "Piston Engine", id: "Mesin Piston" },
        detail: {
          en: "Four metal pistons bounce up and down thousands of times every minute inside cylinders to spin the driveshaft and roll the tires forward!",
          id: "Empat piston logam bergerak naik-turun ribuan kali setiap menit di dalam silinder untuk memutar poros dan menggerakkan roda!",
        },
      },
      {
        id: "fuel-tank",
        label: { en: "Fuel Cap & Tank", id: "Tangki Bensin" },
        detail: {
          en: "Liquid petrol pours in at the fuel station and travels along tiny sealed pipes to the front engine whenever the driver presses the pedal.",
          id: "Bensin cair diisi di SPBU lalu dialirkan melalui pipa kecil menuju ruang mesin di depan saat pedal gas ditekan.",
        },
      },
      {
        id: "exhaust",
        label: { en: "Exhaust Pipe", id: "Pipa Knalpot" },
        detail: {
          en: "Leftover warm gas leaves quietly out the back pipe after passing through filters—which is why newer cars are switching to clean electric batteries!",
          id: "Gas sisa pembakaran keluar melalui pipa knalpot di belakang setelah disaring—itulah sebabnya mobil modern kini beralih ke listrik!",
        },
      },
      {
        id: "tires",
        label: { en: "Grip Wheels & Tires", id: "Roda & Ban Karet" },
        detail: {
          en: "Grooved rubber tires hug wet or sunny asphalt so the car turns corners steadily and stops safely at crosswalks.",
          id: "Ban karet beralur mencengkeram aspal saat hujan maupun panas agar mobil stabil berbelok dan berhenti aman.",
        },
      },
    ],
    funFact: {
      en: "The very first car in 1886 only had three bicycle-style wheels and went slower than a kid riding a bike—about 16 km/h!",
      id: "Mobil pertama tahun 1886 hanya punya tiga roda mirip sepeda dan melaju sekitar 16 km/jam—lebih pelan dari sepeda balap!",
    },
    speedKmh: 190,
  },
  {
    slug: "city-bus",
    mode: "land",
    env: "road",
    emoji: "🚌",
    name: { en: "City Bus", id: "Bus Kota" },
    tagline: { en: "Everyday hero reducing city traffic", id: "Pahlawan harian pengurai kemacetan kota" },
    description: {
      en: "One single city bus can carry 60 to 80 passengers—replacing dozens of private cars and saving huge amounts of road space and fuel. In Indonesia, TransJakarta launched in 2004 and grew into one of the world's longest Bus Rapid Transit (BRT) networks.",
      id: "Satu bus kota dapat mengangkut 60 hingga 80 penumpang—menggantikan puluhan mobil pribadi dan menghemat ruang jalan serta bahan bakar. Di Indonesia, TransJakarta hadir sejak 2004 dan menjadi salah satu jaringan BRT terpanjang di dunia.",
    },
    facts: [
      { label: { en: "Network Example", id: "Contoh Jaringan" }, value: { en: "TransJakarta BRT (since 2004)", id: "BRT TransJakarta (sejak 2004)" } },
      { label: { en: "Capacity", id: "Kapasitas" }, value: { en: "60–80 passengers per bus", id: "60–80 penumpang per bus" } },
      { label: { en: "Cruising Speed", id: "Kecepatan" }, value: { en: "~60–80 km/h", id: "~60–80 km/jam" } },
      { label: { en: "Real Size", id: "Ukuran Asli" }, value: { en: "~12 m long · 3.2 m tall", id: "~12 m panjang · 3,2 m tinggi" } },
      { label: { en: "Power", id: "Tenaga" }, value: { en: "Clean diesel, CNG, or electric", id: "Diesel bersih, BBG, atau listrik" } },
    ],
    hotspots: [
      {
        id: "doors",
        label: { en: "Wide Folding Doors", id: "Pintu Lipat Lebar" },
        detail: {
          en: "Pneumatic (air-powered) wide doors let dozens of commuters board and exit quickly at every bus stop so the schedule stays fast.",
          id: "Pintu lebar bertenaga udara bertekanan memungkinkan puluhan penumpang naik dan turun dengan cepat di setiap halte.",
        },
      },
      {
        id: "engine",
        label: { en: "Rear Engine Bay", id: "Ruang Mesin Belakang" },
        detail: {
          en: "Modern city buses tuck the engine or electric drive unit at the rear, leaving a low, flat floor for wheelchairs, strollers, and easy boarding.",
          id: "Bus kota modern menempatkan mesin atau penggerak listrik di bagian belakang sehingga lantai kabin bisa rendah dan ramah kursi roda.",
        },
      },
      {
        id: "destination-sign",
        label: { en: "LED Destination Sign", id: "Papan Rute LED" },
        detail: {
          en: "The glowing amber LED display above the windshield tells waiting passengers the route number and final stop clearly, day or night.",
          id: "Layar LED berwarna kuning di atas kaca depan menampilkan nomor koridor dan tujuan akhir agar mudah terbaca siang maupun malam.",
        },
      },
      {
        id: "roof-ac",
        label: { en: "Roof Air Conditioning", id: "Unit AC Atap" },
        detail: {
          en: "A powerful cooling module sits on top of the roof to push fresh, cool air evenly down the passenger aisle even in tropical heat.",
          id: "Pendingin udara berkapasitas besar dipasang di atas atap untuk mengalirkan udara sejuk merata ke seluruh kabin di cuaca tropis.",
        },
      },
    ],
    funFact: {
      en: "TransJakarta's dedicated busway corridors stretch over 250 km across Jakarta, helping hundreds of thousands of commuters skip traffic jams every single day.",
      id: "Jalur khusus busway TransJakarta membentang lebih dari 250 km di seluruh Jakarta, membantu ratusan ribu penumpang menghindari kemacetan setiap hari.",
    },
    speedKmh: 80,
  },
  {
    slug: "high-speed-train",
    mode: "land",
    env: "rail",
    emoji: "🚄",
    name: { en: "High-Speed Train", id: "Kereta Cepat" },
    tagline: { en: "Bullet-nosed rocket on steel rails", id: "Kereta berhidung peluru di atas rel baja" },
    description: {
      en: "Japan pioneered the Shinkansen bullet train in 1964, transforming rail travel forever. In October 2023, Indonesia launched Whoosh—connecting Jakarta and Bandung across 142 km at speeds up to 350 km/h in about 45 minutes!",
      id: "Jepang memelopori kereta peluru Shinkansen pada tahun 1964 yang mengubah dunia perjalanan rel. Pada Oktober 2023, Indonesia meluncurkan Whoosh—menghubungkan Jakarta dan Bandung sejauh 142 km dengan kecepatan hingga 350 km/jam dalam sekitar 45 menit!",
    },
    facts: [
      { label: { en: "First / Local", id: "Pertama / Lokal" }, value: { en: "1964 Shinkansen · Oct 2023 Whoosh", id: "1964 Shinkansen · Okt 2023 Whoosh" } },
      { label: { en: "Route Example", id: "Contoh Rute" }, value: { en: "Jakarta–Bandung (142 km)", id: "Jakarta–Bandung (142 km)" } },
      { label: { en: "Top Speed", id: "Kecepatan Maks." }, value: { en: "350 km/h", id: "350 km/jam" } },
      { label: { en: "Real Size", id: "Ukuran Asli" }, value: { en: "~209 m (8 cars)", id: "~209 m (8 gerbong)" } },
      { label: { en: "Power", id: "Tenaga" }, value: { en: "25 kV overhead electric catenary", id: "Listrik aliran atas 25 kV" } },
    ],
    hotspots: [
      {
        id: "pantograph",
        label: { en: "Pantograph", id: "Pantograf" },
        detail: {
          en: "This hinged spring arm glides lightly against the overhead wire, collecting thousands of volts of electricity continuously without sparking off.",
          id: "Lengan berpegas di atap ini menempel lembut pada kabel listrik atas untuk menyalurkan tegangan tinggi terus-menerus selama kereta melaju.",
        },
      },
      {
        id: "aero-nose",
        label: { en: "Aerodynamic Nose", id: "Hidung Aerodinamis" },
        detail: {
          en: "Shaped like a kingfisher's beak, the long streamlined nose slices smoothly through air and prevents loud pressure booms when entering tunnels.",
          id: "Terinspirasi paruh burung raja udang, hidung panjang nan ramping ini membelah udara dengan mulus dan meredam dentuman tekanan di dalam terowongan.",
        },
      },
      {
        id: "bogies",
        label: { en: "Wheel Bogies", id: "Bogie Roda" },
        detail: {
          en: "Heavy steel trucks beneath each car house electric traction motors, powerful disc brakes, and air springs that keep your cup of tea steady at 350 km/h.",
          id: "Rangka baja kokoh di bawah setiap gerbong menampung motor traksi, rem cakram kuat, dan suspensi udara agar kabin tetap tenang di 350 km/jam.",
        },
      },
      {
        id: "cabin",
        label: { en: "Pressurized Cabin", id: "Kabin Bertekanan" },
        detail: {
          en: "Airtight sealed windows and gentle cabin pressure control stop passengers' ears from popping as the train blasts in and out of mountain tunnels.",
          id: "Kaca kedap udara dan pengatur tekanan kabin mencegah telinga penumpang berdengung saat kereta menembus terowongan pegunungan.",
        },
      },
    ],
    funFact: {
      en: "Whoosh stands for 'Waktu Hemat, Operasi Optimal, Sistem Hebat'—and it also echoes the sound the train makes as it flashes past at 350 km/h!",
      id: "Nama 'Whoosh' adalah singkatan dari Waktu Hemat, Operasi Optimal, Sistem Hebat—sekaligus meniru bunyi desing kereta saat melesat di 350 km/jam!",
    },
    speedKmh: 350,
  },

  // ===================== SEA =====================
  {
    slug: "pinisi",
    mode: "sea",
    env: "sea",
    emoji: "⛵",
    name: { en: "Pinisi Ship", id: "Kapal Pinisi" },
    tagline: { en: "Legendary Bugis–Makassar wooden schooner", id: "Kapal layar kayu legendaris Bugis–Makassar" },
    description: {
      en: "Handcrafted by master shipwrights of South Sulawesi without modern blueprints, the Pinisi is a proud maritime icon of Indonesia. Powered by seven sweeping sails across two tall masts, Pinisi boatbuilding was inscribed on UNESCO's Intangible Cultural Heritage list in 2017.",
      id: "Dibuat dengan tangan oleh para ahli pembuat kapal Sulawesi Selatan tanpa cetak biru modern, Pinisi adalah ikon bahari kebanggaan Indonesia. Menggunakan tujuh layar megah di dua tiang tinggi, tradisi pembuatan kapal Pinisi diakui sebagai Warisan Budaya Takbenda UNESCO pada 2017.",
    },
    facts: [
      { label: { en: "UNESCO Heritage", id: "Pengakuan UNESCO" }, value: { en: "2017 Intangible Cultural Heritage", id: "Warisan Budaya Takbenda 2017" } },
      { label: { en: "Origin", id: "Asal" }, value: { en: "Bugis–Makassar, South Sulawesi", id: "Bugis–Makassar, Sulawesi Selatan" } },
      { label: { en: "Sailing Speed", id: "Kecepatan" }, value: { en: "~12–18 km/h (under wind)", id: "~12–18 km/jam (tenaga angin)" } },
      { label: { en: "Real Size", id: "Ukuran Asli" }, value: { en: "~25–45 m long · 2 masts, 7 sails", id: "~25–45 m panjang · 2 tiang, 7 layar" } },
      { label: { en: "Craftsmanship", id: "Konstruksi" }, value: { en: "Ironwood hull · wooden dowels", id: "Kayu ulin & jati · pasak kayu" } },
    ],
    hotspots: [
      {
        id: "masts",
        label: { en: "Two Tall Masts", id: "Dua Tiang Utama" },
        detail: {
          en: "The forward mainmast and shorter aft mizzen mast support the towering sail rigging while spreading wind force evenly along the keel.",
          id: "Tiang depan yang lebih tinggi dan tiang belakang menopang sistem layar sambil menyebarkan tekanan angin secara seimbang ke lunas kapal.",
        },
      },
      {
        id: "sails",
        label: { en: "Seven Iconic Sails", id: "Tujuh Layar Ikonik" },
        detail: {
          en: "Traditional Pinisi carry seven sails—symbolizing the seven oceans and seven verses of tradition. Curved sails act like vertical wings to catch wind from the side.",
          id: "Pinisi tradisional memiliki tujuh layar yang melambangkan tujuh samudra. Layar yang menggembung bekerja layaknya sayap vertikal penangkap angin.",
        },
      },
      {
        id: "hull",
        label: { en: "Wooden Plank Hull", id: "Lambung Kayu Ulin" },
        detail: {
          en: "Surprisingly, Pinisi builders construct the outer wooden plank shell first, then fit the internal ribs inside—joining planks with sturdy wooden pegs.",
          id: "Uniknya, pengrajin Pinisi merakit kulit papan lambung lebih dulu sebelum memasang rangka dalam, menyambung papan dengan pasak kayu yang kokoh.",
        },
      },
      {
        id: "rudder",
        label: { en: "Stern Rudders", id: "Kemudi Buritan" },
        detail: {
          en: "Twin long wooden steering oars near the stern swing left or right to deflect flowing seawater and steer the vessel gracefully through waves.",
          id: "Dua kemudi kayu panjang di buritan mengarah ke kiri atau kanan untuk membelokkan arus air dan mengarahkan kapal dengan luwes.",
        },
      },
    ],
    funFact: {
      en: "The song 'Nenek Moyangku Orang Pelaut' celebrates Indonesia's seafaring ancestors—the very tradition that built the mighty Pinisi!",
      id: "Lagu 'Nenek Moyangku Orang Pelaut' mengisahkan keberanian pelaut Nusantara yang melahirkan tradisi pembuatan kapal Pinisi nan agung!",
    },
    speedKmh: 15,
  },
  {
    slug: "ferry",
    mode: "sea",
    env: "sea",
    emoji: "⛴️",
    name: { en: "Ro-Ro Ferry", id: "Kapal Feri" },
    tagline: { en: "Roll-on, roll-off island connector", id: "Penghubung pulau untuk penumpang & kendaraan" },
    description: {
      en: "A Roll-on/Roll-off (Ro-Ro) ferry lets cars, buses, and trucks drive straight onboard across a hinged ramp and drive straight off at the next island. Busy crossings like Merak–Bakauheni across the Sunda Strait link Java and Sumatra round the clock.",
      id: "Kapal feri Ro-Ro (Roll-on/Roll-off) memungkinkan mobil, bus, dan truk langsung naik ke geladak melalui rampa lalu keluar lagi di pulau tujuan. Rute sibuk seperti Merak–Bakauheni di Selat Sunda menghubungkan Jawa dan Sumatra sepanjang hari.",
    },
    facts: [
      { label: { en: "Famous Crossing", id: "Rute Terkenal" }, value: { en: "Merak–Bakauheni (Sunda Strait)", id: "Merak–Bakauheni (Selat Sunda)" } },
      { label: { en: "Type", id: "Jenis Kapal" }, value: { en: "Roll-on / Roll-off (Ro-Ro)", id: "Roll-on / Roll-off (Ro-Ro)" } },
      { label: { en: "Cruising Speed", id: "Kecepatan" }, value: { en: "~28–35 km/h (~16 knots)", id: "~28–35 km/jam (~16 knot)" } },
      { label: { en: "Real Size", id: "Ukuran Asli" }, value: { en: "~100–140 m long · multiple decks", id: "~100–140 m panjang · banyak dek" } },
      { label: { en: "Capacity", id: "Kapasitas" }, value: { en: "800+ passengers · 100+ vehicles", id: "800+ penumpang · 100+ kendaraan" } },
    ],
    hotspots: [
      {
        id: "car-ramp",
        label: { en: "Bow Vehicle Ramp", id: "Rampa Kendaraan Haluan" },
        detail: {
          en: "Heavy hydraulic cables lower this steel bridge onto the pier so cars, motorbikes, and cargo trucks roll straight onto the sheltered car deck.",
          id: "Kabel hidrolik menurunkan jembatan baja ini ke dermaga agar mobil, motor, dan truk langsung masuk ke dek parkir.",
        },
      },
      {
        id: "bridge",
        label: { en: "Navigation Bridge", id: "Anjungan Kemudi" },
        detail: {
          en: "Perched high at the front for panoramic visibility, the bridge houses radar, GPS charts, radios, and the captain's steering console.",
          id: "Berada di dek paling atas demi pandangan luas, anjungan menyimpan radar, peta GPS, radio laut, serta konsol kemudi kapten.",
        },
      },
      {
        id: "lifeboats",
        label: { en: "Orange Lifeboats", id: "Sekoci Penyelamat" },
        detail: {
          en: "Bright orange for instant spotting against blue water, these emergency boats sit on swing-out arms ready to launch in minutes if needed.",
          id: "Dicat oranye terang agar mudah terlihat di lautan biru, perahu darurat ini siap diturunkan dengan cepat saat keadaan darurat.",
        },
      },
      {
        id: "funnel",
        label: { en: "Exhaust Funnel", id: "Cerobong Asap" },
        detail: {
          en: "Engine exhaust vents high above the passenger decks while showing off the ferry company's bold colored stripes.",
          id: "Gas buang mesin dialirkan tinggi ke atas dek penumpang sekaligus menampilkan ciri khas warna garis perusahaan pelayaran.",
        },
      },
    ],
    funFact: {
      en: "The Merak–Bakauheni strait crossing is only about 28 km wide—so on clear days you can actually spot the opposite island from the open top deck!",
      id: "Penyeberangan Selat Sunda Merak–Bakauheni hanya berjarak sekitar 28 km—saat cuaca cerah, pulau seberang sudah terlihat jelas dari dek atas!",
    },
    speedKmh: 30,
  },
  {
    slug: "container-ship",
    mode: "sea",
    env: "sea",
    emoji: "🚢",
    name: { en: "Container Ship", id: "Kapal Kontainer" },
    tagline: { en: "Floating city moving global trade", id: "Kota terapung pengangkut perdagangan dunia" },
    description: {
      en: "Before standardized steel shipping containers were invented in 1956, loading a ship took weeks by hand. Today, mega container ships stretching 400 meters long carry up to 24,000 colorful boxes filled with shoes, toys, food, and laptops across entire oceans.",
      id: "Sebelum peti kemas baja standar ditemukan pada 1956, memuat barang ke kapal memakan waktu berminggu-minggu. Kini, kapal kontainer raksasa sepanjang 400 meter mampu mengangkut hingga 24.000 kotak berwarna-warni berisi makanan, mainan, hingga elektronik melintasi samudra.",
    },
    facts: [
      { label: { en: "Container Invented", id: "Peti Kemas Ditemukan" }, value: { en: "1956 (standardized steel box)", id: "1956 (kotak baja standar)" } },
      { label: { en: "Inventor", id: "Penemu" }, value: { en: "Malcom McLean (USA)", id: "Malcom McLean (AS)" } },
      { label: { en: "Cruising Speed", id: "Kecepatan" }, value: { en: "~40–45 km/h (~22–24 knots)", id: "~40–45 km/jam (~22–24 knot)" } },
      { label: { en: "Real Size", id: "Ukuran Asli" }, value: { en: "Up to ~400 m long (4 football fields!)", id: "Hingga ~400 m (4 lapangan bola!)" } },
      { label: { en: "Capacity", id: "Kapasitas" }, value: { en: "Up to ~24,000 TEU containers", id: "Hingga ~24.000 kontainer TEU" } },
    ],
    hotspots: [
      {
        id: "containers",
        label: { en: "Stacked Containers", id: "Tumpukan Kontainer" },
        detail: {
          en: "Every steel box shares exact corner twist-lock dimensions so cranes can stack them high like LEGO bricks and transfer them straight onto trains or trucks.",
          id: "Semua kotak baja punya ukuran pengunci sudut seragam sehingga derek pelabuhan bisa menumpuknya seperti balok LEGO lalu memindahkannya langsung ke truk atau kereta.",
        },
      },
      {
        id: "bridge",
        label: { en: "Bridge Tower", id: "Menara Anjungan" },
        detail: {
          en: "Rising tall above the cargo stacks, the navigation tower gives the crew a clear view far over the bow—often with a small crew living in cabins below.",
          id: "Menjulang tinggi melewati tumpukan kontainer, menara navigasi memberi pandangan jauh ke depan sekaligus menjadi area kabin tempat tinggal awak kapal.",
        },
      },
      {
        id: "bulbous-bow",
        label: { en: "Bulbous Bow", id: "Haluan Bulbous" },
        detail: {
          en: "The rounded bulb sticking out just below the waterline reshapes the bow wave to cancel drag, saving millions of liters of fuel over the ship's lifetime.",
          id: "Tonjolan bulat tepat di bawah garis air ini membentuk gelombang tandingan untuk mengurangi hambatan air dan menghemat sangat banyak bahan bakar.",
        },
      },
      {
        id: "propeller",
        label: { en: "Giant Propeller", id: "Baling-baling Raksasa" },
        detail: {
          en: "Driven by colossal marine diesel engines, a single bronze propeller taller than a two-story house pushes hundreds of thousands of tons steadily forward.",
          id: "Diputar mesin diesel laut raksasa, satu baling-baling perunggu setinggi rumah dua lantai mendorong muatan ratusan ribu ton melintasi samudra.",
        },
      },
    ],
    funFact: {
      en: "Around 90% of everything you buy that travels between countries spends part of its journey inside a humble steel shipping container!",
      id: "Sekitar 90% barang antarnegara yang kita gunakan sehari-hari pernah menempuh perjalanan di dalam peti kemas baja di atas kapal laut!",
    },
    speedKmh: 45,
  },
  {
    slug: "submarine",
    mode: "sea",
    env: "sea",
    emoji: "🤿",
    name: { en: "Submarine", id: "Kapal Selam" },
    tagline: { en: "Deep-diving ocean explorer", id: "Penjelajah bawah laut bertangki pemberat" },
    description: {
      en: "Submarines travel smoothly both on the surface and far beneath the waves. Early designs date back to the wooden Turtle of 1775, while modern steel submarines use ballast tanks, hydroplanes, sonar, and periscopes to navigate the dark ocean.",
      id: "Kapal selam mampu melaju mulus di permukaan maupun jauh di bawah gelombang laut. Rancangan awalnya dimulai dari Turtle tahun 1775, sedangkan kapal selam modern memakai tangki pemberat, sayap selam, sonar, dan periskop untuk menjelajahi laut gelap.",
    },
    facts: [
      { label: { en: "First Submarine", id: "Kapal Selam Pertama" }, value: { en: "1775 (Turtle, David Bushnell)", id: "1775 (Turtle, David Bushnell)" } },
      { label: { en: "Diving System", id: "Sistem Selam" }, value: { en: "Floodable ballast tanks", id: "Tangki pemberat air & udara" } },
      { label: { en: "Submerged Speed", id: "Kecepatan Bawah Air" }, value: { en: "~35–45 km/h (~20–25 knots)", id: "~35–45 km/jam (~20–25 knot)" } },
      { label: { en: "Real Size", id: "Ukuran Asli" }, value: { en: "~60–115 m long (teardrop hull)", id: "~60–115 m panjang (lambung tetes air)" } },
      { label: { en: "Navigation", id: "Navigasi" }, value: { en: "Sound waves (sonar) & periscope", id: "Gelombang suara (sonar) & periskop" } },
    ],
    hotspots: [
      {
        id: "sail",
        label: { en: "Conning Sail", id: "Menara Sail" },
        detail: {
          en: "The streamlined fin atop the hull protects masts, antennas, and diving planes while slicing cleanly through underwater currents.",
          id: "Sirip ramping di atas lambung ini melindungi tiang antena, periskop, dan sirip selam saat kapal membelah arus bawah laut.",
        },
      },
      {
        id: "periscope",
        label: { en: "Periscope Mast", id: "Tiang Periskop" },
        detail: {
          en: "Mirrors and prisms (or digital cameras today) let the captain peek above the ocean waves while keeping the entire submarine safely hidden below.",
          id: "Susunan cermin dan prisma (atau kamera digital modern) memungkinkan kapten mengintip permukaan laut sambil tubuh kapal tetap tersembunyi di bawah air.",
        },
      },
      {
        id: "ballast",
        label: { en: "Ballast Tanks", id: "Tangki Pemberat" },
        detail: {
          en: "Opening vents fills these hull tanks with seawater so the sub becomes heavier and sinks. Compressed air pushes the water back out whenever it's time to surface!",
          id: "Membuka katup mengisi tangki dengan air laut agar kapal menjadi lebih berat dan menyelam. Udara bertekanan mendorong air keluar saat hendak naik ke permukaan!",
        },
      },
      {
        id: "propeller",
        label: { en: "7-Blade Quiet Propeller", id: "Baling-baling 7 Bilah Senyap" },
        detail: {
          en: "Swept skewed blades turn smoothly without creating noisy cavitation bubbles, helping the submarine glide almost silently through deep water.",
          id: "Bilah baling-baling yang melengkung berputar halus tanpa gelembung bising agar kapal selam dapat meluncur sangat senyap di kedalaman.",
        },
      },
    ],
    funFact: {
      en: "Sunlight fades out quickly underwater—so submarines 'see' obstacles by sending out pings of sound (sonar) and listening for the echoes, just like dolphins!",
      id: "Cahaya matahari cepat menghilang di laut dalam—jadi kapal selam 'melihat' sekeliling dengan memancarkan gelombang suara (sonar) dan mendengarkan pantulannya, mirip lumba-lumba!",
    },
    speedKmh: 40,
  },

  // ===================== AIR =====================
  {
    slug: "hot-air-balloon",
    mode: "air",
    env: "sky",
    emoji: "🎈",
    name: { en: "Hot-Air Balloon", id: "Balon Udara" },
    tagline: { en: "Humanity's very first flying machine", id: "Mesin terbang pertama dalam sejarah manusia" },
    description: {
      en: "In 1783, the Montgolfier brothers launched the first crewed hot-air balloon over Paris—carrying humans aloft more than a century before airplanes! Warm air inside the colorful fabric envelope expands and becomes lighter than the cooler air outside, lifting the wicker basket skyward.",
      id: "Pada tahun 1783, Montgolfier bersaudara menerbangkan balon udara berawak pertama di Paris—lebih dari seabad sebelum pesawat terbang! Udara panas di dalam kain berwarna-warni mengembang dan menjadi lebih ringan dari udara sejuk di luar, mengangkat keranjang rotan ke langit.",
    },
    facts: [
      { label: { en: "First Flight", id: "Penerbangan Pertama" }, value: { en: "November 1783 (Paris, France)", id: "November 1783 (Paris, Prancis)" } },
      { label: { en: "Inventors", id: "Penemu" }, value: { en: "Montgolfier Brothers", id: "Montgolfier Bersaudara" } },
      { label: { en: "Drift Speed", id: "Kecepatan" }, value: { en: "~10–25 km/h (with wind)", id: "~10–25 km/jam (ikut angin)" } },
      { label: { en: "Real Size", id: "Ukuran Asli" }, value: { en: "~25 m tall · ~2,800 m³ air", id: "~25 m tinggi · ~2.800 m³ udara" } },
      { label: { en: "Fuel", id: "Bahan Bakar" }, value: { en: "Liquid propane burner", id: "Pembakar gas propana" } },
    ],
    hotspots: [
      {
        id: "envelope",
        label: { en: "Fabric Envelope", id: "Kantong Balon" },
        detail: {
          en: "Made from lightweight, heat-resistant ripstop nylon sewn in vertical panels called gores, this giant dome traps warm buoyant air.",
          id: "Terbuat dari nilon tahan panas super ringan yang dijahit menjadi panel-panel vertikal (gore), kubah raksasa ini menahan udara panas di dalamnya.",
        },
      },
      {
        id: "burner",
        label: { en: "Propane Burner", id: "Pembakar Propana" },
        detail: {
          en: "Pulling the blast valve shoots a roaring orange flame upward to heat the air inside the envelope whenever the pilot wants to climb higher.",
          id: "Menarik tuas pembakar menyemburkan api oranye terang ke atas untuk memanaskan udara di dalam balon saat pilot ingin terbang lebih tinggi.",
        },
      },
      {
        id: "basket",
        label: { en: "Wicker Basket", id: "Keranjang Rotan" },
        detail: {
          en: "Woven rattan wicker is surprisingly light, strong, and slightly springy—cushioning passengers gently when the balloon touches back down in a meadow.",
          id: "Anyaman rotan sangat kuat namun ringan dan sedikit lentur—berfungsi meredam hentakan dengan lembut saat balon mendarat di padang rumput.",
        },
      },
      {
        id: "vent",
        label: { en: "Crown Cooling Vent", id: "Katup Pelepas Udara" },
        detail: {
          en: "A parachute flap at the very top lets the pilot release hot air on command so the balloon sinks gently for a soft landing.",
          id: "Katup berbentuk parasut di puncak balon dibuka untuk melepaskan udara panas agar balon turun perlahan saat hendak mendarat.",
        },
      },
    ],
    funFact: {
      en: "Hot-air balloons cannot steer left or right! Pilots climb or descend into different wind layers moving in different directions to guide where they drift.",
      id: "Balon udara tidak punya setir kiri atau kanan! Pilot menaikkan atau menurunkan balon untuk mencari lapisan angin yang berembus ke arah tujuan.",
    },
    speedKmh: 20,
  },
  {
    slug: "propeller-plane",
    mode: "air",
    env: "sky",
    emoji: "🛩️",
    name: { en: "Turboprop Plane", id: "Pesawat Baling-baling" },
    tagline: { en: "Island-hopping short-runway workhorse", id: "Andalan penerbangan antar-pulau landasan pendek" },
    description: {
      en: "Since the Wright brothers' 12-second, 37-meter first powered flight in 1903, propeller aircraft have shrunk entire archipelagos. High-wing regional turboprops like the ATR 72 thrive across Indonesia because they sip fuel and land safely on shorter island runways.",
      id: "Sejak penerbangan bermesin pertama Wright bersaudara selama 12 detik sejauh 37 meter pada 1903, pesawat baling-baling menyatukan kepulauan. Pesawat turboprop bersayap tinggi seperti ATR 72 sangat populer di Indonesia karena hemat bahan bakar dan mampu mendarat di landasan pendek.",
    },
    facts: [
      { label: { en: "First Powered Flight", id: "Terbang Pertama" }, value: { en: "1903 (Wright Flyer, 12 s · 37 m)", id: "1903 (Wright Flyer, 12 dtk · 37 m)" } },
      { label: { en: "Modern Example", id: "Contoh Modern" }, value: { en: "ATR 72 regional turboprop", id: "Turboprop regional ATR 72" } },
      { label: { en: "Cruising Speed", id: "Kecepatan Jelajah" }, value: { en: "~510 km/h", id: "~510 km/jam" } },
      { label: { en: "Real Size", id: "Ukuran Asli" }, value: { en: "~27 m long · 27 m wingspan", id: "~27 m panjang · bentang 27 m" } },
      { label: { en: "Capacity", id: "Kapasitas" }, value: { en: "~70 passengers", id: "~70 penumpang" } },
    ],
    hotspots: [
      {
        id: "propellers",
        label: { en: "6-Blade Turboprops", id: "Baling-baling 6 Bilah" },
        detail: {
          en: "Jet-turbine engines spin six curved composite blades that shove huge volumes of air backward, creating powerful acceleration for short takeoffs.",
          id: "Mesin turbin memutar enam bilah baling-baling melengkung yang mendorong udara dalam jumlah besar ke belakang agar pesawat bisa lepas landas di landasan pendek.",
        },
      },
      {
        id: "high-wing",
        label: { en: "High Wing", id: "Sayap Tinggi" },
        detail: {
          en: "Mounting the wing above the fuselage keeps the propellers safely clear of gravel on remote runways—and gives passengers awesome downward views of islands!",
          id: "Posisi sayap di atas badan menjaga baling-baling aman dari kerikil landasan terpencil—dan memberi pemandangan pulau yang jelas dari jendela penumpang!",
        },
      },
      {
        id: "tail",
        label: { en: "T-Tail Stabilizer", id: "Ekor Model T" },
        detail: {
          en: "Placing the horizontal stabilizer high atop the vertical fin lifts it out of the spinning propeller wash for smoother, steadier steering.",
          id: "Menempatkan sayap ekor mendatar di puncak sirip tegak menjauhkannya dari pusaran angin baling-baling sehingga kendali terasa lebih stabil.",
        },
      },
      {
        id: "landing-gear",
        label: { en: "Retractable Gear Pods", id: "Roda Pendaratan Lipat" },
        detail: {
          en: "Side-mounted belly fairings tuck the sturdy wheels cleanly away right after takeoff to cut aerodynamic drag during cruise.",
          id: "Tonjolan di sisi bawah perut pesawat menyimpan roda pendaratan setelah lepas landas agar hambatan udara berkurang selama penerbangan.",
        },
      },
    ],
    funFact: {
      en: "The Wright Flyer's entire first flight (37 m) was shorter than the wingspan of a modern wide-body jumbo jet!",
      id: "Seluruh jarak terbang pertama Wright bersaudara (37 m) lebih pendek daripada bentang sayap pesawat jet penumpang modern!",
    },
    speedKmh: 510,
  },
  {
    slug: "helicopter",
    mode: "air",
    env: "sky",
    emoji: "🚁",
    name: { en: "Helicopter", id: "Helikopter" },
    tagline: { en: "Vertical takeoff, hover-anywhere aircraft", id: "Pesawat lepas landas vertikal yang bisa melayang diam" },
    description: {
      en: "Unlike airplanes that need long runways, helicopters spin wing-shaped blades overhead so they can rise straight up, hover completely still, or even fly backward! Igor Sikorsky's 1939 VS-300 pioneered the single main-and-tail rotor layout still used today.",
      id: "Berbeda dari pesawat bersayap tetap yang butuh landasan panjang, helikopter memutar bilah sayap di atas kepala agar bisa naik tegak lurus, melayang diam, bahkan terbang mundur! Sikorsky VS-300 tahun 1939 memelopori desain satu rotor utama dan rotor ekor yang dipakai hingga kini.",
    },
    facts: [
      { label: { en: "First Practical", id: "Helikopter Pertama" }, value: { en: "1939 (Sikorsky VS-300)", id: "1939 (Sikorsky VS-300)" } },
      { label: { en: "Inventor", id: "Penemu" }, value: { en: "Igor Sikorsky", id: "Igor Sikorsky" } },
      { label: { en: "Cruising Speed", id: "Kecepatan" }, value: { en: "~260 km/h", id: "~260 km/jam" } },
      { label: { en: "Real Size", id: "Ukuran Asli" }, value: { en: "~13 m long · 11 m rotor", id: "~13 m panjang · rotor 11 m" } },
      { label: { en: "Special Skill", id: "Keunggulan" }, value: { en: "Vertical takeoff & stationary hover", id: "Lepas landas vertikal & melayang diam" } },
    ],
    hotspots: [
      {
        id: "main-rotor",
        label: { en: "Main Rotor Blades", id: "Bilah Rotor Utama" },
        detail: {
          en: "Four long spinning blades work just like airplane wings circling rapidly through the air. Tilting the rotor disk moves the helicopter forward, back, or sideways.",
          id: "Empat bilah panjang yang berputar bekerja seperti sayap pesawat yang memotong udara. Memiringkan piringan rotor membuat helikopter melaju ke segala arah.",
        },
      },
      {
        id: "tail-rotor",
        label: { en: "Anti-Torque Tail Rotor", id: "Rotor Ekor Penyeimbang" },
        detail: {
          en: "Spinning the main rotor tries to twist the fuselage the opposite way. The small vertical tail rotor pushes sideways to hold the cabin straight and steer.",
          id: "Putaran rotor utama membuat badan helikopter cenderung berputar balik. Rotor kecil di ekor mendorong ke samping agar badan tetap lurus dan bisa berbelok.",
        },
      },
      {
        id: "cockpit",
        label: { en: "Bubble Glass Cockpit", id: "Kokpit Kaca Cembung" },
        detail: {
          en: "Wide curved windows wrap around and downward so rescue pilots can see mountain ledges, rooftops, or ocean waves clearly when landing.",
          id: "Kaca melengkung lebar hingga ke bawah memungkinkan pilot penyelamat melihat tebing gunung, atap gedung, atau ombak laut dengan jelas saat mendarat.",
        },
      },
      {
        id: "skids",
        label: { en: "Tubular Landing Skids", id: "Kaki Pendaratan Pipa" },
        detail: {
          en: "Lightweight aluminum skids let helicopters land safely on uneven grass, snow, mountain helipads, or ship decks without needing smooth tarmac.",
          id: "Kaki pipa aluminium ringan memungkinkan helikopter mendarat aman di rumput tidak rata, salju, helipad pegunungan, atau dek kapal.",
        },
      },
    ],
    funFact: {
      en: "Because helicopters don't need a runway, they are often the very first responders delivering medicine and rescuing hikers after earthquakes or floods!",
      id: "Karena tak membutuhkan landasan pacu, helikopter sering menjadi penolong pertama yang mengantar obat-obatan dan mengevakuasi korban bencana alam!",
    },
    speedKmh: 260,
  },
  {
    slug: "jet-airliner",
    mode: "air",
    env: "sky",
    emoji: "✈️",
    name: { en: "Jet Airliner", id: "Pesawat Jet" },
    tagline: { en: "Crossing continents high above the clouds", id: "Penjelajah lintas benua di atas awan" },
    description: {
      en: "When the de Havilland Comet entered service in 1952, jet engines launched a brand-new era of fast, smooth global travel. Modern airliners cruise around 900 km/h at roughly 11 km altitude—above almost all storms and weather!",
      id: "Saat de Havilland Comet beroperasi pada 1952, mesin jet membuka era perjalanan dunia yang cepat dan nyaman. Pesawat jet modern melaju sekitar 900 km/jam di ketinggian kira-kira 11 km—jauh di atas hampir semua awan badai!",
    },
    facts: [
      { label: { en: "First Jet Airliner", id: "Jet Penumpang Pertama" }, value: { en: "1952 (de Havilland Comet)", id: "1952 (de Havilland Comet)" } },
      { label: { en: "Cruising Speed", id: "Kecepatan Jelajah" }, value: { en: "~900 km/h (~Mach 0.85)", id: "~900 km/jam (~Mach 0,85)" } },
      { label: { en: "Cruise Altitude", id: "Ketinggian" }, value: { en: "~11,000 m (36,000 ft)", id: "~11.000 m (36.000 kaki)" } },
      { label: { en: "Real Size", id: "Ukuran Asli" }, value: { en: "~40–70 m long · 35–65 m span", id: "~40–70 m panjang · bentang 35–65 m" } },
      { label: { en: "Power", id: "Mesin" }, value: { en: "Twin high-bypass turbofans", id: "Dua mesin turbofan hemat bahan bakar" } },
    ],
    hotspots: [
      {
        id: "turbofan",
        label: { en: "Turbofan Engine", id: "Mesin Turbofan" },
        detail: {
          en: "A giant front fan gulps in tons of air, compresses part of it with burning fuel, and blasts a massive stream backward for quiet, efficient thrust.",
          id: "Kipas depan raksasa menghisap banyak udara, memampatkannya bersama pembakaran bahan bakar, lalu menyemburkannya ke belakang untuk dorongan kuat nan senyap.",
        },
      },
      {
        id: "wing-flaps",
        label: { en: "Swept Wings & Flaps", id: "Sayap Sapu & Flap" },
        detail: {
          en: "Sweeping the wings back delays shockwaves near the speed of sound. Extending rear flaps widens the wing during takeoff and landing for extra lift at lower speeds.",
          id: "Bentuk sayap menyapu ke belakang mengurangi hambatan saat mendekati kecepatan suara. Flap belakang memanjang saat lepas landas dan mendarat untuk menambah daya angkat.",
        },
      },
      {
        id: "winglet",
        label: { en: "Upturned Winglet", id: "Ujung Sayap (Winglet)" },
        detail: {
          en: "Inspired by soaring eagles' wingtip feathers, these upturned tips break up swirling air vortices to save up to 5% fuel on every long flight.",
          id: "Terinspirasi bulu ujung sayap elang, tekukan di ujung sayap ini mengurangi pusaran udara sehingga menghemat hingga 5% bahan bakar di setiap penerbangan.",
        },
      },
      {
        id: "cockpit",
        label: { en: "Flight Deck", id: "Kokpit Penerbangan" },
        detail: {
          en: "Two pilots sit behind thick heated windshields using weather radar, satellite navigation, and fly-by-wire computers to guide the jet safely.",
          id: "Dua pilot bekerja di balik kaca berlapis tebal dengan bantuan radar cuaca, navigasi satelit, dan komputer terbang canggih demi keselamatan penerbangan.",
        },
      },
    ],
    funFact: {
      en: "At 11 km altitude, the outside air is freezing cold—around −55 °C! The jet's pressurized cabin keeps passengers cozy in T-shirts.",
      id: "Pada ketinggian 11 km, suhu udara di luar sangat beku—sekitar −55 °C! Kabin bertekanan menjaga penumpang tetap hangat dan nyaman.",
    },
    speedKmh: 900,
  },

  // ===================== SPACE =====================
  {
    slug: "rocket",
    mode: "space",
    env: "orbit",
    emoji: "🚀",
    name: { en: "Orbital Rocket", id: "Roket Peluncur" },
    tagline: { en: "Thunderous tower climbing beyond Earth's sky", id: "Menara berapi penembus batas atmosfer Bumi" },
    description: {
      en: "Since Sputnik reached orbit in 1957 and the mighty 110-meter Saturn V carried astronauts to the Moon in 1969, rockets have been our ticket to space. Using Newton's Third Law, modern reusable boosters blast payloads to ~28,000 km/h and then fly right back to land upright!",
      id: "Sejak Sputnik mencapai orbit pada 1957 dan roket raksasa Saturn V setinggi 110 meter membawa astronaut ke Bulan, roket menjadi jembatan kita ke antariksa. Memanfaatkan Hukum III Newton, roket modern melesatkan satelit hingga ~28.000 km/jam lalu kembali mendarat tegak untuk dipakai ulang!",
    },
    facts: [
      { label: { en: "Space Milestones", id: "Tonggak Sejarah" }, value: { en: "1957 Sputnik · 1967–69 Saturn V", id: "1957 Sputnik · 1967–69 Saturn V" } },
      { label: { en: "Orbital Speed", id: "Kecepatan Orbit" }, value: { en: "~28,000 km/h (7.8 km/s)", id: "~28.000 km/jam (7,8 km/detik)" } },
      { label: { en: "Real Size", id: "Ukuran Asli" }, value: { en: "70–110 m tall (Saturn V: 110 m)", id: "70–110 m tinggi (Saturn V: 110 m)" } },
      { label: { en: "Physics Law", id: "Hukum Fisika" }, value: { en: "Newton's 3rd Law (Action–Reaction)", id: "Hukum III Newton (Aksi–Reaksi)" } },
      { label: { en: "Payload", id: "Muatan" }, value: { en: "Satellites, probes & crew capsules", id: "Satelit, wahana & kapsul awak" } },
    ],
    hotspots: [
      {
        id: "payload-fairing",
        label: { en: "Payload Fairing", id: "Pelindung Muatan" },
        detail: {
          en: "This sleek nose cone shields delicate satellites or telescopes from roaring wind and heat during launch, splitting cleanly open once in space.",
          id: "Kerucut ramping di puncak melindungi satelit atau teleskop sensitif dari terpaan angin dan panas saat peluncuran, lalu terbuka di ruang angkasa.",
        },
      },
      {
        id: "fuel-tanks",
        label: { en: "Propellant Tanks", id: "Tangki Bahan Bakar" },
        detail: {
          en: "Because space has no oxygen, rockets carry both fuel and liquid oxidizer. Almost 90% of a rocket's launch weight is pure propellant!",
          id: "Karena luar angkasa tidak memiliki oksigen, roket harus membawa bahan bakar sekaligus oksidator cair. Hampir 90% berat roket saat meluncur adalah bahan bakar!",
        },
      },
      {
        id: "grid-fins",
        label: { en: "Titanium Grid Fins", id: "Sirip Kisi Titanium" },
        detail: {
          en: "When a reusable first-stage booster falls back through the atmosphere, these waffle-shaped fins steer it accurately toward the landing pad.",
          id: "Saat tingkat pertama roket jatuh kembali menembus atmosfer, sirip berbentuk jaring kisi ini mengarahkannya tepat ke landasan pendaratan.",
        },
      },
      {
        id: "engines",
        label: { en: "Cluster of 9 Engines", id: "Rangkaian 9 Mesin" },
        detail: {
          en: "Bell-shaped nozzles focus blazing exhaust downward at supersonic speed—producing massive upward thrust from pure action and reaction.",
          id: "Nosel berbentuk lonceng memfokuskan gas panas ke bawah berkecepatan supersonik—menghasilkan dorongan naik raksasa berkat gaya aksi dan reaksi.",
        },
      },
    ],
    funFact: {
      en: "In just 8 to 9 minutes after liftoff, an orbital rocket accelerates from 0 to 28,000 km/h—fast enough to fly from Jakarta to Surabaya in less than 100 seconds!",
      id: "Hanya dalam 8 hingga 9 menit setelah lepas landas, roket melesat dari 0 menjadi 28.000 km/jam—secepat terbang dari Jakarta ke Surabaya dalam waktu kurang dari 100 detik!",
    },
    speedKmh: 28000,
  },
  {
    slug: "space-shuttle",
    mode: "space",
    env: "orbit",
    emoji: "🛸",
    name: { en: "Space Shuttle", id: "Pesawat Ulang-alik" },
    tagline: { en: "Iconic winged reusable orbiter", id: "Wahana bersayap legendaris yang bisa dipakai ulang" },
    description: {
      en: "Flying 135 missions between 1981 and 2011, the Space Shuttle launched like a rocket, orbited Earth like a spacecraft, and glided back down to land on a runway like an airplane! Wrapped in thousands of heat-shield tiles, it helped build the International Space Station and repair the Hubble telescope.",
      id: "Menjalankan 135 misi antara 1981 hingga 2011, Pesawat Ulang-alik meluncur seperti roket, mengorbit seperti wahana antariksa, lalu meluncur pulang dan mendarat di landasan layaknya pesawat! Dilapisi ribuan ubin perisai panas, ia membantu membangun ISS dan memperbaiki teleskop Hubble.",
    },
    facts: [
      { label: { en: "Service Years", id: "Masa Tugas" }, value: { en: "1981–2011 (135 missions)", id: "1981–2011 (135 misi)" } },
      { label: { en: "Orbital Speed", id: "Kecepatan Orbit" }, value: { en: "~28,000 km/h", id: "~28.000 km/jam" } },
      { label: { en: "Real Size", id: "Ukuran Asli" }, value: { en: "~37 m long · 24 m wingspan", id: "~37 m panjang · bentang 24 m" } },
      { label: { en: "Reentry Heat", id: "Suhu Masuk Atmosfer" }, value: { en: "Up to ~1,650 °C (tile shield)", id: "Hingga ~1.650 °C (ubin panas)" } },
      { label: { en: "Special Skill", id: "Keunggulan" }, value: { en: "Launches vertically, lands like a plane", id: "Meluncur vertikal, mendarat seperti pesawat" } },
    ],
    hotspots: [
      {
        id: "heat-tiles",
        label: { en: "Heat-Shield Tiles", id: "Ubin Perisai Panas" },
        detail: {
          en: "Over 24,000 black silica tiles cover the orbiter's belly. They glow bright orange during reentry to protect the aluminum frame from 1,650 °C air friction.",
          id: "Lebih dari 24.000 ubin silika hitam melapisi perut pesawat untuk melindungi rangka aluminium dari panas gesekan atmosfer hingga 1.650 °C.",
        },
      },
      {
        id: "cargo-bay",
        label: { en: "Payload Cargo Bay", id: "Ruang Kargo Utama" },
        detail: {
          en: "Two giant doors open in orbit to reveal a school-bus-sized bay carrying satellites, space telescopes, and giant modules for the space station.",
          id: "Dua pintu raksasa di punggung terbuka di orbit untuk memuat satelit, teleskop antariksa, serta modul stasiun luar angkasa sebesar bus sekolah.",
        },
      },
      {
        id: "main-engines",
        label: { en: "Three Main Engines", id: "Tiga Mesin Utama" },
        detail: {
          en: "Mounted at the tail, these reusable rocket engines burned liquid hydrogen and oxygen cleanly, creating superheated water vapor during launch.",
          id: "Dipasang di ekor, tiga mesin roket yang bisa dipakai ulang ini membakar hidrogen dan oksigen cair dengan sangat efisien saat peluncuran.",
        },
      },
      {
        id: "delta-wing",
        label: { en: "Double-Delta Wing", id: "Sayap Delta Ganda" },
        detail: {
          en: "With no jet engines for landing, the shuttle was a heavy glider—its sweeping delta wings guided it silently down onto a long concrete runway.",
          id: "Tanpa mesin jet saat mendarat, pesawat ini meluncur sebagai layang-layang berat—sayap delta lebar membimbingnya mendarat mulus di landasan beton.",
        },
      },
    ],
    funFact: {
      en: "Reentry silica tiles dumped heat so quickly that engineers could grab one by its glowing-hot edges right after pulling it out of a furnace!",
      id: "Ubin silika perisai panas melepas panas begitu cepat sampai para insinyur bisa memegang tepinya sesaat setelah keluar dari tungku membara!",
    },
    speedKmh: 28000,
  },
  {
    slug: "space-station",
    mode: "space",
    env: "orbit",
    emoji: "🛰️",
    name: { en: "Space Station (ISS)", id: "Stasiun Luar Angkasa (ISS)" },
    tagline: { en: "Humanity's floating laboratory in orbit", id: "Laboratorium melayang umat manusia di orbit" },
    description: {
      en: "Assembled piece by piece starting in 1998, the International Space Station is the largest structure ever built in space—stretching about 109 meters wide, roughly the size of a football field! Orbiting 400 km above Earth, astronauts live and run experiments there 365 days a year.",
      id: "Dirakit potongan demi potongan mulai tahun 1998, Stasiun Luar Angkasa Internasional (ISS) adalah struktur terbesar yang pernah dibangun di antariksa—selebar 109 meter atau seukuran lapangan sepak bola! Mengorbit 400 km di atas Bumi, para astronaut tinggal dan meneliti di sana sepanjang tahun.",
    },
    facts: [
      { label: { en: "Assembly Began", id: "Mulai Dirakit" }, value: { en: "1998 (5 space agencies)", id: "1998 (5 badan antariksa)" } },
      { label: { en: "Orbit Altitude", id: "Ketinggian Orbit" }, value: { en: "~400 km above Earth", id: "~400 km di atas Bumi" } },
      { label: { en: "Orbital Speed", id: "Kecepatan Orbit" }, value: { en: "~27,600 km/h (90 min/orbit)", id: "~27.600 km/jam (90 mnt/orbit)" } },
      { label: { en: "Real Size", id: "Ukuran Asli" }, value: { en: "~109 m wide (football field!)", id: "~109 m lebar (seukuran lapangan bola!)" } },
      { label: { en: "Power", id: "Sumber Daya" }, value: { en: "8 giant solar-array wings", id: "8 sayap panel surya raksasa" } },
    ],
    hotspots: [
      {
        id: "solar-arrays",
        label: { en: "Solar Array Wings", id: "Sayap Panel Surya" },
        detail: {
          en: "Eight gleaming copper-gold solar wings slowly rotate to track the Sun continuously, generating electricity to run life support, computers, and labs.",
          id: "Delapan sayap panel surya keemasan perlahan berputar mengikuti Matahari untuk menghasilkan listrik bagi sistem penunjang hidup dan laboratorium.",
        },
      },
      {
        id: "modules",
        label: { en: "Pressurized Lab Modules", id: "Modul Laboratorium" },
        detail: {
          en: "Air-filled cylindrical rooms built by nations around the world connect like tunnels—giving crews bedrooms, a gym, science racks, and the Cupola viewing window.",
          id: "Tabung-tabung bertekanan udara buatan berbagai negara terhubung menjadi ruang tidur, area olahraga, laboratorium sains, dan jendela pengamatan Cupola.",
        },
      },
      {
        id: "radiators",
        label: { en: "Cooling Radiators", id: "Radiator Pendingin" },
        detail: {
          en: "There's no breeze in vacuum, so white accordion-style panels radiate excess heat from computers and equipment safely away into deep space.",
          id: "Tidak ada angin di ruang hampa, sehingga panel putih ini memancarkan panas berlebih dari peralatan stasiun langsung ke angkasa dingin.",
        },
      },
      {
        id: "robot-arm",
        label: { en: "Canadarm2 Robot Arm", id: "Lengan Robot Canadarm2" },
        detail: {
          en: "This flexible 17-meter robotic arm inches along the truss to catch arriving cargo spacecraft and carry spacewalking astronauts outside.",
          id: "Lengan robot lentur sepanjang 17 meter ini bergerak di rangka utama untuk menangkap kapal kargo dan membawa astronaut saat bekerja di luar stasiun.",
        },
      },
    ],
    funFact: {
      en: "Because the ISS circles Earth once every 90 minutes, astronauts aboard witness 16 dazzling sunrises and 16 sunsets every single day!",
      id: "Karena ISS mengelilingi Bumi setiap 90 menit sekali, astronaut di dalamnya menyaksikan 16 matahari terbit dan 16 matahari terbenam setiap hari!",
    },
    speedKmh: 27600,
  },
  {
    slug: "mars-rover",
    mode: "space",
    env: "mars",
    emoji: "🤖",
    name: { en: "Mars Rover", id: "Penjelajah Mars" },
    tagline: { en: "Six-wheeled robotic geologist on the Red Planet", id: "Robot ahli geologi beroda enam di Planet Merah" },
    description: {
      en: "NASA's Perseverance rover landed in Mars's ancient Jezero Crater in February 2021—bringing along Ingenuity, the first helicopter to fly on another planet! Equipped with laser cameras, a rock-drilling arm, and a nuclear battery, it searches for clues of ancient microscopic life.",
      id: "Penjelajah Perseverance milik NASA mendarat di Kawah Jezero Mars pada Februari 2021—membawa Ingenuity, helikopter pertama yang terbang di planet lain! Dilengkapi kamera laser, lengan bor batu, dan baterai nuklir, robot ini mencari jejak kehidupan purba.",
    },
    facts: [
      { label: { en: "Landed on Mars", id: "Mendarat di Mars" }, value: { en: "Feb 2021 (Jezero Crater)", id: "Feb 2021 (Kawah Jezero)" } },
      { label: { en: "Companion", id: "Pendamping" }, value: { en: "Ingenuity Mars Helicopter", id: "Helikopter Mars Ingenuity" } },
      { label: { en: "Top Speed", id: "Kecepatan Maks." }, value: { en: "~0.15 km/h (careful driving!)", id: "~0,15 km/jam (sangat hati-hati!)" } },
      { label: { en: "Real Size", id: "Ukuran Asli" }, value: { en: "~3 m long (car-sized · 1,025 kg)", id: "~3 m panjang (seukuran mobil · 1.025 kg)" } },
      { label: { en: "Power Source", id: "Sumber Tenaga" }, value: { en: "Nuclear RTG thermal battery", id: "Baterai nuklir RTG" } },
    ],
    hotspots: [
      {
        id: "mast-camera",
        label: { en: "SuperCam Mast", id: "Tiang Kamera SuperCam" },
        detail: {
          en: "Standing at human eye height, this mast carries color zoom cameras, weather sensors, and a laser that zaps rocks to analyze what minerals they hold.",
          id: "Berdiri setinggi mata manusia, tiang ini membawa kamera warna beresolusi tinggi, sensor cuaca, dan laser untuk menganalisis kandungan mineral batuan Mars.",
        },
      },
      {
        id: "robot-arm",
        label: { en: "Sampling Robot Arm", id: "Lengan Robot Pengambil Sampel" },
        detail: {
          en: "Reaching over 2 meters forward, the turret carries a rock drill and microscopic scanners to seal pristine Martian core samples inside titanium tubes.",
          id: "Menjangkau lebih dari 2 meter ke depan, lengan ini membawa bor batu dan pemindai mikroskop untuk menyimpan sampel tanah Mars di dalam tabung titanium.",
        },
      },
      {
        id: "wheels",
        label: { en: "Rocker-Bogie Wheels", id: "Roda Rocker-Bogie" },
        detail: {
          en: "Six solid aluminum grooved wheels ride on a flexible hinged suspension that climbs boulders without springs—and prints tiny Morse-code treads in the dust!",
          id: "Enam roda aluminium beralur terpasang pada suspensi lentur tanpa pegas agar mudah memanjat batu besar sambil meninggalkan jejak di debu Mars.",
        },
      },
      {
        id: "rtg",
        label: { en: "Nuclear RTG Generator", id: "Generator Nuklir RTG" },
        detail: {
          en: "Because dusty Martian storms can block sunlight, a finned plutonium radioisotope battery delivers steady electricity day and night for over a decade.",
          id: "Karena badai debu Mars dapat menutupi matahari, baterai radioisotop plutonium bersirip ini memasok listrik stabil siang dan malam selama lebih dari satu dekade.",
        },
      },
    ],
    funFact: {
      en: "Perseverance is super cautious—driving at only 0.15 km/h (slower than a garden tortoise!) because radio signals take 5 to 20 minutes to reach Mars from Earth.",
      id: "Perseverance melaju sangat hati-hati di kecepatan 0,15 km/jam (lebih lambat dari kura-kura!) karena sinyal radio dari Bumi membutuhkan waktu 5 hingga 20 menit untuk sampai ke Mars.",
    },
    speedKmh: 0.15,
  },
];

export const MODE_MAP: Record<ModeId, ModeInfo> = Object.fromEntries(
  MODES.map((m) => [m.id, m]),
) as Record<ModeId, ModeInfo>;

export const VEHICLE_MAP: Record<string, VehicleInfo> = Object.fromEntries(
  VEHICLES.map((v) => [v.slug, v]),
);

export function vehiclesByMode(mode: ModeId): VehicleInfo[] {
  return VEHICLES.filter((v) => v.mode === mode);
}
