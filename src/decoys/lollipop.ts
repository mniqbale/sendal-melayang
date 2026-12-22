import { INK, motor } from '../art/sprites';
import type { Decoy } from '../core/types';

const permen = (c: string): string =>
  `<path d="M86 33 L101 31" stroke="${INK}" stroke-width="6"/><path d="M86 33 L101 31" stroke="#fff" stroke-width="2.5"/><circle cx="108" cy="30" r="9" fill="${c}" stroke="${INK}" stroke-width="3"/><path d="M104 30 q4 -6 8 0 q-4 5 -8 0" stroke="#fff" stroke-width="2" fill="none"/>`;

export const lollipop: Decoy = {
  id: 'lollipop', name: 'Pengemut lolipop', hint: 'Permen, bukan rokok. Nggak ada asapnya.',
  kind: 'motor', weight: 3,
  sprites: [
    motor({ body: '#2f6bff', shirt: '#ffb92e', helmet: '#e4312b', extra: permen('#ff5fa2') }),
    motor({ body: '#12833f', shirt: '#e8e3f0', helmet: '#ffcf33', extra: permen('#ff5fa2') }),
  ],
  quips: ['Ini permen, Bang!', 'Lolipopku jatuh!', 'Saya nggak ngerokok!'],
};
