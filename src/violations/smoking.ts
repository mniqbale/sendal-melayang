import { motor } from '../art/sprites';
import type { Violation } from '../core/types';

// Semuanya pakai helm. Kalau tidak, pemain cukup mencari yang tidak berhelm.
const sprites = [
  motor({ body: '#2f6bff', shirt: '#ffb92e', helmet: '#e4312b', smoking: true }),
  motor({ body: '#12833f', shirt: '#e8e3f0', helmet: '#ffcf33', smoking: true }),
  motor({ body: '#e4312b', shirt: '#5f7fd1', helmet: '#fffdf5', smoking: true, skin: '#c98a5e' }),
];

export const smoking: Violation = {
  id: 'smoking', name: 'Perokok di motor', hint: 'Ada bara dan asap di mulutnya.',
  points: 100, behavior: 'straight', weight: 3, punishment: 'foam', smoke: 'rokok', sprites,
  quips: ['Rokok baru nyala!', 'Abunya ke belakang!', 'Uhuk uhuk!', 'Sebatang doang, Bang!'],
};
