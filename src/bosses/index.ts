import { bigBike, soundTruck } from '../art/trucks';
import { angkot, mobil } from '../art/sprites';
import type { Violation } from '../core/types';

/** Bos muncul di level 5, 10, 15, dan seterusnya. Semuanya tokoh rekaan. */
const common = { behavior: 'straight', weight: 0, punishment: 'launch', kind: 'bos', points: 2500 } as const;

export const juraganKnalpot: Violation = {
  ...common, id: 'juraganKnalpot', name: 'Juragan Knalpot', hint: 'Knalpotnya tujuh, sekampung nggak bisa tidur.', smoke: 'knalpot', speed: 1.25,
  sprites: [bigBike({ body: '#c01b1b', vest: '#8a1111', helmet: '#2a2233', beard: '#2a2233', crown: true })],
  quips: ['Knalpot saya tujuh, kurang satu!', 'Berisik itu bukti cinta!', 'Tetangga? Biar bangun semua!', 'Ini suara duit, Pak!', 'Sandalmu nggak kedengeran!'],
  boss: {
    hp: 40, every: 4.2, talk: 2.4, summon: 3, arrive: 'BRONG! Minggir, juragan lewat!', call: 'Anak-anak, geber semua!', flee: 'Kabur dulu, bensin habis!',
    news: 'Juragan Knalpot tumbang, warga akhirnya tidur siang',
  },
};

export const nyonyaParkir: Violation = {
  ...common, id: 'nyonyaParkir', name: 'Nyonya Parkir', hint: 'Jalan umum dianggap garasi sendiri.', speed: 0.85,
  sprites: [mobil('#ff7ab8', '#c23a7a')],
  quips: ['Cuma sebentar, dua jam!', 'Jalan ini punya suami saya!', 'Lecet sedikit, ganti baru!', 'Saya kan pakai lampu hazard!', 'Tolong jagain belanjaan saya!'],
  boss: {
    hp: 44, every: 3.6, talk: 3, summon: 3, arrive: 'Permisi, saya mau parkir di tengah!', call: 'Jeng, sini, masih muat!', flee: 'Diskonnya keburu habis!',
    news: 'Nyonya Parkir tumbang, jalan umum kembali jadi jalan',
  },
};

export const sultanHoreg: Violation = {
  ...common, id: 'sultanHoreg', name: 'Sultan Horeg', hint: 'Speakernya lebih tinggi dari rumah. Kaca pada retak.', loud: true, speed: 0.8,
  sprites: [soundTruck('#7b3fa0', '#ffb92e')],
  quips: ['Cek satu, dua, retak!', 'Genteng copot tanggung sendiri!', 'Kurang keras? Tambah!', 'Ini hiburan rakyat!', 'Jantungmu ikut goyang, kan?'],
  boss: {
    hp: 50, every: 4, talk: 2.6, summon: 4, arrive: 'Cek, cek! Satu kampung siap?!', call: 'Rombongan, merapat ke speaker!', flee: 'Gensetnya mati! Mundur!',
    news: 'Sultan Horeg tumbang, genteng warga batal turun',
  },
};

export const rajaKlakson: Violation = {
  ...common, id: 'rajaKlakson', name: 'Raja Klakson', hint: 'Lampu hijau baru sedetik, klaksonnya sudah semenit.', speed: 1.4,
  sprites: [angkot('#ffcf33')],
  quips: ['TIIIN! Kasih jalan!', 'Rem itu buat yang ragu!', 'Kejar setoran, kejar takdir!', 'Klakson dulu, mikir belakangan!', 'Halte? Nggak kenal!'],
  boss: {
    hp: 50, every: 4.4, talk: 2.2, summon: 4, arrive: 'TIN TIN TIIIN! Raja jalanan datang!', call: 'Semua klakson, bunyikan!', flee: 'Penumpang nunggu! Cabut!',
    news: 'Raja Klakson tumbang, telinga kota berhenti berdenging',
  },
};
