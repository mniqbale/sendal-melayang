import { SAMPLE_CAR } from '../art/sprites';
import type { Violation } from '../core/types';

export const zebra: Violation = {
  id: 'zebra', name: 'Penyerobot zebra cross', hint: 'Lampu merah, berhentinya di zebra cross.',
  points: 120, behavior: 'stopOnZebra', weight: 3, punishment: 'launch', kinds: ['mobil', 'angkot'], sprites: [], card: SAMPLE_CAR,
  quips: ['Cuma lewat dikit!', 'Rodanya doang, Pak!', 'Kirain garis parkir!', 'Remnya telat!'],
};
