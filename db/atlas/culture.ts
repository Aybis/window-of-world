import type { AtlasCountry, Localized } from "./types";

const t = (en: string, id: string): Localized => ({ en, id });

export type RegionCulture = {
  customs: Array<{ emoji: string; title: Localized; detail: Localized }>;
  peoples: Array<{ emoji: string; name: Localized; detail: Localized }>;
  languages: Array<{ name: Localized; greeting: string; meaning: Localized }>;
  landmarks: Array<{
    emoji: string;
    countryCode: string;
    countryFlag: string;
    countryName: Localized;
    name: Localized;
    detail: Localized;
  }>;
};

export type CountryDiscovery = {
  greeting: { word: string; language: Localized };
  wildlife: Array<{ emoji: string; name: Localized; fact: Localized }>;
  culture: Array<{ emoji: string; title: Localized; detail: Localized }>;
  attractions: Array<{ emoji: string; name: Localized; detail: Localized }>;
};

export const REGION_CULTURE: Record<string, RegionCulture> = {
  asia: {
    customs: [
      {
        emoji: "🎭",
        title: t("Batik & Shadow Puppets", "Batik & Wayang Kulit"),
        detail: t(
          "Artists paint glowing patterns on cloth with hot wax and tell ancient hero stories with dancing shadow puppets.",
          "Pengrajin melukis pola indah di kain dengan malam panas dan mengisahkan pahlawan lewat bayangan wayang.",
        ),
      },
      {
        emoji: "🍵",
        title: t("Tea Ceremonies", "Tradisi Minum Teh"),
        detail: t(
          "From Japan to Turkey, serving warm tea is a calm, polite way to welcome friends and family.",
          "Dari Jepang sampai Turki, menyajikan teh hangat adalah cara ramah dan sopan menyambut tamu dan keluarga.",
        ),
      },
      {
        emoji: "🏮",
        title: t("Lantern & Light Festivals", "Festival Lentera & Cahaya"),
        detail: t(
          "Millions celebrate Lunar New Year, Diwali, and Eid with glowing paper lanterns, lamps, and joyful feasts.",
          "Jutaan orang merayakan Imlek, Diwali, dan Idulfitri dengan lampion bercahaya, lampu minyak, dan makan bersama.",
        ),
      },
      {
        emoji: "🎨",
        title: t("Origami & Calligraphy", "Origami & Kaligrafi"),
        detail: t(
          "Paper folds into cranes and dragons, while ink brushes turn everyday letters into living art.",
          "Selembar kertas dilipat menjadi bangau dan naga, sementara kuas tinta mengubah huruf menjadi karya seni.",
        ),
      },
    ],
    peoples: [
      { emoji: "🇮🇩", name: t("Javanese, Sundanese & Dayak", "Suku Jawa, Sunda & Dayak"), detail: t("Rich archipelago traditions in Indonesia", "Tradisi kepulauan kaya di Indonesia") },
      { emoji: "🇨🇳", name: t("Han & Tibetan", "Suku Han & Tibet"), detail: t("From river valleys to snowy Himalayas", "Dari lembah sungai ke puncak Himalaya") },
      { emoji: "🇯🇵", name: t("Yamato & Ainu", "Suku Yamato & Ainu"), detail: t("Island artisans and nature stewards of Japan", "Perajin dan penjaga alam di Jepang") },
      { emoji: "🇳🇵", name: t("Sherpa", "Suku Sherpa"), detail: t("Famous mountain guides of Mount Everest", "Pemandu gunung tangguh di Gunung Everest") },
      { emoji: "🇲🇳", name: t("Mongol Nomads", "Suku Mongol Nomaden"), detail: t("Live in cosy round tents called gers", "Tinggal di tenda bundar hangat bernama ger") },
      { emoji: "🇸🇦", name: t("Bedouin", "Suku Arab Badui"), detail: t("Desert travellers guided by the stars", "Penjelajah gurun yang membaca bintang") },
    ],
    languages: [
      { name: t("Indonesian", "Bahasa Indonesia"), greeting: "Halo!", meaning: t("Hello!", "Sapaan ramah") },
      { name: t("Mandarin", "Mandarin"), greeting: "Nǐ hǎo!", meaning: t("Hello!", "Halo!") },
      { name: t("Japanese", "Jepang"), greeting: "Konnichiwa!", meaning: t("Good day!", "Selamat siang!") },
      { name: t("Hindi", "Hindi"), greeting: "Namaste!", meaning: t("Warm greetings", "Salam hangat") },
      { name: t("Arabic", "Arab"), greeting: "Marhaba!", meaning: t("Welcome!", "Selamat datang!") },
      { name: t("Korean", "Korea"), greeting: "Annyeong!", meaning: t("Hi!", "Hai!") },
    ],
    landmarks: [
      { emoji: "🛕", countryCode: "IDN", countryFlag: "🇮🇩", countryName: t("Indonesia", "Indonesia"), name: t("Borobudur Temple", "Candi Borobudur"), detail: t("The world's largest stone Buddhist temple, carved with storybook reliefs.", "Candi Buddha terbesar di dunia dengan ribuan relief cerita kuno.") },
      { emoji: "🦎", countryCode: "IDN", countryFlag: "🇮🇩", countryName: t("Indonesia", "Indonesia"), name: t("Komodo Island", "Pulau Komodo"), detail: t("Home to giant Komodo dragons and sparkling pink beaches.", "Rumah komodo raksasa dan pantai pasir merah muda yang unik.") },
      { emoji: "🗻", countryCode: "JPN", countryFlag: "🇯🇵", countryName: t("Japan", "Jepang"), name: t("Mount Fuji", "Gunung Fuji"), detail: t("A snow-capped volcano framed by drifting pink cherry blossoms.", "Gunung berapi bertudung salju yang dikelilingi bunga sakura.") },
      { emoji: "🧱", countryCode: "CHN", countryFlag: "🇨🇳", countryName: t("China", "Tiongkok"), name: t("Great Wall of China", "Tembok Besar Tiongkok"), detail: t("A giant stone path winding like a dragon across misty mountains.", "Tembok batu raksasa yang berkelok seperti naga di pegunungan.") },
      { emoji: "🕌", countryCode: "IND", countryFlag: "🇮🇳", countryName: t("India", "India"), name: t("Taj Mahal", "Taj Mahal"), detail: t("A glowing white marble palace beside a mirror-calm pool.", "Istana marmer putih berkilau di tepi kolam pemantul langit.") },
      { emoji: "🏛️", countryCode: "KHM", countryFlag: "🇰🇭", countryName: t("Cambodia", "Kamboja"), name: t("Angkor Wat", "Angkor Wat"), detail: t("Ancient stone towers rising quietly out of the jungle.", "Menara batu kuno yang berdiri megah di tengah hutan tropis.") },
      { emoji: "🏜️", countryCode: "JOR", countryFlag: "🇯🇴", countryName: t("Jordan", "Yordania"), name: t("Petra", "Petra"), detail: t("A rose-red city carved right into tall desert canyon cliffs.", "Kota berwarna merah muda yang dipahat langsung di tebing gurun.") },
      { emoji: "🎈", countryCode: "TUR", countryFlag: "🇹🇷", countryName: t("Turkey", "Turki"), name: t("Cappadocia", "Cappadocia"), detail: t("Fairy chimneys and hundreds of colourful hot-air balloons at sunrise.", "Batu unik seperti cerobong dan ratusan balon udara saat fajar.") },
    ],
  },
  africa: {
    customs: [
      { emoji: "🥁", title: t("Djembe Drumming & Dance", "Musik Drum Djembe & Tari"), detail: t("Talking drums carry joyful rhythms across villages during celebrations.", "Tabuhan drum membawa irama ceria yang menyatukan seluruh desa.") },
      { emoji: "🧵", title: t("Kente & Ankara Cloth", "Kain Tenun Kente & Ankara"), detail: t("Bright woven stripes and geometric prints tell family stories.", "Kain tenun bergaris cerah menyimpan cerita dan doa keluarga.") },
      { emoji: "🗣️", title: t("Griot Storytelling", "Pendongeng Griot"), detail: t("Wise storytellers keep history alive through songs and poems.", "Pendongeng menjaga sejarah tetap hidup lewat lagu dan syair.") },
    ],
    peoples: [
      { emoji: "🇰🇪", name: t("Maasai", "Suku Maasai"), detail: t("Famous for red robes and jumping dances", "Terkenal dengan kain merah dan tarian lompat") },
      { emoji: "🇿🇦", name: t("Zulu & Xhosa", "Suku Zulu & Xhosa"), detail: t("Known for colourful beadwork and songs", "Kaya akan kerajinan manik-manik warna-warni") },
      { emoji: "🇲🇦", name: t("Amazigh (Berber)", "Suku Amazigh (Berber)"), detail: t("Mountain and desert weavers of North Africa", "Penenun gunung dan gurun di Afrika Utara") },
      { emoji: "🇪🇬", name: t("Nubian & Egyptian", "Suku Nubia & Mesir"), detail: t("Live along the fertile Nile River", "Hidup di sepanjang tepian Sungai Nil") },
    ],
    languages: [
      { name: t("Swahili", "Swahili"), greeting: "Jambo!", meaning: t("Hello!", "Halo!") },
      { name: t("Arabic", "Arab"), greeting: "Ahlan!", meaning: t("Welcome!", "Selamat datang!") },
      { name: t("Zulu", "Zulu"), greeting: "Sawubona!", meaning: t("I see you!", "Halo, senang bertemu!") },
      { name: t("Yoruba", "Yoruba"), greeting: "Bawo ni!", meaning: t("How are you?", "Apa kabar?") },
      { name: t("Amharic", "Amharik"), greeting: "Selam!", meaning: t("Peace!", "Salam damai!") },
    ],
    landmarks: [
      { emoji: "🔺", countryCode: "EGY", countryFlag: "🇪🇬", countryName: t("Egypt", "Mesir"), name: t("Pyramids of Giza", "Piramida Giza"), detail: t("Giant stone triangles guarded by the Great Sphinx.", "Bangunan segitiga batu raksasa yang dijaga patung Sphinx.") },
      { emoji: "🦁", countryCode: "TZA", countryFlag: "🇹🇿", countryName: t("Tanzania", "Tanzania"), name: t("Serengeti & Kilimanjaro", "Serengeti & Kilimanjaro"), detail: t("Golden grassy plains beside Africa's tallest snowy volcano.", "Sabana luas dengan jutaan satwa di dekat puncak salju.") },
      { emoji: "💦", countryCode: "ZMB", countryFlag: "🇿🇲", countryName: t("Zambia", "Zambia"), name: t("Victoria Falls", "Air Terjun Victoria"), detail: t("A roaring mist cloud called 'The Smoke That Thunders'.", "Tirai air raksasa berjuluk 'Asap yang Bergemuruh'.") },
      { emoji: "⛰️", countryCode: "ZAF", countryFlag: "🇿🇦", countryName: t("South Africa", "Afrika Selatan"), name: t("Table Mountain", "Gunung Meja"), detail: t("A flat-topped mountain overlooking penguins and ocean waves.", "Gunung berpuncak datar menghadap pantai penguin.") },
      { emoji: "🌳", countryCode: "MDG", countryFlag: "🇲🇬", countryName: t("Madagascar", "Madagaskar"), name: t("Avenue of the Baobabs", "Jalan Pohon Baobab"), detail: t("Giant bottle-shaped trees lining a glowing sunset road.", "Pohon raksasa berbentuk botol yang menjulang tinggi.") },
      { emoji: "🏺", countryCode: "MAR", countryFlag: "🇲🇦", countryName: t("Morocco", "Maroko"), name: t("Chefchaouen & Sahara", "Chefchaouen & Sahara"), detail: t("Dreamy blue-painted alleys and towering golden sand dunes.", "Kota gang biru menawan dan bukit pasir emas Sahara.") },
    ],
  },
  europe: {
    customs: [
      { emoji: "🏰", title: t("Castles & Folklore", "Kastel & Dongeng Klasik"), detail: t("Fairy tales about knights, dragons, and enchanted forests grew around stone castles.", "Dongeng ksatria, naga, dan hutan ajaib lahir dari kastel batu tua.") },
      { emoji: "🎻", title: t("Classical Music & Opera", "Musik Klasik & Orkestra"), detail: t("Violins, pianos, and grand concert halls have filled towns with melody for centuries.", "Biola, piano, dan ruang konser mengisi kota dengan melodi indah.") },
      { emoji: "🥐", title: t("Bakery & Café Life", "Roti Hangat & Kue Tradisional"), detail: t("Croissants, pretzels, gelato, and waffles bring neighbours together every morning.", "Croissant, pretzel, gelato, dan wafel jadi sajian pagi favorit.") },
    ],
    peoples: [
      { emoji: "🇳🇴", name: t("Sámi", "Suku Sámi"), detail: t("Reindeer herders under the northern lights", "Penggembala rusa kutub di bawah aurora") },
      { emoji: "🇮🇪", name: t("Celtic Peoples", "Bangsa Kelt"), detail: t("Known for lively fiddle music and green hills", "Terkenal dengan musik biola ceria dan bukit hijau") },
      { emoji: "🇮🇹", name: t("Mediterranean Peoples", "Bangsa Mediterania"), detail: t("Warm seaside communities of Italy, Greece & Spain", "Masyarakat pesisir hangat Italia, Yunani, dan Spanyol") },
      { emoji: "🇵🇱", name: t("Slavic Peoples", "Bangsa Slavia"), detail: t("Rich folk dances and painted Easter eggs", "Kaya tarian rakyat dan seni telur lukis") },
    ],
    languages: [
      { name: t("English", "Inggris"), greeting: "Hello!", meaning: t("Hello!", "Halo!") },
      { name: t("French", "Prancis"), greeting: "Bonjour!", meaning: t("Good day!", "Selamat siang!") },
      { name: t("Spanish", "Spanyol"), greeting: "¡Hola!", meaning: t("Hi!", "Hai!") },
      { name: t("German", "Jerman"), greeting: "Hallo!", meaning: t("Hello!", "Halo!") },
      { name: t("Italian", "Italia"), greeting: "Ciao!", meaning: t("Hi & bye!", "Hai & dadah!") },
      { name: t("Greek", "Yunani"), greeting: "Yassas!", meaning: t("Hello!", "Halo!") },
    ],
    landmarks: [
      { emoji: "🗼", countryCode: "FRA", countryFlag: "🇫🇷", countryName: t("France", "Prancis"), name: t("Eiffel Tower", "Menara Eiffel"), detail: t("A sparkling iron tower twinkling every evening in Paris.", "Menara besi ikonik yang berkilau tiap malam di Paris.") },
      { emoji: "🏟️", countryCode: "ITA", countryFlag: "🇮🇹", countryName: t("Italy", "Italia"), name: t("Colosseum & Venice", "Koloseum & Venesia"), detail: t("Ancient Roman arches and boats gliding down canal streets.", "Arena kuno Roma dan perahu gondola di kanal kota.") },
      { emoji: "🏛️", countryCode: "GRC", countryFlag: "🇬🇷", countryName: t("Greece", "Yunani"), name: t("Acropolis & Santorini", "Akropolis & Santorini"), detail: t("Marble temples on a sunny hill and blue-domed island houses.", "Kuil marmer di atas bukit dan rumah berkubah biru.") },
      { emoji: "⏰", countryCode: "GBR", countryFlag: "🇬🇧", countryName: t("United Kingdom", "Inggris Raya"), name: t("Big Ben & Stonehenge", "Big Ben & Stonehenge"), detail: t("A giant chiming clock tower and a mystery stone circle.", "Menara jam lonceng besar dan lingkaran batu purba.") },
      { emoji: "🏔️", countryCode: "CHE", countryFlag: "🇨🇭", countryName: t("Switzerland", "Swiss"), name: t("Matterhorn & Alps", "Matterhorn & Pegunungan Alpen"), detail: t("Pyramid-shaped snowy peaks reachable by red mountain trains.", "Puncak salju berbentuk piramida dengan kereta merah.") },
      { emoji: "🌷", countryCode: "NLD", countryFlag: "🇳🇱", countryName: t("Netherlands", "Belanda"), name: t("Tulip Fields & Windmills", "Ladang Tulip & Kincir Angin"), detail: t("Rainbow ribbons of flowers spinning beside wooden windmills.", "Hamparan bunga tulip warna-warni di dekat kincir angin.") },
    ],
  },
  "north-america": {
    customs: [
      { emoji: "🗿", title: t("Totem Poles & Powwows", "Tiang Totem & Powwow"), detail: t("Indigenous nations carve tall animal story poles and celebrate with drum dances.", "Suku asli mengukir tiang cerita satwa dan menari bersama tabuhan drum.") },
      { emoji: "💀", title: t("Día de los Muertos", "Hari Marigold & Fiesta"), detail: t("In Mexico, families honour loved ones with marigold flowers, music, and painted sugar skulls.", "Di Meksiko, keluarga menghias altar dengan bunga marigold cerah dan musik.") },
      { emoji: "🎺", title: t("Jazz & Maple Season", "Musik Jazz & Panen Maple"), detail: t("Lively brass bands in New Orleans and sweet maple syrup tapped from snowy Canadian trees.", "Alunan musik jazz ceria dan panen sirup maple manis dari hutan Kanada.") },
    ],
    peoples: [
      { emoji: "🇨🇦", name: t("Inuit & First Nations", "Suku Inuit & First Nations"), detail: t("Skilled Arctic builders and ocean storytellers", "Penjelajah Arktik dan penjaga alam") },
      { emoji: "🇲🇽", name: t("Maya & Aztec", "Bangsa Maya & Aztek"), detail: t("Builders of ancient stepped pyramids", "Pembangun piramida tangga kuno") },
      { emoji: "🇺🇸", name: t("Navajo & Cherokee", "Suku Navajo & Cherokee"), detail: t("Known for woven rugs and sky knowledge", "Terkenal dengan tenun indah dan astronomi") },
    ],
    languages: [
      { name: t("English", "Inggris"), greeting: "Hello!", meaning: t("Hello!", "Halo!") },
      { name: t("Spanish", "Spanyol"), greeting: "¡Hola!", meaning: t("Hi!", "Hai!") },
      { name: t("French", "Prancis"), greeting: "Salut!", meaning: t("Hi!", "Hai!") },
      { name: t("Inuktitut", "Inuktitut"), greeting: "Ainngai!", meaning: t("Greetings!", "Salam hangat!") },
    ],
    landmarks: [
      { emoji: "🗽", countryCode: "USA", countryFlag: "🇺🇸", countryName: t("United States", "Amerika Serikat"), name: t("Statue of Liberty & Grand Canyon", "Patung Liberty & Grand Canyon"), detail: t("A welcoming green torch and a mile-deep striped rock valley.", "Patung obor raksasa dan ngarai batu raksasa berwarna-warni.") },
      { emoji: "💦", countryCode: "CAN", countryFlag: "🇨🇦", countryName: t("Canada", "Kanada"), name: t("Niagara Falls & Banff", "Air Terjun Niagara & Banff"), detail: t("Thundering waterfalls and bright turquoise mountain lakes.", "Air terjun megah dan danau biru jernih di pegunungan.") },
      { emoji: "🏛️", countryCode: "MEX", countryFlag: "🇲🇽", countryName: t("Mexico", "Meksiko"), name: t("Chichén Itzá", "Chichén Itzá"), detail: t("A Maya stone pyramid where shadows look like a climbing snake.", "Piramida batu Maya dengan bayangan seperti ular turun.") },
      { emoji: "🌋", countryCode: "CRI", countryFlag: "🇨🇷", countryName: t("Costa Rica", "Kosta Rika"), name: t("Cloud Forests & Arenal", "Hutan Awan & Gunung Arenal"), detail: t("Misty treetop bridges full of sloths, toucans, and tree frogs.", "Jembatan hutan awan rumah kungkang, tukan, dan katak pohon.") },
    ],
  },
  "south-america": {
    customs: [
      { emoji: "🎉", title: t("Carnival Parades", "Karnaval Warna-Warni"), detail: t("Samba rhythms, giant feather costumes, and joyful street parades fill summer nights.", "Irama samba, kostum bulu cerah, dan pawai jalanan penuh keceriaan.") },
      { emoji: "🧶", title: t("Andean Alpaca Weaving", "Tenun Wol Alpaca Andes"), detail: t("Rainbow shawls and hats woven high in the mountains keep everyone snug.", "Selendang dan topi rajut warna-warni dari pegunungan Andes.") },
      { emoji: "⚽", title: t("Street Football & Tango", "Sepak Bola & Musik Tango"), detail: t("Kids kick footballs in sunny plazas while guitars and accordions play nearby.", "Anak-anak bermain sepak bola di alun-alun diiringi alunan musik riang.") },
    ],
    peoples: [
      { emoji: "🇵🇪", name: t("Quechua & Aymara", "Suku Quechua & Aymara"), detail: t("Descendants of the Inca Empire in the Andes", "Penerus tradisi Kekaisaran Inka di Andes") },
      { emoji: "🇧🇷", name: t("Yanomami & Guarani", "Suku Yanomami & Guarani"), detail: t("Forest protectors living inside the Amazon", "Penjaga hutan hujan Amazon yang asri") },
      { emoji: "🇦🇷", name: t("Mapuche & Gaucho", "Suku Mapuche & Gaucho"), detail: t("Mountain and grassy-plain communities of the south", "Masyarakat gunung dan padang rumput selatan") },
    ],
    languages: [
      { name: t("Spanish", "Spanyol"), greeting: "¡Hola!", meaning: t("Hi!", "Hai!") },
      { name: t("Portuguese", "Portugis"), greeting: "Olá!", meaning: t("Hello!", "Halo!") },
      { name: t("Quechua", "Quechua"), greeting: "Allillanchu!", meaning: t("How are you?", "Apa kabar?") },
      { name: t("Guarani", "Guarani"), greeting: "Mba'éichapa!", meaning: t("Hello!", "Halo!") },
    ],
    landmarks: [
      { emoji: "⛰️", countryCode: "PER", countryFlag: "🇵🇪", countryName: t("Peru", "Peru"), name: t("Machu Picchu", "Machu Picchu"), detail: t("A hidden Inca stone city tucked high above the clouds with llamas.", "Kota batu Inka di atas awan tempat lama berkeliaran.") },
      { emoji: "🌳", countryCode: "BRA", countryFlag: "🇧🇷", countryName: t("Brazil", "Brasil"), name: t("Amazon Rainforest & Iguazú", "Hutan Amazon & Iguazú"), detail: t("Earth's biggest green jungle and hundreds of roaring waterfalls.", "Hutan hujan terbesar di Bumi dan ratusan air terjun megah.") },
      { emoji: "🪞", countryCode: "BOL", countryFlag: "🇧🇴", countryName: t("Bolivia", "Bolivia"), name: t("Salar de Uyuni", "Salar de Uyuni"), detail: t("A giant white salt flat that turns into a sky mirror after rain.", "Dataran garam raksasa yang memantulkan langit seperti cermin.") },
      { emoji: "🗿", countryCode: "CHL", countryFlag: "🇨🇱", countryName: t("Chile", "Chili"), name: t("Easter Island & Patagonia", "Pulau Paskah & Patagonia"), detail: t("Giant stone Moai faces and icy blue mountain glaciers.", "Patung batu Moai raksasa dan gletser es biru di selatan.") },
    ],
  },
  oceania: {
    customs: [
      { emoji: "🎨", title: t("Dreamtime Dot Painting", "Seni Lukis Titik Dreamtime"), detail: t("Aboriginal artists paint winding rivers and star maps with thousands of colourful dots.", "Seniman Aborigin melukis sungai dan peta bintang dari ribuan titik warna.") },
      { emoji: "🌺", title: t("Haka & Island Leis", "Tari Haka & Kalung Bunga"), detail: t("Māori haka chants show courage, while Pacific flower leis welcome every visitor.", "Tari haka Māori menunjukkan keberanian dan kalung bunga menyambut tamu.") },
      { emoji: "🛶", title: t("Star Navigation Canoes", "Perahu Navigasi Bintang"), detail: t("Polynesian sailors crossed wide blue oceans reading waves and constellations.", "Pelaut Polinesia menyeberangi samudra dengan membaca ombak dan bintang.") },
    ],
    peoples: [
      { emoji: "🇦🇺", name: t("Aboriginal & Torres Strait", "Suku Aborigin & Torres Strait"), detail: t("One of the oldest living cultures on Earth", "Salah satu budaya tertua yang masih hidup di Bumi") },
      { emoji: "🇳🇿", name: t("Māori", "Suku Māori"), detail: t("Wood carvers and storytellers of Aotearoa", "Pengukir kayu dan pendongeng Aotearoa") },
      { emoji: "🇫🇯", name: t("Polynesian & Melanesian", "Polinesia & Melanesia"), detail: t("Warm ocean islanders sharing songs and crafts", "Penduduk pulau pasifik yang ramah dan pandai bernyanyi") },
    ],
    languages: [
      { name: t("English", "Inggris"), greeting: "G'day!", meaning: t("Hello!", "Halo!") },
      { name: t("Māori", "Māori"), greeting: "Kia ora!", meaning: t("Hello & health!", "Halo & salam sehat!") },
      { name: t("Fijian", "Fiji"), greeting: "Bula!", meaning: t("Hello & life!", "Halo & penuh semangat!") },
      { name: t("Samoan", "Samoa"), greeting: "Talofa!", meaning: t("Warm hello!", "Salam hangat!") },
    ],
    landmarks: [
      { emoji: "🎭", countryCode: "AUS", countryFlag: "🇦🇺", countryName: t("Australia", "Australia"), name: t("Sydney Opera House & Uluru", "Gedung Opera Sydney & Uluru"), detail: t("White sail-shaped roofs and a glowing red rock in the outback.", "Gedung beratap layar putih dan batu merah raksasa di pedalaman.") },
      { emoji: "🐠", countryCode: "AUS", countryFlag: "🇦🇺", countryName: t("Australia", "Australia"), name: t("Great Barrier Reef", "Great Barrier Reef"), detail: t("A rainbow coral city so big it can be seen from space.", "Taman terumbu karang raksasa yang terlihat hingga luar angkasa.") },
      { emoji: "🥝", countryCode: "NZL", countryFlag: "🇳🇿", countryName: t("New Zealand", "Selandia Baru"), name: t("Milford Sound & Hobbit Hills", "Milford Sound & Bukit Hijau"), detail: t("Misty waterfalls pouring down green cliffs into calm blue fjords.", "Air terjun hijau dan bukit bundar yang asri bagaikan negeri dongeng.") },
      { emoji: "🏝️", countryCode: "FJI", countryFlag: "🇫🇯", countryName: t("Fiji", "Fiji"), name: t("Coral Lagoons", "Laguna Karang Fiji"), detail: t("Crystal-clear turquoise water teeming with friendly clownfish.", "Laguna biru jernih penuh ikan badut dan terumbu warna-warni.") },
    ],
  },
  antarctica: {
    customs: [
      { emoji: "🔬", title: t("Friendly Science Stations", "Stasiun Penelitian Bersama"), detail: t("Scientists from dozens of countries share food, weather balloons, and rescue help.", "Peneliti dari berbagai negara berbagi rumah, makanan, dan saling membantu.") },
      { emoji: "🧤", title: t("Polar Explorer Gear", "Pakaian Penjelajah Kutub"), detail: t("Layers of bright red jackets help explorers stay cosy and visible on white snow.", "Jaket merah cerah menjaga tubuh hangat dan mudah terlihat di salju.") },
    ],
    peoples: [
      { emoji: "🧑‍🔬", name: t("International Scientists", "Peneliti Dunia"), detail: t("No permanent cities—only visitors studying ice & stars", "Tak ada kota tetap—hanya peneliti es, satwa, dan bintang") },
      { emoji: "🧭", name: t("Peaceful Treaty", "Perjanjian Damai"), detail: t("Protected for peace, wildlife, and science", "Dilindungi khusus untuk perdamaian dan ilmu pengetahuan") },
    ],
    languages: [
      { name: t("Shared Science", "Bahasa Persahabatan"), greeting: "Welcome!", meaning: t("Every nation works together", "Semua negara bekerja sama") },
      { name: t("Spanish", "Spanyol"), greeting: "¡Hola!", meaning: t("Used at southern stations", "Digunakan di banyak stasiun") },
      { name: t("English", "Inggris"), greeting: "Hello!", meaning: t("Shared radio language", "Bahasa komunikasi radio") },
    ],
    landmarks: [
      { emoji: "🧭", countryCode: "ATA", countryFlag: "🇦🇶", countryName: t("Antarctica", "Antarktika"), name: t("South Pole Marker", "Penanda Kutub Selatan"), detail: t("A shiny striped pole marking the very bottom of Earth.", "Tiang bergaris berkilau yang menandai ujung paling selatan Bumi.") },
      { emoji: "🧊", countryCode: "ATA", countryFlag: "🇦🇶", countryName: t("Antarctica", "Antarktika"), name: t("Blue Icebergs & Ross Shelf", "Gunung Es Biru & Paparan Ross"), detail: t("Floating palaces of ancient ice glowing bright icy blue.", "Istana es purba terapung yang memancarkan warna biru kristal.") },
    ],
  },
  pacific: {
    customs: [
      { emoji: "⛵", title: t("Ocean Wayfinding", "Navigasi Perahu Bintang"), detail: t("Islanders read stars, swells, and seabirds to sail across thousands of kilometres.", "Pelaut pulau membaca bintang, ombak, dan burung laut untuk berlayar jauh.") },
      { emoji: "🐚", title: t("Shell Crafts & Island Songs", "Kerajinan Kerang & Lagu Pulau"), detail: t("Ukuleles, shell necklaces, and gentle hula dances celebrate the sea.", "Ukulele, kalung kerang, dan tarian pantai merayakan keindahan laut.") },
    ],
    peoples: [
      { emoji: "🏝️", name: t("Pacific Islanders", "Masyarakat Pulau Pasifik"), detail: t("Polynesian, Micronesian & Melanesian seafarers", "Pelaut ulung Polinesia, Mikronesia, dan Melanesia") },
    ],
    languages: [
      { name: t("Hawaiian", "Hawaii"), greeting: "Aloha!", meaning: t("Hello & love!", "Halo & kasih sayang!") },
      { name: t("Fijian", "Fiji"), greeting: "Bula!", meaning: t("Welcome!", "Selamat datang!") },
    ],
    landmarks: [
      { emoji: "🌋", countryCode: "PLW", countryFlag: "🇵🇼", countryName: t("Palau", "Palau"), name: t("Rock Islands Lagoons", "Laguna Pulau Batu Palau"), detail: t("Emerald mushroom-shaped islands surrounded by glowing coral reefs.", "Pulau-pulau hijau mirip jamur dikelilingi terumbu karang jernih.") },
      { emoji: "🐢", countryCode: "ECU", countryFlag: "🇪🇨", countryName: t("Ecuador", "Ekuador"), name: t("Galápagos Islands", "Kepulauan Galápagos"), detail: t("Volcanic islands home to giant tortoises and swimming iguanas.", "Pulau vulkanik rumah kura-kura raksasa dan iguana laut.") },
    ],
  },
  atlantic: {
    customs: [
      { emoji: "⚓", title: t("Lighthouses & Seaports", "Mercusuar & Pelabuhan Tua"), detail: t("Tall striped lighthouses guide boats safely along rocky coasts.", "Mercusuar bergaris tinggi memandu kapal dengan aman di tepi pantai.") },
      { emoji: "🎵", title: t("Island Rhythms", "Irama Musik Pesisir"), detail: t("Calypso, reggae, and sea shanties travelled back and forth across the ocean.", "Musik calypso, reggae, dan lagu pelaut menyebar melewati samudra.") },
    ],
    peoples: [
      { emoji: "🌊", name: t("Coastal Seafarers", "Masyarakat Pesisir Atlantik"), detail: t("Connecting Europe, Africa & the Americas", "Menghubungkan Eropa, Afrika, dan Amerika") },
    ],
    languages: [
      { name: t("Spanish", "Spanyol"), greeting: "¡Hola!", meaning: t("Hello!", "Halo!") },
      { name: t("Portuguese", "Portugis"), greeting: "Olá!", meaning: t("Hello!", "Halo!") },
      { name: t("English", "Inggris"), greeting: "Ahoy!", meaning: t("Friendly sailor hi!", "Sapaan pelaut ceria!") },
    ],
    landmarks: [
      { emoji: "🏝️", countryCode: "JAM", countryFlag: "🇯🇲", countryName: t("Jamaica", "Jamaika"), name: t("Caribbean Reefs", "Pantai & Karang Karibia"), detail: t("Warm crystal bays where dolphins and sea turtles glide.", "Teluk hangat sebening kaca tempat lumba-lumba dan penyu berenang.") },
      { emoji: "🌋", countryCode: "ISL", countryFlag: "🇮🇸", countryName: t("Iceland", "Islandia"), name: t("Iceland Geysers & Puffins", "Geyser & Burung Puffin Islandia"), detail: t("Steaming hot springs, waterfalls, and colourful puffin cliffs.", "Sumber air panas menyembur, air terjun, dan tebing burung puffin.") },
    ],
  },
  indian: {
    customs: [
      { emoji: "🌶️", title: t("Spice & Dhow Sailing", "Jalur Rempah & Perahu Dhow"), detail: t("Wooden sailboats carried cinnamon, cloves, and nutmeg between Indonesia, India & Africa.", "Perahu layar membawa cengkih, pala, dan kayu manis melintasi samudra.") },
    ],
    peoples: [
      { emoji: "⛵", name: t("Nusantara & Swahili Sailors", "Pelaut Nusantara & Swahili"), detail: t("Friends connected by monsoon winds for centuries", "Terhubung oleh angin muson selama berabad-abad") },
    ],
    languages: [
      { name: t("Indonesian", "Bahasa Indonesia"), greeting: "Halo!", meaning: t("Hello!", "Halo!") },
      { name: t("Swahili", "Swahili"), greeting: "Jambo!", meaning: t("Hello!", "Halo!") },
    ],
    landmarks: [
      { emoji: "🏖️", countryCode: "MDV", countryFlag: "🇲🇻", countryName: t("Maldives", "Maladewa"), name: t("Maldives Atolls", "Pulau Karang Maladewa"), detail: t("Sparkling ring-shaped coral islands with bright blue lagoons.", "Cincin pulau karang kecil dengan laguna biru kristal.") },
      { emoji: "🐠", countryCode: "IDN", countryFlag: "🇮🇩", countryName: t("Indonesia", "Indonesia"), name: t("Raja Ampat & Bali Reefs", "Raja Ampat & Terumbu Bali"), detail: t("One of the richest underwater coral gardens on Earth.", "Salah satu taman laut dan terumbu karang terkaya di dunia.") },
    ],
  },
  southern: {
    customs: [
      { emoji: "🚢", title: t("Ocean Research Ships", "Kapal Riset Samudra"), detail: t("Explorers brave giant rolling waves to study whales, penguins, and sea ice.", "Penjelajah mengarungi ombak besar untuk meneliti paus, penguin, dan es laut.") },
    ],
    peoples: [
      { emoji: "🐧", name: t("Wildlife Guardians", "Penjaga Satwa Laut"), detail: t("Scientists protecting krill, seals, and penguins", "Peneliti yang menjaga paus, anjing laut, dan penguin") },
    ],
    languages: [
      { name: t("English", "Inggris"), greeting: "Hello!", meaning: t("Used at sea", "Digunakan di laut") },
    ],
    landmarks: [
      { emoji: "🐋", countryCode: "ATA", countryFlag: "🇦🇶", countryName: t("Antarctica", "Antarktika"), name: t("Whale & Penguin Seas", "Lautan Paus & Penguin"), detail: t("Cold icy waters bursting with jumping whales and albatrosses.", "Perairan dingin rumah paus biru dan burung albatros raksasa.") },
    ],
  },
  arctic: {
    customs: [
      { emoji: "🌌", title: t("Aurora Sky Stories", "Kisah Langit Aurora"), detail: t("Northern peoples share magical stories about green and violet lights dancing overhead.", "Masyarakat utara menyimpan dongeng indah tentang cahaya aurora menari.") },
    ],
    peoples: [
      { emoji: "❄️", name: t("Inuit & Sámi", "Suku Inuit & Sámi"), detail: t("Experts at staying warm on snowy coasts", "Ahli hidup hangat di tepi laut bersalju") },
    ],
    languages: [
      { name: t("Inuktitut", "Inuktitut"), greeting: "Ainngai!", meaning: t("Hello!", "Halo!") },
      { name: t("Norwegian", "Norwegia"), greeting: "Hei!", meaning: t("Hi!", "Hai!") },
    ],
    landmarks: [
      { emoji: "🐻‍❄️", countryCode: "NOR", countryFlag: "🇳🇴", countryName: t("Norway", "Norwegia"), name: t("Svalbard & Northern Lights", "Svalbard & Aurora Kutub"), detail: t("Snowy Arctic fjords glowing beneath green ribbon skies.", "Fjord Arktik bersalju di bawah tirai cahaya aurora hijau.") },
    ],
  },
};

export const COUNTRY_DISCOVERY: Record<string, CountryDiscovery> = {
  IDN: {
    greeting: { word: "Halo / Selamat Pagi!", language: t("Indonesian", "Bahasa Indonesia") },
    wildlife: [
      { emoji: "🦎", name: t("Komodo Dragon", "Komodo"), fact: t("The world's largest living lizard lives wild only here!", "Kadal terbesar di dunia yang hanya hidup liar di Indonesia!") },
      { emoji: "🦧", name: t("Sumatran Orangutan", "Orangutan Sumatra"), fact: t("Builds a fresh leafy nest up in the rainforest trees every night.", "Membangun sarang daun baru di atas pohon setiap malam.") },
      { emoji: "🌺", name: t("Bird of Paradise", "Burung Cenderawasih"), fact: t("Performs dazzling feather dances in Papua's green forests.", "Menari memamerkan bulu warna-warni di hutan Papua.") },
    ],
    culture: [
      { emoji: "🎨", title: t("Batik & Wayang Kulit", "Batik & Wayang Kulit"), detail: t("Wax-painted cloth and shadow puppets recognized around the world.", "Kain batik lukis malam dan seni wayang yang mendunia.") },
      { emoji: "🤝", title: t("Gotong Royong", "Gotong Royong & Keragaman"), detail: t("Over 1,300 ethnic groups living together in friendly teamwork.", "Lebih dari 1.300 suku bangsa hidup rukun bersama saling membantu.") },
    ],
    attractions: [
      { emoji: "🛕", name: t("Borobudur Temple", "Candi Borobudur"), detail: t("Giant stone temple in Java surrounded by misty volcanoes.", "Candi batu terbesar di dunia dikelilingi gunung hijau.") },
      { emoji: "🐠", name: t("Raja Ampat", "Raja Ampat"), detail: t("Bright turquoise islands above Earth's richest coral reefs.", "Pulau hijau biru dengan terumbu karang terkaya di dunia.") },
      { emoji: "🌋", name: t("Mount Bromo & Bali", "Gunung Bromo & Bali"), detail: t("Golden sunrise craters and emerald terraced rice fields.", "Kawah gunung indah dan sawah berundak hijau di Bali.") },
    ],
  },
  JPN: {
    greeting: { word: "Konnichiwa!", language: t("Japanese", "Bahasa Jepang") },
    wildlife: [
      { emoji: "🐒", name: t("Japanese Snow Monkey", "Monyet Salju Jepang"), fact: t("Loves relaxing in steaming outdoor hot springs during winter.", "Suka berendam hangat di pemandian air panas saat salju turun.") },
      { emoji: "🦩", name: t("Red-crowned Crane", "Bangau Mahkota Merah"), fact: t("Dances gracefully across snowy fields in Hokkaido.", "Menari anggun di padang salju Hokkaido.") },
    ],
    culture: [
      { emoji: "🍵", title: t("Tea Ceremony & Origami", "Upacara Teh & Origami"), detail: t("Calm kindness, paper folding, and sparkling kimono art.", "Keramahan tenang, seni melipat kertas, dan kimono indah.") },
      { emoji: "🚄", title: t("Bullet Trains & Festivals", "Kereta Cepat & Festival"), detail: t("Super-fast Shinkansen trains connect cherry-blossom towns.", "Kereta Shinkansen super cepat menghubungkan kota sakura.") },
    ],
    attractions: [
      { emoji: "🗻", name: t("Mount Fuji", "Gunung Fuji"), detail: t("Japan's iconic snow-capped volcano mirrored in clear lakes.", "Gunung berapi ikonik bertudung salju memantul di danau.") },
      { emoji: "⛩️", name: t("Kyoto Shrines & Bamboo", "Kuil Kyoto & Hutan Bambu"), detail: t("Bright red torii gates and whispering green bamboo paths.", "Gerbang merah torii dan lorong hutan bambu yang sejuk.") },
    ],
  },
  CHN: {
    greeting: { word: "Nǐ hǎo!", language: t("Mandarin", "Bahasa Mandarin") },
    wildlife: [
      { emoji: "🐼", name: t("Giant Panda", "Panda Raksasa"), fact: t("Munches bamboo all day in misty mountain forests.", "Mengunyah bambu sepanjang hari di hutan pegunungan berkabut.") },
      { emoji: "🐆", name: t("Snow Leopard", "Macan Tutul Salju"), fact: t("Uses its thick fluffy tail like a warm scarf on icy cliffs.", "Memakai ekornya yang lebat seperti selimut hangat di salju.") },
    ],
    culture: [
      { emoji: "🐉", title: t("Dragon Dance & Lanterns", "Tari Naga & Lampion"), detail: t("Glowing red lanterns and joyful drums welcome Lunar New Year.", "Lampion merah bercahaya dan tabuhan drum meriahkan Imlek.") },
      { emoji: "🖌️", title: t("Calligraphy & Silk", "Kaligrafi & Sutra"), detail: t("Ancient inventions including paper, printing, compass, and silk.", "Penemuan kuno dunia: kertas, kompas, cetak, dan kain sutra.") },
    ],
    attractions: [
      { emoji: "🧱", name: t("Great Wall of China", "Tembok Besar Tiongkok"), detail: t("Thousands of kilometres of stone wall climbing green peaks.", "Tembok batu raksasa membentang di puncak pegunungan.") },
      { emoji: "🏛️", name: t("Forbidden City", "Kota Terlarang"), detail: t("A grand golden-roofed palace with 9,000 ornate rooms.", "Istana beratap emas dengan ribuan ruangan bersejarah.") },
    ],
  },
  IND: {
    greeting: { word: "Namaste!", language: t("Hindi", "Bahasa Hindi") },
    wildlife: [
      { emoji: "🐅", name: t("Bengal Tiger", "Harimau Benggala"), fact: t("Every tiger has its own unique stripe pattern—like a fingerprint!", "Belang setiap harimau unik berbeda seperti sidik jari!") },
      { emoji: "🦚", name: t("Indian Peacock", "Merak India"), fact: t("Fans out sparkling blue-and-green eye feathers when happy.", "Membentangkan ekor kipas biru berkilau yang indah.") },
    ],
    culture: [
      { emoji: "🪔", title: t("Diwali & Holi", "Festival Diwali & Holi"), detail: t("Celebrations filled with twinkling oil lamps and rainbow powders.", "Perayaan penuh lampu minyak berkilau dan warna-warni ceria.") },
      { emoji: "🍛", title: t("Spices & Classical Dance", "Rempah & Tari Klasik"), detail: t("Warm fragrant dishes, silk saris, and graceful hand-story dances.", "Masakan rempah harum, kain sari, dan tarian penuh cerita.") },
    ],
    attractions: [
      { emoji: "🕌", name: t("Taj Mahal", "Taj Mahal"), detail: t("A shimmering white marble palace in Agra.", "Istana marmer putih megah berkilau di kota Agra.") },
      { emoji: "🏰", name: t("Jaipur Pink City", "Kota Merah Muda Jaipur"), detail: t("Fairy-tale palaces painted soft terracotta pink.", "Istana dan gerbang indah bernuansa merah muda.") },
    ],
  },
  THA: {
    greeting: { word: "Sawatdee!", language: t("Thai", "Bahasa Thai") },
    wildlife: [
      { emoji: "🐘", name: t("Asian Elephant", "Gajah Asia"), fact: t("Thailand's beloved gentle giant celebrated for kindness and memory.", "Raksasa lembut dengan ingatan luar biasa yang sangat disayangi.") },
      { emoji: "🐒", name: t("White-handed Gibbon", "Owa Lengan Panjang"), fact: t("Swings gracefully through tall rainforest branches like an acrobat.", "Berayun lincah di puncak pohon hutan tropis.") },
    ],
    culture: [
      { emoji: "🛶", title: t("Floating Markets & Songkran", "Pasar Apung & Songkran"), detail: t("Boats piled with tropical fruit and joyful water-splash festivals.", "Perahu penuh buah segar dan festival air yang seru.") },
    ],
    attractions: [
      { emoji: "🛕", name: t("Grand Palace Bangkok", "Istana Agung Bangkok"), detail: t("Glittering golden spires painted with colourful mosaics.", "Menara istana emas berkilau dihiasi mozaik warna-warni.") },
      { emoji: "🏝️", name: t("Andaman Sea Islands", "Pulau Laut Andaman"), detail: t("Tall limestone cliffs rising from emerald lagoons.", "Tebing batu kapur tinggi di atas air laut hijau jernih.") },
    ],
  },
  MYS: {
    greeting: { word: "Apa Khabar!", language: t("Malay", "Bahasa Melayu") },
    wildlife: [
      { emoji: "🦧", name: t("Bornean Orangutan", "Orangutan Kalimantan"), fact: t("Lives high in Borneo's ancient green rainforests.", "Hidup di hutan hujan hijau nan tua di Kalimantan.") },
      { emoji: "🐦", name: t("Rhinoceros Hornbill", "Burung Rangkong"), fact: t("Wears a bright curved orange-red horn above its beak.", "Memiliki tanduk melengkung merah-oranye cerah di atas paruh.") },
    ],
    culture: [
      { emoji: "🪁", title: t("Wau Kites & Batik", "Layang-Layang Wau & Batik"), detail: t("Crescent-shaped decorated kites dancing in coastal breezes.", "Layang-layang bulan sabit berhias cantik di langit pantai.") },
    ],
    attractions: [
      { emoji: "🏙️", name: t("Petronas Twin Towers", "Menara Kembar Petronas"), detail: t("Sky-high twin towers linked by a glowing skybridge.", "Dua menara kembar megah yang dihubungkan jembatan langit.") },
      { emoji: "🏞️", name: t("Batu Caves & Kinabalu", "Batu Caves & Gunung Kinabalu"), detail: t("Rainbow temple steps and Borneo's tallest misty peak.", "Tangga gua warna-warni dan puncak tertinggi di Kalimantan.") },
    ],
  },
  SGP: {
    greeting: { word: "Hello / Halo!", language: t("English, Malay, Mandarin & Tamil", "Inggris, Melayu, Mandarin & Tamil") },
    wildlife: [
      { emoji: "🦦", name: t("Smooth-coated Otter", "Berang-Berang Kota"), fact: t("Cheerful otter families swim right through Singapore's green city parks!", "Keluarga berang-berang lucu berenang di taman kota Singapura!") },
    ],
    culture: [
      { emoji: "🍜", title: t("Hawker Food & Harmony", "Kuliner Hawker & Harmoni"), detail: t("Malay, Chinese, Indian, and Eurasian neighbours sharing delicious dishes.", "Perpaduan budaya Melayu, Tionghoa, India yang hidup rukun.") },
    ],
    attractions: [
      { emoji: "🌳", name: t("Gardens by the Bay", "Gardens by the Bay"), detail: t("Giant glowing Supertrees covered in real hanging gardens.", "Pohon besi raksasa bercahaya dipenuhi taman gantung.") },
      { emoji: "🦁", name: t("Merlion Park", "Taman Merlion"), detail: t("A friendly lion-fish statue spouting sparkling water into the bay.", "Patung singa-ikan ikonik yang menyemprotkan air ke teluk.") },
    ],
  },
  KOR: {
    greeting: { word: "Annyeong!", language: t("Korean", "Bahasa Korea") },
    wildlife: [
      { emoji: "🐻", name: t("Asiatic Black Bear", "Beruang Hitam Asia"), fact: t("Wears a bright white crescent moon shape right on its chest.", "Memiliki tanda bulan sabit putih khas di dadanya.") },
    ],
    culture: [
      { emoji: "👘", title: t("Hanbok & Hangul", "Baju Hanbok & Hangul"), detail: t("Bright flowing traditional clothes and a clever, easy alphabet.", "Pakaian tradisional warna cerah dan huruf Hangul yang mudah dipelajari.") },
    ],
    attractions: [
      { emoji: "🏯", name: t("Gyeongbokgung Palace", "Istana Gyeongbokgung"), detail: t("Colourful royal palace framed by green mountain ridges.", "Istana kerajaan warna-warni berlatar pegunungan hijau.") },
      { emoji: "🌋", name: t("Jeju Island", "Pulau Jeju"), detail: t("A volcanic island famous for waterfalls and cheerful stone statues.", "Pulau vulkanik dengan air terjun dan patung batu ramah.") },
    ],
  },
  VNM: {
    greeting: { word: "Xin chào!", language: t("Vietnamese", "Bahasa Vietnam") },
    wildlife: [
      { emoji: "🦌", name: t("Saola", "Saola"), fact: t("A super rare forest antelope nicknamed the 'Asian Unicorn'.", "Antelop hutan langka berjuluk 'Unicorn dari Asia'.") },
    ],
    culture: [
      { emoji: "👒", title: t("Conical Hats & Lanterns", "Topi Nón Lá & Lentera"), detail: t("Hand-woven bamboo hats and rainbow silk lanterns in Hoi An.", "Topi bambu kerucut dan lampion sutra warna-warni di Hoi An.") },
    ],
    attractions: [
      { emoji: "⛵", name: t("Ha Long Bay", "Teluk Ha Long"), detail: t("Over a thousand emerald stone islands rising from calm green sea.", "Lebih dari seribu pulau batu kapur hijau di tengah teluk.") },
    ],
  },
  PHL: {
    greeting: { word: "Kumusta!", language: t("Filipino", "Bahasa Filipino") },
    wildlife: [
      { emoji: "🐒", name: t("Philippine Tarsier", "Tarsius Filipina"), fact: t("A tiny forest friend with giant round eyes that fits in your palm.", "Hewan kecil bermata bulat besar yang muat di telapak tangan.") },
      { emoji: "🦅", name: t("Philippine Eagle", "Elang Filipina"), fact: t("One of the world's tallest and rarest forest eagles.", "Salah satu elang hutan terbesar dan paling langka di dunia.") },
    ],
    culture: [
      { emoji: "🚌", title: t("Jeepneys & Tinikling", "Jeepney & Tari Tinikling"), detail: t("Bright painted buses and rhythmic bamboo-pole folk dances.", "Bus hias warna-warni dan tarian bambu yang lincah.") },
    ],
    attractions: [
      { emoji: "🍫", name: t("Chocolate Hills", "Bukit Cokelat Bohol"), detail: t("Over a thousand neat round hills that turn chocolate brown in summer.", "Lebih dari seribu bukit bundar yang berubah cokelat di musim kemarau.") },
    ],
  },
  SAU: {
    greeting: { word: "Marhaba!", language: t("Arabic", "Bahasa Arab") },
    wildlife: [
      { emoji: "🐪", name: t("Arabian Camel", "Unta Arab"), fact: t("Stores energy in its hump and closes its nose against desert sand.", "Menyimpan cadangan energi di punuk dan tahan badai pasir.") },
      { emoji: "🦌", name: t("Arabian Oryx", "Oryx Arab"), fact: t("A snow-white desert antelope with long straight spear horns.", "Antelop gurun berbulu putih dengan tanduk panjang lurus.") },
    ],
    culture: [
      { emoji: "☕", title: t("Arabic Hospitality & Dates", "Keramahan Arab & Kurma"), detail: t("Guests are welcomed warmly with sweet dates and spiced coffee.", "Tamu disambut hangat dengan buah kurma manis dan kopi rempah.") },
    ],
    attractions: [
      { emoji: "🏜️", name: t("AlUla Sandstone Cliffs", "Tebing Pasir AlUla"), detail: t("Golden canyon rocks carved into giant natural arches and tombs.", "Tebing batu gurun keemasan dengan pahatan kuno yang megah.") },
    ],
  },
  ARE: {
    greeting: { word: "Marhaba!", language: t("Arabic", "Bahasa Arab") },
    wildlife: [
      { emoji: "🦅", name: t("Peregrine Falcon", "Elang Peregrine"), fact: t("The fastest animal on Earth when diving through the sky!", "Hewan tercepat di Bumi saat menukik tajam di langit!") },
    ],
    culture: [
      { emoji: "⛵", title: t("Pearl Diving & Dhow Boats", "Mutiara & Perahu Layar Dhow"), detail: t("A proud seaside tradition blended with futuristic sky gardens.", "Tradisi pelaut mutiara berpadu dengan gedung modern masa depan.") },
    ],
    attractions: [
      { emoji: "🏙️", name: t("Burj Khalifa", "Burj Khalifa"), detail: t("The tallest skyscraper in the world reaching above the clouds!", "Gedung pencakar langit tertinggi di dunia menembus awan!") },
    ],
  },
  TUR: {
    greeting: { word: "Merhaba!", language: t("Turkish", "Bahasa Turki") },
    wildlife: [
      { emoji: "🐱", name: t("Van Cat", "Kucing Van"), fact: t("A playful fluffy white cat that actually loves to swim!", "Kucing putih berbulu halus yang justru suka berenang!") },
    ],
    culture: [
      { emoji: "🧿", title: t("Mosaic Lamps & Tea", "Lampu Mozaik & Teh Turki"), detail: t("Colourful stained-glass lanterns, soft lokum sweets, and warm hospitality.", "Lentera kaca mozaik warna-warni dan permen lokum manis.") },
    ],
    attractions: [
      { emoji: "🎈", name: t("Cappadocia Balloons", "Balon Udara Cappadocia"), detail: t("Hundreds of rainbow balloons floating over fairy-chimney valleys.", "Ratusan balon udara terbang di atas lembah batu unik.") },
      { emoji: "♨️", name: t("Pamukkale Pools", "Kolam Putih Pamukkale"), detail: t("Snow-white limestone terraces filled with warm turquoise water.", "Kolam bertingkat putih seperti kapas berisi air biru hangat.") },
    ],
  },
  EGY: {
    greeting: { word: "Ahlan!", language: t("Arabic", "Bahasa Arab") },
    wildlife: [
      { emoji: "🦊", name: t("Fennec Fox", "Rubah Fennec"), fact: t("Tiny desert fox whose huge ears help it stay cool in the Sahara.", "Rubah gurun mungil bertelinga lebar agar tubuh tetap sejuk.") },
    ],
    culture: [
      { emoji: "📜", title: t("Hieroglyphs & Papyrus", "Hieroglif & Papirus"), detail: t("Ancient Egyptians wrote stories using charming picture symbols.", "Bangsa Mesir kuno menulis cerita dengan simbol gambar unik.") },
    ],
    attractions: [
      { emoji: "🔺", name: t("Great Pyramids & Sphinx", "Piramida Giza & Sphinx"), detail: t("Over 4,500-year-old stone wonders standing beside Cairo.", "Keajaiban batu berusia lebih dari 4.500 tahun di tepi Kairo.") },
    ],
  },
  FRA: {
    greeting: { word: "Bonjour!", language: t("French", "Bahasa Prancis") },
    wildlife: [
      { emoji: "🐦", name: t("Flamingo (Camargue)", "Flamingo Camargue"), fact: t("Pink flocks wade peacefully in sunny southern wetlands.", "Kawanan burung merah muda berkumpul di rawa selatan.") },
    ],
    culture: [
      { emoji: "🥐", title: t("Painting, Music & Bakeries", "Seni Lukis & Toko Roti"), detail: t("Famous for croissants, Impressionist art, and cosy street cafés.", "Terkenal dengan croissant hangat, museum seni, dan musik.") },
    ],
    attractions: [
      { emoji: "🗼", name: t("Eiffel Tower & Mont-Saint-Michel", "Menara Eiffel & Mont-Saint-Michel"), detail: t("A twinkling iron tower and a fairy-tale island castle.", "Menara besi berkilau dan kastel pulau bagai negeri dongeng.") },
    ],
  },
  ITA: {
    greeting: { word: "Ciao!", language: t("Italian", "Bahasa Italia") },
    wildlife: [
      { emoji: "🐺", name: t("Italian Wolf", "Serigala Italia"), fact: t("Lives quietly among the forested peaks of the Apennine Mountains.", "Hidup tenang di hutan pegunungan Apennina.") },
    ],
    culture: [
      { emoji: "🍕", title: t("Pizza, Gelato & Opera", "Pizza, Gelato & Opera"), detail: t("Warm family meals and joyful music born right in Italian plazas.", "Makanan hangat favorit anak dan musik ceria dari Italia.") },
    ],
    attractions: [
      { emoji: "🏟️", name: t("Colosseum, Pisa & Venice", "Koloseum, Menara Pisa & Venesia"), detail: t("Ancient stone arches, a leaning tower, and canal boats.", "Arena kuno, menara miring unik, dan perahu gondola Venesia.") },
    ],
  },
  GBR: {
    greeting: { word: "Hello!", language: t("English", "Bahasa Inggris") },
    wildlife: [
      { emoji: "🐦", name: t("Atlantic Puffin", "Burung Puffin"), fact: t("A tiny diving seabird with a bright rainbow beak.", "Burung laut mungil penyelam ulung berparuh warna-warni.") },
    ],
    culture: [
      { emoji: "🚌", title: t("Storybooks & Double-Deckers", "Buku Dongeng & Bus Tingkat"), detail: t("Red double-decker buses, classic castles, and magical children's tales.", "Bus merah tingkat dua, kastel tua, dan dongeng klasik dunia.") },
    ],
    attractions: [
      { emoji: "⏰", name: t("Big Ben & Stonehenge", "Big Ben & Stonehenge"), detail: t("Iconic London clock tower and a mysterious ancient stone circle.", "Menara jam London dan lingkaran batu misterius purba.") },
    ],
  },
  AUS: {
    greeting: { word: "G'day!", language: t("English", "Bahasa Inggris") },
    wildlife: [
      { emoji: "🦘", name: t("Red Kangaroo", "Kanguru Merah"), fact: t("Hops faster than a bicycle carrying its tiny joey in a pouch!", "Melompat cepat sambil menggendong bayi mungil di kantong!") },
      { emoji: "🐨", name: t("Koala", "Koala"), fact: t("Sleeps peacefully up in eucalyptus trees munching fresh leaves.", "Tidur nyenyak di pohon kayu putih sambil mengunyah daun.") },
    ],
    culture: [
      { emoji: "🎨", title: t("Aboriginal Dot Art", "Seni Lukis Titik Aborigin"), detail: t("One of the oldest storytelling art traditions on planet Earth.", "Salah satu tradisi seni bercerita tertua di planet Bumi.") },
    ],
    attractions: [
      { emoji: "🐠", name: t("Great Barrier Reef", "Great Barrier Reef"), detail: t("A sparkling underwater rainbow garden off Queensland's coast.", "Taman bawah laut penuh karang dan ikan warna-warni.") },
      { emoji: "🎭", name: t("Sydney Opera House & Uluru", "Gedung Opera Sydney & Uluru"), detail: t("Sail-shaped roofs on the harbour and a glowing red monolith.", "Atap berbentuk layar putih dan batu merah raksasa.") },
    ],
  },
  USA: {
    greeting: { word: "Hello!", language: t("English", "Bahasa Inggris") },
    wildlife: [
      { emoji: "🦅", name: t("Bald Eagle", "Elang Botak"), fact: t("Soars high above rivers and tall pine forests.", "Terbang tinggi gagah di atas sungai dan hutan pinus.") },
      { emoji: "🦬", name: t("American Bison", "Bison Amerika"), fact: t("North America's heaviest land mammal grazing wide grassy plains.", "Mamalia darat terbesar di Amerika Utara.") },
    ],
    culture: [
      { emoji: "🎵", title: t("Jazz, Space & National Parks", "Musik Jazz, Luar Angkasa & Taman"), detail: t("Blends cultures from everywhere alongside rockets and giant redwood parks.", "Perpaduan budaya dunia, roket luar angkasa, dan hutan raksasa.") },
    ],
    attractions: [
      { emoji: "🗽", name: t("Statue of Liberty & Grand Canyon", "Patung Liberty & Grand Canyon"), detail: t("Iconic harbour torch and a breathtaking striped canyon.", "Patung obor megah dan ngarai batu raksasa penuh warna.") },
    ],
  },
  BRA: {
    greeting: { word: "Olá!", language: t("Portuguese", "Bahasa Portugis") },
    wildlife: [
      { emoji: "🦜", name: t("Scarlet Macaw", "Makau Merah"), fact: t("Bright rainbow parrot flying loudly across the Amazon treetops.", "Burung beo warna pelangi yang terbang di hutan Amazon.") },
      { emoji: "🐆", name: t("Jaguar", "Jaguar"), fact: t("Unlike most big cats, jaguars love swimming in jungle rivers!", "Berbeda dari kucing besar lain, jaguar suka berenang!") },
    ],
    culture: [
      { emoji: "⚽", title: t("Carnival & Football", "Karnaval & Sepak Bola"), detail: t("Joyful samba parades, bright costumes, and sunny beach football.", "Pawai samba ceria, kostum warna-warni, dan sepak bola.") },
    ],
    attractions: [
      { emoji: "🌳", name: t("Amazon & Iguazú Falls", "Hutan Amazon & Air Terjun Iguazú"), detail: t("The largest rainforest and one of the widest waterfall curtains on Earth.", "Hutan hujan terbesar dan rangkaian air terjun raksasa.") },
    ],
  },
  PER: {
    greeting: { word: "¡Hola / Allillanchu!", language: t("Spanish & Quechua", "Spanyol & Quechua") },
    wildlife: [
      { emoji: "🦙", name: t("Llama & Alpaca", "Lama & Alpaca"), fact: t("Woolly mountain friends keeping people warm high in the Andes.", "Sahabat pegunungan berbulu lembut penghasil wol hangat.") },
    ],
    culture: [
      { emoji: "🧶", title: t("Rainbow Andean Weaving", "Tenun Warna Pegunungan Andes"), detail: t("Traditional Inca patterns woven by hand in bright natural dyes.", "Pola kuno Inka yang ditenun dengan pewarna alami cerah.") },
    ],
    attractions: [
      { emoji: "⛰️", name: t("Machu Picchu", "Machu Picchu"), detail: t("A magical ancient stone citadel nestled high among clouds.", "Kota batu kuno menakjubkan di puncak pegunungan berawan.") },
    ],
  },
  NPL: {
    greeting: { word: "Namaste!", language: t("Nepali", "Bahasa Nepal") },
    wildlife: [
      { emoji: "🐼", name: t("Red Panda", "Panda Merah"), fact: t("A fluffy treetop climber with a ringed orange-and-white tail.", "Pemanjat pohon imut berekor belang oranye-putih.") },
    ],
    culture: [
      { emoji: "🏳️", title: t("Prayer Flags & Sherpa Warmth", "Bendera Doa & Keramahan Sherpa"), detail: t("Colourful flags carry wishes for peace across snowy mountain passes.", "Bendera warna-warni berkibar membawa doa damai di puncak salju.") },
    ],
    attractions: [
      { emoji: "🏔️", name: t("Mount Everest", "Gunung Everest"), detail: t("The tallest peak on Earth touching 8,849 metres above the sea!", "Puncak gunung tertinggi di Bumi setinggi 8.849 meter!") },
    ],
  },
  NZL: {
    greeting: { word: "Kia ora!", language: t("Māori & English", "Māori & Inggris") },
    wildlife: [
      { emoji: "🥝", name: t("Kiwi Bird", "Burung Kiwi"), fact: t("A round, fluffy flightless bird with nostrils right at the tip of its beak!", "Burung mungil tak bisa terbang dengan lubang hidung di ujung paruh!") },
    ],
    culture: [
      { emoji: "🌿", title: t("Māori Haka & Carving", "Tari Haka & Ukiran Māori"), detail: t("Bold spiral wood carvings and welcoming hongi nose-greetings.", "Seni ukir kayu spiral indah dan sapaan hangat suku Māori.") },
    ],
    attractions: [
      { emoji: "🏞️", name: t("Milford Sound & Glowworm Caves", "Milford Sound & Gua Kunang-Kunang"), detail: t("Starry cave ceilings lit up by thousands of tiny glowing worms.", "Gua yang langit-langitnya berkilau seperti bintang.") },
    ],
  },
  KEN: {
    greeting: { word: "Jambo!", language: t("Swahili", "Bahasa Swahili") },
    wildlife: [
      { emoji: "🦒", name: t("Giraffe", "Jerapah"), fact: t("The tallest land animal, nibbling leaves right off acacia treetops.", "Hewan darat tertinggi yang memakan daun puncak pohon akasia.") },
      { emoji: "🦓", name: t("Zebra", "Zebra"), fact: t("Every zebra's black-and-white stripes are uniquely its own.", "Corak belang hitam-putih setiap zebra selalu unik berbeda.") },
    ],
    culture: [
      { emoji: "📿", title: t("Maasai Beadwork", "Manik-Manik Suku Maasai"), detail: t("Bright geometric necklaces symbolizing community and nature.", "Kalung manik-manik cerah simbol kebersamaan dan alam.") },
    ],
    attractions: [
      { emoji: "🦁", name: t("Maasai Mara", "Sabana Maasai Mara"), detail: t("Golden savanna where elephants, lions, and zebras roam free.", "Sabana keemasan tempat gajah, singa, dan zebra hidup bebas.") },
    ],
  },
};

const REGION_FALLBACK_WILDLIFE: Record<string, Array<{ emoji: string; name: Localized; fact: Localized }>> = {
  asia: [
    { emoji: "🐘", name: t("Asian Elephant", "Gajah Asia"), fact: t("Smart, gentle giants living in Asia's forests.", "Raksasa cerdas dan ramah di hutan Asia.") },
    { emoji: "🦅", name: t("Migratory Birds", "Burung Bermigrasi"), fact: t("Travel thousands of km across Asia each season.", "Terbang ribuan kilometer melintasi langit Asia tiap musim.") },
  ],
  africa: [
    { emoji: "🦒", name: t("Savanna Wildlife", "Satwa Sabana Afrika"), fact: t("Elephants, zebras, and colourful birds roam wide grasslands.", "Gajah, zebra, dan burung warna-warni menghuni padang luas.") },
    { emoji: "🦎", name: t("Desert Reptiles", "Reptil Gurun"), fact: t("Cleverly adapted to warm sandy landscapes.", "Ahli bertahan hidup di lanskap gurun yang hangat.") },
  ],
  europe: [
    { emoji: "🦊", name: t("Red Fox", "Rubah Merah"), fact: t("A curious forest explorer found across Europe.", "Penjelajah hutan cerdik yang hidup di berbagai negara Eropa.") },
    { emoji: "🦅", name: t("Golden Eagle", "Elang Emas"), fact: t("Glides effortlessly over snowy mountain ridges.", "Melayang anggun di atas puncak gunung bersalju.") },
  ],
  "north-america": [
    { emoji: "🦅", name: t("Eagles & Songbirds", "Elang & Burung Kicau"), fact: t("Fill forests and lakeshores with soaring flights.", "Menghiasi hutan dan tepian danau dengan terbang tinggi.") },
    { emoji: "🐻", name: t("Black Bear & Deer", "Beruang & Rusa Hutan"), fact: t("Roam pine valleys and green national parks.", "Hidup di lembah pinus dan taman nasional hijau.") },
  ],
  "south-america": [
    { emoji: "🦜", name: t("Macaws & Toucans", "Makau & Burung Tukan"), fact: t("Splash bright rainbow colours across tropical canopies.", "Menghiasi puncak hutan tropis dengan warna pelangi.") },
    { emoji: "🦥", name: t("Tree Sloth", "Kungkang Pohon"), fact: t("Takes life slowly hanging upside down in warm forests.", "Bergerak santai bergelantungan di dahan hutan hangat.") },
  ],
  oceania: [
    { emoji: "🐠", name: t("Coral Reef Fish", "Ikan Terumbu Karang"), fact: t("Bright fish dart among warm turquoise lagoons.", "Ikan warna-warni berenang lincah di laguna biru.") },
    { emoji: "🐋", name: t("Humpback Whale", "Paus Bungkuk"), fact: t("Sings deep underwater songs along ocean migration paths.", "Bernyanyi merdu saat bermigrasi melintasi samudra.") },
  ],
  antarctica: [
    { emoji: "🐧", name: t("Emperor Penguin", "Penguin Kaisar"), fact: t("Huddles tightly together to stay cosy on Antarctic ice.", "Berpelukan hangat bersama kawanan di atas es Antarktika.") },
  ],
};

/** Returns rich kid-friendly wildlife, culture, greeting, and tourist spots for ANY of the 250 countries. */
export function getCountryDiscovery(country: AtlasCountry): CountryDiscovery {
  const curated = COUNTRY_DISCOVERY[country.code];
  if (curated) return curated;

  const lang = country.languages[0];
  const cap = country.capital[0];
  const fallbackWildlife = REGION_FALLBACK_WILDLIFE[country.regionSlug] ?? REGION_FALLBACK_WILDLIFE.asia;

  return {
    greeting: {
      word: lang?.en === "Arabic" ? "Marhaba!" : lang?.en === "Spanish" ? "¡Hola!" : lang?.en === "French" ? "Bonjour!" : lang?.en === "Portuguese" ? "Olá!" : "Hello!",
      language: lang ?? t("Local Language", "Bahasa Setempat"),
    },
    wildlife: fallbackWildlife,
    culture: [
      {
        emoji: "🎭",
        title: t(`${country.subregion || "Local"} Traditions`, `Adat & Tradisi ${country.name.id}`),
        detail: t(
          `People in ${country.name.en} celebrate local music, crafts, and warm family gatherings${lang ? ` speaking ${lang.en}` : ""}.`,
          `Masyarakat di ${country.name.id} melestarikan musik, kerajinan, dan kumpul keluarga hangat${lang ? ` dengan bahasa ${lang.id}` : ""}.`,
        ),
      },
      {
        emoji: "🍲",
        title: t("Festivals & Flavours", "Festival & Kuliner Khas"),
        detail: t(
          `Every celebration brings neighbours together to share traditional dishes and stories.`,
          `Setiap perayaan menyatukan tetangga dan keluarga lewat hidangan serta cerita turun-temurun.`,
        ),
      },
    ],
    attractions: [
      {
        emoji: cap ? "🏙️" : "🗺️",
        name: cap ? t(`Explore ${cap.en}`, `Jelajahi ${cap.id}`) : t(`${country.name.en} Highlights`, `Pesona ${country.name.id}`),
        detail: cap
          ? t(`The vibrant capital city filled with markets, museums, and local landmarks.`, `Ibu kota yang ramai dengan pasar, museum, dan bangunan bersejarah.`)
          : t(`Discover scenic landscapes across ${country.subregion || country.name.en}.`, `Temukan pemandangan indah di wilayah ${country.subregion || country.name.id}.`),
      },
      {
        emoji: country.landlocked ? "⛰️" : "🌊",
        name: country.landlocked
          ? t("Mountain & Nature Parks", "Taman Alam & Pegunungan")
          : t("Scenic Coastlines & Bays", "Pantai & Teluk Memukau"),
        detail: country.landlocked
          ? t(`Peaceful hills, valleys, and green parks waiting to be explored.`, `Bukit hijau, lembah asri, dan taman alam yang seru dijelajahi.`)
          : t(`Sparkling blue water and sunny shorelines teeming with sea life.`, `Pantai berpasir dan laut biru jernih penuh kehidupan laut.`),
      },
    ],
  };
}
