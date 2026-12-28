/**
 * "Look closer" cards for chapters whose catalogue text was written for older
 * readers. Same order as the catalogue's hotspots: [label, sentence] in
 * English, then Indonesian.
 */
type Row = [en: string, id: string, enLine: string, idLine: string];

export const SIMPLE: Record<string, Row[]> = {
  bicycle: [
    ["Chain", "Rantai", "It carries the push of your feet to the back wheel.", "Mengantar dorongan kakimu ke roda belakang."],
    ["Pedals", "Pedal", "Push them round and round to go.", "Kayuh berputar supaya sepeda jalan."],
    ["Brakes", "Rem", "Squeeze them and the wheels stop.", "Tekan, dan roda pun berhenti."],
    ["Wheels", "Roda", "Thin wires keep them light and strong.", "Jari-jari tipis membuatnya ringan dan kuat."],
  ],
  "electric-car": [
    ["Battery", "Baterai", "A big, flat battery hides under the floor.", "Baterai besar dan pipih bersembunyi di bawah lantai."],
    ["Motor", "Motor", "Electricity spins the wheels, almost without a sound.", "Listrik memutar roda, hampir tanpa suara."],
    ["Lights", "Lampu", "They light the road at night.", "Menerangi jalan di malam hari."],
    ["Charging port", "Lubang cas", "The car is charged here, like a phone.", "Mobil dicas di sini, seperti ponsel."],
    ["Tyres", "Ban", "Rubber grips the road so the car does not slip.", "Karet mencengkeram jalan supaya tidak licin."],
  ],
  "city-bus": [
    ["Wide doors", "Pintu lebar", "Many people can get on and off quickly.", "Banyak orang bisa naik turun dengan cepat."],
    ["Engine", "Mesin", "It sits at the back, so the floor can be low.", "Letaknya di belakang, jadi lantainya bisa rendah."],
    ["Route sign", "Papan tujuan", "It tells you where the bus is going.", "Memberi tahu ke mana bus pergi."],
    ["Air conditioner", "Pendingin udara", "It blows cool air from the roof.", "Meniupkan udara sejuk dari atap."],
  ],
  "high-speed-train": [
    ["Power arm", "Lengan listrik", "It touches the wire above to take electricity.", "Menyentuh kabel di atas untuk mengambil listrik."],
    ["Pointed nose", "Hidung lancip", "It slips through the air like a kingfisher's beak.", "Membelah udara seperti paruh burung raja udang."],
    ["Wheels", "Roda", "Steel wheels roll on steel rails.", "Roda baja menggelinding di atas rel baja."],
    ["Cabin", "Kabin", "Closed tight, so your ears feel fine in tunnels.", "Tertutup rapat supaya telinga nyaman di terowongan."],
  ],
  pinisi: [
    ["Two masts", "Dua tiang", "Tall poles that hold up the sails.", "Tiang tinggi yang menahan layar."],
    ["Seven sails", "Tujuh layar", "They catch the wind to move the ship.", "Menangkap angin supaya kapal melaju."],
    ["Wooden hull", "Badan kayu", "The makers build the outside before the frame inside.", "Pembuatnya menyusun kulit luar dulu, baru rangka dalam."],
    ["Rudders", "Kemudi", "They turn the ship left and right.", "Membelokkan kapal ke kiri dan ke kanan."],
  ],
  ferry: [
    ["Ramp", "Jembatan lipat", "Cars drive straight into the ship here.", "Mobil masuk ke kapal lewat sini."],
    ["Bridge", "Anjungan", "The captain steers from up here.", "Kapten mengemudi dari atas sini."],
    ["Lifeboats", "Sekoci", "Bright orange, so they are easy to see.", "Warnanya jingga terang supaya mudah terlihat."],
    ["Funnel", "Cerobong", "Smoke from the engine goes up and away.", "Asap mesin keluar tinggi ke atas."],
  ],
  "container-ship": [
    ["Containers", "Peti kemas", "Boxes of one shape, stacked like blocks.", "Kotak berbentuk sama, ditumpuk seperti balok."],
    ["Tower", "Menara", "The crew can see far over the boxes.", "Awak kapal bisa melihat jauh dari sini."],
    ["Round nose", "Hidung bulat", "It pushes waves aside to save fuel.", "Mendorong ombak supaya bahan bakar hemat."],
    ["Propeller", "Baling-baling", "It can be taller than a house!", "Bisa lebih tinggi dari rumah!"],
  ],
  submarine: [
    ["Sail", "Menara", "The tall part on the submarine's back.", "Bagian tinggi di punggung kapal selam."],
    ["Periscope", "Periskop", "An eye that peeks above the water.", "Mata yang mengintip ke atas air."],
    ["Water tanks", "Tangki air", "Fill with water to sink. Blow it out to rise.", "Diisi air untuk tenggelam. Dikosongkan untuk naik."],
    ["Quiet propeller", "Baling-baling senyap", "It turns gently, so nobody hears.", "Berputar pelan supaya tidak terdengar."],
  ],
  "hot-air-balloon": [
    ["Balloon", "Balon", "A giant bag that holds hot air.", "Kantong raksasa berisi udara panas."],
    ["Burner", "Pembakar", "Its flame heats the air, and up you go!", "Apinya memanaskan udara, lalu naiklah kita!"],
    ["Basket", "Keranjang", "Woven like a basket at home, strong and light.", "Dianyam seperti keranjang di rumah, kuat dan ringan."],
    ["Top flap", "Katup atas", "Open it to let hot air out and come down.", "Dibuka supaya udara panas keluar dan balon turun."],
  ],
  "propeller-plane": [
    ["Propellers", "Baling-baling", "They spin fast and pull the plane forward.", "Berputar cepat menarik pesawat maju."],
    ["High wing", "Sayap di atas", "You can see the ground clearly from the window.", "Kamu bisa melihat tanah dengan jelas dari jendela."],
    ["Tail", "Ekor", "Shaped like the letter T to fly steady.", "Bentuknya seperti huruf T supaya terbang stabil."],
    ["Wheels", "Roda", "They fold away after take-off.", "Dilipat masuk setelah lepas landas."],
  ],
  helicopter: [
    ["Big rotor", "Baling-baling besar", "Its spinning blades lift the helicopter.", "Bilahnya berputar mengangkat helikopter."],
    ["Tail rotor", "Baling-baling ekor", "It keeps the body from spinning round.", "Menjaga badannya supaya tidak ikut berputar."],
    ["Glass nose", "Hidung kaca", "The pilot can see down and all around.", "Pilot bisa melihat ke bawah dan sekeliling."],
    ["Landing feet", "Kaki pendarat", "They let it land on grass or snow.", "Bisa mendarat di rumput atau salju."],
  ],
  "jet-airliner": [
    ["Jet engine", "Mesin jet", "It sucks in air and blows it out very fast.", "Mengisap udara, lalu menyemburkannya sangat cepat."],
    ["Wings", "Sayap", "Air flowing past them holds the plane up.", "Udara yang lewat menahan pesawat di atas."],
    ["Wing tip", "Ujung sayap", "Bent upwards, like an eagle's feathers.", "Melengkung ke atas, seperti bulu elang."],
    ["Cockpit", "Kokpit", "Two pilots sit here.", "Dua pilot duduk di sini."],
  ],
  rocket: [
    ["Nose cone", "Kerucut hidung", "It protects the satellite, then opens in space.", "Melindungi satelit, lalu terbuka di antariksa."],
    ["Fuel tanks", "Tangki bahan bakar", "Almost the whole rocket is fuel!", "Hampir seluruh roket isinya bahan bakar!"],
    ["Grid fins", "Sirip kisi", "They steer the rocket as it comes home.", "Mengarahkan roket saat pulang ke Bumi."],
    ["Nine engines", "Sembilan mesin", "Fire goes down, the rocket goes up.", "Api menyembur ke bawah, roket naik ke atas."],
  ],
  "space-shuttle": [
    ["Heat tiles", "Ubin tahan panas", "They kept it safe when it came home glowing hot.", "Melindunginya saat pulang dalam keadaan membara."],
    ["Cargo bay", "Ruang barang", "Big enough for a school bus.", "Muat satu bus sekolah."],
    ["Three engines", "Tiga mesin", "They helped push it up to space.", "Membantu mendorongnya ke antariksa."],
    ["Wings", "Sayap", "It glided home like a paper plane.", "Ia melayang pulang seperti pesawat kertas."],
  ],
  "space-station": [
    ["Solar wings", "Sayap surya", "They turn sunlight into electricity.", "Mengubah cahaya Matahari menjadi listrik."],
    ["Rooms", "Ruangan", "Astronauts sleep, work and exercise here.", "Astronaut tidur, bekerja, dan olahraga di sini."],
    ["Coolers", "Pendingin", "White panels that let the heat out.", "Panel putih yang membuang panas."],
    ["Robot arm", "Lengan robot", "It catches spacecraft that arrive.", "Menangkap wahana yang datang."],
  ],
  "mars-rover": [
    ["Camera head", "Kepala kamera", "Its eyes look around Mars.", "Matanya melihat-lihat Mars."],
    ["Robot arm", "Lengan robot", "It drills rocks to study them.", "Mengebor batu untuk dipelajari."],
    ["Six wheels", "Enam roda", "They climb over stones.", "Bisa memanjat batu-batu."],
    ["Power box", "Kotak tenaga", "It works day and night, even in dust storms.", "Bekerja siang malam, bahkan saat badai debu."],
  ],
  mango: [
    ["Skin", "Kulit", "It blushes red where the Sun shines on it.", "Memerah di sisi yang terkena Matahari."],
    ["Flesh", "Daging buah", "Golden, sweet and full of juice.", "Kuning keemasan, manis, dan berair."],
    ["Seed", "Biji", "One big, flat seed hides in the middle.", "Satu biji besar dan pipih bersembunyi di tengah."],
    ["Stem", "Tangkai", "It holds the mango on the tree.", "Menahan mangga di pohonnya."],
  ],
  durian: [
    ["Thorns", "Duri", "Sharp armour that guards the fruit.", "Baju zirah tajam yang menjaga buahnya."],
    ["Flesh", "Daging buah", "Soft as custard. Orangutans love it too!", "Selembut puding. Orangutan juga suka!"],
    ["Rooms", "Ruang", "Inside there are about five rooms.", "Di dalamnya ada kira-kira lima ruang."],
    ["Stem", "Tangkai", "Strong enough to hold a very heavy fruit.", "Kuat menahan buah yang sangat berat."],
  ],
  mangosteen: [
    ["Purple skin", "Kulit ungu", "Thick, and it can stain your fingers.", "Tebal, dan bisa menodai jarimu."],
    ["White flesh", "Daging putih", "White as snow, sweet and a little sour.", "Seputih salju, manis dan sedikit asam."],
    ["Crown", "Mahkota", "Four green leaves, like a little hat.", "Empat daun hijau, seperti topi kecil."],
    ["Star below", "Bintang di bawah", "Count its petals to know how many pieces are inside!", "Hitung kelopaknya untuk tahu berapa isi di dalam!"],
  ],
  banana: [
    ["Peel", "Kulit", "Green at first, yellow when it is ready.", "Awalnya hijau, lalu kuning saat matang."],
    ["Flesh", "Daging buah", "It gets sweeter as it ripens.", "Makin matang, makin manis."],
    ["Crown", "Pangkal sisir", "It joins the bananas like fingers on a hand.", "Menyatukan pisang seperti jari di tangan."],
    ["Tip", "Ujung", "This is where the flower used to be.", "Di sinilah dulu bunganya."],
  ],
  pineapple: [
    ["Crown", "Mahkota", "Plant it, and it can grow a new pineapple.", "Tanam, dan ia bisa tumbuh jadi nanas baru."],
    ["Eyes", "Mata nanas", "Every eye was once a small flower.", "Setiap mata dulunya bunga kecil."],
    ["Core", "Bagian tengah", "Hard and full of fibre.", "Keras dan penuh serat."],
    ["Base", "Pangkal", "It held the fruit up above the leaves.", "Dulu menopang buah di atas daun."],
  ],
  "dragon-fruit": [
    ["Scales", "Sisik", "They look like a dragon's scales.", "Mirip sisik naga."],
    ["Pink skin", "Kulit merah muda", "So bright that animals spot it from afar.", "Sangat terang sampai hewan melihatnya dari jauh."],
    ["Seeds", "Biji", "Hundreds of tiny black seeds you can eat.", "Ratusan biji hitam mungil yang bisa dimakan."],
    ["Flower end", "Bekas bunga", "Its big flower opens for just one night.", "Bunganya yang besar mekar hanya satu malam."],
  ],
  apple: [
    ["Skin", "Kulit", "Shiny, because it has its own thin wax.", "Mengilap karena punya lapisan lilin tipis sendiri."],
    ["Flesh", "Daging buah", "Tiny air pockets make it go crunch!", "Kantong udara kecil membuatnya renyah. Kriuk!"],
    ["Seed star", "Bintang biji", "Cut it sideways to find a star.", "Potong melintang, kamu akan menemukan bintang."],
    ["Stem", "Tangkai", "It once held the apple to its branch.", "Dulu menahan apel di dahannya."],
  ],
  avocado: [
    ["Skin", "Kulit", "Bumpy and tough, to guard the soft inside.", "Berbintil dan kuat, menjaga isinya yang lembut."],
    ["Flesh", "Daging buah", "Smooth like butter.", "Lembut seperti mentega."],
    ["Big seed", "Biji besar", "It packs food for the baby tree.", "Menyimpan bekal untuk bayi pohon."],
    ["Neck", "Leher", "Water from the branch came in here.", "Air dari dahan masuk lewat sini."],
  ],
  orange: [
    ["Peel", "Kulit", "Pinch it and a sweet smell sprays out.", "Tekan, dan wangi segarnya menyembur."],
    ["White layer", "Lapisan putih", "A soft pillow around the fruit.", "Bantal empuk yang membungkus buahnya."],
    ["Segments", "Juring", "Each one is full of tiny bags of juice.", "Isinya penuh kantong sari yang kecil-kecil."],
    ["Leaf", "Daun", "Rub it. It smells like orange too!", "Gosok daunnya. Wangi jeruk juga!"],
  ],
  watermelon: [
    ["Striped skin", "Kulit bergaris", "Thick, to keep all the water inside.", "Tebal, menjaga semua airnya di dalam."],
    ["Red flesh", "Daging merah", "Almost all of it is water.", "Hampir semuanya air."],
    ["Seeds", "Biji", "Roast them and they are a crunchy snack.", "Kalau disangrai, jadi camilan renyah."],
    ["White part", "Bagian putih", "You can cook and eat this part too.", "Bagian ini juga bisa dimasak dan dimakan."],
  ],
  strawberry: [
    ["Seeds outside", "Biji di luar", "About 200 dots, worn on the outside!", "Kira-kira 200 titik, dipakai di luar!"],
    ["Red part", "Bagian merah", "It grew from the bottom of a flower.", "Tumbuh dari dasar sebuah bunga."],
    ["Green hat", "Topi hijau", "Little leaves left from the flower.", "Daun kecil sisa dari bunganya."],
    ["Tip", "Ujung", "The sweetest bite is here.", "Gigitan paling manis ada di sini."],
  ],
  coconut: [
    ["Husk", "Sabut", "It works like a life jacket, so coconuts float.", "Seperti pelampung, jadi kelapa bisa mengapung."],
    ["Shell", "Tempurung", "Hard, with three dark eyes.", "Keras, dengan tiga mata gelap."],
    ["White flesh", "Daging putih", "It becomes coconut milk and oil.", "Bisa jadi santan dan minyak."],
    ["Water", "Air kelapa", "A fresh drink, stored inside.", "Minuman segar yang tersimpan di dalam."],
  ],
};
