/**
 * Semua gambar dibuat dari SVG di file ini, jadi tidak ada aset berlisensi orang lain.
 * Aturan: menghadap kanan, dan jangan pakai logo, pelat nomor, atau wajah orang asli.
 */
import type { Kind } from '../core/types';

export const INK = '#2a2233';

export const svg = (w: number, h: number, body: string): string =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w * 2}" height="${h * 2}" viewBox="0 0 ${w} ${h}" stroke-linejoin="round" stroke-linecap="round">${body}</svg>`;

export const wheel = (x: number, y: number, r: number): string =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${INK}"/><circle cx="${x}" cy="${y}" r="${r * 0.55}" fill="#c9c4d4"/><circle cx="${x}" cy="${y}" r="${r * 0.2}" fill="${INK}"/>`;

export interface Rider {
  body: string;
  shirt: string;
  skin?: string;
  helmet?: string;
  hijab?: string;
  hair?: string;
  pants?: string;
  smoking?: boolean;
  /** Digambar di belakang pengendara. */
  back?: string;
  angry?: boolean;
  extra?: string;
}

export function motor(o: Rider): string {
  const skin = o.skin ?? '#d99a6c';
  const s = `stroke="${INK}" stroke-width="3"`;
  const head = o.hijab
    ? `<path d="M50 52 Q46 6 70 5 Q92 5 91 26 Q91 40 84 46 Q88 54 80 58 Q62 64 50 52Z" fill="${o.hijab}" ${s}/><ellipse cx="78" cy="26" rx="11" ry="13" fill="${skin}"/>
       <path d="M69 20 h21 v6 q-5 6 -10 1 q-6 5 -11 0z" fill="${INK}"/><path d="M76 34 q6 -4 11 1" stroke="${INK}" stroke-width="2.5" fill="none"/>`
    : `<circle cx="72" cy="26" r="16" fill="${skin}" ${s}/>
       ${o.helmet
         ? `<path d="M53 30 Q50 5 74 5 Q91 6 92 20 L80 21 Q72 22 70 34 L57 38Z" fill="${o.helmet}" ${s}/><path d="M80 21 L92 20" stroke="#fff" stroke-width="3"/>`
         : `<path d="M55 27 Q52 6 72 7 Q88 7 89 18 Q78 14 70 19 L66 28Z" fill="${o.hair ?? INK}" ${s}/>`}
       <circle cx="82" cy="25" r="2.6" fill="${INK}"/>${o.angry ? `<path d="M77 19 l9 3" stroke="${INK}" stroke-width="3"/>` : ''}
       ${o.smoking
         ? `<path d="M83 34 h5" stroke="${INK}" stroke-width="2.5"/><path d="M87 33 L107 30" stroke="${INK}" stroke-width="8.5"/><path d="M87 33 L104 30.5" stroke="#fff" stroke-width="5.5"/><circle cx="107" cy="30" r="5.5" fill="#ff5a1f"/><circle cx="107.5" cy="29.5" r="2.4" fill="#ffe08a"/>`
         : `<path d="M79 34 q4 2 7 0" stroke="${INK}" stroke-width="2.5" fill="none"/>`}`;
  return svg(128, 116, `
    ${wheel(26, 94, 19)}${wheel(104, 94, 19)}
    <path d="M6 72 Q18 60 46 62 L74 70 Q82 72 86 62 L92 50 L102 50 L112 84 Q98 76 92 92 L46 94 Q42 72 18 78Z" fill="${o.body}" ${s}/>
    <path d="M22 62 Q40 54 70 62 L70 69 Q44 62 22 68Z" fill="${INK}"/>
    <circle cx="103" cy="58" r="6" fill="#fff3b0" ${s}/><path d="M7 71 l8 -1" stroke="#e4312b" stroke-width="6"/>
    ${o.back ?? ''}
    <path d="M52 62 L76 70 L74 90 L84 90" stroke="${INK}" stroke-width="15" fill="none"/><path d="M52 62 L76 70 L74 89 L84 89" stroke="${o.pants ?? '#3d5a96'}" stroke-width="10" fill="none"/>
    <path d="M42 66 Q42 42 60 40 L74 44 Q76 56 66 68Z" fill="${o.shirt}" ${s}/>
    <path d="M62 48 Q74 62 96 52" stroke="${INK}" stroke-width="13" fill="none"/><path d="M62 48 Q74 62 95 52" stroke="${o.shirt}" stroke-width="7.5" fill="none"/><circle cx="96" cy="52" r="5" fill="${skin}" stroke="${INK}" stroke-width="2.5"/>
    ${head}${o.extra ?? ''}`);
}

export function mobil(color: string, dark: string, extra = ''): string {
  const s = `stroke="${INK}" stroke-width="3"`;
  return svg(196, 100, `
    <path d="M6 72 Q4 48 26 44 L44 18 Q50 10 64 10 L112 10 Q124 10 132 18 L154 42 Q186 46 190 60 L190 76 Q188 82 180 82 L14 82 Q6 82 6 72Z" fill="${color}" ${s}/>
    <path d="M6 68 H190 V76 Q188 82 180 82 H14 Q6 82 6 72Z" fill="${dark}"/>
    <path d="M52 42 L62 22 Q64 19 70 19 H88 V42Z M96 19 H110 Q117 19 122 24 L138 42 H96Z" fill="#bfe9f2" ${s}/>
    <circle cx="112" cy="33" r="8" fill="#d99a6c"/><path d="M104 32 q1 -10 10 -9 q7 1 6 6z" fill="${INK}"/>
    <path d="M92 46 V78 M100 52 h10" ${s} fill="none"/><path d="M178 54 l11 4 v7 h-11z" fill="#fff3b0" ${s}/><path d="M6 54 h9 v9 h-9z" fill="#e4312b" ${s}/>
    ${wheel(46, 80, 17)}${wheel(150, 80, 17)}${extra}`);
}

export function angkot(color: string, extra = ''): string {
  const s = `stroke="${INK}" stroke-width="3"`;
  return svg(190, 120, `
    <path d="M8 92 V24 Q8 12 22 12 H138 Q150 12 156 24 L168 54 Q182 58 182 72 V92 Q182 100 174 100 H16 Q8 100 8 92Z" fill="${color}" ${s}/>
    <path d="M8 66 H181 V78 H8Z" fill="#fff" opacity=".92"/><path d="M24 6 H128" stroke="${INK}" stroke-width="5"/>
    <path d="M20 26 H50 V54 H20Z M122 24 H138 Q144 24 147 30 L157 54 H122Z" fill="#bfe9f2" ${s}/><path d="M60 24 H112 V94 H60Z" fill="#4b3a55" ${s}/>
    <circle cx="76" cy="50" r="9" fill="#c98a5e"/><path d="M67 49 q1 -11 10 -10 q8 1 8 8z" fill="${INK}"/><path d="M64 78 q0 -18 12 -18 q12 0 12 18z" fill="#ffb92e"/>
    <circle cx="98" cy="52" r="9" fill="#e0ab80"/><path d="M88 60 q-3 -20 10 -20 q13 0 10 20z" fill="#e86a9a"/><circle cx="99" cy="51" r="6.5" fill="#e0ab80"/><path d="M86 80 q0 -18 12 -18 q12 0 12 18z" fill="#e86a9a"/>
    <path d="M56 78 H114 V84 H56Z" fill="#a8324a"/><circle cx="134" cy="44" r="8" fill="#d99a6c"/><path d="M125 42 h18 q-1 -9 -9 -9 q-8 0 -9 9z" fill="#12833f"/>
    <path d="M172 70 h10 v10 h-10z" fill="#fff3b0" ${s}/>${wheel(42, 100, 17)}${wheel(148, 100, 17)}${extra}`);
}

const pejabat = svg(216, 112, `
  <path d="M6 82 V50 Q6 44 14 42 L28 18 Q32 10 44 10 H126 Q136 10 144 18 L166 44 Q204 48 208 62 V84 Q208 92 198 92 H16 Q6 92 6 82Z" fill="#1d1a26" stroke="#0d0b12" stroke-width="3"/>
  <path d="M36 42 L46 20 H82 V42Z M90 20 H124 Q130 20 135 25 L152 42 H90Z" fill="#3f4a63" stroke="#0d0b12" stroke-width="3"/><path d="M52 24 l-8 14 M104 24 l-8 14" stroke="#8fa0c4" stroke-width="3"/>
  <path d="M8 62 H206" stroke="#d8d3e2" stroke-width="3"/><path d="M194 58 l13 4 v9 h-13z" fill="#fff" stroke="#0d0b12" stroke-width="3"/><path d="M6 54 h9 v12 h-9z" fill="#e4312b"/>
  <path d="M176 46 V16" stroke="#d8d3e2" stroke-width="3"/><path d="M176 16 q-10 -5 -20 1 v12 q10 -6 20 -1z" fill="#ffcf33"/>
  <rect x="72" y="2" width="20" height="9" rx="3" fill="#e4312b"/><rect x="92" y="2" width="20" height="9" rx="3" fill="#2f6bff"/>
  ${wheel(48, 90, 19)}${wheel(164, 90, 19)}`);

const pedestrian = (shirt: string, hair: string, skirt = false, extra = ''): string => svg(48, 92, `
  <path d="M19 58 L17 86 M29 58 L32 86" stroke="${INK}" stroke-width="9"/><path d="M19 58 L17 83 M29 58 L32 83" stroke="#4a6491" stroke-width="5"/>
  <path d="M12 ${skirt ? 74 : 60} Q10 30 24 29 Q38 30 36 ${skirt ? 74 : 60}Z" fill="${shirt}" stroke="${INK}" stroke-width="3"/>
  <circle cx="24" cy="18" r="12" fill="#d99a6c" stroke="${INK}" stroke-width="3"/><path d="M12 19 Q10 4 24 4 Q38 4 36 19 Q30 11 24 11 Q17 11 12 19Z" fill="${hair}"/>${extra}`);
const hijab = (c: string): string => `<path d="M10 32 Q6 4 24 4 Q42 4 38 32 Q32 42 24 41 Q16 42 10 32Z" fill="${c}" stroke="${INK}" stroke-width="3"/><ellipse cx="25" cy="18" rx="8" ry="9" fill="#d99a6c"/>`;
const bag = (c: string): string => `<path d="M33 52 h13 v17 h-13z" fill="${c}" stroke="${INK}" stroke-width="2.5"/>`;
const peci = `<path d="M12 14 L14 2 H34 L36 14Z" fill="${INK}"/>`;

const sandal = svg(150, 90, `
  <g transform="rotate(-14 75 45)"><path d="M10 46 Q8 20 38 22 Q62 26 86 16 Q138 4 142 42 Q144 76 98 72 Q70 66 42 72 Q12 74 10 46Z" fill="#1746a2" stroke="${INK}" stroke-width="4"/>
  <path d="M17 45 Q16 28 38 29 Q64 32 88 23 Q131 13 134 41 Q135 66 98 65 Q70 59 42 65 Q18 66 17 45Z" fill="#fffdf5"/>
  <path d="M120 43 Q92 18 60 27 M120 43 Q92 70 60 61" stroke="${INK}" stroke-width="13" fill="none"/><path d="M120 43 Q92 18 60 27 M120 43 Q92 70 60 61" stroke="#2f6bff" stroke-width="8" fill="none"/></g>`);

const star = svg(160, 160, `<path d="M80 4 L96 46 L136 22 L118 64 L158 80 L118 96 L136 138 L96 114 L80 156 L64 114 L24 138 L42 96 L2 80 L42 64 L24 22 L64 46Z" fill="#ffcf33" stroke="${INK}" stroke-width="5"/><path d="M80 40 L90 66 L116 80 L90 94 L80 120 L70 94 L44 80 L70 66Z" fill="#fffdf5"/>`);
const puff = svg(40, 40, '<circle cx="20" cy="20" r="18" fill="#fff"/>');
const shadow = svg(120, 24, '<ellipse cx="60" cy="12" rx="58" ry="11" fill="#17111f"/>');

export const EMAK = motor({
  body: '#e4312b', shirt: '#ff8ab5', hijab: '#c2267a', pants: '#7b3fa0', skin: '#e0ab80',
  extra: `<path d="M20 34 L44 30 L48 62 L22 64Z" fill="#12833f" stroke="${INK}" stroke-width="3"/><path d="M26 34 q6 -14 13 -2" stroke="${INK}" stroke-width="3" fill="none"/><path d="M28 32 q-6 -16 2 -20 M33 31 q1 -16 8 -18" stroke="#7ed957" stroke-width="5" fill="none"/>`,
});

const VEHICLES: Record<Kind, string[]> = {
  motor: [
    motor({ body: '#2d9cb0', shirt: '#fffdf5', helmet: '#e4312b' }),
    motor({ body: '#e4312b', shirt: '#5f7fd1', helmet: '#fffdf5' }),
    motor({ body: '#ffcf33', shirt: '#12833f', helmet: '#1746a2', skin: '#c98a5e' }),
    motor({ body: '#8f87a3', shirt: '#e86a9a', helmet: '#ffcf33', skin: '#e0ab80' }),
  ],
  mobil: [mobil('#e4312b', '#a81f1f'), mobil('#f4f0e6', '#c9c2b0'), mobil('#5f7fd1', '#3d5a96'), mobil('#ffb92e', '#d18a12')],
  angkot: [angkot('#2d9cb0'), angkot('#3aa655')],
  patwal: [motor({ body: '#f4f0e6', shirt: '#4a4458', helmet: '#f4f0e6', angry: true, pants: '#2a2233', extra: '<rect x="4" y="52" width="13" height="10" rx="3" fill="#2f6bff" stroke="#2a2233" stroke-width="2.5"/>' })],
  pejabat: [pejabat],
  ambulans: [],
  gerobak: [],
  bak: [], derek: [], stut: [], moge: [], horeg: [], sepeda: [], bos: [],
};

/** Nama tekstur → SVG. Gambar pelanggar dan pengecoh ada di file masing-masing. */
export const TEXTURES: Record<string, string> = {
  sandal, star, puff, shadow, emak: EMAK,
  ped0: pedestrian('#ff7a3d', '#4a2f1d'), ped1: pedestrian('#c2267a', '#c2267a', true), ped2: pedestrian('#3aa655', '#6b3f22'),
  ped3: pedestrian('#5f7fd1', INK, true, hijab('#ffcf33')), ped4: pedestrian('#fffdf5', INK, false, peci), ped5: pedestrian('#ffb92e', '#8f87a3', false, bag('#e4312b')), ped6: pedestrian('#7b3fa0', INK, true, hijab('#ff8ab5') + bag('#12833f')),
};
for (const [kind, list] of Object.entries(VEHICLES)) list.forEach((s, i) => (TEXTURES[`${kind}:${i}`] = s));

/** Dipakai kartu penjelasan untuk pelanggar yang memakai kendaraan biasa. */
export const SAMPLE_CAR = VEHICLES.mobil[0]!;

export const dataUri = (s: string): string => `data:image/svg+xml;base64,${btoa(s)}`;

export const PEDESTRIANS = 7;
