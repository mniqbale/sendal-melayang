import { pushed, towing } from '../art/trucks';
import type { Violation } from '../core/types';

export const footPush: Violation = {
  id: 'footPush', name: 'Stut motor', hint: 'Motor mogok didorong pakai kaki sambil ngebut.',
  points: 150, behavior: 'straight', weight: 2, punishment: 'launch', kind: 'stut', speed: 1.2,
  sprites: [pushed()],
  quips: ['Bengkelnya deket, kok!', 'Kakiku kram!', 'Remnya di siapa, nih?!', 'Setia kawan, Bang!'],
};

export const wildTow: Violation = {
  id: 'wildTow', name: 'Derek asal-asalan', hint: 'Mobil tarik mobil, ngebut, tanpa tanda apa pun.',
  points: 170, behavior: 'straight', weight: 2, punishment: 'launch', kind: 'derek', speed: 1.2,
  sprites: [towing(false)],
  quips: ['Talinya tali jemuran!', 'Yang belakang ngerem dong!', 'Hemat ongkos derek!', 'Pelan, Bro! PELAN!'],
};
