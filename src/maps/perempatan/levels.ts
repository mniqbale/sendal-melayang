import { juraganKnalpot, nyonyaParkir, rajaKlakson, sultanHoreg } from '../../bosses';
import { makeLevels } from '../../core/levels';
import { ambulance, cargo, coffeeBike, dawetCart, goodsTruck, lollipop, passenger, pullCart, sateCart, sweeper, tofuTruck } from '../../decoys';
import { bigThree, leftTurn, loudPipe, moge, mogeBoss, parkedAngkot, phone, smoking, soundHoreg, students, uTurn, wheelie, wildAngkot, wrongWay, zebra } from '../../violations';

const base = [smoking, zebra, wrongWay];
const two = [...base, bigThree, loudPipe];
const four = [...two, phone, uTurn];
const five = [...four, wheelie];
const seven = [...five, students, wildAngkot, soundHoreg];
const gang = { member: moge, boss: mogeBoss, count: 4 };

export const level = makeLevels([
  { title: 'Pemanasan', intro: base, violations: base },
  { title: 'Lihat dulu, baru tampol', intro: [lollipop, bigThree, loudPipe], violations: two, decoys: [lollipop, cargo] },
  { title: 'Tot-tot-wiu-wiu', intro: [], convoy: true, note: 'Konvoi bakal lewat. Sandalmu nggak mempan, jadi simpan emosimu buat manggil emak-emak.' },
  { title: 'Siapa yang pegang HP?', intro: [phone, passenger, uTurn], violations: four, decoys: [lollipop, passenger, cargo], note: 'Mulai rame! Pedagang dan petugas kebersihan lagi kerja, jangan ditampol.' },
  { title: 'Minggir, kami touring!', intro: [moge, mogeBoss, wheelie], violations: five, gang },
  { title: 'Konvoi balik lagi', intro: [], convoy: true, note: 'Rombongannya balik, dan jalanan sudah lebih rame.' },
  { title: 'Satu kampung dengar', intro: [soundHoreg, students, wildAngkot], violations: seven },
  { title: 'Kiri nggak selalu boleh', intro: [leftTurn, parkedAngkot, ambulance], violations: [...seven, leftTurn, parkedAngkot], siren: ambulance },
], { bosses: [juraganKnalpot, rajaKlakson, nyonyaParkir, sultanHoreg], endless: 'Jam pulang kerja', siren: ambulance, gang, vendors: [sweeper, coffeeBike, tofuTruck, goodsTruck, dawetCart, pullCart, sateCart] });
