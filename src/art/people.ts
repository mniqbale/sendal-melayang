import { INK, svg } from './sprites';

export interface Person {
  shirt: string;
  pants?: string;
  skin?: string;
  hair?: string;
  /** Rompi reflektif di atas baju. */
  vest?: string;
  hat?: string;
  /** Memegang HP dengan tongsis. */
  selfie?: boolean;
  whistle?: boolean;
}

/** Tokoh berdiri setengah kartun untuk adegan dekat. Jangan digambar mirip orang asli. */
export function person(o: Person): string {
  const s = `stroke="${INK}" stroke-width="4"`;
  const skin = o.skin ?? '#d99a6c';
  return svg(170, 270, `
    <path d="M66 170 L62 250 M98 170 L104 250" stroke="${INK}" stroke-width="30"/><path d="M66 170 L62 246 M98 170 L104 246" stroke="${o.pants ?? '#3d5a96'}" stroke-width="22"/>
    <path d="M46 254 h26 M96 254 h26" stroke="${INK}" stroke-width="13"/>
    <path d="M44 182 Q36 106 62 98 H102 Q128 106 120 182Z" fill="${o.shirt}" ${s}/>
    ${o.vest ? `<path d="M48 180 Q42 112 62 99 L80 130 L102 99 Q122 112 116 180Z" fill="${o.vest}" ${s}/><path d="M47 152 H117" stroke="#fffdf5" stroke-width="9"/>` : ''}
    <path d="M52 114 Q30 140 42 168" stroke="${INK}" stroke-width="25" fill="none"/><path d="M52 114 Q30 140 42 167" stroke="${o.shirt}" stroke-width="17" fill="none"/><circle cx="43" cy="172" r="10" fill="${skin}" ${s}/>
    <path d="M112 114 Q140 122 146 ${o.selfie ? 96 : 104}" stroke="${INK}" stroke-width="25" fill="none"/><path d="M112 114 Q140 122 146 ${o.selfie ? 97 : 105}" stroke="${o.shirt}" stroke-width="17" fill="none"/><circle cx="147" cy="94" r="10" fill="${skin}" ${s}/>
    ${o.selfie ? `<path d="M148 92 L154 44" stroke="${INK}" stroke-width="7"/><rect x="138" y="14" width="30" height="46" rx="6" fill="${INK}"/><rect x="142" y="19" width="22" height="34" rx="2" fill="#7df3ff"/><circle cx="153" cy="26" r="3" fill="#e4312b"/>` : ''}
    <circle cx="82" cy="60" r="38" fill="${skin}" ${s}/><circle cx="96" cy="58" r="5" fill="${INK}"/><circle cx="114" cy="58" r="4.5" fill="${INK}"/>
    <path d="M89 46 l13 3 M109 49 l10 -3" stroke="${INK}" stroke-width="4.5"/>
    ${o.whistle ? `<rect x="104" y="72" width="22" height="11" rx="5" fill="#ffcf33" ${s}/>` : `<path d="M94 76 q10 9 20 1" stroke="${INK}" stroke-width="4.5" fill="none"/>`}
    ${o.hat
      ? `<path d="M44 48 Q44 14 82 14 Q120 14 122 46 L130 50 L42 52Z" fill="${o.hat}" ${s}/><path d="M50 40 Q84 30 120 38" stroke="${INK}" stroke-width="4" fill="none"/>`
      : `<path d="M45 64 Q36 18 84 18 Q122 18 118 46 Q98 32 70 44 Q60 50 56 70Z" fill="${o.hair ?? INK}" ${s}/>`}`);
}
