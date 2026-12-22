import type { Combo } from './types';
import { ULTIS } from './ultis';

/** Semua barang di needs harus dari slot yang berbeda. */
export const COMBOS: readonly Combo[] = [
  { id: 'rapi-jali', name: 'Rapi Jali', clue: 'Bersih dari kaki, rebahan di tengah, wibawa di atas.', needs: ['wudu', 'gajah', 'peci'], effect: { pardon: 1 }, text: '1 salah tampol dimaafkan tiap level', ulti: ULTIS.gajah },
  { id: 'caleg-dadakan', name: 'Caleg Dadakan', clue: 'Kemeja gratisan, batik kondangan, dan kumis buat baliho.', needs: ['partai', 'batik', 'baplang'], effect: { coins: 1.3 }, text: 'Koin naik 30%', ulti: ULTIS.baliho },
  { id: 'ronda-malam', name: 'Ronda Malam', clue: 'Baju gelap, tahan angin, licin kayak lele.', needs: ['kutang', 'antiangin', 'lele'], effect: { cooldown: 0.8 }, text: 'Tampolan 20% lebih cepat', ulti: ULTIS.ronda },
  { id: 'sultan-kampung', name: 'Sultan Kampung', clue: 'Sutra, batik, dan feeling tajam.', needs: ['soang', 'batik', 'blangkon'], effect: { gold: 0.2 }, text: 'Anomali emas jauh lebih sering', ulti: ULTIS.soang },
  { id: 'pijat-sekampung', name: 'Pijat Sekampung', clue: 'Bintilnya pas, dan satu RT ikut antre.', needs: ['terapi', 'gajah', 'arisan'], effect: { comboCalm: 2 }, text: 'Tiap 5 beruntun, Kota Kacau turun 2 lagi', ulti: ULTIS.pijat },
];
