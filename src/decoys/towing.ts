import { INK, svg } from '../art/sprites';
import { nest, towing } from '../art/trucks';
import type { Decoy } from '../core/types';

const s = `stroke="${INK}" stroke-width="3"`;
/** Motor tanpa pengendara: gambar motor biasa, orangnya jalan kaki di belakang. */
const walker = `<path d="M40 74 L26 108 M44 74 L58 108" stroke="${INK}" stroke-width="13"/><path d="M40 74 L27 106 M44 74 L57 106" stroke="#4a6491" stroke-width="7"/>
  <path d="M28 78 Q30 42 50 40 Q62 44 58 78Z" fill="#ffb92e" ${s}/><path d="M50 52 L84 60" stroke="${INK}" stroke-width="13"/><path d="M50 52 L83 60" stroke="#ffb92e" stroke-width="7"/><circle cx="85" cy="60" r="5" fill="#d99a6c" ${s}/>
  <circle cx="54" cy="26" r="14" fill="#d99a6c" ${s}/><path d="M39 28 Q38 8 56 9 Q71 11 69 22 L58 22 Q52 24 50 34Z" fill="#12833f" ${s}/><circle cx="62" cy="26" r="2.4" fill="${INK}"/><path d="M34 14 q-6 4 -6 10" stroke="#7df3ff" stroke-width="5" fill="none"/>`;
const bike = `<circle cx="26" cy="94" r="19" fill="${INK}"/><circle cx="26" cy="94" r="10" fill="#c9c4d4"/><circle cx="104" cy="94" r="19" fill="${INK}"/><circle cx="104" cy="94" r="10" fill="#c9c4d4"/>
  <path d="M6 72 Q18 60 46 62 L74 70 Q82 72 86 62 L92 50 L102 50 L112 84 Q98 76 92 92 L46 94 Q42 72 18 78Z" fill="#5f7fd1" ${s}/><path d="M22 62 Q40 54 70 62 L70 69 Q44 62 22 68Z" fill="${INK}"/><path d="M92 50 L84 42" stroke="${INK}" stroke-width="7"/><circle cx="103" cy="58" r="6" fill="#ffa800" ${s}/>`;

export const pushBike: Decoy = {
  id: 'pushBike', name: 'Dorong motor mogok', hint: 'Didorong sambil jalan kaki, di pinggir. Aman.', kind: 'stut', weight: 2, speed: 0.45,
  sprites: [svg(214, 116, `${walker}${nest(svg(128, 116, bike), 78, 0, 128, 116)}`)],
  quips: ['Udah jatuh, ketimpa sandal!', 'Bensinnya habis, Bang!', 'Bantuin dorong, dong!'],
};

export const safeTow: Decoy = {
  id: 'safeTow', name: 'Derek yang benar', hint: 'Pelan, lampu hazard nyala, ada kain merah.', kind: 'derek', weight: 2, speed: 0.6,
  sprites: [towing(true)],
  quips: ['Hazard-nya nyala, kan?', 'Udah pelan, lho!', 'Mogok kok ditampol!'],
};
