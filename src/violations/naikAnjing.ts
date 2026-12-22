import { motor } from '../art/sprites';
import type { Violation } from '../core/types';

/**
 * Easter egg: baru muncul setelah kejadian viral "Naik Anjing Aja, Bu!" ditonton.
 * Anjingnya tidak pernah kena: yang ditampol penunggangnya, lalu disuruh putar balik.
 */
export const naikAnjing: Violation = {
  id: 'naikAnjing', name: 'Naik anjing', hint: 'Kendaraannya berbulu dan menjulurkan lidah.',
  points: 300, behavior: 'straight', weight: 0.5, punishment: 'turnBack', unlockedBy: 'cekcok-matic', speed: 0.9,
  sprites: [motor({ body: '#c98a5e', shirt: '#3aa655', helmet: '#3aa655' })],
  quips: ['Kata ibu tadi, naik anjing aja!', 'Bebas macet, Bang!', 'Bensinnya biskuit!', 'Guk! Eh, permisi!', 'Dia yang mau, Bang!', 'Udah vaksin kok!', 'Nggak pakai plat, aman!', 'Tolong, remnya nggak ada!'],
};
