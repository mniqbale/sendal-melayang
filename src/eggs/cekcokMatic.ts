import { person } from '../art/people';
import { motor } from '../art/sprites';
import type { Egg } from './types';

/**
 * Dua ibu-ibu pemotor senggolan di jalan, lalu cekcok sampai polisi capek. Celetukan
 * "naik anjing aja" di akhir membuka anomali langka Naik Anjing (src/violations/naikAnjing.ts).
 */
export const cekcokMatic: Egg = {
  id: 'cekcok-matic',
  title: 'Naik Anjing Aja, Bu!',
  basis: 'Terinspirasi video viral cekcok dua ibu pemotor setelah senggolan, yang melahirkan celetukan "naik anjing aja".',
  cast: {
    ungu: { name: 'Ibu helm ungu', role: 'saksi', x: 0.24, sprite: person({ shirt: '#9b59b6', pants: '#7b3fa0', hair: '#5b2a86', skin: '#e0ab80' }) },
    polisi: { name: 'Pak Polisi', role: 'petugas', x: 0.5, entersAt: 3, sprite: person({ shirt: '#5a4636', vest: '#b8e01f', pants: '#2a2233', hat: '#fffdf5', whistle: true, skin: '#c98a5e' }) },
    pink: { name: 'Ibu helm pink', role: 'pelanggar', x: 0.75, flip: true, sprite: person({ shirt: '#ff8fc0', pants: '#c2267a', hair: '#2a2233', skin: '#e0ab80' }) },
  },
  props: [{ key: 'motor', x: 0.5, sprite: motor({ body: '#ff8fc0', shirt: '#ff8fc0', helmet: '#ff5fa2' }) }],
  lines: [
    { who: 'ungu', text: 'Ibu tuh sein kiri, belok kanan!' },
    { who: 'pink', text: 'Lho, saya kan udah pelan!', excuse: true },
    { who: 'polisi', text: 'Bu, Bu, minggir dulu, macet!' },
    { who: 'pink', text: 'Pak, dia yang nabrak duluan!', excuse: true },
    { who: 'ungu', text: 'Ya kalo ibu ngga mau kena macet,' },
    { who: 'ungu', text: 'naik anjing aja bu, naik anjing!' },
    { who: 'pink', text: 'Situ aja yang naik anj...', excuse: true },
  ],
  stamp: 'PLAK!',
  slapped: {
    pink: [
      { who: 'ungu', text: 'NAH! KENA JUGA!' },
      { who: 'pink', text: 'Aduh! Siapa yang nimpuk?!' },
    ],
    ungu: [
      { who: 'ungu', text: 'LHO, KOK SAYA?!' },
      { who: 'pink', text: 'Rasain! Naik anjing sana!' },
    ],
    polisi: [
      { who: 'polisi', text: 'Aduh! Sandalnya saya sita.' },
      { who: 'ungu', text: 'Pak, tangkap yang pink!' },
    ],
  },
  watched: [
    { who: 'polisi', text: 'Sudah, Bu... saya capek.' },
    { who: 'pink', text: 'Oke liat ya besok! besok saya naik anjing!' },
  ],
};
