import { bigBike } from '../art/trucks';
import type { Violation } from '../core/types';

/** Klubnya karangan. Jangan pakai nama, logo, atau warna klub asli. */
export const moge: Violation = {
  id: 'moge', name: 'Rombongan moge', hint: 'Iring-iringan motor gede, minta semua minggir.',
  points: 120, behavior: 'straight', weight: 0, punishment: 'launch', kind: 'moge', gang: 'member', escapeChaos: 4,
  sprites: [bigBike({ body: '#2a2233', vest: '#6b4a35', helmet: '#4a4458' }), bigBike({ body: '#c01b1b', vest: '#2a2233', helmet: '#e8e3f0' }), bigBike({ body: '#1746a2', vest: '#4b3a55', helmet: '#2a2233', beard: '#8f87a3' })],
  quips: ['Buka jalan, buka jalan!', 'Kami lagi touring!', 'Cicilanku masih lama!', 'Rapatkan barisan!', 'Ketua, aku kena!'],
};

export const mogeBoss: Violation = {
  id: 'mogeBoss', name: 'Ketua rombongan', hint: 'Dijaga anak buahnya. Habisin mereka dulu!',
  points: 500, behavior: 'straight', weight: 0, punishment: 'launch', kind: 'moge', gang: 'boss', escapeChaos: 10,
  sprites: [bigBike({ body: '#ffb92e', vest: '#2a2233', helmet: '#c01b1b', beard: '#fffdf5', crown: true })],
  quips: ['Kamu tahu klub saya?!', 'Anak buahku mana?!', 'Ini motor seharga rumah!', 'Bubar! Bubar!'],
};
