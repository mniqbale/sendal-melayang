import { person } from '../art/people';
import type { Egg } from './types';

export const paketCod: Egg = {
  id: 'paket-cod',
  title: 'Bukan Paket Saya!',
  basis: 'Terinspirasi perdebatan kurir dan pembeli soal paket bayar di tempat, sampai motornya menutup jalan.',
  cast: {
    kurir: { name: 'Kurir', role: 'saksi', x: 0.2, sprite: person({ shirt: '#ff7a3d', pants: '#2a2233', hair: '#2a2233' }) },
    ibu: { name: 'Istrinya', role: 'saksi', x: 0.47, entersAt: 4, sprite: person({ shirt: '#7b3fa0', pants: '#2a2233', hair: '#2a2233' }) },
    bapak: { name: 'Bapak pembeli', role: 'pelanggar', x: 0.77, flip: true, sprite: person({ shirt: '#fffdf5', pants: '#2a2233', hair: '#2a2233' }) },
  },
  lines: [
    { who: 'kurir', text: 'Paket bayar di tempat, Pak.' },
    { who: 'bapak', text: 'Saya nggak pesan apa-apa!', excuse: true },
    { who: 'kurir', text: 'Ini ada nama sama foto Bapak.' },
    { who: 'bapak', text: 'Itu kembaran saya, Bang!', excuse: true },
    { who: 'ibu', text: 'Lho, paket siapa itu?' },
    { who: 'bapak', text: 'Bukan siapa-siapa, Bu! Ini sal...', excuse: true },
  ],
  stamp: 'BAYAR DULU!',
  slapped: {
    bapak: [
      { who: 'kurir', text: 'Itu bonus dari toko, Pak.' },
      { who: 'bapak', text: 'Aduh! Saya nggak pesan ini juga!' },
    ],
    kurir: [
      { who: 'kurir', text: 'Saya cuma ngantar, Bang!' },
      { who: 'bapak', text: 'Nah, kirim balik aja itu.' },
    ],
    ibu: [
      { who: 'ibu', text: 'SIAPA YANG LEMPAR?!' },
      { who: 'bapak', text: 'Bukan saya, Bu! Sumpah!' },
    ],
  },
  watched: [
    { who: 'ibu', text: 'Bapak beli burung lagi, ya?' },
    { who: 'bapak', text: 'Burungnya yang milih saya, Bu.' },
  ],
};
