import { INK, mobil } from '../art/sprites';
import type { Violation } from '../core/types';

/** Panah putar balik di atap dan lampu sein yang menyala. */
const sign = `<path d="M70 4 V-12 Q70 -26 88 -26 Q106 -26 106 -12 V-8" stroke="${INK}" stroke-width="13" fill="none"/><path d="M92 -10 h28 l-14 16z" fill="#ffcf33" stroke="${INK}" stroke-width="3"/><path d="M70 4 V-12 Q70 -26 88 -26 Q106 -26 106 -12 V-8" stroke="#ffcf33" stroke-width="7" fill="none"/><circle cx="184" cy="47" r="8" fill="#ffa800" stroke="${INK}" stroke-width="3"/><circle cx="12" cy="47" r="8" fill="#ffa800" stroke="${INK}" stroke-width="3"/>`;
/** Kanvasnya ditinggikan ke atas supaya panahnya muat. */
const tall = (s: string): string => s.replace('height="200" viewBox="0 0 196 100"', 'height="266" viewBox="0 -33 196 133"');

export const uTurn: Violation = {
  id: 'uTurn', name: 'Putar balik sembarangan', hint: 'Berhenti di lajur tengah, terus muter. Semua disuruh nunggu.',
  points: 160, behavior: 'uTurn', weight: 3, punishment: 'launch', kind: 'mobil', kinds: ['angkot', 'bak', 'motor'], stopSeconds: 1.6, drip: 0.8,
  sprites: [tall(mobil('#2d9cb0', '#1c6f80', sign)), tall(mobil('#e86a9a', '#a8324a', sign))],
  quips: ['Muter dikit doang!', 'U-turn-nya kejauhan!', 'Tadi kelewatan, Bang!', 'Kan udah sein!'],
};
