/** Orang yang lagi cari nafkah di jalan. Bikin rame, dan tidak pernah boleh ditampol. */
import { INK, motor, svg, wheel } from '../art/sprites';
import { pickup } from '../art/trucks';
import type { Decoy } from '../core/types';

const s = `stroke="${INK}" stroke-width="3"`;
const CHAOS = 20;

/** Orang berjalan mendorong (kanan ke kiri dari gerobak) atau menarik. cx = sumbu badan. */
const walker = (cx: number, shirt: string, hat: string, arm: string): string => `
  <path d="M${cx - 3} 78 L${cx - 11} 110 M${cx + 3} 78 L${cx + 12} 110" stroke="${INK}" stroke-width="11"/><path d="M${cx - 3} 78 L${cx - 10} 108 M${cx + 3} 78 L${cx + 11} 108" stroke="#4a6491" stroke-width="6"/>
  <path d="M${cx - 14} 80 Q${cx - 15} 50 ${cx} 48 Q${cx + 15} 50 ${cx + 14} 80Z" fill="${shirt}" ${s}/><path d="${arm}" stroke="${INK}" stroke-width="10" fill="none"/><path d="${arm}" stroke="#c98a5e" stroke-width="5" fill="none"/>
  <circle cx="${cx}" cy="35" r="13" fill="#c98a5e" ${s}/><circle cx="${cx + 6}" cy="36" r="2" fill="${INK}"/>${hat}`;
const cap = (cx: number, c: string): string => `<path d="M${cx - 14} 33 Q${cx - 12} 18 ${cx} 18 Q${cx + 13} 18 ${cx + 14} 29 H${cx + 22} V34Z" fill="${c}" ${s}/>`;

const balls = [22, 40, 58, 76, 94, 112].map((x, i) => `<circle cx="${x}" cy="${i % 2 ? 46 : 50}" r="10" fill="#e8a24a" ${s}/>`).join('');
export const tofuTruck: Decoy = {
  id: 'tofuTruck', name: 'Tukang tahu keliling', hint: 'Mobil bak, wajan, dan pengeras suara kecil.', kind: 'bak', weight: 2, speed: 0.7, chaos: CHAOS,
  sprites: [pickup('#f4f0e6', `<path d="M14 62 V12 M120 62 V12" stroke="${INK}" stroke-width="6"/><path d="M4 14 L14 -0 H120 L130 14Z" fill="#e4312b" ${s}/><path d="M34 1 L30 14 M60 1 V14 M86 1 V14 M110 1 L114 14" stroke="#fffdf5" stroke-width="8"/>${balls}<path d="M8 54 H126 V64 H8Z" fill="#6b6480" ${s}/>`, `<path d="M132 16 l16 -10 v22z" fill="#c9c4d4" ${s}/>`)],
  quips: ['Tahunya masih digoreng!', 'Yah, tahunya jadi gepeng!', 'Beli, jangan nampol!'],
};

const goods = `<path d="M12 62 V26 H50 V62Z M50 62 V38 H86 V62Z" fill="#c98a5e" ${s}/><path d="M88 62 V20 Q88 12 98 12 H112 Q122 12 122 20 V62Z" fill="#8fd0dc" ${s}/><path d="M18 26 V4 H44 V26Z" fill="#f2c230" ${s}/><path d="M12 44 H50 M50 50 H86" stroke="${INK}" stroke-width="2.5"/><path d="M8 60 Q60 -22 124 60" stroke="#e4312b" stroke-width="5" fill="none"/>`;
export const goodsTruck: Decoy = {
  id: 'goodsTruck', name: 'Angkutan barang', hint: 'Muatannya banyak, tapi diikat rapi.', kind: 'bak', weight: 2, speed: 0.85,
  sprites: [pickup('#3aa655', goods), pickup('#ffb92e', goods)],
  quips: ['Kulkas orang, ini!', 'Udah diikat rapi, kok!', 'Saya cuma sopir, Bang!'],
};

export const dawetCart: Decoy = {
  id: 'dawetCart', name: 'Tukang es cendol', hint: 'Gerobak hijau dan toples besar.', kind: 'gerobak', weight: 2, speed: 0.5, chaos: CHAOS,
  sprites: [svg(148, 120, `${walker(30, '#fffdf5', cap(30, '#e4312b'), 'M32 58 L56 64')}
    <path d="M50 20 H144 L134 4 H60Z" fill="#12833f" ${s}/><path d="M78 4 L74 20 M98 4 V20 M118 4 L122 20" stroke="#fffdf5" stroke-width="8"/><path d="M58 20 V58 M138 20 V58" stroke="${INK}" stroke-width="5"/>
    <path d="M52 58 H144 V92 H52Z" fill="#7ed957" ${s}/><path d="M64 32 h24 v26 h-24z" fill="#bfe9f2" ${s}/><path d="M65 44 h22 v13 h-22z" fill="#3aa655"/><path d="M94 32 h24 v26 h-24z" fill="#bfe9f2" ${s}/><path d="M95 42 h22 v15 h-22z" fill="#fffdf5"/><path d="M123 44 h12 v14 h-12z" fill="#8a4b2a" ${s}/>${wheel(74, 98, 15)}${wheel(122, 98, 15)}`)],
  quips: ['Cendolnya ke mana-mana!', 'Belum laku dari pagi...', 'Esnya keburu cair!'],
};

export const sateCart: Decoy = {
  id: 'sateCart', name: 'Tukang sate', hint: 'Berasap karena bakaran, bukan rokok.', kind: 'gerobak', weight: 2, speed: 0.5, chaos: CHAOS, smoke: 'sate',
  sprites: [svg(148, 120, `${walker(28, '#e4312b', `<path d="M15 31 L17 15 H40 L42 31Z" fill="${INK}"/>`, 'M30 58 L54 62')}
    <path d="M46 34 Q96 4 146 34 L138 40 Q96 18 54 40Z" fill="#a8683f" ${s}/><path d="M58 38 V58 M136 38 V58" stroke="${INK}" stroke-width="5"/><path d="M50 58 H144 L136 92 H58Z" fill="#c98a5e" ${s}/><path d="M56 72 H140" stroke="${INK}" stroke-width="2.5"/>
    <path d="M92 48 h46 v10 h-46z" fill="${INK}"/><path d="M96 50 h38" stroke="#ff5a1f" stroke-width="5"/>${[98, 108, 118, 128].map((x) => `<path d="M${x} 56 L${x + 4} 34" stroke="${INK}" stroke-width="2"/><path d="M${x + 1} 50 L${x + 3} 39" stroke="#8a4b2a" stroke-width="7"/>`).join('')}<circle cx="72" cy="51" r="8" fill="#f2a65a" ${s}/>${wheel(76, 98, 15)}${wheel(118, 98, 15)}`)],
  quips: ['Sepuluh tusuk, jatuh semua!', 'Ini asap sate, Bang!', 'Bumbunya tumpah!'],
};

export const coffeeBike: Decoy = {
  id: 'coffeeBike', name: 'Kopi susu keliling', hint: 'Sepeda, termos, dan renceng kopi.', kind: 'sepeda', weight: 2, speed: 0.6, chaos: CHAOS,
  sprites: [svg(128, 120, `<circle cx="28" cy="96" r="19" fill="none" stroke="${INK}" stroke-width="6"/><circle cx="100" cy="96" r="19" fill="none" stroke="${INK}" stroke-width="6"/><path d="M28 96 L50 66 L86 66 L62 96 L50 66 M62 96 H28 M86 66 L100 96 M86 66 L90 48 H100" stroke="${INK}" stroke-width="9" fill="none"/><path d="M28 96 L50 66 L86 66 L62 96 L50 66 M62 96 H28 M86 66 L100 96 M86 66 L90 48 H100" stroke="#2d9cb0" stroke-width="4" fill="none"/>
    <path d="M4 46 H40 V72 H4Z" fill="#e4312b" ${s}/><path d="M8 24 h10 v22 h-10z" fill="#5f7fd1" ${s}/><path d="M22 20 h12 v26 h-12z" fill="#fffdf5" ${s}/><path d="M24 14 h8 v6 h-8z" fill="#e4312b" ${s}/>${[8, 18, 28].map((x) => `<path d="M${x} 56 h7 v12 h-7z" fill="${x === 18 ? '#ffcf33' : '#8a4b2a'}" stroke="${INK}" stroke-width="2"/>`).join('')}
    <path d="M56 62 L74 78 L64 100" stroke="${INK}" stroke-width="13" fill="none"/><path d="M56 62 L74 78 L65 99" stroke="#4a6491" stroke-width="7" fill="none"/><path d="M44 64 Q44 36 62 35 Q76 38 70 64Z" fill="#ffb92e" ${s}/><path d="M62 44 L92 48" stroke="${INK}" stroke-width="11"/><path d="M62 44 L91 48" stroke="#ffb92e" stroke-width="6"/>
    <circle cx="68" cy="22" r="13" fill="#c98a5e" ${s}/><circle cx="75" cy="23" r="2" fill="${INK}"/>${cap(68, '#12833f').replace(/33 Q/, '20 Q').replace('18 68 18', '5 68 5').replace(/18 82 29/, '5 82 16').replace('V34Z', 'V21Z')}`)],
  quips: ['Kopinya masih panas!', 'Gelasnya pada penyok!', 'Ngopi dulu, biar sabar!'],
};

export const pullCart: Decoy = {
  id: 'pullCart', name: 'Penarik gerobak', hint: 'Ditarik orang, isinya kardus.', kind: 'gerobak', weight: 2, speed: 0.45, chaos: CHAOS,
  sprites: [svg(148, 120, `<path d="M8 22 H62 V54 H8Z" fill="#c98a5e" ${s}/><path d="M34 12 H86 V54 H34Z" fill="#e0ab80" ${s}/><path d="M60 12 V54 M8 38 H34" stroke="${INK}" stroke-width="2.5"/><path d="M4 54 H92 V82 H4Z" fill="#5f7fd1" ${s}/><path d="M4 68 H92" stroke="${INK}" stroke-width="2.5"/><path d="M90 66 L124 64" stroke="${INK}" stroke-width="7"/>${wheel(48, 92, 20)}${walker(122, '#8f87a3', cap(122, '#f2c230'), 'M120 58 L104 66')}`)],
  quips: ['Berat, Bang. Jangan nambahin!', 'Kardusku berantakan!', 'Saya udah di pinggir!'],
};

const bin = `<path d="M2 34 H40 L36 70 H7Z" fill="#12833f" ${s}/><path d="M-1 26 H43 V35 H-1Z" fill="#3aa655" ${s}/><path d="M13 42 V62 M21 42 V62 M29 42 V62" stroke="${INK}" stroke-width="3"/><path d="M10 26 L4 2" stroke="${INK}" stroke-width="5"/><path d="M-2 4 L8 1 L6 -8 L-4 -5Z" fill="#f2c230" stroke="${INK}" stroke-width="2"/>`;
export const sweeper: Decoy = {
  id: 'sweeper', name: 'Petugas PPSU', hint: 'Seragam oranye, bawa sapu. Yang bikin jalan bersih.', kind: 'motor', weight: 2, speed: 0.8, chaos: CHAOS,
  sprites: [motor({ body: '#f4f0e6', shirt: '#ff7a1f', helmet: '#ff7a1f', pants: '#ff7a1f', back: bin, extra: `<path d="M46 55 L70 58" stroke="#fffdf5" stroke-width="5"/>` })],
  quips: ['Baru disapu, Bang!', 'Saya yang bersihin, lho!', 'Sandalmu saya angkut!'],
};
