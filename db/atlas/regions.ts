import type { AtlasRegion, Localized, QuizQuestion } from "./types";

const t = (en: string, id: string): Localized => ({ en, id });
const fact = (en: string, id: string, valueEn: string, valueId = valueEn) => ({
  label: t(en, id),
  value: t(valueEn, valueId),
});
const spot = (title: Localized, detail: Localized) => ({ title, detail });
const q = (question: Localized, options: Localized[], answer: number, explain: Localized): QuizQuestion => ({
  question,
  options,
  answer,
  explain,
});
const same = (value: string) => t(value, value);

const AREA = ["Area", "Luas"] as const;
const PEOPLE = ["People (approx.)", "Penduduk (kira-kira)"] as const;
const PEAK = ["Highest point", "Titik tertinggi"] as const;
const RIVER = ["Longest river", "Sungai terpanjang"] as const;
const DEEP = ["Deepest point", "Titik terdalam"] as const;

export const ATLAS_REGIONS: AtlasRegion[] = [
  {
    slug: "asia",
    kind: "continent",
    sortOrder: 1,
    glow: "peach",
    lat: 34,
    lon: 100,
    name: t("Asia", "Asia"),
    tagline: t("The biggest and busiest continent", "Benua terbesar dan teramai"),
    explorer: t(
      "Asia is the biggest land of all. It has the tallest mountain on Earth, snowy places, hot deserts and green rainforests. More than half of all people live here.",
      "Asia adalah daratan paling besar. Di sini ada gunung tertinggi di Bumi, tempat bersalju, gurun panas, dan hutan hujan yang hijau. Lebih dari separuh manusia tinggal di sini.",
    ),
    student: t(
      "Asia stretches from the Ural Mountains and the Mediterranean to the Pacific. The collision of the Indian and Eurasian plates raised the Himalayas, and the monsoon winds that follow the seasons bring the rain that grows rice for billions. Many early civilisations began along its rivers: the Tigris–Euphrates, the Indus and the Yellow River.",
      "Asia membentang dari Pegunungan Ural dan Laut Tengah sampai Samudra Pasifik. Tumbukan lempeng India dan Eurasia mengangkat Pegunungan Himalaya, dan angin muson yang berganti mengikuti musim membawa hujan untuk menumbuhkan padi bagi miliaran orang. Banyak peradaban awal lahir di tepi sungainya: Tigris–Efrat, Indus, dan Sungai Kuning.",
    ),
    teacher: {
      discussion: [
        t("Why do so many people live along rivers and coasts in Asia?", "Mengapa begitu banyak orang di Asia tinggal di tepi sungai dan pantai?"),
        t("How does the monsoon change daily life during the year?", "Bagaimana angin muson mengubah kehidupan sehari-hari sepanjang tahun?"),
      ],
      activity: t(
        "In groups, pick one Asian river. Trace it on the globe, list the countries it passes and one way people depend on it.",
        "Secara berkelompok, pilih satu sungai di Asia. Telusuri di globe, tuliskan negara yang dilewatinya dan satu cara orang bergantung padanya.",
      ),
    },
    facts: [
      fact(...AREA, "44.6 million km²", "44,6 juta km²"),
      fact(...PEOPLE, "4.8 billion", "4,8 miliar"),
      fact(...PEAK, "Everest, 8,849 m", "Everest, 8.849 m"),
      fact(...RIVER, "Yangtze, about 6,300 km", "Yangtze, sekitar 6.300 km"),
    ],
    highlights: [
      spot(t("Himalayas", "Himalaya"), t("The highest mountain range on Earth, still rising a few millimetres each year.", "Pegunungan tertinggi di Bumi, masih terus naik beberapa milimeter setiap tahun.")),
      spot(t("Lake Baikal", "Danau Baikal"), t("The deepest lake in the world, holding about a fifth of unfrozen fresh surface water.", "Danau terdalam di dunia, menyimpan sekitar seperlima air tawar permukaan yang tidak membeku.")),
      spot(t("The Silk Road", "Jalur Sutra"), t("Old trade routes that carried silk, spices and ideas between East and West.", "Jalur dagang kuno yang membawa sutra, rempah, dan gagasan antara Timur dan Barat.")),
    ],
    quiz: [
      q(t("Which mountain is the highest above sea level?", "Gunung mana yang paling tinggi di atas permukaan laut?"), [same("Kilimanjaro"), same("Everest"), same("Fuji")], 1, t("Everest reaches 8,849 m.", "Everest mencapai 8.849 m.")),
      q(t("What seasonal wind brings heavy rain to much of Asia?", "Angin musiman apa yang membawa hujan lebat ke sebagian besar Asia?"), [t("Monsoon", "Muson"), t("Sirocco", "Sirocco"), t("Blizzard", "Badai salju")], 0, t("The monsoon reverses direction with the seasons.", "Angin muson berbalik arah mengikuti musim.")),
      q(t("About how many of the world's people live in Asia?", "Kira-kira berapa banyak penduduk dunia yang tinggal di Asia?"), [t("One in ten", "Satu dari sepuluh"), t("One in four", "Satu dari empat"), t("More than half", "Lebih dari separuh")], 2, t("Roughly 6 in every 10 people live in Asia.", "Sekitar 6 dari setiap 10 orang tinggal di Asia.")),
    ],
  },
  {
    slug: "africa",
    kind: "continent",
    sortOrder: 2,
    glow: "peach",
    lat: 2,
    lon: 20,
    name: t("Africa", "Afrika"),
    tagline: t("Where the human story began", "Tempat kisah manusia bermula"),
    explorer: t(
      "Africa is very warm in many places. Elephants, giraffes and lions live on wide grassy plains. It has the Sahara, a giant sandy and rocky desert, and the Nile, a very long river.",
      "Banyak tempat di Afrika terasa sangat hangat. Gajah, jerapah, dan singa hidup di padang rumput yang luas. Di sana ada Sahara, gurun pasir dan batu yang sangat besar, serta Nil, sungai yang sangat panjang.",
    ),
    student: t(
      "Africa is the second-largest continent and has more countries than any other: 54 are members of the United Nations. The oldest known fossils of our species, Homo sapiens, were found here. It spans deserts, savannas and the Congo rainforest, and the Great Rift Valley shows the continent slowly pulling apart.",
      "Afrika adalah benua terbesar kedua dan memiliki negara terbanyak: 54 di antaranya anggota Perserikatan Bangsa-Bangsa. Fosil tertua spesies kita, Homo sapiens, ditemukan di sini. Wilayahnya mencakup gurun, sabana, dan hutan hujan Kongo, sementara Lembah Celah Besar menunjukkan benua ini perlahan terbelah.",
    ),
    teacher: {
      discussion: [
        t("Many borders in Africa are straight lines. Who drew them, and what effects might that have?", "Banyak perbatasan di Afrika berupa garis lurus. Siapa yang menggambarnya, dan apa dampaknya?"),
        t("How can one continent hold both a huge desert and a huge rainforest?", "Bagaimana satu benua bisa memiliki gurun dan hutan hujan yang sama-sama luas?"),
      ],
      activity: t(
        "Draw a north-to-south strip of Africa and colour the climate zones you pass through. Explain the pattern on both sides of the Equator.",
        "Gambarlah jalur Afrika dari utara ke selatan dan warnai zona iklim yang dilewati. Jelaskan polanya di kedua sisi Khatulistiwa.",
      ),
    },
    facts: [
      fact(...AREA, "30.4 million km²", "30,4 juta km²"),
      fact(...PEOPLE, "1.5 billion", "1,5 miliar"),
      fact(...PEAK, "Kilimanjaro, 5,895 m", "Kilimanjaro, 5.895 m"),
      fact(...RIVER, "Nile, about 6,650 km", "Nil, sekitar 6.650 km"),
    ],
    highlights: [
      spot(t("Sahara", "Sahara"), t("The largest hot desert on Earth.", "Gurun panas terluas di Bumi.")),
      spot(t("Victoria Falls", "Air Terjun Victoria"), t("A curtain of water about 1.7 km wide on the Zambezi River.", "Tirai air selebar sekitar 1,7 km di Sungai Zambezi.")),
      spot(t("Serengeti", "Serengeti"), t("More than a million wildebeest migrate across these plains each year.", "Lebih dari sejuta wildebeest bermigrasi melintasi padang ini setiap tahun.")),
    ],
    quiz: [
      q(t("Which desert covers much of northern Africa?", "Gurun apa yang menutupi sebagian besar Afrika utara?"), [same("Gobi"), same("Sahara"), same("Atacama")], 1, t("The Sahara is the largest hot desert.", "Sahara adalah gurun panas terluas.")),
      q(t("Which river flows north through Egypt?", "Sungai apa yang mengalir ke utara melalui Mesir?"), [t("Nile", "Nil"), same("Amazon"), same("Zambezi")], 0, t("The Nile ends in the Mediterranean Sea.", "Sungai Nil bermuara di Laut Tengah.")),
      q(t("What is Africa's highest mountain?", "Apa gunung tertinggi di Afrika?"), [t("Mount Kenya", "Gunung Kenya"), t("Table Mountain", "Gunung Meja"), same("Kilimanjaro")], 2, t("Kilimanjaro is a volcano in Tanzania.", "Kilimanjaro adalah gunung api di Tanzania.")),
    ],
  },
  {
    slug: "europe",
    kind: "continent",
    sortOrder: 3,
    glow: "lilac",
    lat: 52,
    lon: 15,
    name: t("Europe", "Eropa"),
    tagline: t("Many countries, close together", "Banyak negara yang berdekatan"),
    explorer: t(
      "Europe is small, but it has lots of countries. You can ride a train from one country to another in a few hours. There are old castles, snowy mountains and long rivers.",
      "Eropa itu kecil, tetapi negaranya banyak. Kamu bisa naik kereta dari satu negara ke negara lain dalam beberapa jam. Di sana ada kastel tua, gunung bersalju, dan sungai panjang.",
    ),
    student: t(
      "Europe is really the western part of the Eurasian landmass, separated from Asia by the Urals, the Caspian Sea and the Caucasus. Its long, ragged coastline kept most places near the sea. The Industrial Revolution began here, and today many of its countries cooperate in the European Union.",
      "Eropa sebenarnya bagian barat dari daratan Eurasia, dipisahkan dari Asia oleh Pegunungan Ural, Laut Kaspia, dan Kaukasus. Garis pantainya yang panjang dan berliku membuat banyak tempat dekat dengan laut. Revolusi Industri dimulai di sini, dan kini banyak negaranya bekerja sama dalam Uni Eropa.",
    ),
    teacher: {
      discussion: [
        t("Where would you draw the line between Europe and Asia, and why?", "Di mana kamu akan menarik garis antara Eropa dan Asia, dan mengapa?"),
        t("What do neighbouring countries gain and give up by cooperating?", "Apa yang didapat dan dikorbankan negara tetangga ketika bekerja sama?"),
      ],
      activity: t(
        "Plan a train journey across five countries. Note each capital, language and currency along the way.",
        "Rencanakan perjalanan kereta melintasi lima negara. Catat ibu kota, bahasa, dan mata uang setiap negara.",
      ),
    },
    facts: [
      fact(...AREA, "10.2 million km²", "10,2 juta km²"),
      fact(...PEOPLE, "745 million", "745 juta"),
      fact(...PEAK, "Elbrus, 5,642 m", "Elbrus, 5.642 m"),
      fact(...RIVER, "Volga, about 3,530 km", "Volga, sekitar 3.530 km"),
    ],
    highlights: [
      spot(t("The Alps", "Pegunungan Alpen"), t("A mountain chain shared by eight countries.", "Rangkaian pegunungan yang dimiliki bersama oleh delapan negara.")),
      spot(t("Fjords", "Fjord"), t("Deep sea inlets in Norway, carved by ancient glaciers.", "Teluk laut yang dalam di Norwegia, dipahat gletser purba.")),
      spot(t("Danube", "Sungai Donau"), t("A river that passes through ten countries.", "Sungai yang melewati sepuluh negara.")),
    ],
    quiz: [
      q(t("Which mountains help separate Europe from Asia?", "Pegunungan apa yang membantu memisahkan Eropa dan Asia?"), [t("Alps", "Alpen"), same("Ural"), same("Andes")], 1, t("The Urals run north to south through Russia.", "Pegunungan Ural membujur utara–selatan di Rusia.")),
      q(t("What carved Norway's fjords?", "Apa yang memahat fjord di Norwegia?"), [t("Glaciers", "Gletser"), t("Volcanoes", "Gunung api"), t("Wind", "Angin")], 0, t("Slow rivers of ice cut deep valleys that the sea later filled.", "Sungai es yang bergerak lambat mengikis lembah dalam yang kemudian terisi laut.")),
      q(t("Which river passes through the most countries here?", "Sungai mana yang melewati paling banyak negara di sini?"), [same("Thames"), same("Seine"), t("Danube", "Donau")], 2, t("The Danube passes through ten countries.", "Sungai Donau melewati sepuluh negara.")),
    ],
  },
  {
    slug: "north-america",
    kind: "continent",
    sortOrder: 4,
    glow: "pink",
    lat: 40,
    lon: -100,
    name: t("North America", "Amerika Utara"),
    tagline: t("From Arctic ice to tropical islands", "Dari es Arktik hingga pulau tropis"),
    explorer: t(
      "North America has icy lands at the top and warm islands near the bottom. It has very big lakes and a deep, colourful canyon called the Grand Canyon.",
      "Amerika Utara punya daratan es di bagian atas dan pulau hangat di bagian bawah. Di sana ada danau yang sangat besar dan ngarai dalam berwarna-warni bernama Grand Canyon.",
    ),
    student: t(
      "North America reaches from Greenland and Canada through the United States and Mexico to Central America and the Caribbean. The Rocky Mountains run down the west, broad plains fill the middle, and the Great Lakes hold about a fifth of the world's fresh surface water. Indigenous peoples such as the Maya built great cities long before Europeans arrived.",
      "Amerika Utara membentang dari Greenland dan Kanada, melewati Amerika Serikat dan Meksiko, hingga Amerika Tengah dan Karibia. Pegunungan Rocky membujur di barat, dataran luas mengisi bagian tengah, dan Danau-Danau Besar menyimpan sekitar seperlima air tawar permukaan dunia. Penduduk asli seperti bangsa Maya membangun kota-kota megah jauh sebelum orang Eropa datang.",
    ),
    teacher: {
      discussion: [
        t("Why does the climate change so much from north to south?", "Mengapa iklim berubah begitu besar dari utara ke selatan?"),
        t("Whose stories are told when we say a place was 'discovered'?", "Kisah siapa yang diceritakan ketika kita menyebut suatu tempat 'ditemukan'?"),
      ],
      activity: t(
        "Compare one country from the far north with one Caribbean island: climate, size, language and what people eat.",
        "Bandingkan satu negara di ujung utara dengan satu pulau Karibia: iklim, luas, bahasa, dan makanan penduduknya.",
      ),
    },
    facts: [
      fact(...AREA, "24.7 million km²", "24,7 juta km²"),
      fact(...PEOPLE, "610 million", "610 juta"),
      fact(...PEAK, "Denali, 6,190 m", "Denali, 6.190 m"),
      fact(...RIVER, "Mississippi–Missouri, about 6,000 km", "Mississippi–Missouri, sekitar 6.000 km"),
    ],
    highlights: [
      spot(t("Great Lakes", "Danau-Danau Besar"), t("Five connected freshwater lakes.", "Lima danau air tawar yang saling terhubung.")),
      spot(same("Grand Canyon"), t("Rock layers that record nearly two billion years of history.", "Lapisan batuan yang merekam hampir dua miliar tahun sejarah.")),
      spot(same("Chichén Itzá"), t("A Maya city with a pyramid aligned to the sun.", "Kota Maya dengan piramida yang diselaraskan dengan matahari.")),
    ],
    quiz: [
      q(t("What is the highest peak in North America?", "Apa puncak tertinggi di Amerika Utara?"), [same("Denali"), same("Elbrus"), same("Aconcagua")], 0, t("Denali is in Alaska.", "Denali berada di Alaska.")),
      q(t("How many Great Lakes are there?", "Ada berapa Danau Besar?"), [same("3"), same("5"), same("8")], 1, t("Superior, Michigan, Huron, Erie and Ontario.", "Superior, Michigan, Huron, Erie, dan Ontario.")),
      q(t("Which people built Chichén Itzá?", "Bangsa mana yang membangun Chichén Itzá?"), [t("Inca", "Inka"), t("Romans", "Romawi"), t("Maya", "Maya")], 2, t("It was a major Maya city in Mexico.", "Itu kota penting bangsa Maya di Meksiko.")),
    ],
  },
  {
    slug: "south-america",
    kind: "continent",
    sortOrder: 5,
    glow: "mint",
    lat: -18,
    lon: -60,
    name: t("South America", "Amerika Selatan"),
    tagline: t("Home of the Amazon rainforest", "Rumah hutan hujan Amazon"),
    explorer: t(
      "South America has a giant rainforest full of parrots, frogs and monkeys. A huge river called the Amazon runs through it. Tall mountains called the Andes go down one side.",
      "Amerika Selatan punya hutan hujan raksasa yang penuh burung beo, katak, dan monyet. Sungai besar bernama Amazon mengalir di dalamnya. Pegunungan tinggi bernama Andes membujur di salah satu sisinya.",
    ),
    student: t(
      "The Andes, the longest mountain range on land, run about 7,000 km along the west coast where an ocean plate dives under the continent. East of them lies the Amazon basin, the largest rainforest on Earth and the river that carries more water than any other. The Inca ruled a vast mountain empire here.",
      "Andes, pegunungan daratan terpanjang, membujur sekitar 7.000 km di pantai barat, tempat lempeng samudra menunjam ke bawah benua. Di timurnya terbentang lembah Amazon, hutan hujan terluas di Bumi, dengan sungai yang mengalirkan air lebih banyak daripada sungai mana pun. Bangsa Inka pernah memerintah kekaisaran pegunungan yang luas di sini.",
    ),
    teacher: {
      discussion: [
        t("Why does the Amazon matter to people who live far away from it?", "Mengapa Amazon penting bagi orang yang tinggal jauh darinya?"),
        t("How did the Inca farm steep mountains?", "Bagaimana bangsa Inka bertani di lereng gunung yang curam?"),
      ],
      activity: t(
        "Build a layered rainforest poster: forest floor, understorey, canopy and emergent trees, with one animal in each.",
        "Buat poster lapisan hutan hujan: lantai hutan, tumbuhan bawah, kanopi, dan pohon pencuat, masing-masing dengan satu hewan.",
      ),
    },
    facts: [
      fact(...AREA, "17.8 million km²", "17,8 juta km²"),
      fact(...PEOPLE, "440 million", "440 juta"),
      fact(...PEAK, "Aconcagua, 6,961 m", "Aconcagua, 6.961 m"),
      fact(...RIVER, "Amazon, about 6,400 km", "Amazon, sekitar 6.400 km"),
    ],
    highlights: [
      spot(t("Amazon rainforest", "Hutan hujan Amazon"), t("Home to an enormous share of the world's plants and animals.", "Rumah bagi sebagian sangat besar tumbuhan dan hewan dunia.")),
      spot(same("Machu Picchu"), t("A stone Inca town high in the Andes.", "Kota batu bangsa Inka di ketinggian Andes.")),
      spot(t("Atacama Desert", "Gurun Atacama"), t("One of the driest places on Earth, famous for clear night skies.", "Salah satu tempat terkering di Bumi, terkenal dengan langit malamnya yang jernih.")),
    ],
    quiz: [
      q(t("Which mountains run down the western side?", "Pegunungan apa yang membujur di sisi barat?"), [t("Rockies", "Rocky"), same("Andes"), same("Ural")], 1, t("The Andes are about 7,000 km long.", "Panjang Andes sekitar 7.000 km.")),
      q(t("Which river carries the most water in the world?", "Sungai mana yang mengalirkan air paling banyak di dunia?"), [same("Amazon"), t("Nile", "Nil"), same("Mississippi")], 0, t("The Amazon's flow is far larger than any other river's.", "Debit Amazon jauh lebih besar daripada sungai lain.")),
      q(t("Machu Picchu was built by the…", "Machu Picchu dibangun oleh…"), [t("Maya", "Maya"), t("Aztecs", "Aztek"), t("Inca", "Inka")], 2, t("It sits in today's Peru.", "Letaknya di Peru saat ini.")),
    ],
  },
  {
    slug: "oceania",
    kind: "continent",
    sortOrder: 6,
    glow: "mint",
    lat: -22,
    lon: 145,
    name: t("Oceania", "Oseania"),
    tagline: t("A continent scattered across the sea", "Benua yang tersebar di lautan"),
    explorer: t(
      "Oceania is made of one big land, Australia, and thousands of islands. Kangaroos and koalas live here. Under the sea there is a huge coral reef full of colourful fish.",
      "Oseania terdiri dari satu daratan besar, Australia, dan ribuan pulau. Kanguru dan koala hidup di sini. Di bawah lautnya ada terumbu karang raksasa penuh ikan warna-warni.",
    ),
    student: t(
      "Oceania groups Australia, New Zealand, Papua New Guinea and the islands of Melanesia, Micronesia and Polynesia. Long isolation let unusual animals evolve, including marsupials and egg-laying mammals. Pacific navigators reached remote islands by reading stars, swells and birds.",
      "Oseania mencakup Australia, Selandia Baru, Papua Nugini, serta pulau-pulau Melanesia, Mikronesia, dan Polinesia. Keterasingan yang lama membuat hewan unik berevolusi, termasuk hewan berkantung dan mamalia bertelur. Para pelaut Pasifik mencapai pulau-pulau terpencil dengan membaca bintang, ombak, dan burung.",
    ),
    teacher: {
      discussion: [
        t("How could people find tiny islands without maps or compasses?", "Bagaimana orang bisa menemukan pulau kecil tanpa peta atau kompas?"),
        t("What happens to a low island nation if the sea level rises?", "Apa yang terjadi pada negara pulau yang rendah jika permukaan laut naik?"),
      ],
      activity: t(
        "Make a star-and-swell map of an imaginary island chain, then give a classmate directions using only natural signs.",
        "Buat peta bintang dan ombak untuk gugusan pulau khayalan, lalu beri teman petunjuk arah hanya dengan tanda alam.",
      ),
    },
    facts: [
      fact(...AREA, "8.5 million km²", "8,5 juta km²"),
      fact(...PEOPLE, "46 million", "46 juta"),
      fact(...PEAK, "Puncak Jaya, 4,884 m", "Puncak Jaya, 4.884 m"),
      fact(...RIVER, "Murray, about 2,500 km", "Murray, sekitar 2.500 km"),
    ],
    highlights: [
      spot(t("Great Barrier Reef", "Karang Penghalang Besar"), t("The largest coral reef system, more than 2,000 km long.", "Sistem terumbu karang terbesar, panjangnya lebih dari 2.000 km.")),
      spot(same("Uluru"), t("A giant sandstone rock sacred to the Anangu people.", "Batu pasir raksasa yang sakral bagi masyarakat Anangu.")),
      spot(t("Puncak Jaya", "Puncak Jaya"), t("A peak in Papua, Indonesia, on the island of New Guinea. It is often counted as Oceania's highest.", "Puncak di Papua, Indonesia, di Pulau Nugini. Sering dihitung sebagai yang tertinggi di Oseania.")),
    ],
    quiz: [
      q(t("Which animal is a marsupial?", "Hewan mana yang berkantung?"), [t("Kangaroo", "Kanguru"), t("Tiger", "Harimau"), t("Elephant", "Gajah")], 0, t("A baby kangaroo grows in its mother's pouch.", "Bayi kanguru tumbuh di kantung induknya.")),
      q(t("Where is the Great Barrier Reef?", "Di mana Karang Penghalang Besar?"), [t("Off New Zealand", "Lepas pantai Selandia Baru"), t("Off Australia", "Lepas pantai Australia"), t("Off Fiji", "Lepas pantai Fiji")], 1, t("It follows Australia's north-east coast.", "Terumbu ini mengikuti pantai timur laut Australia.")),
      q(t("What did Pacific navigators use to find islands?", "Apa yang dipakai pelaut Pasifik untuk menemukan pulau?"), [t("Satellites", "Satelit"), t("Printed maps", "Peta cetak"), t("Stars and swells", "Bintang dan ombak")], 2, t("They read nature with great skill.", "Mereka sangat terampil membaca alam.")),
    ],
  },
  {
    slug: "antarctica",
    kind: "continent",
    sortOrder: 7,
    glow: "lilac",
    lat: -82,
    lon: 0,
    name: t("Antarctica", "Antarktika"),
    tagline: t("The frozen continent at the bottom of the world", "Benua beku di ujung bawah dunia"),
    explorer: t(
      "Antarctica is covered in thick ice. It is the coldest place on Earth. Penguins and seals live along the coast. No families live there, only scientists who visit to study.",
      "Antarktika tertutup es yang sangat tebal. Inilah tempat terdingin di Bumi. Penguin dan anjing laut hidup di sepanjang pantainya. Tidak ada keluarga yang menetap, hanya ilmuwan yang datang untuk meneliti.",
    ),
    student: t(
      "Antarctica's ice sheet holds most of the world's fresh water and averages about 2 km thick. It receives so little snow that the interior counts as a desert. Under the Antarctic Treaty, signed in 1959, it is reserved for peace and science.",
      "Lapisan es Antarktika menyimpan sebagian besar air tawar dunia, dengan tebal rata-rata sekitar 2 km. Saljunya begitu sedikit sehingga bagian pedalamannya tergolong gurun. Berdasarkan Traktat Antarktika yang ditandatangani pada 1959, benua ini diperuntukkan bagi perdamaian dan ilmu pengetahuan.",
    ),
    teacher: {
      discussion: [
        t("How can a land covered in ice be called a desert?", "Bagaimana daratan yang tertutup es bisa disebut gurun?"),
        t("Why might countries agree to share a whole continent for science?", "Mengapa negara-negara mau berbagi satu benua untuk ilmu pengetahuan?"),
      ],
      activity: t(
        "Freeze water in a tray, float one block and rest another on a stone. Melt both and see which raises the water level.",
        "Bekukan air di nampan, apungkan satu balok es dan letakkan satu lagi di atas batu. Cairkan keduanya dan lihat mana yang menaikkan permukaan air.",
      ),
    },
    facts: [
      fact(...AREA, "14.2 million km²", "14,2 juta km²"),
      fact(...PEOPLE, "No permanent residents", "Tidak ada penduduk tetap"),
      fact(...PEAK, "Mount Vinson, 4,892 m", "Gunung Vinson, 4.892 m"),
      fact("Coldest measured air", "Udara terdingin terukur", "−89.2 °C (Vostok, 1983)", "−89,2 °C (Vostok, 1983)"),
    ],
    highlights: [
      spot(t("Emperor penguins", "Penguin kaisar"), t("Fathers keep the egg warm through the dark winter.", "Penguin jantan menghangatkan telur sepanjang musim dingin yang gelap.")),
      spot(t("Aurora australis", "Aurora australis"), t("Coloured lights that glow in the southern sky.", "Cahaya warna-warni yang berpendar di langit selatan.")),
      spot(t("Ice cores", "Inti es"), t("Drilled ice traps ancient air and records past climate.", "Es hasil pengeboran menyimpan udara purba dan merekam iklim masa lalu.")),
    ],
    quiz: [
      q(t("Who lives in Antarctica all year as permanent residents?", "Siapa yang tinggal menetap di Antarktika sepanjang tahun?"), [t("Fishing villages", "Desa nelayan"), t("No one", "Tidak ada"), t("Farmers", "Petani")], 1, t("Researchers stay for a while, then leave.", "Peneliti tinggal sementara, lalu pulang.")),
      q(t("Which bird breeds during the Antarctic winter?", "Burung apa yang berkembang biak saat musim dingin Antarktika?"), [t("Emperor penguin", "Penguin kaisar"), t("Parrot", "Beo"), t("Flamingo", "Flamingo")], 0, t("Emperor penguins huddle together to stay warm.", "Penguin kaisar berkerumun agar tetap hangat.")),
      q(t("What is Antarctica reserved for?", "Antarktika diperuntukkan bagi apa?"), [t("Mining", "Pertambangan"), t("Military bases", "Pangkalan militer"), t("Peace and science", "Perdamaian dan ilmu pengetahuan")], 2, t("That is the heart of the Antarctic Treaty.", "Itulah inti Traktat Antarktika.")),
    ],
  },
  {
    slug: "pacific",
    kind: "ocean",
    sortOrder: 8,
    glow: "mint",
    lat: 0,
    lon: -150,
    name: t("Pacific Ocean", "Samudra Pasifik"),
    tagline: t("The largest and deepest ocean", "Samudra terluas dan terdalam"),
    explorer: t("The Pacific is the biggest ocean. All the land on Earth could fit inside it. Whales swim here, and it has the deepest spot in the sea.", "Pasifik adalah samudra terbesar. Seluruh daratan di Bumi bisa muat di dalamnya. Paus berenang di sini, dan di sinilah titik laut terdalam berada."),
    student: t("The Pacific covers about a third of Earth's surface. Around its edge, the Ring of Fire marks plate boundaries where most of the world's earthquakes and many volcanic eruptions happen. Changes in its surface temperature, known as El Niño and La Niña, shift rainfall around the world.", "Pasifik menutupi sekitar sepertiga permukaan Bumi. Di tepinya, Cincin Api menandai batas lempeng tempat sebagian besar gempa dunia dan banyak letusan gunung api terjadi. Perubahan suhu permukaannya, yang disebut El Niño dan La Niña, menggeser curah hujan di seluruh dunia."),
    teacher: {
      discussion: [t("Why do so many volcanoes ring the Pacific?", "Mengapa begitu banyak gunung api mengelilingi Pasifik?"), t("How does El Niño affect Indonesia?", "Bagaimana El Niño memengaruhi Indonesia?")],
      activity: t("Mark ten recent earthquakes on a world map and look for the pattern.", "Tandai sepuluh gempa terbaru pada peta dunia dan cari polanya."),
    },
    facts: [fact(...AREA, "about 165 million km²", "sekitar 165 juta km²"), fact(...DEEP, "Challenger Deep, about 10,900 m", "Challenger Deep, sekitar 10.900 m")],
    highlights: [
      spot(t("Ring of Fire", "Cincin Api"), t("A horseshoe of volcanoes and quake zones.", "Sabuk gunung api dan zona gempa berbentuk tapal kuda.")),
      spot(t("Mariana Trench", "Palung Mariana"), t("Deeper than Everest is tall.", "Lebih dalam daripada tinggi Everest.")),
    ],
    quiz: [
      q(t("Which is the largest ocean?", "Samudra mana yang terluas?"), [t("Atlantic", "Atlantik"), t("Pacific", "Pasifik"), t("Indian", "Hindia")], 1, t("The Pacific is larger than all the land combined.", "Pasifik lebih luas daripada gabungan seluruh daratan.")),
      q(t("What surrounds much of the Pacific?", "Apa yang mengelilingi sebagian besar Pasifik?"), [t("Ring of Fire", "Cincin Api"), t("Great Wall", "Tembok Besar"), t("Ice sheet", "Lapisan es")], 0, t("Plate boundaries create volcanoes and earthquakes.", "Batas lempeng memunculkan gunung api dan gempa.")),
    ],
  },
  {
    slug: "atlantic",
    kind: "ocean",
    sortOrder: 9,
    glow: "lilac",
    lat: 12,
    lon: -35,
    name: t("Atlantic Ocean", "Samudra Atlantik"),
    tagline: t("The ocean between old and new worlds", "Samudra di antara dunia lama dan baru"),
    explorer: t("The Atlantic lies between the Americas on one side and Europe and Africa on the other. Under the water there is a very long chain of mountains.", "Atlantik berada di antara Benua Amerika di satu sisi serta Eropa dan Afrika di sisi lain. Di bawah airnya ada rangkaian gunung yang sangat panjang."),
    student: t("The Mid-Atlantic Ridge is where new ocean floor forms, so the Atlantic widens by a few centimetres each year. The Gulf Stream carries warm water north and keeps western Europe milder than its latitude suggests.", "Punggungan Tengah Atlantik adalah tempat lantai samudra baru terbentuk, sehingga Atlantik melebar beberapa sentimeter setiap tahun. Arus Teluk membawa air hangat ke utara dan membuat Eropa barat lebih sejuk-hangat daripada yang diperkirakan dari letak lintangnya."),
    teacher: {
      discussion: [t("What would a map of Earth look like if the Atlantic closed again?", "Seperti apa peta Bumi jika Atlantik menutup kembali?"), t("How do ocean currents shape weather on land?", "Bagaimana arus laut membentuk cuaca di daratan?")],
      activity: t("Cut out South America and Africa from paper and try to fit them together. Discuss what that suggests.", "Gunting Amerika Selatan dan Afrika dari kertas lalu coba satukan. Diskusikan apa artinya."),
    },
    facts: [fact(...AREA, "about 106 million km²", "sekitar 106 juta km²"), fact(...DEEP, "Puerto Rico Trench, about 8,400 m", "Palung Puerto Rico, sekitar 8.400 m")],
    highlights: [
      spot(t("Mid-Atlantic Ridge", "Punggungan Tengah Atlantik"), t("A mountain chain mostly hidden under the sea; Iceland is a part that shows.", "Rangkaian gunung yang sebagian besar tersembunyi di bawah laut; Islandia adalah bagian yang muncul.")),
      spot(t("Gulf Stream", "Arus Teluk"), t("A powerful warm current.", "Arus hangat yang kuat.")),
    ],
    quiz: [
      q(t("Which country sits on the Mid-Atlantic Ridge?", "Negara mana yang berada di atas Punggungan Tengah Atlantik?"), [t("Iceland", "Islandia"), t("Japan", "Jepang"), t("Madagascar", "Madagaskar")], 0, t("Iceland is being slowly pulled apart there.", "Islandia perlahan terbelah di sana.")),
      q(t("Is the Atlantic getting wider or narrower?", "Apakah Atlantik melebar atau menyempit?"), [t("Narrower", "Menyempit"), t("Wider", "Melebar"), t("Not changing", "Tidak berubah")], 1, t("New sea floor forms along its middle.", "Lantai laut baru terbentuk di bagian tengahnya.")),
    ],
  },
  {
    slug: "indian",
    kind: "ocean",
    sortOrder: 10,
    glow: "peach",
    lat: -20,
    lon: 80,
    name: t("Indian Ocean", "Samudra Hindia"),
    tagline: t("The warm ocean of the monsoon", "Samudra hangat sang angin muson"),
    explorer: t("The Indian Ocean is warm. It touches Africa, Asia and Australia, and it splashes onto the southern beaches of Indonesia.", "Samudra Hindia itu hangat. Ia menyentuh Afrika, Asia, dan Australia, serta membasahi pantai selatan Indonesia."),
    student: t("For centuries sailors used the monsoon winds to trade across this ocean, linking East Africa, Arabia, India and the Indonesian archipelago. In 2004 an undersea earthquake off Sumatra caused a devastating tsunami, which led to a regional warning system.", "Selama berabad-abad pelaut memanfaatkan angin muson untuk berdagang melintasi samudra ini, menghubungkan Afrika Timur, Arab, India, dan Nusantara. Pada 2004 gempa bawah laut di lepas pantai Sumatra memicu tsunami dahsyat, yang kemudian melahirkan sistem peringatan kawasan."),
    teacher: {
      discussion: [t("How did trade winds help spread languages and religions?", "Bagaimana angin dagang membantu penyebaran bahasa dan agama?"), t("What should a family do when they feel a strong quake near the coast?", "Apa yang harus dilakukan keluarga saat merasakan gempa kuat di dekat pantai?")],
      activity: t("Draw your own tsunami safety route from school to higher ground.", "Gambarlah jalur evakuasi tsunami dari sekolah ke tempat yang lebih tinggi."),
    },
    facts: [fact(...AREA, "about 70 million km²", "sekitar 70 juta km²"), fact(...DEEP, "Sunda (Java) Trench, about 7,200 m", "Palung Sunda (Jawa), sekitar 7.200 m")],
    highlights: [
      spot(t("Monsoon trade", "Perdagangan muson"), t("Spices, cloth and ideas travelled with the winds.", "Rempah, kain, dan gagasan berlayar bersama angin.")),
      spot(t("Sunda Trench", "Palung Sunda"), t("Where one plate dives beneath another south of Indonesia.", "Tempat satu lempeng menunjam di bawah lempeng lain di selatan Indonesia.")),
    ],
    quiz: [
      q(t("Which winds guided traders across this ocean?", "Angin apa yang memandu para pedagang melintasi samudra ini?"), [t("Monsoon winds", "Angin muson"), t("Polar winds", "Angin kutub"), t("No wind", "Tanpa angin")], 0, t("The winds reverse, so ships could sail out and back.", "Arah angin berbalik, sehingga kapal bisa pergi dan pulang.")),
      q(t("Which Indonesian island was near the 2004 earthquake?", "Pulau Indonesia mana yang dekat dengan gempa 2004?"), [same("Bali"), t("Sumatra", "Sumatra"), same("Sulawesi")], 1, t("Aceh, in northern Sumatra, was hit hardest.", "Aceh, di Sumatra bagian utara, terdampak paling parah.")),
    ],
  },
  {
    slug: "southern",
    kind: "ocean",
    sortOrder: 11,
    glow: "lilac",
    lat: -65,
    lon: 90,
    name: t("Southern Ocean", "Samudra Selatan"),
    tagline: t("The cold ring around Antarctica", "Cincin dingin di sekeliling Antarktika"),
    explorer: t("The Southern Ocean goes all the way around Antarctica. It is very cold and windy, with floating icebergs.", "Samudra Selatan mengelilingi Antarktika. Airnya sangat dingin dan berangin, dengan gunung es yang terapung."),
    student: t("No land blocks the winds here, so the Antarctic Circumpolar Current flows right around the planet and carries more water than any other current. Its cold waters absorb large amounts of heat and carbon dioxide and teem with krill.", "Tak ada daratan yang menghalangi angin di sini, sehingga Arus Sirkumpolar Antarktika mengalir mengelilingi planet dan membawa air lebih banyak daripada arus mana pun. Air dinginnya menyerap banyak panas dan karbon dioksida serta penuh dengan krill."),
    teacher: {
      discussion: [t("Why does a tiny animal like krill matter so much?", "Mengapa hewan sekecil krill begitu penting?"), t("How can an ocean help slow climate change?", "Bagaimana samudra bisa membantu memperlambat perubahan iklim?")],
      activity: t("Draw a food web that starts with krill.", "Gambarlah jaring makanan yang dimulai dari krill."),
    },
    facts: [fact(...AREA, "about 20 million km²", "sekitar 20 juta km²"), fact(...DEEP, "South Sandwich Trench, about 7,400 m", "Palung South Sandwich, sekitar 7.400 m")],
    highlights: [
      spot(same("Krill"), t("Small shrimp-like animals that feed whales, seals and penguins.", "Hewan kecil mirip udang yang menjadi makanan paus, anjing laut, dan penguin.")),
      spot(t("Icebergs", "Gunung es"), t("Huge pieces of ice that break from the ice shelves.", "Bongkahan es raksasa yang lepas dari paparan es.")),
    ],
    quiz: [
      q(t("Which continent does the Southern Ocean surround?", "Benua apa yang dikelilingi Samudra Selatan?"), [t("Antarctica", "Antarktika"), t("Africa", "Afrika"), t("Europe", "Eropa")], 0, t("It circles the southern pole.", "Ia melingkari kutub selatan.")),
      q(t("What do many whales eat here?", "Apa makanan banyak paus di sini?"), [t("Coconuts", "Kelapa"), same("Krill"), t("Seaweed only", "Hanya rumput laut")], 1, t("Baleen whales filter krill from the water.", "Paus balin menyaring krill dari air.")),
    ],
  },
  {
    slug: "arctic",
    kind: "ocean",
    sortOrder: 12,
    glow: "pink",
    lat: 85,
    lon: 0,
    name: t("Arctic Ocean", "Samudra Arktik"),
    tagline: t("The icy ocean on top of the world", "Samudra es di puncak dunia"),
    explorer: t("The Arctic Ocean is at the very top of Earth. Much of it is covered in floating ice where polar bears walk.", "Samudra Arktik berada di puncak Bumi. Sebagian besar tertutup es terapung tempat beruang kutub berjalan."),
    student: t("The Arctic is the smallest and shallowest ocean. Its sea ice grows in winter and shrinks in summer, and summer ice has declined sharply since satellite records began in 1979. The region is warming much faster than the global average.", "Arktik adalah samudra terkecil dan terdangkal. Es lautnya bertambah pada musim dingin dan menyusut pada musim panas, dan es musim panas telah berkurang tajam sejak pencatatan satelit dimulai pada 1979. Wilayah ini memanas jauh lebih cepat daripada rata-rata global."),
    teacher: {
      discussion: [t("Why do polar bears need sea ice?", "Mengapa beruang kutub memerlukan es laut?"), t("Why does white ice keep the planet cooler than dark water?", "Mengapa es putih membuat planet lebih sejuk daripada air gelap?")],
      activity: t("Put a black and a white sheet in the sun and compare their temperatures after ten minutes.", "Jemur selembar kertas hitam dan putih, lalu bandingkan suhunya setelah sepuluh menit."),
    },
    facts: [fact(...AREA, "about 14 million km²", "sekitar 14 juta km²"), fact(...DEEP, "Molloy Deep, about 5,500 m", "Molloy Deep, sekitar 5.500 m")],
    highlights: [
      spot(t("Polar bears", "Beruang kutub"), t("They hunt seals from the sea ice.", "Mereka berburu anjing laut dari atas es laut.")),
      spot(t("Midnight sun", "Matahari tengah malam"), t("In summer the sun can stay up all night.", "Pada musim panas matahari bisa bersinar sepanjang malam.")),
    ],
    quiz: [
      q(t("Which animal hunts from Arctic sea ice?", "Hewan apa yang berburu dari es laut Arktik?"), [t("Penguin", "Penguin"), t("Polar bear", "Beruang kutub"), t("Koala", "Koala")], 1, t("Penguins live in the south, not the Arctic.", "Penguin hidup di selatan, bukan di Arktik.")),
      q(t("Which ocean is the smallest?", "Samudra mana yang terkecil?"), [t("Arctic", "Arktik"), t("Indian", "Hindia"), t("Atlantic", "Atlantik")], 0, t("It is also the shallowest.", "Ia juga yang terdangkal.")),
    ],
  },
];
