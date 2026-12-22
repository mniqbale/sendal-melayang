import { person } from '../art/people';
import { motor } from '../art/sprites';
import type { Egg } from './types';

export const angkatBan: Egg = {
  id: 'angkat-ban',
  title: 'Angkat Ban',
  basis: 'Petugas mengangkat ban depan pemotor lawan arah dan memutarnya ke arah yang benar, di belakang Pasar Cibinong, Bogor, November 2025.',
  cast: {
    petugas: { name: 'Petugas', role: 'petugas', x: 0.2, sprite: person({ shirt: '#f4f0e6', vest: '#b8e01f', pants: '#4b3a55', hat: '#fffdf5', whistle: true, skin: '#c98a5e' }) },
    pedagang: { name: 'Pedagang', role: 'saksi', x: 0.47, entersAt: 2, sprite: person({ shirt: '#e8836b', pants: '#3d5a96', hair: '#2a2233' }) },
    pemotor: { name: 'Pemotor', role: 'pelanggar', x: 0.77, flip: true, scale: 0.92, sprite: motor({ body: '#e4312b', shirt: '#ffb92e', helmet: '#2d9cb0', angry: true }) },
  },
  lines: [
    { who: 'petugas', text: 'Putar balik, Mas. Satu arah.' },
    { who: 'pemotor', text: 'Rumah saya di situ, Pak!', excuse: true },
    { who: 'pedagang', text: 'Kemarin bilangnya di sana.' },
    { who: 'pemotor', text: 'Semua juga lewat sini!', excuse: true },
    { who: 'petugas', text: 'Saya angkat bannya, ya?' },
    { who: 'pemotor', text: 'Silakan kalau ku...', excuse: true },
  ],
  stamp: 'BALIK KANAN!',
  slapped: {
    pemotor: [
      { who: 'pedagang', text: 'WAH, SANDALNYA TERBANG!' },
      { who: 'pemotor', text: 'Aduh! Dari mana itu?!' },
    ],
    petugas: [
      { who: 'petugas', text: 'Ini barang bukti.' },
      { who: 'pemotor', text: 'Bukan saya, sumpah!' },
    ],
    pedagang: [
      { who: 'pedagang', text: 'DAGANGAN SAYA!' },
      { who: 'petugas', text: 'Siapa lempar-lempar sandal?' },
    ],
  },
  watched: [
    { who: 'petugas', text: 'Satu, dua, angkat!' },
    { who: 'pedagang', text: 'Nah, gitu kan enak.' },
  ],
};
