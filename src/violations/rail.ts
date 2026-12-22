import { INK, SAMPLE_CAR, motor } from '../art/sprites';
import type { Violation } from '../core/types';

export const gateRunner: Violation = {
  id: 'gateRunner', name: 'Penerobos palang', hint: 'Palang sudah turun, dia tetap jalan.',
  points: 180, behavior: 'runRed', weight: 4, punishment: 'launch', kinds: ['mobil', 'angkot'], sprites: [],
  card: motor({ body: '#e4312b', shirt: '#5f7fd1', helmet: '#fffdf5', extra: `<path d="M98 4 V112" stroke="${INK}" stroke-width="11"/><path d="M98 6 V110" stroke="#fffdf5" stroke-width="6"/><path d="M98 6 V110" stroke="#e4312b" stroke-width="6" stroke-dasharray="14 14"/>` }),
  quips: ['Keretanya masih jauh!', 'Masih keburu!', 'Nanggung, Pak!', 'Cuma satu kereta!'],
};

export const trackStopper: Violation = {
  id: 'trackStopper', name: 'Berhenti di atas rel', hint: 'Mobilnya nongkrong persis di rel kereta.',
  points: 200, behavior: 'stopOnTrack', weight: 3, punishment: 'launch', kinds: ['mobil', 'angkot'], sprites: [], card: SAMPLE_CAR,
  quips: ['Depannya tadi gerak!', 'Kok mesinnya mati?!', 'Relnya di mana, sih?', 'Mundur, mundur!'],
};
