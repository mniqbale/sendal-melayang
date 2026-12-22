import { INK, motor } from '../art/sprites';
import type { Violation } from '../core/types';

const hp = `<g transform="rotate(14 104 36)"><rect x="97" y="22" width="17" height="27" rx="4" fill="${INK}"/><rect x="99.5" y="25" width="12" height="20" rx="1.5" fill="#7df3ff"/></g><path d="M62 48 Q76 60 100 46" stroke="${INK}" stroke-width="13" fill="none"/>`;
const tangan = (shirt: string, skin: string): string =>
  `${hp}<path d="M62 48 Q76 60 99 46" stroke="${shirt}" stroke-width="7.5" fill="none"/><circle cx="101" cy="45" r="5.5" fill="${skin}" stroke="${INK}" stroke-width="2.5"/>`;

const sprites = [
  motor({ body: '#ffcf33', shirt: '#3aa655', helmet: '#e4312b', extra: tangan('#3aa655', '#d99a6c') }),
  motor({ body: '#8f87a3', shirt: '#ff7a3d', helmet: '#2d9cb0', skin: '#c98a5e', extra: tangan('#ff7a3d', '#c98a5e') }),
];

export const phone: Violation = {
  id: 'phone', name: 'Main HP sambil nyetir', hint: 'Pengendaranya sendiri yang pegang HP.',
  points: 130, behavior: 'straight', weight: 3, punishment: 'launch', sprites,
  quips: ['Bentar, bales chat!', 'Lagi buka maps!', 'Tanggung, satu lagi!', 'Grup keluarga ini!'],
};
