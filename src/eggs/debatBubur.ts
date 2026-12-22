import { person } from '../art/people';
import type { Egg } from './types';

export const debatBubur: Egg = {
  id: 'debat-bubur',
  title: 'Debat Bubur',
  basis: 'Debat abadi di warung bubur: diaduk atau tidak. Biasanya sambil parkir motor di badan jalan.',
  cast: {
    takaduk: { name: 'Tim tidak diaduk', role: 'saksi', x: 0.2, sprite: person({ shirt: '#1746a2', pants: '#2a2233', hair: '#2a2233' }) },
    tukang: { name: 'Tukang bubur', role: 'saksi', x: 0.47, entersAt: 4, sprite: person({ shirt: '#8a5a3a', pants: '#2a2233', hair: '#2a2233' }) },
    aduk: { name: 'Tim diaduk', role: 'pelanggar', x: 0.77, flip: true, sprite: person({ shirt: '#d92323', pants: '#2a2233', hair: '#2a2233' }) },
  },
  lines: [
    { who: 'takaduk', text: 'Bubur kok diaduk, kayak semen!' },
    { who: 'aduk', text: 'Diaduk itu biar rasanya rata!', excuse: true },
    { who: 'takaduk', text: 'Rata kayak aspal, maksudnya?' },
    { who: 'aduk', text: 'Yang nggak diaduk nggak bernyali!', excuse: true },
    { who: 'tukang', text: 'Mas, motornya nutupin jalan...' },
    { who: 'aduk', text: 'Bentar, Bang. Ini soal harga di...', excuse: true },
  ],
  stamp: 'ADUK!',
  slapped: {
    aduk: [
      { who: 'takaduk', text: 'NAH, SEKARANG KAMU YANG DIADUK!' },
      { who: 'aduk', text: 'Aduh! Kerupukku jatuh!' },
    ],
    takaduk: [
      { who: 'takaduk', text: 'LHO, BUBURKU JADI KEADUK!' },
      { who: 'aduk', text: 'Nah, sekarang kita satu tim.' },
    ],
    tukang: [
      { who: 'tukang', text: 'Kok saya?! Saya netral!' },
      { who: 'aduk', text: 'Maaf, Bang. Bungkus satu.' },
    ],
  },
  watched: [
    { who: 'tukang', text: 'Dari tadi belum ada yang bayar.' },
    { who: 'takaduk', text: 'Ya udah, diaduk aja deh, Bang.' },
  ],
};
