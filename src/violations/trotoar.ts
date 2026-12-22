import { person } from '../art/people';
import { mobil, motor } from '../art/sprites';
import type { Violation } from '../core/types';

/*
 * Anomali di luar jalan raya. Muncul di semua map mulai level 2 (lihat PlayScene.refreshBonus).
 * Menambah yang baru: isi `place`, daftarkan gambarnya di PHOTO_FOR, dan tulis di docs/MENAMBAH-PELANGGAR.md.
 */

export const motorTrotoar: Violation = {
  id: 'motorTrotoar', name: 'Motor naik trotoar', hint: 'Jalan raya macet dikit, trotoar dianggap jalan tol.',
  points: 150, behavior: 'straight', weight: 1.2, punishment: 'launch', place: 'trotoar',
  sprites: [motor({ body: '#2d9cb0', shirt: '#ff7a3d', helmet: '#ffcf33' })],
  quips: ['Cuma lewat dikit!', 'Jalannya macet, Pak!', 'Permisi, permisi!', 'Trotoar kan buat umum!', 'Pejalan kaki minggir dulu!', 'Saya buru-buru, Bang!'],
};

export const parkirTrotoar: Violation = {
  id: 'parkirTrotoar', name: 'Parkir di trotoar', hint: 'Mobil berhenti di trotoar depan toko. Pejalan kaki disuruh minggir.',
  points: 170, behavior: 'block', weight: 1, punishment: 'launch', kind: 'mobil', kinds: ['bak', 'angkot'], place: 'depanToko', stopSeconds: 6,
  sprites: [mobil('#5f7fd1', '#3d5a96')],
  quips: ['Bentar, beli pulsa!', 'Nggak ada tempat lagi!', 'Kan cuma sebentar!', 'Tukang parkirnya bolehin!', 'Lampu hazard udah nyala!', 'Paling lima menit!'],
};

export const buangSampah: Violation = {
  id: 'buangSampah', name: 'Buang sampah sembarangan', hint: 'Bungkus plastik dilempar ke trotoar, padahal tong sampahnya dekat.',
  points: 140, behavior: 'straight', weight: 1, punishment: 'launch', kind: 'sepeda', place: 'trotoar', speed: 0.6,
  sprites: [person({ shirt: '#ff7a3d', pants: '#3d5a96' })],
  quips: ['Nanti ada yang nyapu!', 'Cuma plastik kecil!', 'Tong sampahnya jauh!', 'Semua orang juga gitu!', 'Lho, itu bukan punya saya!', 'Biar tukang sapu ada kerjaan!'],
};

export const coretTembok: Violation = {
  id: 'coretTembok', name: 'Corat-coret tembok', hint: 'Remaja bawa pilok, berdiri di depan tembok toko.',
  points: 160, behavior: 'block', weight: 0.8, punishment: 'launch', kind: 'sepeda', place: 'depanToko', stopSeconds: 7,
  sprites: [person({ shirt: '#2a2233', pants: '#5f7fd1', hat: '#d92323' })],
  quips: ['Ini seni, Bang!', 'Biar temboknya ceria!', 'Tanda tangan doang!', 'Kemarin juga udah ada!', 'Ini mural, bukan coretan!', 'Nanti saya gambar Bapak!'],
};

export const petasan: Violation = {
  id: 'petasan', name: 'Nyalain petasan', hint: 'Jongkok di trotoar sambil pegang korek. Bentar lagi DUAR.',
  points: 170, behavior: 'block', weight: 0.7, punishment: 'launch', kind: 'sepeda', place: 'trotoar', stopSeconds: 5,
  sprites: [person({ shirt: '#12833f', pants: '#4b3a55' })],
  quips: ['Biar rame!', 'Tradisi, Bang!', 'Cuma satu kok!', 'Nggak bakal meledak!', 'Tutup kuping, Bang!', 'Lho, kok nggak nyala?'],
};

export const ojolNgetem: Violation = {
  id: 'ojolNgetem', name: 'Ngetem di trotoar', hint: 'Motor parkir di trotoar, pengendaranya asyik main HP.',
  points: 150, behavior: 'block', weight: 0.9, punishment: 'launch', place: 'trotoar', stopSeconds: 8,
  sprites: [motor({ body: '#12833f', shirt: '#12833f', helmet: '#12833f' })],
  quips: ['Nunggu orderan, Bang!', 'Bentar lagi pindah!', 'Di jalan nanti diklakson!', 'Lagi narik, eh, lagi nunggu!', 'Bintang lima ya, Bang!', 'Aplikasinya lagi sepi!'],
};
