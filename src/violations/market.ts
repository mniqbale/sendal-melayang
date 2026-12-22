import { INK, mobil, motor } from '../art/sprites';
import type { Violation } from '../core/types';

const note = `<rect x="104" y="21" width="20" height="18" fill="#fffdf5" stroke="${INK}" stroke-width="2.5"/><path d="M108 27 h12 M108 33 h8" stroke="${INK}" stroke-width="2"/><circle cx="12" cy="58" r="6" fill="#ffa800"/><circle cx="186" cy="58" r="6" fill="#ffa800"/>`;
const snack = `<path d="M100 34 l18 0 -3 20 -12 0z" fill="#f2a65a" stroke="${INK}" stroke-width="3"/><circle cx="104" cy="32" r="5" fill="#c98a5e" stroke="${INK}" stroke-width="2"/><circle cx="113" cy="31" r="5" fill="#c98a5e" stroke="${INK}" stroke-width="2"/>`;

export const illegalParking: Violation = {
  id: 'illegalParking', name: 'Parkir liar', hint: 'Parkir di badan jalan dan ditinggal. Nggak bakal pergi sendiri.',
  points: 140, behavior: 'block', weight: 4, punishment: 'launch', kind: 'mobil', kinds: ['angkot', 'bak', 'motor'], drip: 1.6,
  sprites: [mobil('#8f87a3', '#6b6480', note), mobil('#ffb92e', '#d18a12', note)],
  quips: ['Cuma beli cabe!', 'Lima menit doang!', 'Kan ada hazard!', 'Tadi kosong, kok!'],
};

export const snackStop: Violation = {
  id: 'snackStop', name: 'Berhenti mendadak', hint: 'Ngerem tiba-tiba buat beli gorengan.',
  points: 120, behavior: 'block', weight: 3, punishment: 'launch', kinds: ['mobil', 'angkot'], stopSeconds: 4, drip: 0.8,
  sprites: [motor({ body: '#3aa655', shirt: '#e86a9a', helmet: '#1746a2', extra: snack })],
  quips: ['Gorengan lima ribu!', 'Cabenya banyakin!', 'Bentar, belum bayar!', 'Tahunya masih panas!'],
};
