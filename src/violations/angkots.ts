import { INK, angkot } from '../art/sprites';
import type { Violation } from '../core/types';

const hand = `<path d="M62 44 Q40 34 34 14" stroke="${INK}" stroke-width="13" fill="none"/><path d="M62 44 Q41 34 35 15" stroke="#d99a6c" stroke-width="7" fill="none"/><path d="M28 14 l-4 -9 M34 12 l0 -10 M40 14 l5 -8" stroke="${INK}" stroke-width="5"/>`;
const hazard = '<circle cx="14" cy="84" r="7" fill="#ffa800"/><circle cx="176" cy="84" r="7" fill="#ffa800"/>';
const wild = `<path d="M124 30 L150 38 M126 22 l24 4" stroke="${INK}" stroke-width="5"/><path d="M176 64 l16 -8 M178 74 l18 0 M176 84 l16 8" stroke="#ffcf33" stroke-width="5"/>`;

export const parkedAngkot: Violation = {
  id: 'parkedAngkot', name: 'Angkot ngetem', hint: 'Berhenti lama di tengah lajur. Belakangnya macet.',
  points: 150, behavior: 'block', weight: 2, punishment: 'scram', kind: 'angkot', stopSeconds: 9, drip: 1.1,
  sprites: [angkot('#2d9cb0', hand + hazard), angkot('#e8836b', hand + hazard)],
  quips: ['Dua lagi, berangkat!', 'Kosong, kosong, kosong!', 'Bentar, nunggu penuh!', 'Yak, geser, geser!', 'Iya, ini jalan, jalan!'],
};

export const wildAngkot: Violation = {
  id: 'wildAngkot', name: 'Angkot ugal-ugalan', hint: 'Zig-zag makan dua lajur sambil ngebut.',
  points: 170, behavior: 'weave', weight: 2, punishment: 'launch', kind: 'angkot', speed: 1.45,
  sprites: [angkot('#3aa655', wild), angkot('#7b3fa0', wild)],
  quips: ['Kejar setoran, Bang!', 'Pegangan, Bu!', 'Awas, rem belum pakem!', 'Kiri, kiri! Eh, kanan!'],
};
