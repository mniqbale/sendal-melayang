import { INK, svg } from '../art/sprites';
import { nest, pickup } from '../art/trucks';
import type { Violation } from '../core/types';

const s = `stroke="${INK}" stroke-width="3"`;
/** Anak berseragam, menghadap mobilnya, tangan terangkat. */
const kid = (x: number, hair: string, pants: string, up: number): string => `
  <path d="M${x - 4} 84 V108 M${x + 5} 84 V108" stroke="${INK}" stroke-width="8"/><path d="M${x - 9} 84 Q${x - 9} 56 ${x} 55 Q${x + 10} 56 ${x + 10} 84Z" fill="#fffdf5" ${s}/><path d="M${x - 9} 80 H${x + 10} V93 H${x - 9}Z" fill="${pants}" ${s}/>
  <path d="M${x - 4} 62 L${x - 15} ${up}" stroke="${INK}" stroke-width="10"/><path d="M${x - 4} 62 L${x - 14} ${up + 1}" stroke="#d99a6c" stroke-width="5"/>
  <path d="M${x + 8} 60 h9 v18 h-9z" fill="#e4312b" ${s}/><circle cx="${x}" cy="43" r="12" fill="#d99a6c" ${s}/><path d="M${x - 11} 40 Q${x - 10} 28 ${x + 1} 29 Q${x + 14} 30 ${x + 12} 46 Q${x + 6} 38 ${x - 11} 40Z" fill="${hair}" ${s}/><circle cx="${x - 5}" cy="44" r="2" fill="${INK}"/>`;
const kids = kid(298, '#2a2233', '#1746a2', 38) + kid(328, '#6b3f22', '#1746a2', 46);
const truck = nest(pickup('#5f7fd1'), 69, 0, 212, 116);

/** Anak-anak tidak ditampol: ditegur, sopirnya lanjut jalan, anaknya dijemput emak-emak. */
export const hitchhike: Violation = {
  id: 'hitchhike', name: 'Anak sekolah nyetop mobil bak', hint: 'Berdiri di jalan buat nebeng. Ditegur aja.',
  points: 150, behavior: 'block', weight: 2, punishment: 'escort', kind: 'bak', stopSeconds: 6, drip: 0.9,
  sprites: [svg(350, 116, truck + kids)],
  card: svg(170, 116, `<g transform="translate(-180 0)">${truck}${kids}</g>`),
  scene: { free: svg(350, 116, truck), kids: svg(76, 116, kids.replace(/^/, '<g transform="translate(-274 0)">') + '</g>') },
  quips: ['Om, nebeng, Om!', 'Yah, ada Emak...', 'Bisnya lama, Bu!', 'Cuma sampai depan!'],
};
