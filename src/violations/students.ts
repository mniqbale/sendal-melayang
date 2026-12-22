import { pillion } from '../art/crew';
import { motor } from '../art/sprites';
import type { Violation } from '../core/types';

/** Anak-anak tidak pernah ditampol. Mereka ditegur, lalu digiring pulang emak-emak. */
export const students: Violation = {
  id: 'students', name: 'Anak sekolah bonceng tiga', hint: 'Seragam putih, tiga di satu motor. Ditegur aja.',
  points: 130, behavior: 'straight', weight: 2, punishment: 'escort',
  sprites: [
    motor({ body: '#5f7fd1', shirt: '#fffdf5', hair: '#2a2233', pants: '#8f87a3', back: pillion(1, { shirt: '#fffdf5', hair: '#6b3f22' }) + pillion(0, { shirt: '#fffdf5', hair: '#2a2233' }) }),
  ],
  quips: ['Yah, ketahuan Emak!', 'Jangan bilang guru!', 'Tadi angkotnya penuh...', 'Iya, iya, turun...'],
};
