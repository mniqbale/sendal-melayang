import { motor } from '../art/sprites';
import type { Violation } from '../core/types';

/**
 * Karakter langka. Masing-masing baru bisa muncul setelah kejadian viralnya diikuti sampai habis
 * (unlockedBy). Sebelum itu mereka tidak pernah lewat, dan di Buku Anomali cuma terlihat "???".
 */
const rare = { weight: 0.4, points: 300 } as const;
const spare = [motor({ body: '#8f87a3', shirt: '#ffcf33', helmet: '#e4312b' })];

export const naikTroli: Violation = {
  ...rare, id: 'naikTroli', name: 'Naik troli belanja', hint: 'Live terus, walau trolinya nggak punya rem.', behavior: 'weave', punishment: 'launch', unlockedBy: 'konten-dadakan', speed: 1.1, sprites: spare,
  quips: ['Guys, remnya mana, guys?!', 'Tap tap layarnya!', 'Ini troli promo, Bang!', 'Penontonku naik dua!', 'Kena, tapi jadi konten!'],
};
export const naikKeretaKardus: Violation = {
  ...rare, id: 'naikKeretaKardus', name: 'Naik kereta kardus', hint: 'Keretanya kardus, larinya beneran.', behavior: 'straight', punishment: 'launch', unlockedBy: 'sidang-palang', speed: 1.25, sprites: spare,
  quips: ['Tut tut! Minggir semua!', 'Kereta nggak bisa ngerem!', 'Katanya dahulukan kereta!', 'Gerbongku penyok!', 'Stasiun berikutnya: aduh!'],
};
export const naikBan: Violation = {
  ...rare, id: 'naikBan', name: 'Naik ban raksasa', hint: 'Motornya diangkat petugas, bannya masih ada.', behavior: 'weave', punishment: 'launch', unlockedBy: 'angkat-ban', speed: 1.15, sprites: spare,
  quips: ['Motorku diangkat, bannya nggak!', 'Jangan ditiup, nanti belok!', 'Aku nggak bisa turun!', 'Satu ban, bebas pajak!', 'Bocor! Bocor halus!'],
};
export const naikBubur: Violation = {
  ...rare, id: 'naikBubur', name: 'Naik mangkok bubur', hint: 'Diaduk sambil jalan. Kerupuknya ke mana-mana.', behavior: 'straight', punishment: 'foam', unlockedBy: 'debat-bubur', speed: 0.8, sprites: spare,
  quips: ['Diaduk, biar kencang!', 'Awas, kuahnya tumpah!', 'Kerupukku lembek semua!', 'Ini sarapan, bukan kendaraan!', 'Yang nggak diaduk, minggir!'],
};
export const naikKursi: Violation = {
  ...rare, id: 'naikKursi', name: 'Naik kursi kantor', hint: 'Atasnya kemeja, bawahnya kolor.', behavior: 'laneSplit', punishment: 'launch', unlockedBy: 'rapat-daring', speed: 1.2, sprites: spare,
  quips: ['Bapak, Ibu, izin share screen!', 'Aku lagi mute, Bang!', 'Jangan sorot ke bawah!', 'Kerja dari jalan, Bos!', 'Sinyalku! Sinyalku!'],
};
export const naikSendal: Violation = {
  ...rare, id: 'naikSendal', name: 'Selancar sendal', hint: 'Sendalnya kegedean, pemiliknya masih nyari.', behavior: 'weave', punishment: 'turnBack', unlockedBy: 'sendal-ketuker', speed: 1.3, sprites: spare,
  quips: ['Ukuran seratus dua belas!', 'Yang kanan masih di rumah!', 'Sendal kok ditampol sendal!', 'Iya, iya, kubalikin!', 'Awas, ombak aspal!'],
};
export const naikOdong: Violation = {
  ...rare, id: 'naikOdong', name: 'Om-om naik odong-odong', hint: 'Umur kepala empat, jiwanya masih lima tahun.', behavior: 'straight', punishment: 'scram', unlockedBy: 'odong-odong', speed: 0.65, sprites: spare,
  quips: ['Hiyaa! Ayo, Kuda!', 'Koinnya masih ada tiga!', 'Istriku jangan dikasih tahu!', 'Kudaku kaget, Pak!', 'Satu putaran lagi!'],
};
export const naikKardus: Violation = {
  ...rare, id: 'naikKardus', name: 'Naik kardus paket', hint: 'Mengirim diri sendiri, ongkirnya gratis.', behavior: 'straight', punishment: 'turnBack', unlockedBy: 'paket-cod', speed: 1, sprites: spare,
  quips: ['Aku dikembalikan ke penjual!', 'Jangan dibanting, isinya aku!', 'Bubble wrap-nya jangan dipencet!', 'Bayar di tempat, Bang!', 'Ongkirku gratis!'],
};
