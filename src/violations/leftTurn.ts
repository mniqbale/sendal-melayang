import { SAMPLE_CAR } from '../art/sprites';
import type { Violation } from '../core/types';

/** Dasar: UU 22/2009 Pasal 112 ayat (3). Belok kiri saat lampu hijau tetap sah. */
export const leftTurn: Violation = {
  id: 'leftTurn', name: 'Belok kiri langsung', hint: 'Belok kiri waktu lampunya masih merah.',
  points: 140, behavior: 'turnLeft', weight: 3, punishment: 'launch', kinds: ['mobil', 'angkot'], sprites: [], card: SAMPLE_CAR,
  quips: ['Kiri kan boleh!', 'Dari dulu juga gitu!', 'Lho, ada lampunya?', 'Kiri jalan terus!'],
};
