/** Isi lapak Pak Soleh. Panduan menambah barang: docs/MENAMBAH-BARANG.md */
import type { Item } from './types';

export const ITEMS: readonly Item[] = [
  // ---------- sandal ----------
  { id: 'jepit', slot: 'sandal', name: 'Sandal jepit', blurb: 'Andalan dari dulu. Talinya pernah putus dua kali.', price: 0, effects: [], text: [] },
  {
    id: 'wudu', slot: 'sandal', name: 'Sendal wudu', blurb: 'Adem di kaki, adem di hati.', price: 150,
    effects: [{ wrong: 0.75 }, { wrong: 0.6 }, { wrong: 0.45 }],
    text: ['Salah tampol 25% lebih ringan', 'Salah tampol 40% lebih ringan', 'Salah tampol 55% lebih ringan'],
    look: { slipper: { edge: '#0f5a2a', sole: '#2f9e4f', strap: '#156b33' } },
  },
  {
    id: 'kroak', slot: 'sandal', name: 'Sendal Kroak', blurb: 'Bolong-bolong, jadi anginnya lewat.', price: 200,
    effects: [{ cooldown: 0.75, score: 0.85 }, { cooldown: 0.6, score: 0.9 }, { cooldown: 0.45, score: 0.95 }],
    text: ['Tampolan 25% lebih cepat, skor turun 15%', 'Tampolan 40% lebih cepat, skor turun 10%', 'Tampolan 55% lebih cepat, skor turun 5%'],
    look: { slipper: { edge: '#4f4233', sole: '#a08d74', strap: '#6d5c48', kind: 'kroak' } },
  },
  {
    id: 'terapi', slot: 'sandal', name: 'Sendal terapi', blurb: 'Yang kena langsung lancar peredaran darahnya.', price: 250,
    effects: [{ comboCalm: 2 }, { comboCalm: 3 }, { comboCalm: 4 }],
    text: ['Tiap 5 beruntun, Kota Kacau turun 2', 'Tiap 5 beruntun, Kota Kacau turun 3', 'Tiap 5 beruntun, Kota Kacau turun 4'],
    look: { slipper: { edge: '#3a3a44', sole: '#b3a4e6', strap: '#4b4b57', kind: 'bintil' } },
  },
  {
    id: 'refleksi', slot: 'sandal', name: 'Sendal refleksi', blurb: 'Batunya asli dari kali. Beratnya juga.', price: 350,
    effects: [{ reach: 1, cooldown: 1.8 }, { reach: 1, cooldown: 1.3 }, { reach: 2, cooldown: 1.3 }],
    text: ['1 pelanggar di dekatnya ikut kena, tapi ayunannya lambat', 'Sama, dan ayunannya lebih enteng', '2 pelanggar di dekatnya ikut kena'],
    look: { slipper: { edge: '#6b3416', sole: '#a9a7a4', strap: '#9a5228', kind: 'batu' } },
  },
  {
    id: 'musala', slot: 'sandal', name: 'Sendal musala', blurb: 'Masuk pakai yang mana, pulang dapat yang mana.', price: 300, effects: [{}, {}, {}],
    text: ['Ketuker tiap level, efeknya acak', 'Ketuker tiap level, efeknya lebih kuat', 'Ketuker tiap level, efeknya paling kuat'],
    look: { slipper: { edge: '#0f5a2a', sole: '#1f8a3f', strap: '#f2d24a', kind: 'cap' } },
    swap: (t) => [
      { note: 'Ketuker sandal Pak RT: skor naik!', effect: { score: 1 + 0.25 * t } },
      { note: 'Ketuker sandal bendahara: koin naik!', effect: { coins: 1 + 0.3 * t } },
      { note: 'Ketuker sandal anak kos: lebih gesit!', effect: { cooldown: 1 - 0.18 * t } },
      { note: 'Ketuker sandal satpam: cepat emosi!', effect: { rage: 1 + 0.2 * t } },
      { note: 'Dua-duanya kiri: lambat, tapi dimaafkan.', effect: { cooldown: 1.3, pardon: t } },
    ],
  },
  {
    id: 'emas', slot: 'sandal', name: 'Sendal emas warisan', blurb: 'Peninggalan kakek. Aslinya buat pajangan.', price: 1500,
    effects: [{ score: 1.25, coins: 1.15 }, { score: 1.4, coins: 1.25 }, { score: 1.6, coins: 1.4 }],
    text: ['Skor naik 25%, koin naik 15%', 'Skor naik 40%, koin naik 25%', 'Skor naik 60%, koin naik 40%'],
    look: { slipper: { edge: '#8a5a00', sole: '#ffd23f', strap: '#d98a00' } },
  },
  // ---------- sarung ----------
  { id: 'kotak', slot: 'sarung', name: 'Sarung kotak', blurb: 'Multifungsi: selimut, ayunan, jubah.', price: 0, effects: [], text: [] },
  {
    id: 'gajah', slot: 'sarung', name: 'Sarung Gajah Rebahan', blurb: 'Saking nyamannya, gajahnya nggak bangun-bangun.', price: 150,
    effects: [{ levelCalm: 5 }, { levelCalm: 9 }, { levelCalm: 14 }],
    text: ['Selesai level, Kota Kacau turun 5 lagi', 'Selesai level, Kota Kacau turun 9 lagi', 'Selesai level, Kota Kacau turun 14 lagi'],
    look: { sarong: { base: '#1f4fc0', line: '#f4f7ff', extra: '#ffd23f', kind: 'gajah' } },
  },
  {
    id: 'batik', slot: 'sarung', name: 'Sarung batik mendung', blurb: 'Dipakai kondangan, dipakai nampol.', price: 200,
    effects: [{ score: 1.1 }, { score: 1.2 }, { score: 1.35 }],
    text: ['Skor naik 10%', 'Skor naik 20%', 'Skor naik 35%'],
    look: { sarong: { base: '#4d2a12', line: '#d9962f', extra: '#a9c3e6', kind: 'batik' } },
  },
  {
    id: 'antiangin', slot: 'sarung', name: 'Sarung anti-angin', blurb: 'Diikat dobel, dijamin nggak melorot.', price: 250,
    effects: [{ comboSave: 1 }, { comboSave: 2 }, { comboSave: 3 }],
    text: ['Tampolan beruntun selamat 1 kali per level', 'Tampolan beruntun selamat 2 kali per level', 'Tampolan beruntun selamat 3 kali per level'],
    look: { sarong: { base: '#7d4b25', line: '#ecd2a0', kind: 'kotak' } },
  },
  {
    id: 'songket', slot: 'sarung', name: 'Sarung songket mantu', blurb: 'Dibeli buat hajatan. Hajatannya masih lama.', price: 1200,
    effects: [{ levelCalm: 8, score: 1.1 }, { levelCalm: 13, score: 1.18 }, { levelCalm: 18, score: 1.28 }],
    text: ['Selesai level, Kota Kacau turun 8 lagi, skor naik 10%', 'Selesai level, Kota Kacau turun 13 lagi, skor naik 18%', 'Selesai level, Kota Kacau turun 18 lagi, skor naik 28%'],
    look: { sarong: { base: '#7a1230', line: '#ffcf3f', extra: '#ffe9a0', kind: 'songket' } },
  },
  // ---------- baju (slot kaos) ----------
  { id: 'singlet', slot: 'kaos', name: 'Kemeja putih', blurb: 'Putihnya sudah agak kuning, tapi masih setia.', price: 0, effects: [], text: [] },
  {
    id: 'kutang', slot: 'kaos', name: 'Kemeja item', blurb: 'Lebih langsing, kata yang jual.', price: 120,
    effects: [{ miss: 0.7 }, { miss: 0.45 }, { miss: 0.25 }],
    text: ['Meleset? Siap lagi 30% lebih cepat', 'Meleset? Siap lagi 55% lebih cepat', 'Meleset? Siap lagi 75% lebih cepat'],
    look: { shirt: { a: '#3d3650', b: '#4a4458' } },
  },
  {
    id: 'partai', slot: 'kaos', name: 'Kemeja Partai Sendal Jepit', blurb: 'Dapat gratis, dijual lagi. Partainya juga karangan.', price: 200,
    effects: [{ rage: 1.2, wrong: 1.2 }, { rage: 1.35, wrong: 1.2 }, { rage: 1.5, wrong: 1.2 }],
    text: ['Emosi 20% lebih cepat penuh, salah tampol 20% lebih berat', 'Emosi 35% lebih cepat penuh, salah tampol 20% lebih berat', 'Emosi 50% lebih cepat penuh, salah tampol 20% lebih berat'],
    look: { shirt: { a: '#f7f5ff', b: '#ffcf1f', kind: 'partai' } },
  },
  {
    id: 'soang', slot: 'kaos', name: 'Kemeja sutra Cap Soang', blurb: 'Halus di kulit, galak di jalan.', price: 250,
    effects: [{ coins: 1.2 }, { coins: 1.35 }, { coins: 1.5 }],
    text: ['Koin naik 20%', 'Koin naik 35%', 'Koin naik 50%'],
    look: { shirt: { a: '#9a2145', b: '#e8a040', kind: 'soang' } },
  },
  {
    id: 'pantai', slot: 'kaos', name: 'Kemeja pantai pensiun', blurb: 'Belum pensiun, tapi bajunya sudah siap.', price: 900,
    effects: [{ rage: 1.25, coins: 1.1 }, { rage: 1.4, coins: 1.2 }, { rage: 1.55, coins: 1.3 }],
    text: ['Emosi 25% lebih cepat penuh, koin naik 10%', 'Emosi 40% lebih cepat penuh, koin naik 20%', 'Emosi 55% lebih cepat penuh, koin naik 30%'],
    look: { shirt: { a: '#1fa7b8', b: '#ff5f7a', kind: 'pantai' } },
  },
  // ---------- kepala ----------
  { id: 'gondrong', slot: 'kepala', name: 'Rambut gondrong', blurb: 'Terakhir potong waktu hajatan tetangga.', price: 0, effects: [], text: [] },
  {
    id: 'peci', slot: 'kepala', name: 'Peci hitam kebangsaan', blurb: 'Dipakai miring sedikit, wibawa naik banyak.', price: 200,
    effects: [{ escaped: 0.92 }, { escaped: 0.85 }, { escaped: 0.78 }],
    text: ['Pelanggar lolos 8% lebih ringan', 'Pelanggar lolos 15% lebih ringan', 'Pelanggar lolos 22% lebih ringan'],
    look: { hat: 'peci' },
  },
  {
    id: 'blangkon', slot: 'kepala', name: 'Blangkon', blurb: 'Feeling-nya jadi tajam, rezekinya jadi dekat.', price: 250,
    effects: [{ gold: 0.12 }, { gold: 0.2 }, { gold: 0.3 }],
    text: ['Anomali emas lebih sering muncul', 'Anomali emas makin sering muncul', 'Anomali emas paling sering muncul'],
    look: { hat: 'blangkon' },
  },
  // ---------- kumis ----------
  { id: 'kumis', slot: 'kumis', name: 'Kumis bawaan', blurb: 'Tumbuh sendiri, nggak pernah dipupuk.', price: 0, effects: [], text: [] },
  {
    id: 'lele', slot: 'kumis', name: 'Kumis lele', blurb: 'Tipis, licin, susah ditebak.', price: 150,
    effects: [{ headStart: 8 }, { headStart: 14 }, { headStart: 20 }],
    text: ['Mulai tiap level, emosi +8', 'Mulai tiap level, emosi +14', 'Mulai tiap level, emosi +20'],
    look: { beard: 'lele' },
  },
  {
    id: 'baplang', slot: 'kumis', name: 'Kumis baplang', blurb: 'Belum nampol, orangnya sudah minta maaf.', price: 300,
    effects: [{ scare: 0.05 }, { scare: 0.08 }, { scare: 0.12 }],
    text: ['5% pelanggar minggir sendiri', '8% pelanggar minggir sendiri', '12% pelanggar minggir sendiri'],
    look: { beard: 'baplang' },
  },
  // ---------- bala bantuan (ulti) ----------
  { id: 'emak', slot: 'bala', name: 'Emak bermotor', blurb: 'Sein kiri, belok kanan, semua bubar.', price: 0, effects: [], text: [] },
  {
    id: 'panci', slot: 'bala', name: 'Emak bawa panci', blurb: 'Pancinya hadiah arisan, kerasnya bukan main.', price: 200,
    effects: [{ emakScore: 2 }, { emakScore: 3 }, { emakScore: 4 }],
    text: ['Poin sapuan emak-emak jadi 2 kali', 'Poin sapuan emak-emak jadi 3 kali', 'Poin sapuan emak-emak jadi 4 kali'],
    look: { emak: 'panci' },
  },
  {
    id: 'arisan', slot: 'bala', name: 'Emak satu RT', blurb: 'Dipanggil satu, datang semua.', price: 350,
    effects: [{ emakCalm: 8 }, { emakCalm: 14 }, { emakCalm: 20 }],
    text: ['Panggil emak-emak, Kota Kacau turun 8 lagi', 'Panggil emak-emak, Kota Kacau turun 14 lagi', 'Panggil emak-emak, Kota Kacau turun 20 lagi'],
    look: { emak: 'arisan' },
  },
];
