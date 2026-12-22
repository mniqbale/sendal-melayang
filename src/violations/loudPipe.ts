import { INK, motor } from '../art/sprites';
import type { Violation } from '../core/types';

const pipe = `<path d="M44 90 L2 74" stroke="${INK}" stroke-width="20"/><path d="M44 90 L4 75" stroke="#c9c4d4" stroke-width="12"/><circle cx="4" cy="75" r="9" fill="${INK}"/>`;

export const loudPipe: Violation = {
  id: 'loudPipe', name: 'Knalpot brong', hint: 'Knalpot segede gaban, asap hitam, ngebut.',
  points: 160, behavior: 'laneSplit', weight: 2, punishment: 'launch', speed: 1.75, smoke: 'knalpot',
  sprites: [
    motor({ body: '#2a2233', shirt: '#7ed957', helmet: '#ff5a1f', angry: true, extra: pipe }),
    motor({ body: '#c01b1b', shirt: '#2a2233', helmet: '#fffdf5', angry: true, extra: pipe }),
  ],
  quips: ['Suaranya merdu, kan?', 'Breng breng breng!', 'Biar semua nengok!', 'Yang berisik siapa?!', 'Baru ganti knalpot!'],
};
