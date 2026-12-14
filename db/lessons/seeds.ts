import type { Row } from "./types";

export const SEEDS: Record<string, Row> = {
  maize: {
    e: ["A corn kernel is a seed. Plant it, give it water, and it can grow into a tall corn plant.", "Biji jagung adalah benih. Tanam dan beri air, ia bisa tumbuh menjadi tanaman jagung yang tinggi."],
    s: "Jagung adalah serealia dengan endosperma besar yang menyimpan makanan bagi embrio. Ia salah satu makanan pokok terpenting di dunia.",
    q: ["How many seed leaves (cotyledons) does maize have?", "Berapa keping biji yang dimiliki jagung?"],
    a: [["One", "Satu"], ["Two", "Dua"], ["Five", "Lima"]],
    d: ["Which foods at home are made from maize?", "Makanan apa di rumah yang terbuat dari jagung?"],
  },
  wheat: {
    e: ["Wheat grains are small seeds. People grind them into flour to make bread and noodles.", "Bulir gandum adalah biji kecil. Orang menggilingnya menjadi tepung untuk membuat roti dan mi."],
    s: "Gandum adalah serealia yang bijinya digiling menjadi tepung. Endosperma menyimpan pati dan protein, termasuk gluten yang membuat adonan kenyal.",
    q: ["What is flour mostly made from in this seed?", "Tepung terutama berasal dari bagian apa?"],
    a: [["The endosperm", "Endosperma"], ["The root", "Akar"], ["The flower", "Bunga"]],
    d: ["How is whole-wheat flour different from white flour?", "Apa beda tepung gandum utuh dan tepung putih?"],
  },
  rice: {
    e: ["Rice on your plate is a seed. Rice plants often grow in fields filled with water.", "Nasi di piringmu berasal dari biji. Tanaman padi sering tumbuh di sawah yang tergenang air."],
    s: "Padi adalah serealia yang memberi makan lebih dari separuh penduduk dunia. Sekam luarnya dibuang untuk menghasilkan beras.",
    q: ["What do we remove from a paddy grain to get rice?", "Apa yang dibuang dari gabah untuk mendapat beras?"],
    a: [["The husk", "Sekam"], ["The stem", "Batang"], ["The root", "Akar"]],
    d: ["What steps take rice from the field to your plate?", "Apa saja langkah padi dari sawah sampai ke piringmu?"],
  },
  bean: {
    e: ["A bean has two thick halves. They hold food for the baby plant inside.", "Kacang punya dua belahan tebal. Keduanya menyimpan makanan untuk bayi tanaman di dalamnya."],
    s: "Kacang adalah biji dikotil. Dua keping bijinya menyimpan cadangan makanan yang dipakai kecambah sebelum bisa berfotosintesis.",
    q: ["How many cotyledons does a bean have?", "Berapa keping biji pada kacang?"],
    a: [["Two", "Dua"], ["One", "Satu"], ["None", "Tidak ada"]],
    d: ["Sprout a bean on wet cotton. What appears first, and why?", "Semaikan kacang di kapas basah. Apa yang muncul dulu, dan mengapa?"],
  },
  sunflower: {
    e: ["A sunflower head holds many seeds packed in a beautiful spiral.", "Kepala bunga matahari menyimpan banyak biji yang tersusun dalam pola spiral indah."],
    s: "Yang kita sebut biji bunga matahari sebenarnya buah kecil berisi satu biji. Bijinya kaya minyak dan menjadi sumber minyak goreng.",
    q: ["What useful thing is pressed from sunflower seeds?", "Apa yang diperas dari biji bunga matahari?"],
    a: [["Oil", "Minyak"], ["Silk", "Sutra"], ["Salt", "Garam"]],
    d: ["Count the spirals in a sunflower photo. Do you notice a pattern?", "Hitung spiral pada foto bunga matahari. Adakah polanya?"],
  },
  pea: {
    e: ["Peas grow in a long pod, lined up like little green marbles.", "Kacang kapri tumbuh dalam polong panjang, berjajar seperti kelereng hijau kecil."],
    s: "Kapri adalah polong-polongan. Akarnya bekerja sama dengan bakteri yang mengikat nitrogen dari udara sehingga menyuburkan tanah.",
    q: ["What do bacteria in pea roots take from the air?", "Apa yang diambil bakteri pada akar kapri dari udara?"],
    a: [["Nitrogen", "Nitrogen"], ["Gold", "Emas"], ["Smoke", "Asap"]],
    d: ["Why do farmers rotate peas with other crops?", "Mengapa petani menggilir kapri dengan tanaman lain?"],
  },
  soybean: {
    e: ["Soybeans are small round seeds. Tempe and tofu are made from them.", "Kedelai adalah biji bulat kecil. Tempe dan tahu dibuat darinya."],
    s: "Kedelai adalah polong-polongan kaya protein dan minyak. Fermentasinya dengan kapang Rhizopus menghasilkan tempe.",
    q: ["Which food is made by fermenting soybeans?", "Makanan apa yang dibuat dari fermentasi kedelai?"],
    a: [["Tempeh", "Tempe"], ["Cheese", "Keju"], ["Yoghurt", "Yogurt"]],
    d: ["How does a mould turn beans into tempeh?", "Bagaimana kapang mengubah kedelai menjadi tempe?"],
  },
  cotton: {
    e: ["Cotton seeds wear soft white fluff. People spin that fluff into cloth.", "Biji kapas berselimut serat putih lembut. Orang memintalnya menjadi kain."],
    s: "Serat kapas tumbuh dari kulit biji. Serat yang hampir seluruhnya selulosa ini dipintal menjadi benang dan ditenun menjadi kain.",
    q: ["What do people make from cotton fibre?", "Apa yang dibuat orang dari serat kapas?"],
    a: [["Cloth", "Kain"], ["Glass", "Kaca"], ["Bricks", "Bata"]],
    d: ["Follow your T-shirt back to a field. Who worked on it?", "Telusuri kausmu sampai ke ladang. Siapa saja yang mengerjakannya?"],
  },
};
