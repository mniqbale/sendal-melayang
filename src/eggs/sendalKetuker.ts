import { person } from '../art/people';
import type { Egg } from './types';

export const sendalKetuker: Egg = {
  id: 'sendal-ketuker',
  title: 'Sendalku Mana?',
  basis: 'Kejadian yang pernah dialami hampir semua orang: pulang dari musala, sendalnya sudah bukan yang tadi.',
  cast: {
    bapak: { name: 'Bapak nyeker', role: 'saksi', x: 0.2, sprite: person({ shirt: '#fffdf5', pants: '#2a2233', hair: '#2a2233' }) },
    marbot: { name: 'Penjaga musala', role: 'petugas', x: 0.47, entersAt: 2, sprite: person({ shirt: '#12833f', pants: '#2a2233', hair: '#2a2233' }) },
    pemuda: { name: 'Pemuda', role: 'pelanggar', x: 0.77, flip: true, sprite: person({ shirt: '#1746a2', pants: '#2a2233', hair: '#2a2233' }) },
  },
  lines: [
    { who: 'bapak', text: 'Itu sendal saya yang kiri!' },
    { who: 'pemuda', text: 'Sendal mah mirip semua, Pak!', excuse: true },
    { who: 'marbot', text: 'Itu kiri biru, kanan merah, Dek.' },
    { who: 'pemuda', text: 'Ini lagi tren di kota, Pak!', excuse: true },
    { who: 'bapak', text: 'Kaki saya mateng di aspal, nih!' },
    { who: 'pemuda', text: 'Saya cuma pinjam sampai Leba...', excuse: true },
  ],
  stamp: 'BALIKIN!',
  slapped: {
    pemuda: [
      { who: 'bapak', text: 'KENA! PAKAI SENDAL JUGA!' },
      { who: 'pemuda', text: 'Aduh! Ini ukuran berapa?!' },
    ],
    marbot: [
      { who: 'marbot', text: 'Aduh! Sendal ini saya simpan.' },
      { who: 'bapak', text: 'Lho, nambah lagi koleksinya.' },
    ],
    bapak: [
      { who: 'bapak', text: 'ADUH! Eh... ini pas di kaki.' },
      { who: 'pemuda', text: 'Tuh kan, rezeki, Pak.' },
    ],
  },
  watched: [
    { who: 'marbot', text: 'Sendal saya juga hilang, Pak.' },
    { who: 'pemuda', text: 'Oh. Yang saya pakai ini, ya?' },
  ],
};
