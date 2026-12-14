import type { Row } from "./types";

export const PLANTS: Record<string, Row> = {
  "leaf-section": {
    e: ["A leaf is a tiny food kitchen. It uses sunlight, air and water to make sugar for the plant.", "Daun adalah dapur kecil. Ia memakai sinar matahari, udara, dan air untuk membuat gula bagi tanaman."],
    s: "Lapisan hayati yang dirancang untuk menangkap foton, menukar karbon dioksida dengan oksigen, dan menarik air ke atas dari akar.",
    q: ["Which gas does a leaf release while making food?", "Gas apa yang dilepaskan daun saat membuat makanan?"],
    a: [["Oxygen", "Oksigen"], ["Smoke", "Asap"], ["Helium", "Helium"]],
    d: ["Why are most leaves flat and wide?", "Mengapa kebanyakan daun pipih dan lebar?"],
  },
  "angiosperm-flower": {
    e: ["Flowers make seeds. Their colours and smells invite bees and birds to visit.", "Bunga menghasilkan biji. Warna dan harumnya mengundang lebah dan burung berkunjung."],
    s: "Empat lingkaran sepusat (kelopak, mahkota, benang sari, dan putik) berevolusi bersama angin, lebah, dan burung untuk menjamin pertukaran genetik.",
    q: ["Which flower part makes pollen?", "Bagian bunga mana yang menghasilkan serbuk sari?"],
    a: [["Stamen", "Benang sari"], ["Root", "Akar"], ["Sepal", "Kelopak"]],
    d: ["What would happen to our food if pollinators disappeared?", "Apa yang terjadi pada makanan kita jika penyerbuk hilang?"],
  },
  "root-system": {
    e: ["Roots hide in the soil. They drink water and hold the plant so it does not fall.", "Akar tersembunyi di tanah. Ia menyerap air dan memegang tanaman agar tidak roboh."],
    s: "Jaringan bercabang berupa akar tunggang, akar samping, dan rambut akar mikroskopis yang menambang air serta bermitra dengan jamur mikoriza.",
    q: ["Which tiny parts take up most of the water?", "Bagian kecil mana yang menyerap sebagian besar air?"],
    a: [["Root hairs", "Rambut akar"], ["Petals", "Mahkota"], ["Seeds", "Biji"]],
    d: ["How do roots help stop soil from washing away?", "Bagaimana akar membantu mencegah tanah longsor?"],
  },
  "woody-stem": {
    e: ["A tree trunk grows a new ring every year in many places. Count the rings to guess its age.", "Di banyak tempat, batang pohon menambah satu lingkaran tiap tahun. Hitung lingkarannya untuk menebak umurnya."],
    s: "Lapisan sepusat berupa kayu teras, kayu gubal, kambium, dan kulit pelindung merekam setiap musim basah dan kering dalam hidup pohon.",
    q: ["What can tree rings tell us?", "Apa yang bisa diceritakan lingkar tahun?"],
    a: [["The tree's age", "Umur pohon"], ["Its favourite bird", "Burung kesukaannya"], ["Tomorrow's weather", "Cuaca besok"]],
    d: ["Why are some rings thick and others thin?", "Mengapa ada lingkaran yang tebal dan ada yang tipis?"],
  },
  "plant-cell": {
    e: ["Plants are built from tiny boxes called cells. Green parts inside them catch sunlight.", "Tumbuhan tersusun dari kotak mungil bernama sel. Bagian hijau di dalamnya menangkap sinar matahari."],
    s: "Sel eukariotik berdinding kaku yang ditopang vakuola berisi air bertekanan dan digerakkan oleh tumpukan tilakoid berklorofil di dalam kloroplas.",
    q: ["Where does photosynthesis happen?", "Di mana fotosintesis terjadi?"],
    a: [["Chloroplast", "Kloroplas"], ["Cell wall", "Dinding sel"], ["Vacuole", "Vakuola"]],
    d: ["How is a plant cell different from an animal cell?", "Apa beda sel tumbuhan dan sel hewan?"],
  },
  "fern-frond": {
    e: ["Ferns have no flowers and no seeds. Brown dots under the leaves release tiny spores.", "Pakis tidak punya bunga dan biji. Titik cokelat di bawah daunnya melepaskan spora kecil."],
    s: "Membuka dari gulungan muda yang rapat, pakis berkembang biak tanpa bunga atau biji dengan melontarkan spora mikroskopis dari sori di bawah daun.",
    q: ["How do ferns reproduce?", "Bagaimana pakis berkembang biak?"],
    a: [["With spores", "Dengan spora"], ["With flowers", "Dengan bunga"], ["With eggs in nests", "Dengan telur di sarang"]],
    d: ["Why do ferns like damp, shady places?", "Mengapa pakis menyukai tempat lembap dan teduh?"],
  },
  "pine-cone": {
    e: ["A pine cone guards seeds between its scales. When the air is dry, it opens.", "Runjung pinus menjaga biji di antara sisiknya. Saat udara kering, ia membuka."],
    s: "Sisik berkayu yang tersusun dalam spiral Fibonacci melindungi biji telanjang hingga angin kering membuat runjung membuka.",
    q: ["When do many pine cones open?", "Kapan banyak runjung pinus membuka?"],
    a: [["In dry weather", "Saat cuaca kering"], ["Under water", "Di dalam air"], ["Never", "Tidak pernah"]],
    d: ["Soak a cone, then dry it. What changes and why?", "Rendam runjung lalu keringkan. Apa yang berubah dan mengapa?"],
  },
  "cushion-moss": {
    e: ["Moss is a soft green carpet. It soaks up rain like a sponge.", "Lumut seperti karpet hijau yang lembut. Ia menyerap hujan seperti spons."],
    s: "Tanpa akar sejati dan kayu pembuluh, lumut menyerap hujan langsung lewat daun setebal satu sel dan mengangkat kapsul spora pada tangkai ramping.",
    q: ["What does moss not have?", "Apa yang tidak dimiliki lumut?"],
    a: [["True roots", "Akar sejati"], ["Cells", "Sel"], ["A green colour", "Warna hijau"]],
    d: ["How does moss help a forest hold water?", "Bagaimana lumut membantu hutan menyimpan air?"],
  },
  "venus-flytrap": {
    e: ["This plant catches insects! When a bug touches its tiny hairs twice, the leaf snaps shut.", "Tanaman ini menangkap serangga! Jika rambut kecilnya tersentuh dua kali, daunnya mengatup."],
    s: "Berasal dari rawa miskin nitrogen di Carolina, daun yang termodifikasi ini menghitung dua sentuhan dalam 20 detik sebelum mengatup dalam 100 milidetik.",
    q: ["Why does the flytrap eat insects?", "Mengapa tanaman ini memakan serangga?"],
    a: [["To get nitrogen", "Untuk mendapat nitrogen"], ["To get sunlight", "Untuk mendapat cahaya"], ["To fly", "Agar bisa terbang"]],
    d: ["Why is counting two touches a clever trick?", "Mengapa menghitung dua sentuhan adalah trik yang cerdik?"],
  },
};
