import { pillion } from '../art/crew';
import { motor } from '../art/sprites';
import type { Violation } from '../core/types';

/** Bonceng tiga, semuanya orang dewasa. */
export const bigThree: Violation = {
  id: 'bigThree', name: 'Bonceng tiga', hint: 'Satu motor, tiga orang, nol helm.',
  points: 130, behavior: 'straight', weight: 3, punishment: 'launch', speed: 1.1,
  sprites: [
    motor({ body: '#ff5fa2', shirt: '#7df3ff', hair: '#6b3f22', back: pillion(1, { shirt: '#ffcf33', hair: '#a8324a', long: true }) + pillion(0, { shirt: '#7b3fa0', hair: '#2a2233', long: true }) }),
    motor({ body: '#2d9cb0', shirt: '#e4312b', hair: '#2a2233', back: pillion(1, { shirt: '#3aa655', hair: '#6b3f22' }) + pillion(0, { shirt: '#fffdf5', hair: '#2a2233' }) }),
  ],
  quips: ['Geser dikit, sempit!', 'Muat kok, muat!', 'Helmnya gantian!', 'Pelan-pelan, aku jatuh!', 'Nggak ada polisi, kan?'],
};
