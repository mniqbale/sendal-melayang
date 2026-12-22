import { INK, svg } from '../art/sprites';
import type { Decoy } from '../core/types';

const s = `stroke="${INK}" stroke-width="3"`;
const w = (x: number): string => `<circle cx="${x}" cy="100" r="17" fill="${INK}"/><circle cx="${x}" cy="100" r="9" fill="#c9c4d4"/>`;
const sprite = svg(202, 120, `
  <path d="M8 92 V22 Q8 12 20 12 H126 Q136 12 143 20 L166 50 Q194 54 194 72 V92 Q194 100 186 100 H16 Q8 100 8 92Z" fill="#fffdf5" ${s}/>
  <path d="M8 66 H193 V80 H8Z" fill="#e4312b"/><path d="M118 24 H130 Q136 24 139 29 L156 51 H118Z" fill="#bfe9f2" ${s}/>
  <circle cx="130" cy="43" r="8" fill="#d99a6c"/><path d="M121 41 h18 q-1 -10 -9 -10 q-8 0 -9 10z" fill="#1746a2"/>
  <path d="M50 22 h16 v12 h12 v16 h-12 v12 h-16 v-12 h-12 v-16 h12z" fill="#12833f"/><path d="M106 18 V98" ${s}/>
  <rect x="84" y="2" width="22" height="11" rx="4" fill="#2f6bff" ${s}/><rect x="106" y="2" width="22" height="11" rx="4" fill="#e4312b" ${s}/>
  <path d="M184 72 h10 v10 h-10z" fill="#fff3b0" ${s}/>${w(44)}${w(154)}`);

export const ambulance: Decoy = {
  id: 'ambulance', name: 'Ambulans', hint: 'Sirenenya asli. Kasih jalan, jangan ditampol!',
  kind: 'ambulans', weight: 0, chaos: 35, siren: true, sprites: [sprite],
  quips: ['Ada pasien, Bang!', 'Ini darurat beneran!'],
};
