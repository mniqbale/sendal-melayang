/** Pendekar Sandal: tokoh yang dimainkan pemain. Rancangan asli game ini. */
import { EMAK, INK, svg } from './sprites';

const SKIN = '#d99a6c';
const line = (d: string, w: number, color: string): string =>
  `<path d="${d}" stroke="${INK}" stroke-width="${w + 8}" fill="none"/><path d="${d}" stroke="${color}" stroke-width="${w}" fill="none"/>`;

export interface Look {
  slipper: { edge: string; sole: string; strap: string; kind?: 'kroak' | 'bintil' | 'batu' | 'cap' };
  sarong: { base: string; line: string; kind: 'asli' | 'kotak' | 'garis' | 'batik' | 'gajah' | 'songket'; extra?: string };
  /** soang: sutra bermotif soang dan awan. partai: lambang sandal di dada. Tanpa kind: polos. */
  shirt: { a: string; b: string; kind?: 'soang' | 'partai' | 'pantai' };
  hat: 'gondrong' | 'peci' | 'blangkon';
  beard: 'biasa' | 'lele' | 'baplang';
  emak: 'sendiri' | 'panci' | 'arisan';
}
export const DEFAULT_LOOK: Look = {
  slipper: { edge: '#1746a2', sole: '#fffdf5', strap: '#2f6bff' },
  sarong: { base: '#12833f', line: '#ffcf33', kind: 'asli' },
  shirt: { a: '#fffdf5', b: '#fffdf5' },
  hat: 'gondrong', beard: 'biasa', emak: 'sendiri',
};

/** Motif kain, dipakai lewat fill="url(#...)". */
const cloth = ({ sarong: r, shirt: t }: Look): string => `<defs>
  <linearGradient id="kaos" x1="0" y1="0" x2="1" y2="1"><stop offset=".38" stop-color="${t.a}"/><stop offset=".5" stop-color="${t.b}"/><stop offset=".62" stop-color="${t.a}"/></linearGradient>
  <pattern id="kain" width="26" height="26" patternUnits="userSpaceOnUse"><rect width="26" height="26" fill="${r.base}"/>${{
    asli: '',
    kotak: `<path d="M6 0 V26 M0 6 H26" stroke="${r.line}" stroke-width="5" opacity=".9"/><path d="M18 0 V26 M0 18 H26" stroke="${r.line}" stroke-width="2"/>`,
    garis: `<path d="M-4 30 L30 -4 M-4 4 L4 -4 M22 30 L30 22" stroke="${r.line}" stroke-width="5"/>`,
    batik: `<path d="M3 17 q0 -8 7 -8 q3 -6 9 -1 q6 2 2 9z" fill="none" stroke="${r.line}" stroke-width="3"/><circle cx="12" cy="14" r="2" fill="${r.line}"/><path d="M3 24 h20" stroke="${r.line}" stroke-width="1.5"/>`,
    gajah: `<circle cx="8" cy="8" r="4" fill="${r.line}"/><circle cx="20" cy="19" r="3" fill="${r.extra ?? r.line}"/>`,
    songket: `<path d="M13 3 L23 13 L13 23 L3 13Z" fill="none" stroke="${r.line}" stroke-width="3"/><circle cx="13" cy="13" r="3" fill="${r.line}"/>`,
  }[r.kind]}</pattern></defs>`;

type Maker = (x: number, y: number, deg: number, k?: number) => string;
/** Sandal besar, gagangnya di (0,0) mengarah ke kanan. */
const slipperOf = ({ edge, sole, strap, kind }: Look['slipper']): Maker => (x, y, deg, k = 1) => `<g transform="translate(${x} ${y}) rotate(${deg}) scale(${k})">
  <path d="M-12 -2 Q-14 -24 16 -22 Q40 -18 62 -26 Q104 -32 106 2 Q104 32 64 26 Q40 18 16 22 Q-12 24 -12 -2Z" fill="${edge}" stroke="${INK}" stroke-width="6"/>
  <path d="M-4 -2 Q-6 -16 16 -14 Q40 -10 62 -17 Q96 -22 98 2 Q96 22 64 18 Q40 10 16 14 Q-4 15 -4 -2Z" fill="${sole}"/>
  ${kind === 'bintil' ? [8, 22, 36, 50, 64, 78].map((i) => `<circle cx="${i}" cy="${i % 4 ? -5 : 6}" r="4" fill="${strap}"/><circle cx="${i + 4}" cy="${i % 4 ? 7 : -7}" r="3" fill="${strap}"/>`).join('') : ''}
  ${kind === 'batu' ? [4, 20, 36, 52, 68, 84].map((i, n) => `<ellipse cx="${i}" cy="${n % 2 ? 5 : -5}" rx="8" ry="6" fill="${n % 3 ? '#8f87a3' : '#f4f0e6'}" stroke="${INK}" stroke-width="2.5"/>`).join('') : ''}
  ${kind === 'kroak'
    ? `<path d="M50 -24 Q104 -34 106 2 Q104 34 50 24 Q62 0 50 -24Z" fill="${strap}" stroke="${INK}" stroke-width="5"/>${[[66, -10], [80, -12], [66, 8], [82, 10], [92, -1], [74, -1]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="4" fill="${INK}"/>`).join('')}<path d="M52 -20 Q10 -30 8 0 Q10 30 52 20" stroke="${INK}" stroke-width="12" fill="none"/><path d="M52 -20 Q10 -30 8 0 Q10 30 52 20" stroke="${strap}" stroke-width="6" fill="none"/>`
    : `<path d="M84 1 Q56 -22 30 -12 M84 1 Q56 22 30 12" stroke="${INK}" stroke-width="15" fill="none"/><path d="M84 1 Q56 -22 30 -12 M84 1 Q56 22 30 12" stroke="${strap}" stroke-width="8" fill="none"/>`}
  ${kind === 'cap' ? `<path d="M2 -7 v14 M2 -7 l7 8 l7 -8 v14" stroke="#d92323" stroke-width="4" fill="none"/>` : ''}</g>`;

const BEARD: Record<Look['beard'], string> = {
  biasa: `<path d="M2 16 Q10 7 18 12 Q26 7 34 14 Q26 20 18 16 Q10 21 2 16Z" fill="${INK}"/>`,
  lele: `<path d="M17 13 Q4 10 -8 30 M19 13 Q32 10 42 30" stroke="${INK}" stroke-width="5" fill="none"/>`,
  baplang: `<path d="M18 10 Q4 0 -8 8 Q-20 10 -22 -4 Q-30 16 -10 22 Q8 26 18 18 Q28 26 44 20 Q60 12 52 -6 Q50 8 38 6 Q28 2 18 10Z" fill="${INK}" stroke="${SKIN}" stroke-width="1.5"/>`,
};
const HAT: Record<Look['hat'], string> = {
  gondrong: '',
  peci: `<path d="M-33 -14 L-28 -50 Q2 -58 28 -46 L32 -14 Q0 -24 -33 -14Z" fill="#2a2233" stroke="#6b6480" stroke-width="4"/><path d="M-27 -44 Q0 -52 27 -41" stroke="#6b6480" stroke-width="3" fill="none"/>`,
  blangkon: `<path d="M-36 -6 Q-38 -50 2 -48 Q38 -46 34 -14 Q4 -26 -36 -6Z" fill="#8a4b2a" stroke="${INK}" stroke-width="5"/><circle cx="-36" cy="-10" r="10" fill="#8a4b2a" stroke="${INK}" stroke-width="5"/><path d="M-24 -24 q8 -14 16 -2 M0 -30 q8 -14 16 0 M-10 -42 h14" stroke="#f2c230" stroke-width="3.5" fill="none"/>`,
};
const headOf = (look: Look) => (x: number, y: number, deg: number, mood: 'galak' | 'kaget'): string => `<g transform="translate(${x} ${y}) rotate(${deg})">
  <path d="M-22 -22 Q-52 -40 -60 -24 Q-44 -22 -34 -10Z" fill="${INK}"/>
  <circle r="31" fill="${SKIN}" stroke="${INK}" stroke-width="5"/>
  <path d="M-31 4 Q-40 -42 2 -38 Q34 -36 30 -12 L18 -20 L12 -10 L2 -20 L-6 -8 L-16 -14 L-20 8Z" fill="${INK}"/>
  ${mood === 'galak'
    ? `<path d="M4 -6 L18 0 M24 0 L32 -6" stroke="${INK}" stroke-width="6"/><path d="M8 3 l10 2 -1 6 -9 -2z M24 5 l6 -2 0 6 -6 1z" fill="#fff" stroke="${INK}" stroke-width="2.5"/><path d="M4 22 l10 -2 8 2 6 -3 -2 8 -20 1z" fill="#fff" stroke="${INK}" stroke-width="3"/>`
    : `<circle cx="12" cy="1" r="8" fill="#fff" stroke="${INK}" stroke-width="3"/><circle cx="27" cy="1" r="6" fill="#fff" stroke="${INK}" stroke-width="3"/><circle cx="13" cy="1" r="2" fill="${INK}"/><circle cx="27" cy="1" r="2" fill="${INK}"/><ellipse cx="17" cy="22" rx="6" ry="8" fill="${INK}"/><path d="M-6 -44 q-9 14 0 18 q9 -4 0 -18z" fill="#7df3ff" stroke="${INK}" stroke-width="3"/>`}
  ${BEARD[look.beard]}${HAT[look.hat]}</g>`;

/** Sarung kotak-kotak yang jadi jubah. */
const cape = (d: string): string => `<path d="${d}" fill="#c01b1b" stroke="${INK}" stroke-width="6"/>`;
const torso = (d: string): string => `<path d="${d}" fill="url(#kaos)" stroke="${INK}" stroke-width="6"/>`;
const sarongOf = (r: Look['sarong']) => (d: string, stripes: string): string =>
  `<path d="${d}" fill="url(#kain)" stroke="${INK}" stroke-width="6"/>${r.kind === 'asli' ? `<path d="${stripes}" stroke="${r.line}" stroke-width="5" fill="none"/>` : ''}`;

export type Pose = 'idle' | 'dash' | 'slap' | 'spin' | 'oops' | 'whistle';

/** Semua pose, dengan perlengkapan yang sedang dipakai. */
export function heroArt(look: Look): Record<Pose, string> {
  const slipper = slipperOf(look.slipper);
  const head = headOf(look);
  const sarong = sarongOf(look.sarong);
  const defs = cloth(look);
  return {
  idle: svg(260, 240, `${defs}
    ${cape('M92 96 Q40 110 22 190 Q44 176 54 196 Q66 176 84 190 L112 120Z')}
    ${line('M108 186 L100 224', 15, SKIN)}${line('M146 186 L156 224', 15, SKIN)}<path d="M92 230 h26 M148 230 h26" stroke="${INK}" stroke-width="13"/>
    ${torso('M92 94 Q126 82 158 94 L154 152 L98 152Z')}${sarong('M94 144 H158 L170 206 L86 206Z', 'M112 146 L106 204 M138 146 L146 204 M92 170 H164')}
    ${line('M98 102 Q72 124 84 150', 15, SKIN)}${head(128, 60, 0, 'galak')}
    ${slipper(186, 92, -62, 0.95)}${line('M154 102 Q184 118 188 94', 15, SKIN)}<circle cx="188" cy="92" r="12" fill="${SKIN}" stroke="${INK}" stroke-width="5"/>`),
  dash: svg(330, 190, `${defs}
    ${cape('M150 70 Q90 40 10 66 Q40 78 22 98 Q62 92 54 116 Q100 104 160 104Z')}
    ${line('M120 120 Q80 132 44 160', 15, SKIN)}${line('M140 124 Q150 160 108 172', 15, SKIN)}
    ${torso('M136 66 Q176 48 204 66 L196 112 L140 124Z')}${sarong('M100 98 L156 92 L166 134 L104 148Z', 'M118 98 L120 144 M138 96 L144 138 M102 122 L162 112')}
    ${slipper(96, 62, 196, 0.9)}${line('M150 76 Q120 70 98 62', 15, SKIN)}${head(226, 60, 10, 'galak')}${line('M196 84 Q230 112 262 100', 15, SKIN)}`),
  slap: svg(380, 280, `${defs}
    <path d="M120 22 Q300 -10 366 128 Q372 170 350 206 Q330 80 150 60Z" fill="#fffdf5" opacity=".95"/><path d="M150 34 Q300 18 352 142 Q340 60 160 50Z" fill="#ffcf33"/>
    ${cape('M118 110 Q60 90 8 120 Q36 134 18 156 Q58 150 60 176 Q100 160 136 158Z')}
    ${line('M112 196 Q74 214 48 252', 16, SKIN)}${line('M152 196 Q196 214 190 256', 16, SKIN)}<path d="M34 258 h26 M184 264 h28" stroke="${INK}" stroke-width="13"/>
    ${torso('M112 112 Q152 92 182 110 L178 166 L116 168Z')}${sarong('M104 158 L176 156 L196 220 L90 222Z', 'M122 160 L110 220 M148 158 L154 220 M98 188 H188')}
    ${line('M118 120 Q84 128 70 100', 15, SKIN)}${head(168, 74, 14, 'galak')}
    ${slipper(268, 150, 38, 1.15)}${line('M172 124 Q222 112 264 146', 18, SKIN)}<circle cx="266" cy="148" r="14" fill="${SKIN}" stroke="${INK}" stroke-width="5"/>`),
  spin: svg(300, 300, `${defs}
    <path d="M150 12 A138 138 0 0 1 288 150 L262 150 A112 112 0 0 0 150 38Z" fill="#ffcf33"/><path d="M150 288 A138 138 0 0 1 12 150 L38 150 A112 112 0 0 0 150 262Z" fill="#fffdf5"/>
    ${cape('M140 130 Q70 120 46 190 Q84 180 92 210 Q120 190 158 180Z')}${line('M142 182 Q130 226 96 232', 15, SKIN)}${line('M168 180 Q210 200 204 236', 15, SKIN)}
    ${torso('M130 112 Q166 98 190 118 L178 168 L128 166Z')}${sarong('M124 158 L182 160 L190 202 L120 204Z', 'M142 160 L138 202 M162 160 L168 202')}
    ${slipper(222, 92, -36, 1)}${line('M180 126 Q206 118 220 94', 16, SKIN)}${slipper(94, 108, 205, 1)}${line('M136 126 Q112 124 96 110', 16, SKIN)}${head(158, 80, 0, 'galak')}`),
  whistle: svg(260, 240, `${defs}
    ${cape('M92 96 Q40 110 22 190 Q44 176 54 196 Q66 176 84 190 L112 120Z')}${line('M108 186 L100 224', 15, SKIN)}${line('M146 186 L156 224', 15, SKIN)}<path d="M92 230 h26 M148 230 h26" stroke="${INK}" stroke-width="13"/>
    ${torso('M92 94 Q126 82 158 94 L154 152 L98 152Z')}${sarong('M94 144 H158 L170 206 L86 206Z', 'M112 146 L106 204 M138 146 L146 204 M92 170 H164')}
    ${line('M154 104 Q190 110 214 84', 15, SKIN)}<path d="M212 84 l18 -20 M216 88 l20 -10 M208 78 l6 -24" stroke="${INK}" stroke-width="9"/><path d="M212 84 l18 -20 M216 88 l20 -10 M208 78 l6 -24" stroke="${SKIN}" stroke-width="4"/>
    ${head(128, 60, 0, 'galak')}${line('M98 102 Q96 130 136 88', 15, SKIN)}<rect x="142" y="72" width="30" height="15" rx="7" fill="#ffcf33" stroke="${INK}" stroke-width="5"/><path d="M180 66 l14 -10 M184 80 l18 0 M180 92 l12 8" stroke="#ffcf33" stroke-width="6"/>`),
  oops: svg(260, 240, `${defs}
    ${cape('M92 96 Q60 120 58 190 Q72 180 84 192 L112 120Z')}${line('M108 186 L100 224', 15, SKIN)}${line('M146 186 L156 224', 15, SKIN)}<path d="M92 230 h26 M148 230 h26" stroke="${INK}" stroke-width="13"/>
    ${torso('M92 94 Q126 82 158 94 L154 152 L98 152Z')}${sarong('M94 144 H158 L170 206 L86 206Z', 'M112 146 L106 204 M138 146 L146 204 M92 170 H164')}
    ${head(126, 60, 0, 'kaget')}${line('M96 104 Q62 80 90 44', 15, SKIN)}${line('M156 104 Q194 84 166 44', 15, SKIN)}`),
  };
}

/** Potret mata untuk cut-in, 900 x 300. */
export const CUTIN: Record<'hero' | 'emak', string> = {
  hero: svg(900, 300, `<rect width="900" height="300" fill="${SKIN}"/><path d="M0 0 H900 V64 L800 30 L740 96 L660 34 L590 112 L500 40 L420 104 L340 30 L250 108 L170 36 L90 100 L0 50Z" fill="${INK}"/>
    <path d="M150 98 L420 158 L412 196 L160 140Z M750 98 L480 158 L488 196 L740 140Z" fill="${INK}"/>
    <path d="M196 170 L404 204 Q380 250 300 246 Q220 238 196 170Z M704 170 L496 204 Q520 250 600 246 Q680 238 704 170Z" fill="#fff" stroke="${INK}" stroke-width="10"/>
    <circle cx="322" cy="212" r="25" fill="#c01b1b" stroke="${INK}" stroke-width="8"/><circle cx="578" cy="212" r="25" fill="#c01b1b" stroke="${INK}" stroke-width="8"/><circle cx="330" cy="204" r="8" fill="#fff"/><circle cx="586" cy="204" r="8" fill="#fff"/>
    <path d="M436 214 Q424 262 440 276 M464 214 Q476 262 460 276" stroke="${INK}" stroke-width="7" fill="none"/><path d="M270 300 Q360 262 450 290 Q540 262 630 300Z" fill="${INK}"/><path d="M120 190 l60 26 M112 216 l56 18 M780 190 l-60 26 M788 216 l-56 18" stroke="#a8683f" stroke-width="8"/>`),
  emak: svg(900, 300, `<rect width="900" height="300" fill="#7a1450"/><path d="M60 300 Q40 -60 450 -70 Q860 -60 840 300Z" fill="#e0338f" stroke="${INK}" stroke-width="12"/><path d="M110 300 Q100 20 330 -20 M790 300 Q800 20 570 -20 M66 210 Q110 250 96 300 M834 210 Q790 250 804 300" stroke="#a81c66" stroke-width="10" fill="none"/>
    <path d="M176 300 Q140 34 450 26 Q760 34 724 300Z" fill="#b8246f" stroke="${INK}" stroke-width="10"/><path d="M198 300 Q166 58 450 50 Q734 58 702 300Z" fill="#e0ab80" stroke="${INK}" stroke-width="9"/>
    <path d="M214 92 L420 128 M686 92 L480 128" stroke="${INK}" stroke-width="22"/>
    <path d="M196 140 H428 Q446 152 472 140 H704 L690 222 Q660 254 576 246 Q502 240 484 178 Q450 160 416 178 Q398 240 324 246 Q240 254 210 222Z" fill="${INK}"/>
    <path d="M236 160 L300 160 L258 220 Q232 214 230 196Z M520 160 L584 160 L542 220 Q520 208 516 190Z" fill="#fff" opacity=".92"/><path d="M318 160 L336 160 L294 226 L278 224Z M602 160 L620 160 L578 226 L562 224Z" fill="#fff" opacity=".7"/>
    <path d="M392 284 Q450 256 508 284 Q450 300 392 284Z" fill="#d92323" stroke="${INK}" stroke-width="7"/>`),
};

/** Emak-emak sesuai bala bantuan yang dipilih. */
export function emakArt(kind: Look['emak']): string {
  if (kind !== 'panci') return EMAK;
  return EMAK.replace('</svg>', `<path d="M92 50 L112 30" stroke="${INK}" stroke-width="10"/><path d="M100 4 h24 v18 q-12 8 -24 0z" fill="#c9c4d4" stroke="${INK}" stroke-width="3.5"/><path d="M103 8 h18" stroke="#fffdf5" stroke-width="3"/><path d="M98 4 h28" stroke="${INK}" stroke-width="5"/></svg>`);
}

/** Gambar kecil barang di lapak. */
export function itemIcon(slot: 'sandal' | 'sarung' | 'kaos' | 'kepala' | 'kumis' | 'bala', look: Look): string {
  const s = `stroke="${INK}" stroke-width="6"`;
  const body: Record<typeof slot, string> = {
    sandal: slipperOf(look.slipper)(30, 76, -18, 1),
    sarung: `<path d="M34 26 H118 L130 128 H22Z" fill="url(#kain)" ${s}/>${look.sarong.kind === 'asli' ? `<path d="M58 28 L52 126 M94 28 L102 126 M28 60 H122 M26 94 H126" stroke="${look.sarong.line}" stroke-width="6"/>` : ''}<path d="M34 26 H118 V40 H34Z" fill="${look.sarong.base}" ${s}/>`,
    kaos: `<path d="M44 20 Q48 48 76 48 Q104 48 108 20 L124 24 Q116 54 126 70 V130 H26 V70 Q36 54 28 24Z" fill="url(#kaos)" ${s}/>`,
    kepala: headOf({ ...look, beard: 'biasa' })(76, 92, 0, 'galak'),
    kumis: `<g transform="translate(20 30) scale(1.45)">${headOf({ ...look, hat: 'gondrong' })(36, 42, 0, 'galak')}</g>`,
    bala: '',
  };
  if (slot === 'bala') return emakArt(look.emak);
  return svg(152, 150, cloth(look) + body[slot]);
}
