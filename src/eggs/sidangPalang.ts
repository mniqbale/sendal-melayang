import { person } from '../art/people';
import { motor } from '../art/sprites';
import type { Egg } from './types';

export const sidangPalang: Egg = {
  id: 'sidang-palang',
  title: 'Sidang Palang',
  basis: 'Terinspirasi kebiasaan menerobos palang kereta. KAI mencatat 118 dari 134 kecelakaan perlintasan sampai 22 Juni 2026 dipicu penerobos.',
  cast: {
    penjaga: { name: 'Penjaga palang', role: 'petugas', x: 0.2, sprite: person({ shirt: '#1746a2', pants: '#2a2233', vest: '#ff7a3d', hat: '#ffcf33', whistle: true }) },
    ibu: { name: 'Ibu pengantre', role: 'saksi', x: 0.46, entersAt: 2, sprite: person({ shirt: '#3aa655', pants: '#7b3fa0', hair: '#c2267a', skin: '#e0ab80' }) },
    penerobos: { name: 'Penerobos', role: 'pelanggar', x: 0.77, flip: true, scale: 0.92, sprite: motor({ body: '#e4312b', shirt: '#2d9cb0', helmet: '#fffdf5', angry: true }) },
  },
  lines: [
    { who: 'penjaga', text: 'Pak, palangnya sudah turun!' },
    { who: 'penerobos', text: 'Keretanya aja belum kelihatan!', excuse: true },
    { who: 'ibu', text: 'Saya antre dari tadi, lho.' },
    { who: 'penerobos', text: 'Saya buru-buru, Bu!', excuse: true },
    { who: 'penjaga', text: 'Keretanya juga buru-buru.' },
    { who: 'penerobos', text: 'Palangnya yang kecepetan tur...', excuse: true },
  ],
  stamp: 'PLAK!',
  slapped: {
    penerobos: [
      { who: 'ibu', text: 'NAH! DARI TADI, KEK!' },
      { who: 'penerobos', text: 'Aduh! Kok saya?!' },
    ],
    penjaga: [
      { who: 'penjaga', text: 'Aduh! Sandal ini saya tahan.' },
      { who: 'ibu', text: 'Kok petugasnya yang kena?!' },
    ],
    ibu: [
      { who: 'ibu', text: 'SAYA INI ANTRE, LHO!' },
      { who: 'penerobos', text: 'Sabar, Bu. Sabar.' },
    ],
  },
  watched: [
    { who: 'penjaga', text: 'Tuh, keretanya lewat.' },
    { who: 'penerobos', text: 'Oh. Iya. Makasih, Pak.' },
  ],
};
