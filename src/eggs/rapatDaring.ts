import { person } from '../art/people';
import type { Egg } from './types';

export const rapatDaring: Egg = {
  id: 'rapat-daring',
  title: 'Rapat di Atas Motor',
  basis: 'Terinspirasi kebiasaan ikut rapat daring sambil berkendara.',
  cast: {
    polisi: { name: 'Pak Polisi', role: 'petugas', x: 0.2, sprite: person({ shirt: '#5a4636', pants: '#2a2233', hair: '#2a2233' }) },
    bos: { name: 'Pak Bos', role: 'saksi', x: 0.47, entersAt: 6, sprite: person({ shirt: '#6b6480', pants: '#2a2233', hair: '#2a2233' }) },
    karyawan: { name: 'Karyawan', role: 'pelanggar', x: 0.77, flip: true, sprite: person({ shirt: '#fffdf5', pants: '#2a2233', hair: '#2a2233' }) },
  },
  lines: [
    { who: 'polisi', text: 'Mas, laptopnya ditutup dulu.' },
    { who: 'karyawan', text: 'Saya lagi rapat, Pak. Penting!', excuse: true },
    { who: 'polisi', text: 'Rapat kok di lampu merah?' },
    { who: 'karyawan', text: 'Bos taunya saya di kantor, Pak!', excuse: true },
    { who: 'polisi', text: 'Itu kameranya nyala, Mas.' },
    { who: 'karyawan', text: 'Tenang, Bos nggak bakal li...', excuse: true },
  ],
  stamp: 'KELUAR RAPAT!',
  slapped: {
    karyawan: [
      { who: 'polisi', text: 'Wah, koneksinya putus.' },
      { who: 'karyawan', text: 'Aduh! Aku ke-kick dari rapat!' },
    ],
    polisi: [
      { who: 'polisi', text: 'Aduh! Sandalnya saya sita.' },
      { who: 'karyawan', text: 'Itu bukan dari saya, Pak!' },
    ],
    bos: [
      { who: 'bos', text: 'SIAPA YANG BERANI?!' },
      { who: 'karyawan', text: 'Pak Bos?! Kok di sini?!' },
    ],
  },
  watched: [
    { who: 'bos', text: 'Saya di belakang kamu, Bud.' },
    { who: 'karyawan', text: 'Pak... suaranya... putus-putus...' },
  ],
};
