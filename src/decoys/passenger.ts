import { INK, motor } from '../art/sprites';
import type { Decoy } from '../core/types';

const s = `stroke="${INK}" stroke-width="3"`;
/** Yang dibonceng memegang HP; pengendaranya tetap melihat jalan. */
const bonceng = (shirt: string, helmet: string): string => `
  <path d="M34 64 L52 70 L52 88" stroke="${INK}" stroke-width="13" fill="none"/><path d="M34 64 L52 70 L52 87" stroke="#4a6491" stroke-width="8" fill="none"/>
  <path d="M18 66 Q16 42 34 40 Q48 42 46 66Z" fill="${shirt}" ${s}/><circle cx="32" cy="27" r="14" fill="#d99a6c" ${s}/>
  <path d="M16 30 Q14 10 33 9 Q48 10 48 22 L38 23 Q32 24 30 34 L19 37Z" fill="${helmet}" ${s}/><circle cx="40" cy="27" r="2.4" fill="${INK}"/>
  <path d="M30 52 L10 44" stroke="${INK}" stroke-width="11"/><path d="M30 52 L11 44" stroke="${shirt}" stroke-width="6"/>
  <rect x="1" y="22" width="16" height="25" rx="4" fill="${INK}"/><rect x="3.5" y="25" width="11" height="18" rx="1.5" fill="#7df3ff"/>`;

export const passenger: Decoy = {
  id: 'passenger', name: 'Penumpang buka peta', hint: 'Yang pegang HP itu yang dibonceng.',
  kind: 'motor', weight: 3,
  sprites: [
    motor({ body: '#ffcf33', shirt: '#3aa655', helmet: '#e4312b', back: bonceng('#e86a9a', '#fffdf5') }),
    motor({ body: '#8f87a3', shirt: '#ff7a3d', helmet: '#2d9cb0', back: bonceng('#5f7fd1', '#ffcf33') }),
  ],
  quips: ['Saya kan dibonceng!', 'Ini navigatornya!', 'Dia nggak pegang HP!'],
};
