import { person } from '../art/people';
import { motor } from '../art/sprites';
import type { Egg } from './types';

export const kontenDadakan: Egg = {
  id: 'konten-dadakan',
  title: 'Konten Dadakan',
  basis: 'Kreator konten mencegat pemotor lawan arah di Tebet, Jakarta Selatan, Agustus 2023, sampai polisi datang.',
  cast: {
    kreator: { name: 'Kreator', role: 'saksi', x: 0.19, sprite: person({ shirt: '#ff5fa2', pants: '#2a2233', hair: '#ffcf33', selfie: true }) },
    petugas: { name: 'Petugas', role: 'petugas', x: 0.46, entersAt: 4, sprite: person({ shirt: '#f4f0e6', vest: '#b8e01f', pants: '#4b3a55', hat: '#fffdf5', whistle: true, skin: '#c98a5e' }) },
    pemotor: { name: 'Pemotor', role: 'pelanggar', x: 0.77, flip: true, scale: 0.92, sprite: motor({ body: '#7b3fa0', shirt: '#ff7a3d', helmet: '#1746a2', angry: true }) },
  },
  lines: [
    { who: 'kreator', text: 'Guys, kita cegat satu!' },
    { who: 'pemotor', text: 'Cuma bentar doang, Bang!', excuse: true },
    { who: 'kreator', text: 'Bentar versi siapa?' },
    { who: 'pemotor', text: 'Muternya jauh, capek!', excuse: true },
    { who: 'petugas', text: 'Ini ada apa, rame-rame?' },
    { who: 'pemotor', text: 'Yang penting nggak lawan or...', excuse: true },
  ],
  stamp: 'PLAK!',
  slapped: {
    pemotor: [
      { who: 'kreator', text: 'WAH, KENA! Rekam, rekam!' },
      { who: 'pemotor', text: 'Aduh! Siapa yang nimpuk?!' },
    ],
    kreator: [
      { who: 'kreator', text: 'KONTENKU!' },
      { who: 'pemotor', text: 'Nah, itu baru konten.' },
    ],
    petugas: [
      { who: 'petugas', text: 'Aduh! Sandalnya saya sita.' },
      { who: 'kreator', text: 'Bukan saya, Pak!' },
    ],
  },
  watched: [
    { who: 'petugas', text: 'Putar balik sekarang.' },
    { who: 'kreator', text: 'Jangan lupa like, guys!' },
  ],
};
