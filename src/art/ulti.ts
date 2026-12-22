/** Gambar untuk adegan ulti rahasia. Semuanya rancangan asli game ini. */
import { DEFAULT_LOOK, heroArt } from './hero';
import { INK, svg } from './sprites';
import { nest } from './trucks';

const s = `stroke="${INK}" stroke-width="5"`;

const elephant = (awake: boolean): string => svg(360, 300, `
  <ellipse cx="190" cy="160" rx="150" ry="122" fill="#8f9bb8" ${s}/><path d="M66 100 Q110 34 196 38 Q300 44 334 130 L312 214 Q200 250 74 214Z" fill="#1746a2" ${s}/>
  <path d="M110 62 L92 220 M160 42 L150 232 M212 40 L214 234 M262 56 L276 226 M60 120 H332 M60 172 H330" stroke="#bfe9f2" stroke-width="8"/><path d="M66 100 Q110 34 196 38 Q300 44 334 130 L312 214 Q200 250 74 214Z" fill="none" ${s}/>
  <path d="M96 250 q0 34 26 34 q26 0 26 -34z M232 250 q0 34 26 34 q26 0 26 -34z" fill="#8f9bb8" ${s}/>
  <circle cx="284" cy="150" r="62" fill="#a9b4cc" ${s}/><path d="M248 112 Q196 92 200 152 Q206 198 254 184Z" fill="#c9a3b8" ${s}/>
  <path d="M322 168 Q352 190 340 226 Q330 250 306 238" stroke="${INK}" stroke-width="32" fill="none"/><path d="M322 168 Q352 190 340 226 Q330 250 306 238" stroke="#a9b4cc" stroke-width="22" fill="none"/>
  ${awake ? `<circle cx="300" cy="134" r="13" fill="#fff" ${s}/><circle cx="304" cy="135" r="5" fill="${INK}"/><path d="M282 112 L314 122" stroke="${INK}" stroke-width="8"/>` : `<path d="M286 138 q14 12 28 0" stroke="${INK}" stroke-width="6" fill="none"/>`}
  <path d="M300 188 q16 12 28 4" stroke="#fffdf5" stroke-width="12"/>`);

const soang = (open: boolean): string => svg(200, 190, `
  <path d="M70 150 L62 182 M100 152 L104 182 M50 184 h22 M96 184 h24" stroke="#ff7a1f" stroke-width="9"/>
  <path d="M8 96 Q20 74 48 86 Q88 70 118 92 Q134 146 88 156 Q32 158 8 96Z" fill="#fffdf5" ${s}/><path d="M36 104 Q70 92 96 112 Q80 140 44 130Z" fill="#e8e3f0" ${s}/>
  <path d="M112 108 Q144 92 132 48" stroke="${INK}" stroke-width="34" fill="none"/><path d="M110 108 Q144 92 132 48" stroke="#fffdf5" stroke-width="24" fill="none"/><circle cx="138" cy="38" r="24" fill="#fffdf5" ${s}/>
  ${open ? `<path d="M154 28 L198 14 L164 40 L196 58 L152 50Z" fill="#ff7a1f" ${s}/><path d="M160 40 l20 1" stroke="#d92323" stroke-width="6"/>` : `<path d="M156 32 L194 42 L154 52Z" fill="#ff7a1f" ${s}/>`}
  <circle cx="144" cy="32" r="5" fill="${INK}"/><path d="M132 18 L154 26" stroke="${INK}" stroke-width="6"/>`);

const bapak = (shirt: string, sarong: string, belly: number): string => svg(200, 200, `
  <path d="M118 96 L200 60 V140Z" fill="#fff3b0" opacity=".55"/>
  <path d="M64 168 L52 194 M86 168 L100 194" stroke="${INK}" stroke-width="15"/><path d="M64 168 L53 192 M86 168 L99 192" stroke="#c98a5e" stroke-width="8"/>
  <path d="M44 118 H104 L112 176 H36Z" fill="${sarong}" ${s}/><path d="M58 120 L52 174 M86 120 L94 174 M40 146 H108" stroke="#ffcf33" stroke-width="4"/>
  <path d="M46 124 Q40 72 74 70 Q${112 + belly} 78 ${104 + belly} 124Z" fill="${shirt}" ${s}/><path d="M84 88 L114 98" stroke="${INK}" stroke-width="17"/><path d="M84 88 L112 98" stroke="#c98a5e" stroke-width="10"/><path d="M108 88 h18 v18 h-18z" fill="#4a4458" ${s}/>
  <circle cx="76" cy="46" r="25" fill="#c98a5e" ${s}/><path d="M50 40 L54 16 H98 L102 38 Q76 28 50 40Z" fill="${INK}"/><circle cx="88" cy="46" r="3.5" fill="${INK}"/><path d="M80 60 q8 -7 18 0" stroke="${INK}" stroke-width="7" fill="none"/>`);

const kentongan = svg(220, 300, `<path d="M110 10 V40" stroke="${INK}" stroke-width="9"/><path d="M62 52 Q62 34 110 34 Q158 34 158 52 V250 Q158 276 110 276 Q62 276 62 250Z" fill="#f2c230" ${s}/><path d="M62 112 H158 M62 186 H158" stroke="#a8683f" stroke-width="9"/><path d="M62 112 H158 M62 186 H158" stroke="${INK}" stroke-width="2"/><path d="M102 74 h16 v160 h-16z" fill="${INK}"/><ellipse cx="110" cy="50" rx="46" ry="13" fill="#ffe08a" ${s}/>`);

const caleg = heroArt({ ...DEFAULT_LOOK, beard: 'baplang', shirt: { a: '#2fb5a8', b: '#ff8ab5' }, sarong: { base: '#8a4b2a', line: '#f2c230', kind: 'batik' } }).whistle;
const text = (x: number, y: number, size: number, fill: string, t: string): string => `<text x="${x}" y="${y}" font-family="'Lilita One', Impact, sans-serif" font-size="${size}" font-weight="700" fill="${fill}" text-anchor="middle">${t}</text>`;
const baliho = svg(560, 420, `<path d="M110 290 V420 M450 290 V420" stroke="${INK}" stroke-width="26"/><path d="M110 290 V420 M450 290 V420" stroke="#a8683f" stroke-width="15"/>
  <rect x="10" y="10" width="540" height="292" fill="#2fb5a8" stroke="${INK}" stroke-width="10"/><path d="M15 210 Q190 150 290 296 H15Z" fill="#ff8ab5"/><path d="M330 15 L420 15 L300 296 H210Z" fill="#fffdf5" opacity=".35"/>
  ${nest(caleg, 14, 44, 270, 252)}
  ${text(404, 74, 36, '#fffdf5', 'COBLOS')}${text(404, 130, 52, '#ffcf33', 'PAK SOLEH')}${text(404, 182, 27, '#fffdf5', 'JANJI NGGAK')}${text(404, 220, 38, '#fffdf5', 'NAMPOL*')}${text(404, 284, 14, INK, '*syarat dan ketentuan berlaku')}`);

const hand = svg(420, 460, `
  <path d="M120 0 H300 V190 H120Z" fill="#c98a5e" ${s}/><path d="M112 0 H308 V74 H112Z" fill="#7b3fa0" ${s}/><path d="M112 62 H308" stroke="#e8d7ff" stroke-width="9"/>
  <path d="M96 180 Q210 140 324 180 L342 300 Q210 344 78 300Z" fill="#d99a6c" ${s}/>
  ${[[92, 420], [150, 448], [214, 452], [276, 438]].map(([x, y]) => `<path d="M${x! + 16} 290 L${x} ${y! - 30}" stroke="${INK}" stroke-width="62"/><path d="M${x! + 16} 284 L${x} ${y! - 30}" stroke="#d99a6c" stroke-width="51"/><path d="M${x! - 14} ${y! - 16} q14 12 28 0" stroke="#fff" stroke-width="9" fill="none"/>`).join('')}
  <path d="M330 216 Q392 250 372 330" stroke="${INK}" stroke-width="58" fill="none"/><path d="M328 216 Q392 250 372 330" stroke="#d99a6c" stroke-width="47" fill="none"/>
  <path d="M150 226 q12 -10 24 0 M206 222 q12 -10 24 0 M262 228 q12 -10 24 0" stroke="${INK}" stroke-width="6" fill="none"/>`);

export const ULTI_ART: Record<string, string> = {
  'ulti:gajah-tidur': elephant(false), 'ulti:gajah': elephant(true),
  'ulti:soang': soang(false), 'ulti:soang-galak': soang(true),
  'ulti:bapak0': bapak('#fffdf5', '#12833f', 12), 'ulti:bapak1': bapak('#5f7fd1', '#8a4b2a', 4), 'ulti:bapak2': bapak('#ff8f80', '#1746a2', 18),
  'ulti:kentongan': kentongan, 'ulti:baliho': baliho, 'ulti:tangan': hand,
};
