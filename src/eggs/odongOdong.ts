import { person } from '../art/people';
import type { Egg } from './types';

export const odongOdong: Egg = {
  id: 'odong-odong',
  title: 'Giliran Siapa?',
  basis: 'Odong-odong keliling yang antreannya panjang, dan yang paling lama naik ternyata bukan anak-anak.',
  cast: {
    abang: { name: 'Abang odong-odong', role: 'saksi', x: 0.2, sprite: person({ shirt: '#e8836b', pants: '#2a2233', hair: '#2a2233' }) },
    ibu: { name: 'Ibu daster', role: 'saksi', x: 0.47, entersAt: 2, sprite: person({ shirt: '#7b3fa0', pants: '#2a2233', hair: '#2a2233' }) },
    om: { name: 'Om-om', role: 'pelanggar', x: 0.77, flip: true, sprite: person({ shirt: '#c98a5e', pants: '#2a2233', hair: '#2a2233' }) },
  },
  lines: [
    { who: 'abang', text: 'Om, ini buat anak-anak...' },
    { who: 'om', text: 'Jiwa saya masih lima tahun!', excuse: true },
    { who: 'ibu', text: 'Anak saya antre dari jam tiga!' },
    { who: 'om', text: 'Satu lagu lagi, Bu. Satu lagu!', excuse: true },
    { who: 'abang', text: 'Itu udah lagu kedua puluh, Om.' },
    { who: 'om', text: 'Saya bayarnya pakai kenang...', excuse: true },
  ],
  stamp: 'TURUN!',
  slapped: {
    om: [
      { who: 'ibu', text: 'NAH! GANTIAN!' },
      { who: 'om', text: 'Aduh! Kudanya jangan ditampol!' },
    ],
    abang: [
      { who: 'abang', text: 'Kok saya?! Saya cuma muter!' },
      { who: 'om', text: 'Lanjut, Bang. Jangan berhenti.' },
    ],
    ibu: [
      { who: 'ibu', text: 'SAYA INI ANTRE, LHO!' },
      { who: 'om', text: 'Sabar, Bu. Dikit lagi reff.' },
    ],
  },
  watched: [
    { who: 'ibu', text: 'Maaf ya, Bang. Itu suami saya.' },
    { who: 'abang', text: 'Berarti tagihannya ke Ibu?' },
  ],
};
