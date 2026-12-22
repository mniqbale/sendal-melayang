/** Kekuatan kombo Pak Soleh. Tiap setelan rahasia punya satu, dipakai lewat tombol Kombo (terpisah dari ulti emak-emak). */
export interface Ulti {
  id: 'gajah' | 'baliho' | 'ronda' | 'soang' | 'pijat';
  name: string;
  /** sweep: menyapu dari kiri ke kanan. smash: semua kena bareng. */
  mode: 'sweep' | 'smash';
  /** Lama adegan, dan kapan mulai kena (0 sampai 1). */
  seconds: number;
  hitAt: number;
  /** Kota Kacau turun segini. */
  calm: number;
  /** Pengali poin dan koin per pelanggar. */
  score: number;
  coins: number;
  /** Detik lalu lintas melambat setelahnya. */
  slow: number;
  /** Bagian meteran Kombo yang langsung terisi lagi setelah dipakai (0 sampai 1). */
  refund: number;
  text: string;
  opening: string;
  quips: readonly string[];
  ending: string;
}

export const ULTIS: Record<Ulti['id'], Ulti> = {
  gajah: {
    id: 'gajah', name: 'GAJAHNYA BANGUN!', mode: 'sweep', seconds: 4.4, hitAt: 0.34, calm: 60, score: 2, coins: 2, slow: 0, refund: 0,
    text: 'Gajah di sarung bangun dan guling-guling. Kota Kacau turun 60.',
    opening: 'Siapa yang berisik...', quips: ['ITU GAJAH?!', 'Kok keluar dari sarung?!', 'Gepeng, Bang!', 'Empuk juga...'], ending: 'Gajahnya tidur lagi. Jangan berisik.',
  },
  baliho: {
    id: 'baliho', name: 'BALIHO SERIBU JANJI!', mode: 'smash', seconds: 4.2, hitAt: 0.42, calm: 35, score: 2, coins: 6, slow: 0, refund: 0,
    text: 'Baliho raksasa jatuh dari langit. 6 koin per pelanggar.',
    opening: 'Mohon doa dan dukungannya!', quips: ['Ketiban janji!', 'Siapa yang masang?!', 'Saya pilih tertib aja!', 'Izinnya mana?!'], ending: 'Syarat dan ketentuan berlaku.',
  },
  ronda: {
    id: 'ronda', name: 'JAM TIGA PAGI!', mode: 'sweep', seconds: 4.8, hitAt: 0.4, calm: 40, score: 2, coins: 2, slow: 8, refund: 0,
    text: 'Bapak-bapak ronda keluar semua. Sesudahnya jalanan melambat 8 detik.',
    opening: 'TOK! TOK! TOK!', quips: ['Ampun, Pak RT!', 'Saya cuma lewat!', 'Kok tiba-tiba malam?!', 'Iya, saya pulang!'], ending: 'Aman. Lanjut gaple.',
  },
  soang: {
    id: 'soang', name: 'PASUKAN SOANG!', mode: 'sweep', seconds: 4.4, hitAt: 0.36, calm: 35, score: 5, coins: 2, slow: 0, refund: 0,
    text: 'Serbuan soang satu kampung. Poinnya 5 kali lipat.',
    opening: 'Honk?', quips: ['JANGAN SOANG!', 'Celanaku digigit!', 'Mending ditilang!', 'Tolong, dia ngejar!'], ending: 'Soangnya minta dibayar pakai dedak.',
  },
  pijat: {
    id: 'pijat', name: 'KRETEK MASSAL!', mode: 'smash', seconds: 4.6, hitAt: 0.68, calm: 45, score: 2, coins: 2, slow: 0, refund: 0.5,
    text: 'Satu kota dipijat sekaligus. Tombol Kombo langsung terisi separuh lagi.',
    opening: 'Tahan, ya. Agak sakit dikit.', quips: ['ADUH! Eh, enak...', 'Pinggangku sembuh!', 'Kiri dikit, Bang!', 'Langsung pengin tertib!'], ending: 'Sudah lemas semua. Minum air putih, ya.',
  },
};
