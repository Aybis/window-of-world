import type { Place, Text } from "./types";

type Row = [year: Text | string, model: string, place: Place, name: Text, line: Text];
const t = (en: string, id: string): Text => ({ en, id });
const now = t("Today", "Sekarang");

const CAR: Row[] = [
  ["1886", "benz", "road", t("The first car", "Mobil pertama"), t("Karl Benz built it with three wheels. It was about as fast as a running child.", "Dibuat Karl Benz dengan tiga roda. Lajunya kira-kira secepat anak berlari.")],
  ["1908", "model-t", "road", t("Ford Model T", "Ford Model T"), t("Factories learned to build cars quickly, so many families could own one.", "Pabrik mulai bisa membuat mobil dengan cepat, jadi banyak keluarga bisa punya.")],
  [t("1950s", "1950-an"), "classic-car", "road", t("Round and shiny", "Bulat dan mengilap"), t("Cars got a roof, glass windows and lots of shiny chrome.", "Mobil punya atap, jendela kaca, dan banyak hiasan krom mengilap.")],
  [t("1990s", "1990-an"), "petrol-car", "road", t("Petrol car", "Mobil bensin"), t("It drinks petrol. Small explosions in the engine turn the wheels, and smoke comes out of the back.", "Minumnya bensin. Ledakan kecil di mesin memutar roda, lalu asap keluar dari belakang.")],
  [now, "electric-car", "road", t("Electric car", "Mobil listrik"), t("It drinks electricity from a big battery. No exhaust pipe, and it is very quiet.", "Minumnya listrik dari baterai besar. Tidak punya knalpot dan sangat senyap.")],
];
const TRAIN: Row[] = [
  [t("1800s", "1800-an"), "steam-train", "rail", t("Steam train", "Kereta uap"), t("A fire boils water, and the steam pushes the wheels. Choo choo!", "Api merebus air, lalu uapnya mendorong roda. Tut tut!")],
  [t("1950s", "1950-an"), "diesel-train", "rail", t("Diesel train", "Kereta diesel"), t("A big oil engine took over. No more shovelling coal.", "Mesin solar besar menggantikan uap. Tidak perlu menyekop batu bara lagi.")],
  [now, "high-speed-train", "rail", t("High-speed train", "Kereta cepat"), t("Electricity and a pointed nose let it rush past like the wind.", "Listrik dan hidung lancip membuatnya melesat seperti angin.")],
];
const SHIP: Row[] = [
  [t("Long, long ago", "Dahulu kala"), "canoe", "sea", t("Dugout canoe", "Perahu lesung"), t("People hollowed out one big log and paddled it by hand.", "Orang melubangi satu batang kayu besar lalu mendayungnya dengan tangan.")],
  [t("Age of sail", "Zaman layar"), "pinisi", "sea", t("Pinisi", "Pinisi"), t("Sailors from Sulawesi caught the wind with seven sails.", "Pelaut Sulawesi menangkap angin dengan tujuh layar.")],
  ["1807", "steamboat", "sea", t("Steamboat", "Kapal uap"), t("Paddle wheels turned by steam. Ships no longer had to wait for wind.", "Roda dayung diputar uap. Kapal tidak perlu lagi menunggu angin.")],
  [now, "container-ship", "sea", t("Container ship", "Kapal kontainer"), t("One ship carries thousands of boxes full of toys, shoes and food.", "Satu kapal membawa ribuan peti berisi mainan, sepatu, dan makanan.")],
];
const PLANE: Row[] = [
  ["1783", "first-balloon", "sky", t("The first balloon", "Balon pertama"), t("Hot air lifted people into the sky for the first time.", "Udara panas mengangkat manusia ke langit untuk pertama kalinya.")],
  ["1903", "wright-flyer", "sky", t("Wright Flyer", "Pesawat Wright"), t("The Wright brothers flew for 12 seconds. That was enough to change the world.", "Wright bersaudara terbang selama 12 detik. Itu cukup untuk mengubah dunia.")],
  [t("1920s", "1920-an"), "propeller-plane", "sky", t("Propeller plane", "Pesawat baling-baling"), t("Stronger engines and a closed body took people farther.", "Mesin lebih kuat dan badan tertutup membawa orang lebih jauh.")],
  [now, "jet-airliner", "sky", t("Jet airliner", "Pesawat jet"), t("It flies above the clouds and carries hundreds of people.", "Terbang di atas awan dan membawa ratusan orang.")],
];
const ROCKET: Row[] = [
  ["1926", "goddard-rocket", "meadow", t("Goddard's rocket", "Roket Goddard"), t("The first rocket with liquid fuel. It landed in a cabbage field!", "Roket pertama berbahan bakar cair. Jatuhnya di kebun kubis!")],
  ["1969", "saturn-v", "launch", t("Saturn V", "Saturn V"), t("It took the first people to walk on the Moon.", "Membawa manusia pertama yang berjalan di Bulan.")],
  ["1981", "space-shuttle", "space", t("Space shuttle", "Pesawat ulang-alik"), t("It went up like a rocket and came home like a plane.", "Naik seperti roket, pulang seperti pesawat.")],
  [now, "rocket", "launch", t("Reusable rocket", "Roket pakai ulang"), t("After flying, it lands standing up and can fly again.", "Setelah terbang, ia mendarat sambil berdiri dan bisa terbang lagi.")],
];

/** How each vehicle grew up, oldest first. */
export const ERAS: Record<string, Row[]> = {
  "electric-car": CAR,
  bicycle: [
    ["1817", "draisine", "road", t("The running machine", "Sepeda lari"), t("No pedals! Riders pushed the ground with their feet.", "Belum ada pedal! Pengendara mendorong tanah dengan kaki.")],
    [t("1870s", "1870-an"), "penny-farthing", "road", t("Penny-farthing", "Sepeda roda tinggi"), t("The front wheel was taller than a child. Climbing on was hard.", "Roda depannya lebih tinggi dari anak kecil. Naiknya susah.")],
    [now, "bicycle", "road", t("Bicycle", "Sepeda"), t("Two equal wheels and a chain. Safe and fast.", "Dua roda sama besar dan rantai. Aman dan cepat.")],
  ],
  "city-bus": [
    [t("1820s", "1820-an"), "omnibus", "road", t("Horse bus", "Bus kuda"), t("The first city buses were pulled by horses.", "Bus kota pertama ditarik oleh kuda.")],
    [now, "city-bus", "road", t("City bus", "Bus kota"), t("Dozens of people share one ride, so the road is less crowded.", "Puluhan orang naik bersama, jadi jalan tidak terlalu padat.")],
  ],
  "high-speed-train": TRAIN,
  pinisi: SHIP, "container-ship": SHIP,
  ferry: [SHIP[0], SHIP[2], [now, "ferry", "sea", t("Car ferry", "Kapal feri"), t("Cars and buses drive straight into its belly.", "Mobil dan bus langsung masuk ke dalam perutnya.")]],
  submarine: [
    ["1775", "turtle-sub", "underwater", t("The Turtle", "Si Kura-Kura"), t("A wooden egg for one person, moved by turning propellers by hand.", "Telur kayu untuk satu orang. Baling-balingnya diputar dengan tangan.")],
    [now, "submarine", "underwater", t("Submarine", "Kapal selam"), t("It can stay deep under the sea for weeks.", "Bisa tinggal di laut dalam selama berminggu-minggu.")],
  ],
  "hot-air-balloon": [PLANE[0], [now, "hot-air-balloon", "sky", t("Hot-air balloon", "Balon udara"), t("A burner heats the air, and the balloon floats up slowly.", "Pembakar memanaskan udara, lalu balon naik perlahan.")]],
  "propeller-plane": PLANE, "jet-airliner": PLANE,
  helicopter: [
    [t("1480s", "1480-an"), "aerial-screw", "meadow", t("Leonardo's dream", "Mimpi Leonardo"), t("Leonardo da Vinci drew a giant spinning screw. It never flew, but the idea did.", "Leonardo da Vinci menggambar sekrup raksasa yang berputar. Tidak pernah terbang, tapi idenya hidup terus.")],
    [now, "helicopter", "sky", t("Helicopter", "Helikopter"), t("Spinning blades let it stop in mid-air.", "Baling-balingnya membuatnya bisa diam di udara.")],
  ],
  rocket: ROCKET, "space-shuttle": ROCKET,
  "space-station": [
    ["1957", "sputnik", "space", t("Sputnik", "Sputnik"), t("The first satellite was a shiny ball that said beep, beep, beep.", "Satelit pertama berupa bola mengilap yang berbunyi bip, bip, bip.")],
    [now, "space-station", "space", t("Space station", "Stasiun antariksa"), t("A house in space where astronauts live and work.", "Rumah di antariksa tempat astronaut tinggal dan bekerja.")],
  ],
  "mars-rover": [
    ["1957", "sputnik", "space", t("Sputnik", "Sputnik"), t("First, we sent a small ball around the Earth.", "Mula-mula, kita mengirim bola kecil mengitari Bumi.")],
    ["1969", "saturn-v", "launch", t("Saturn V", "Saturn V"), t("Then people walked on the Moon.", "Lalu manusia berjalan di Bulan.")],
    [now, "mars-rover", "mars", t("Mars rover", "Penjelajah Mars"), t("Now a robot explores another planet for us.", "Kini robot menjelajahi planet lain untuk kita.")],
  ],
};
