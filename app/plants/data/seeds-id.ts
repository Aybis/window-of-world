import type { Seed, SeedId } from './types';

type SeedIdOverlay = {
  commonName: string;
  description: [string, string];
  facts: Array<{ label: string; value: string }>;
  seedTypeBody: string;
  seedTypeChips: string[];
  storageBody: string;
  storageChips: string[];
  embryoBody: string;
  embryoChips: string[];
  embryoParts: string[];
  germinationBody: string;
  germinationChips: string[];
  germinationStages: Array<{ label: string; detail: string }>;
  distributionBody: string;
  climate: string;
  rainfall: string;
  usesBody: string;
  usesChips: string[];
  useLabels: string[];
};

export const SEEDS_UI_ID = {
  keyFacts: 'Fakta Utama',
  seedLength: 'Panjang biji',
  viewLesson: 'Baca Pelajaran',
  models: 'Model 3D',
  quiz: 'Kuis',
  seedType: 'Jenis Biji',
  storageTissue: 'Cadangan Makanan',
  embryoParts: 'Bagian Embrio',
  germination: 'Perkecambahan',
  whereItGrows: 'Tempat Tumbuh',
  usesImportance: 'Manfaat & Peran',
  footerLead: 'buku bergambar sains biji, sayuran, & tanaman pangan interaktif.',
  footerMeta: (views: number, name: string) =>
    `8 tanaman pangan & sayuran · 24 model 3D · ${views} tampilan ${name.toLowerCase()}`,
};

const OVERLAYS: Record<SeedId, SeedIdOverlay> = {
  maize: {
    commonName: 'Jagung',
    description: [
      'Jagung adalah biji serealia dengan endosperma besar yang menyimpan cadangan makanan untuk embrio yang sedang tumbuh. Jagung termasuk tanaman pangan terpenting di dunia.',
      'Biji jagung memiliki satu kotiledon (skutelum) yang menyalurkan energi ke tunas muda hingga daun pertamanya mampu berfotosintesis.',
    ],
    facts: [
      { label: 'Tipe', value: 'Monokotil' },
      { label: 'Cadangan makanan', value: 'Endosperma' },
      { label: 'Perkecambahan', value: '5–7 hari' },
      { label: 'Peran', value: 'Tanaman pokok' },
    ],
    seedTypeBody: 'Jagung adalah biji serealia monokotil dari keluarga rumput-rumputan (Poaceae).',
    seedTypeChips: ['Monokotil', 'Poaceae'],
    storageBody: 'Endosperma kaya pati menyimpan energi untuk pertumbuhan awal embrio.',
    storageChips: ['Cadangan pati'],
    embryoBody: 'Embrio jagung memiliki tiga bagian utama.',
    embryoChips: ['Satu kotiledon'],
    embryoParts: ['Plumula (tunas)', 'Skutelum (kotiledon)', 'Radikula (akar)'],
    germinationBody: 'Dengan air dan kehangatan yang cukup, biji jagung segera berkecambah.',
    germinationChips: ['5–7 hari', 'Hipogeal'],
    germinationStages: [
      { label: 'Penyerapan air', detail: 'Biji menyerap air melalui ujung pangkalnya lalu membengkak.' },
      { label: 'Radikula muncul', detail: 'Akar pertama menembus kulit biji dan mencengkeram tanah.' },
      { label: 'Tunas tumbuh', detail: 'Koleoptil menembus permukaan tanah dan daun pertama terbuka.' },
    ],
    distributionBody: 'Jagung tumbuh subur di wilayah tropis hingga beriklim sedang di seluruh dunia.',
    climate: 'Tumbuh baik di 18–32°C',
    rainfall: 'Curah hujan sedang–tinggi',
    usesBody: 'Jagung sangat serbaguna untuk pangan manusia, pakan ternak, pati, hingga bioenergi.',
    usesChips: ['Pangan pokok dunia'],
    useLabels: ['Pangan', 'Pakan', 'Pati', 'Biofuel'],
  },
  wheat: {
    commonName: 'Gandum',
    description: [
      'Gandum adalah biji serealia penghasil tepung untuk roti, pasta, dan mi yang memberi makan miliaran orang setiap hari.',
      'Di dalam kulit tipisnya tersimpan endosperma kaya pati dan protein gluten yang menutrisi tunas baru.',
    ],
    facts: [
      { label: 'Tipe', value: 'Monokotil' },
      { label: 'Cadangan makanan', value: 'Endosperma' },
      { label: 'Perkecambahan', value: '4–7 hari' },
      { label: 'Peran', value: 'Serealia utama' },
    ],
    seedTypeBody: 'Gandum adalah biji monokotil dari keluarga Poaceae yang berkerabat dengan padi dan jagung.',
    seedTypeChips: ['Monokotil', 'Poaceae'],
    storageBody: 'Endosperma bertepung menyimpan karbohidrat dan protein pembentuk energi.',
    storageChips: ['Pati & protein'],
    embryoBody: 'Embrio mungil di ujung biji siap tumbuh menjadi batang dan akar.',
    embryoChips: ['Satu kotiledon'],
    embryoParts: ['Plumula (tunas)', 'Skutelum (kotiledon)', 'Radikula (akar)'],
    germinationBody: 'Gandum berkecambah cepat di tanah sejuk dan lembap.',
    germinationChips: ['4–7 hari', 'Hipogeal'],
    germinationStages: [
      { label: 'Penyerapan air', detail: 'Biji menyerap kelembapan tanah dan mengaktifkan enzim.' },
      { label: 'Akar pertama keluar', detail: 'Radikula tumbuh ke bawah untuk menyerap air dan mineral.' },
      { label: 'Daun muda muncul', detail: 'Tunas hijau menembus tanah menuju sinar matahari.' },
    ],
    distributionBody: 'Gandum ditanam luas di wilayah beriklim sedang di seluruh benua.',
    climate: 'Tumbuh baik di 12–25°C',
    rainfall: 'Curah hujan sedang',
    usesBody: 'Gandum diolah menjadi tepung roti, pasta, kue, sereal, dan pakan ternak.',
    usesChips: ['Sumber tepung utama'],
    useLabels: ['Roti & Pangan', 'Pakan', 'Pati', 'Industri'],
  },
  rice: {
    commonName: 'Padi',
    description: [
      'Padi adalah biji pangan pokok lebih dari separuh penduduk dunia, termasuk Indonesia. Sekam luarnya melindungi beras putih yang kaya energi di dalamnya.',
      'Uniknya, kecambah padi dapat tumbuh bahkan di tanah sawah yang tergenang air.',
    ],
    facts: [
      { label: 'Tipe', value: 'Monokotil' },
      { label: 'Cadangan makanan', value: 'Endosperma' },
      { label: 'Perkecambahan', value: '3–6 hari' },
      { label: 'Peran', value: 'Pangan pokok Asia' },
    ],
    seedTypeBody: 'Padi adalah biji monokotil dari keluarga rumput (Poaceae) yang terbungkus sekam pelindung.',
    seedTypeChips: ['Monokotil', 'Poaceae'],
    storageBody: 'Endosperma putih menyimpan pati padat yang menjadi beras sehari-hari.',
    storageChips: ['Pati beras'],
    embryoBody: 'Embrio kecil berada di salah satu sisi pangkal butir padi.',
    embryoChips: ['Satu kotiledon'],
    embryoParts: ['Plumula (tunas)', 'Skutelum (kotiledon)', 'Radikula (akar)'],
    germinationBody: 'Biji padi cepat berkecambah saat direndam air hangat dan tanah lembap.',
    germinationChips: ['3–6 hari', 'Hipogeal'],
    germinationStages: [
      { label: 'Perendaman', detail: 'Air masuk menembus sekam dan membangunkan embrio.' },
      { label: 'Akar & tunas keluar', detail: 'Koleoptil tumbuh cepat mencapai udara di atas air sawah.' },
      { label: 'Bibit hijau', detail: 'Daun pertama membuka dan mulai berfotosintesis.' },
    ],
    distributionBody: 'Padi banyak dibudidayakan di Asia Tenggara, Asia Selatan, dan Asia Timur.',
    climate: 'Tumbuh baik di 20–35°C',
    rainfall: 'Curah hujan tinggi / irigasi',
    usesBody: 'Menjadi nasi, tepung beras, bihun, minyak bekatul, dan berbagai makanan tradisional.',
    usesChips: ['Pangan pokok miliaran orang'],
    useLabels: ['Pangan', 'Pati', 'Minyak', 'Pakan'],
  },
  bean: {
    commonName: 'Kacang Merah',
    description: [
      'Kacang merah adalah biji sayuran polong (dikotil) yang menyimpan makanan langsung di dalam dua belahan kotiledonnya yang tebal.',
      'Saat tumbuh, kedua belahan bijinya terangkat ke atas tanah sambil memberi makan daun pertama.',
    ],
    facts: [
      { label: 'Tipe', value: 'Dikotil' },
      { label: 'Cadangan makanan', value: 'Dua kotiledon' },
      { label: 'Perkecambahan', value: '5–8 hari' },
      { label: 'Peran', value: 'Sayuran kaya protein' },
    ],
    seedTypeBody: 'Kacang merah adalah biji dikotil dari keluarga polong-polongan (Fabaceae).',
    seedTypeChips: ['Dikotil', 'Fabaceae'],
    storageBody: 'Dua kotiledon besar menyimpan protein nabati dan karbohidrat tanpa endosperma tersisa.',
    storageChips: ['Protein & pati'],
    embryoBody: 'Embrio terletak rapi di antara dua keping kotiledon.',
    embryoChips: ['Dua kotiledon'],
    embryoParts: ['Plumula (calon daun)', 'Hipokotil (batang)', 'Radikula (akar)'],
    germinationBody: 'Kacang merah berkecambah secara epigeal dengan mengangkat kotiledon ke atas tanah.',
    germinationChips: ['5–8 hari', 'Epigeal'],
    germinationStages: [
      { label: 'Air masuk lewat hilum', detail: 'Kulit biji melunak dan ukuran biji membesar.' },
      { label: 'Akar utama turun', detail: 'Radikula keluar lebih dulu untuk mencari air.' },
      { label: 'Kotiledon terangkat', detail: 'Batang melengkung menarik kotiledon keluar tanah.' },
    ],
    distributionBody: 'Berasal dari Amerika dan kini tumbuh di kebun serta ladang seluruh dunia.',
    climate: 'Tumbuh baik di 18–28°C',
    rainfall: 'Curah hujan sedang',
    usesBody: 'Sumber protein nabati lezat untuk sup, rendang kacang, salad, dan makanan sehat keluarga.',
    usesChips: ['Sayuran & sumber protein'],
    useLabels: ['Pangan', 'Protein', 'Pakan', 'Kesuburan tanah'],
  },
  sunflower: {
    commonName: 'Bunga Matahari',
    description: [
      'Biji bunga matahari (kuaci) memiliki kulit belang hitam-putih yang melindungi inti biji kaya minyak nabati dan vitamin E.',
      'Satu kepala bunga matahari besar bisa menghasilkan lebih dari seribu biji tersusun dalam pola spiral yang indah.',
    ],
    facts: [
      { label: 'Tipe', value: 'Dikotil' },
      { label: 'Cadangan makanan', value: 'Kotiledon berminyak' },
      { label: 'Perkecambahan', value: '6–10 hari' },
      { label: 'Peran', value: 'Biji minyak & camilan' },
    ],
    seedTypeBody: 'Bunga matahari adalah tumbuhan dikotil dari keluarga Asteraceae.',
    seedTypeChips: ['Dikotil', 'Asteraceae'],
    storageBody: 'Dua kotiledonnya menyimpan cadangan lemak/minyak berenergi tinggi.',
    storageChips: ['Minyak nabati'],
    embryoBody: 'Inti biji yang kita makan sebenarnya adalah seluruh embrio bunga matahari.',
    embryoChips: ['Dua kotiledon'],
    embryoParts: ['Kotiledon berminyak', 'Plumula (tunas)', 'Radikula (akar)'],
    germinationBody: 'Kecambah bunga matahari mendorong kulit belangnya terlepas saat daun membuka.',
    germinationChips: ['6–10 hari', 'Epigeal'],
    germinationStages: [
      { label: 'Kulit terbelah', detail: 'Air membuat inti biji mengembang dan membelah kulit.' },
      { label: 'Akar menancap', detail: 'Radikula tumbuh kuat ke dalam tanah.' },
      { label: 'Kotiledon hijau', detail: 'Dua daun lembaga terbuka menghadap cahaya matahari.' },
    ],
    distributionBody: 'Tumbuh luas di padang cerah di Eropa, Amerika, Asia, dan Afrika.',
    climate: 'Suka sinar matahari penuh (18–30°C)',
    rainfall: 'Tahan kering / sedang',
    usesBody: 'Dimanfaatkan untuk minyak goreng sehat, camilan kuaci, pakan burung, dan tanaman hias.',
    usesChips: ['Minyak sehat & camilan'],
    useLabels: ['Minyak', 'Pangan', 'Pakan', 'Industri'],
  },
  pea: {
    commonName: 'Kacang Kapri / Polong',
    description: [
      'Kacang polong adalah sayuran biji bulat berwarna hijau manis yang tumbuh berjajar rapi di dalam polongnya.',
      'Kacang polong sangat terkenal dalam sains karena membantu Gregor Mendel menemukan hukum pewarisan sifat!',
    ],
    facts: [
      { label: 'Tipe', value: 'Dikotil' },
      { label: 'Cadangan makanan', value: 'Dua kotiledon' },
      { label: 'Perkecambahan', value: '6–10 hari' },
      { label: 'Peran', value: 'Sayuran hijau manis' },
    ],
    seedTypeBody: 'Kacang polong adalah sayuran polong dikotil dari keluarga Fabaceae.',
    seedTypeChips: ['Dikotil', 'Fabaceae'],
    storageBody: 'Dua kotiledon bulatnya menyimpan pati dan protein nabati yang bergizi.',
    storageChips: ['Protein & pati'],
    embryoBody: 'Saat berkecambah, kotiledon kacang polong tetap tinggal aman di bawah tanah.',
    embryoChips: ['Dua kotiledon'],
    embryoParts: ['Plumula (tunas)', 'Epikotil', 'Radikula (akar)'],
    germinationBody: 'Kacang polong menyukai udara sejuk dan berkecambah secara hipogeal.',
    germinationChips: ['6–10 hari', 'Hipogeal'],
    germinationStages: [
      { label: 'Biji mengembang', detail: 'Biji keriput atau halus menyerap air hingga bulat penuh.' },
      { label: 'Akar tumbuh dulu', detail: 'Radikula turun menambatkan tanaman muda.' },
      { label: 'Tunas naik', detail: 'Batang muda naik ke permukaan sambil meninggalkan kotiledon di tanah.' },
    ],
    distributionBody: 'Tumbuh subur di daerah sejuk dan dataran tinggi di seluruh dunia.',
    climate: 'Tumbuh baik di 10–20°C',
    rainfall: 'Curah hujan sedang',
    usesBody: 'Sayuran sehat untuk sup, tumisan, nasi goreng, dan sumber protein tumbuhan.',
    usesChips: ['Sayuran bergizi tinggi'],
    useLabels: ['Sayuran', 'Protein', 'Pakan', 'Kesuburan tanah'],
  },
  soybean: {
    commonName: 'Kedelai',
    description: [
      'Kedelai adalah biji kacang ajaib kaya protein yang menjadi bahan utama tempe, tahu, kecap, dan susu kedelai!',
      'Akar tanaman kedelai juga bekerja sama dengan bakteri baik untuk menyuburkan tanah secara alami.',
    ],
    facts: [
      { label: 'Tipe', value: 'Dikotil' },
      { label: 'Cadangan makanan', value: 'Protein & minyak' },
      { label: 'Perkecambahan', value: '4–7 hari' },
      { label: 'Peran', value: 'Bahan tempe & tahu' },
    ],
    seedTypeBody: 'Kedelai adalah biji dikotil dari keluarga Fabaceae yang kaya protein nabati.',
    seedTypeChips: ['Dikotil', 'Fabaceae'],
    storageBody: 'Kedua kotiledonnya mengandung sekitar 40% protein dan 20% minyak nabati.',
    storageChips: ['Protein tinggi', 'Minyak'],
    embryoBody: 'Embrio kedelai terdiri dari dua kotiledon padat dan sumbu akar-tunas.',
    embryoChips: ['Dua kotiledon'],
    embryoParts: ['Kotiledon', 'Plumula (tunas)', 'Radikula (akar)'],
    germinationBody: 'Biji kedelai cepat berkecambah di tanah hangat dan lembap.',
    germinationChips: ['4–7 hari', 'Epigeal'],
    germinationStages: [
      { label: 'Menyerap air', detail: 'Biji kedelai menggembung hingga dua kali ukuran keringnya.' },
      { label: 'Radikula keluar', detail: 'Akar muda tumbuh cepat mencari kelembapan tanah.' },
      { label: 'Kotiledon terbuka', detail: 'Kotiledon terangkat ke cahaya dan berubah kehijauan.' },
    ],
    distributionBody: 'Berasal dari Asia Timur dan kini dibudidayakan luas di Asia dan Amerika.',
    climate: 'Tumbuh baik di 20–30°C',
    rainfall: 'Curah hujan sedang',
    usesBody: 'Bahan utama tempe, tahu, kecap, edamame, susu kedelai, minyak, dan pakan.',
    usesChips: ['Superfood protein nabati'],
    useLabels: ['Tempe & Tahu', 'Protein', 'Minyak', 'Pakan'],
  },
  cotton: {
    commonName: 'Kapas',
    description: [
      'Biji kapas diselimuti serat lembut berwarna putih yang dipintal menjadi kain katun untuk baju yang kita pakai setiap hari!',
      'Di balik serat lembutnya, inti biji kapas juga kaya minyak nabati dan protein.',
    ],
    facts: [
      { label: 'Tipe', value: 'Dikotil' },
      { label: 'Cadangan makanan', value: 'Kotiledon terlipat' },
      { label: 'Perkecambahan', value: '5–10 hari' },
      { label: 'Peran', value: 'Serat kain katun' },
    ],
    seedTypeBody: 'Kapas adalah tumbuhan dikotil dari keluarga Malvaceae yang bijinya berserat putih.',
    seedTypeChips: ['Dikotil', 'Malvaceae'],
    storageBody: 'Dua kotiledon tipis yang terlipat rapat menyimpan minyak dan protein.',
    storageChips: ['Minyak & protein'],
    embryoBody: 'Serat kapas tumbuh dari sel kulit biji untuk membantu biji terbawa angin.',
    embryoChips: ['Serat selulosa murni'],
    embryoParts: ['Kotiledon terlipat', 'Plumula (tunas)', 'Radikula (akar)'],
    germinationBody: 'Biji kapas membutuhkan tanah hangat untuk membuka kotiledonnya yang terlipat.',
    germinationChips: ['5–10 hari', 'Epigeal'],
    germinationStages: [
      { label: 'Penyerapan air', detail: 'Kulit biji yang keras melunak oleh air hangat.' },
      { label: 'Akar tunggang turun', detail: 'Radikula tumbuh dalam untuk menopang tanaman.' },
      { label: 'Daun lembaga membentang', detail: 'Kotiledon terlipat terbuka lebar menangkap sinar matahari.' },
    ],
    distributionBody: 'Tumbuh di wilayah hangat dan cerah di Asia, Amerika, dan Afrika.',
    climate: 'Butuh cuaca hangat (22–35°C)',
    rainfall: 'Curah hujan sedang / irigasi',
    usesBody: 'Seratnya menjadi bahan pakaian katun, handuk, dan perban medis; bijinya menghasilkan minyak.',
    usesChips: ['Serat tekstil alami dunia'],
    useLabels: ['Serat Kain', 'Minyak', 'Pakan', 'Industri'],
  },
};

/** Returns a localized Indonesian view of a Seed when locale is `id`. */
export function localizeSeed(seed: Seed, localeCode: string): Seed {
  if (localeCode !== 'id') return seed;
  const ov = OVERLAYS[seed.id];
  if (!ov) return seed;

  return {
    ...seed,
    commonName: ov.commonName,
    description: ov.description,
    facts: seed.facts.map((fact, idx) => ({
      ...fact,
      label: ov.facts[idx]?.label ?? fact.label,
      value: ov.facts[idx]?.value ?? fact.value,
    })),
    seedType: {
      ...seed.seedType,
      body: ov.seedTypeBody,
      chips: ov.seedTypeChips,
    },
    storageTissue: {
      ...seed.storageTissue,
      body: ov.storageBody,
      chips: ov.storageChips,
    },
    embryoParts: {
      ...seed.embryoParts,
      body: ov.embryoBody,
      chips: ov.embryoChips,
      parts: ov.embryoParts,
    },
    germination: {
      ...seed.germination,
      body: ov.germinationBody,
      chips: ov.germinationChips,
      stages: ov.germinationStages,
    },
    distribution: {
      ...seed.distribution,
      body: ov.distributionBody,
      climate: ov.climate,
      rainfall: ov.rainfall,
    },
    uses: {
      ...seed.uses,
      body: ov.usesBody,
      chips: ov.usesChips,
      categories: seed.uses.categories.map((cat, idx) => ({
        ...cat,
        label: ov.useLabels[idx] ?? cat.label,
      })),
    },
  };
}
