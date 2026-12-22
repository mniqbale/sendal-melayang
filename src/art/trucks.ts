/** Kendaraan besar dan gabungan: mobil bak, derek, stut, dan truk sound. */
import { INK, mobil, motor, svg, wheel } from './sprites';

const s = `stroke="${INK}" stroke-width="3"`;

/** Menaruh gambar utuh di dalam gambar lain. */
export const nest = (art: string, x: number, y: number, w: number, h: number): string =>
  art.replace(/^<svg [^>]*(viewBox="[^"]*")[^>]*>/, `<svg x="${x}" y="${y}" width="${w}" height="${h}" $1 stroke-linejoin="round" stroke-linecap="round">`);

const hazard = (x: number, y: number): string => `<circle cx="${x}" cy="${y}" r="7" fill="#ffa800" ${s}/>`;
/** Segitiga pengaman. */
const triangle = (x: number, y: number): string => `<path d="M${x} ${y} l15 26 h-30z" fill="#e4312b" ${s}/><path d="M${x} ${y + 10} l6 11 h-12z" fill="#fffdf5"/>`;

/** Mobil bak terbuka. load digambar di atas baknya (x 10 sampai 122, lantai di y 64). */
export function pickup(color: string, load = '', extra = '', w = 212): string {
  return svg(w, 116, `${load}
    <path d="M8 62 H126 V88 H8Z" fill="${color}" ${s}/><path d="M8 74 H126" stroke="${INK}" stroke-width="2"/><path d="M38 62 V88 M68 62 V88 M98 62 V88" stroke="${INK}" stroke-width="2"/>
    <path d="M128 88 V26 Q128 18 137 18 H162 Q170 18 175 26 L188 54 Q204 57 204 70 V88Z" fill="${color}" ${s}/><path d="M138 28 H160 Q165 28 168 33 L178 54 H138Z" fill="#bfe9f2" ${s}/>
    <circle cx="153" cy="46" r="8" fill="#d99a6c"/><path d="M144 44 h18 q-1 -10 -9 -10 q-8 0 -9 10z" fill="#1746a2"/><path d="M195 64 h9 v10 h-9z" fill="#fff3b0" ${s}/><path d="M6 66 h8 v9 h-8z" fill="#e4312b" ${s}/>
    <path d="M6 88 H204" stroke="${INK}" stroke-width="6"/>${wheel(40, 94, 18)}${wheel(166, 94, 18)}${extra}`);
}

/** Motor mogok didorong kaki pengendara motor di belakangnya. */
export function pushed(): string {
  const rear = motor({ body: '#ff7a3d', shirt: '#2a2233', helmet: '#ffcf33', angry: true });
  const front = motor({ body: '#8f87a3', shirt: '#7ed957', helmet: '#e4312b' });
  return svg(228, 116, `${nest(front, 102, 0, 128, 116)}${nest(rear, 0, 0, 128, 116)}
    <path d="M62 68 L96 80 L128 82" stroke="${INK}" stroke-width="15" fill="none"/><path d="M62 68 L96 80 L126 82" stroke="#3d5a96" stroke-width="10" fill="none"/><path d="M128 70 V92" stroke="${INK}" stroke-width="9"/>`);
}

/** Dua mobil diikat tali. safe: pakai lampu hazard, kain merah, dan segitiga. */
export function towing(safe: boolean): string {
  const back = mobil(safe ? '#9cc9a3' : '#c9c2b0', safe ? '#5f9a6a' : '#8f87a3', safe ? hazard(12, 46) + hazard(184, 46) + triangle(100, 1) : '');
  const front = mobil(safe ? '#f4f0e6' : '#7b3fa0', safe ? '#c9c2b0' : '#4b2666', safe ? hazard(12, 46) + hazard(184, 46) : '');
  return svg(352, 92, `${nest(back, 0, 8, 160, 82)}${nest(front, 192, 8, 160, 82)}
    <path d="M154 66 ${safe ? 'L196 64' : 'Q175 84 196 64'}" stroke="${INK}" stroke-width="8" fill="none"/><path d="M154 66 ${safe ? 'L196 64' : 'Q175 84 196 64'}" stroke="#f2a65a" stroke-width="4" fill="none"/>
    ${safe ? `<path d="M170 65 h14 v16 l-7 -5 -7 5z" fill="#e4312b" ${s}/>` : `<path d="M2 60 l-0 0 M166 44 l-6 -10 M176 42 v-12 M186 44 l6 -10" stroke="#ffcf33" stroke-width="5"/>`}`);
}

/** Truk dengan menara pengeras suara lebih tinggi dari truknya. */
export function soundTruck(a: string, b: string): string {
  const speaker = (x: number, y: number, r: number): string => `<circle cx="${x}" cy="${y}" r="${r}" fill="#4a4458" ${s}/><circle cx="${x}" cy="${y}" r="${r * 0.62}" fill="${b}" ${s}/><circle cx="${x}" cy="${y}" r="${r * 0.25}" fill="${INK}"/>`;
  return svg(250, 164, `
    <rect x="10" y="14" width="148" height="98" rx="5" fill="#2a2233" ${s}/><path d="M59 14 V112 M109 14 V112 M10 62 H158" stroke="#6b6480" stroke-width="3"/>
    ${[35, 84, 133].map((x) => speaker(x, 38, 20) + speaker(x, 87, 21)).join('')}
    <path d="M10 14 L4 2 M158 14 L164 2 M60 14 V3 M110 14 V3" stroke="#ffcf33" stroke-width="6"/>
    <path d="M6 112 H166 V134 H6Z" fill="${a}" ${s}/><path d="M14 123 H158" stroke="${b}" stroke-width="7" stroke-dasharray="10 12"/>
    <path d="M168 134 V66 Q168 58 177 58 H206 Q214 58 218 66 L228 96 Q242 99 242 112 V134Z" fill="${a}" ${s}/><path d="M178 68 H203 Q208 68 211 74 L219 98 H178Z" fill="#bfe9f2" ${s}/>
    <circle cx="194" cy="88" r="9" fill="#d99a6c"/><path d="M185 85 q1 -11 10 -11 q9 1 8 10z" fill="${INK}"/><path d="M188 90 h12" stroke="${INK}" stroke-width="5"/>
    <path d="M232 106 h10 v11 h-10z" fill="#fff3b0" ${s}/><path d="M4 134 H242" stroke="${INK}" stroke-width="6"/>${wheel(42, 140, 20)}${wheel(88, 140, 20)}${wheel(200, 140, 20)}`);
}

/** Motor besar, setang tinggi, pengendara berompi. Tidak ada nama atau lambang klub. */
export function bigBike(o: { body: string; vest: string; helmet: string; beard?: string; crown?: boolean }): string {
  return svg(150, 116, `${wheel(30, 92, 22)}${wheel(122, 92, 22)}
    <path d="M122 92 L98 44" stroke="${INK}" stroke-width="9"/><path d="M122 92 L99 46" stroke="#c9c4d4" stroke-width="4"/>
    <path d="M6 72 Q18 58 44 66 L58 72 Q66 54 90 56 L104 68 L92 80 L86 98 H50 L40 84Z" fill="${o.body}" ${s}/><path d="M54 76 h28 v18 h-28z" fill="#c9c4d4" ${s}/><path d="M56 82 h24 M56 88 h24" stroke="${INK}" stroke-width="2.5"/>
    <path d="M78 98 H16" stroke="${INK}" stroke-width="12"/><path d="M78 98 H18" stroke="#e8e3f0" stroke-width="6"/><circle cx="108" cy="56" r="8" fill="#fff3b0" ${s}/>
    <path d="M44 62 L84 74 L96 90" stroke="${INK}" stroke-width="17" fill="none"/><path d="M44 62 L84 74 L95 89" stroke="#3d4a6b" stroke-width="11" fill="none"/>
    <path d="M28 68 Q24 34 48 32 Q72 34 68 68Z" fill="${o.vest}" ${s}/><path d="M48 33 V66" stroke="#fffdf5" stroke-width="5"/>
    <path d="M52 42 Q72 46 96 36" stroke="${INK}" stroke-width="14" fill="none"/><path d="M52 42 Q72 46 95 36" stroke="#d99a6c" stroke-width="8" fill="none"/>
    <circle cx="54" cy="21" r="15" fill="#d99a6c" ${s}/>${o.beard ? `<path d="M50 26 Q60 24 69 24 Q70 42 60 43 Q50 40 50 26Z" fill="${o.beard}" ${s}/>` : ''}
    <path d="M36 22 Q36 2 55 3 Q71 4 70 16Z" fill="${o.helmet}" ${s}/><path d="M56 19 h16 v6 h-14z" fill="${INK}"/>
    ${o.crown ? `<path d="M40 6 l-2 -0 4 -0 M4 60 V14 M4 14 q14 -6 24 2 v16 q-12 -8 -24 -1z" fill="#ffcf33" ${s}/>` : ''}`);
}
