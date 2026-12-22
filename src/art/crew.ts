/** Penumpang dan motor khusus untuk anomali. */
import { INK, svg, wheel } from './sprites';

const s = `stroke="${INK}" stroke-width="3"`;

/** Penumpang di belakang pengendara. i = 0 tepat di belakangnya, 1 di ujung jok. */
export function pillion(i: 0 | 1, o: { shirt: string; hair: string; helmet?: string; long?: boolean; arm?: string }): string {
  const x = 38 - i * 24;
  return `<path d="M${x} 66 L${x + 15} 72 L${x + 13} 88" stroke="${INK}" stroke-width="12" fill="none"/><path d="M${x} 66 L${x + 15} 72 L${x + 13} 87" stroke="#4a6491" stroke-width="7" fill="none"/>
    <path d="M${x - 13} 68 Q${x - 14} 44 ${x + 2} 42 Q${x + 15} 44 ${x + 12} 68Z" fill="${o.shirt}" ${s}/>
    ${o.long ? `<path d="M${x - 13} 26 Q${x - 20} 50 ${x - 12} 58 L${x - 2} 44Z" fill="${o.hair}" ${s}/>` : ''}
    <circle cx="${x}" cy="28" r="13" fill="#d99a6c" ${s}/>
    ${o.helmet ? `<path d="M${x - 15} 31 Q${x - 17} 11 ${x + 1} 10 Q${x + 15} 11 ${x + 15} 23 L${x + 6} 24 Q${x} 25 ${x - 2} 35 L${x - 12} 38Z" fill="${o.helmet}" ${s}/>` : `<path d="M${x - 13} 30 Q${x - 15} 12 ${x + 1} 13 Q${x + 14} 13 ${x + 13} 23 Q${x + 3} 19 ${x - 3} 24 L${x - 6} 33Z" fill="${o.hair}" ${s}/>`}
    <circle cx="${x + 8}" cy="28" r="2.3" fill="${INK}"/>${o.arm ?? ''}`;
}

/** Motor sport berkepala runcing, pengendaranya merunduk. */
export function racer(o: { body: string; accent: string; suit: string; helmet: string }): string {
  return svg(136, 116, `${wheel(26, 92, 21)}${wheel(110, 92, 21)}
    <path d="M8 52 L34 58 L62 64 L84 50 L112 56 L122 76 L104 78 L92 98 L52 100 L40 78 L10 64Z" fill="${o.body}" ${s}/><path d="M60 68 L96 60 L86 92 L58 94Z" fill="${o.accent}" ${s}/>
    <path d="M18 98 L48 92" stroke="${INK}" stroke-width="13"/><path d="M19 98 L48 92" stroke="#c9c4d4" stroke-width="7"/><path d="M98 50 L106 36 L116 54Z" fill="#bfe9f2" ${s}/>
    <path d="M44 56 L66 72 L54 90" stroke="${INK}" stroke-width="15" fill="none"/><path d="M44 56 L66 72 L55 89" stroke="${o.suit}" stroke-width="10" fill="none"/>
    <path d="M32 58 Q36 28 72 30 L84 42 L54 62Z" fill="${o.suit}" ${s}/><path d="M66 38 L80 56 L100 52" stroke="${INK}" stroke-width="13" fill="none"/><path d="M66 38 L80 56 L99 52" stroke="${o.suit}" stroke-width="8" fill="none"/>
    <circle cx="84" cy="22" r="17" fill="${o.helmet}" ${s}/><path d="M84 14 L101 16 L100 28 L86 28Z" fill="${INK}"/><path d="M90 18 l7 1" stroke="#fff" stroke-width="3"/>`);
}
