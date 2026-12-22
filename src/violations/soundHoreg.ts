import { soundTruck } from '../art/trucks';
import type { Violation } from '../core/types';

export const soundHoreg: Violation = {
  id: 'soundHoreg', name: 'Sound horeg', hint: 'Speaker segede rumah. Selama dia lewat, kaca satu kampung geter.',
  points: 260, behavior: 'straight', weight: 1, punishment: 'launch', kind: 'horeg', speed: 0.6, loud: true, drip: 1.4,
  sprites: [soundTruck('#e4312b', '#ffcf33'), soundTruck('#7b3fa0', '#7df3ff')],
  quips: ['HAH? NGGAK DENGER!', 'Baru tes sound, Bang!', 'Genteng siapa tuh?!', 'Ini volume pelan, lho!'],
};
