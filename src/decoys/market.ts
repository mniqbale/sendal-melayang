import { pillion } from '../art/crew';
import { INK, motor, svg } from '../art/sprites';
import type { Decoy } from '../core/types';

const s = `stroke="${INK}" stroke-width="3"`;

/** Siluetnya bertumpuk seperti bonceng tiga, padahal barang. */
export const cargo: Decoy = {
  id: 'cargo', name: 'Kurir galon', hint: 'Di belakangnya galon, bukan orang.', kind: 'motor', weight: 3,
  sprites: [
    motor({ body: '#ff5fa2', shirt: '#7df3ff', helmet: '#e4312b', back: `<path d="M2 66 V34 Q2 26 10 26 H24 Q32 26 32 34 V66Z" fill="#8fd0dc" ${s}/><path d="M11 18 h12 v9 h-12z" fill="#1746a2" ${s}/><path d="M2 44 H32 M2 54 H32" stroke="${INK}" stroke-width="2"/><path d="M18 66 V36 Q18 28 26 28 H38 Q46 28 46 36 V66Z" fill="#bfe9f2" ${s}/><path d="M26 20 h12 v9 h-12z" fill="#1746a2" ${s}/>` }),
  ],
  quips: ['Galonnya tumpah!', 'Ini pesanan orang!', 'Yang bonceng air doang!'],
};

/** Boncengan sah: dua orang, dua helm. */
export const couple: Decoy = {
  id: 'couple', name: 'Boncengan berhelm', hint: 'Dua orang, dua helm. Tertib.', kind: 'motor', weight: 3,
  sprites: [motor({ body: '#2d9cb0', shirt: '#e4312b', helmet: '#ffcf33', back: pillion(0, { shirt: '#fffdf5', hair: INK, helmet: '#e4312b' }) })],
  quips: ['Kita berdua doang!', 'Helm kita SNI, lho!', 'Kencan kami rusak!'],
};

/** Pedagang kecil. Menampolnya salah besar. */
export const vegCart: Decoy = {
  id: 'vegCart', name: 'Gerobak sayur', hint: 'Pelan, tapi lagi cari nafkah. Jangan ditampol!', kind: 'gerobak', weight: 2, speed: 0.5, chaos: 20,
  sprites: [svg(148, 120, `<path d="M112 110 L118 78 M132 110 L126 78" stroke="${INK}" stroke-width="11"/><path d="M112 108 L118 80 M132 108 L126 80" stroke="#4a6491" stroke-width="6"/><path d="M108 80 Q106 50 122 48 Q138 50 136 80Z" fill="#e8836b" ${s}/><circle cx="123" cy="35" r="13" fill="#c98a5e" ${s}/><path d="M102 32 L123 12 L145 32Z" fill="#f2c230" ${s}/>
    <path d="M112 60 L92 62" stroke="${INK}" stroke-width="10"/><path d="M4 52 H92 L86 88 H12Z" fill="#a8683f" ${s}/><path d="M8 64 H90 M10 76 H88" stroke="${INK}" stroke-width="2"/>
    <circle cx="20" cy="44" r="11" fill="#7ed957" ${s}/><circle cx="38" cy="40" r="12" fill="#3aa655" ${s}/><circle cx="56" cy="43" r="9" fill="#e4312b" ${s}/><path d="M66 50 L78 24 M74 50 L84 28" stroke="#ff7a3d" stroke-width="9"/><circle cx="30" cy="96" r="16" fill="${INK}"/><circle cx="30" cy="96" r="8" fill="#c9c4d4"/><circle cx="68" cy="96" r="16" fill="${INK}"/><circle cx="68" cy="96" r="8" fill="#c9c4d4"/>`)],
  quips: ['Bayam saya, Bang!', 'Saya lagi cari nafkah!', 'Tomatnya pada gelinding!'],
};
