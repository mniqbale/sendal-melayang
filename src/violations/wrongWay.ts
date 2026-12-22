import { motor } from '../art/sprites';
import type { Violation } from '../core/types';

const sprites = [
  motor({ body: '#7b3fa0', shirt: '#ff7a3d', helmet: '#1746a2', angry: true }),
  motor({ body: '#ff7a3d', shirt: '#2d9cb0', helmet: '#fffdf5', angry: true }),
  motor({ body: '#2d9cb0', shirt: '#e86a9a', helmet: '#ffcf33', angry: true, skin: '#c98a5e' }),
];

export const wrongWay: Violation = {
  id: 'wrongWay', name: 'Pelawan arah', hint: 'Jalannya kebalik dari panah di aspal.',
  points: 150, behavior: 'againstFlow', weight: 2, punishment: 'turnBack', sprites,
  quips: ['Cuma bentar doang!', 'Muternya jauh, Bang!', 'Deket kok, deket!', 'Biasanya juga boleh!'],
};
