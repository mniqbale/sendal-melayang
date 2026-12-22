import { juraganKnalpot, nyonyaParkir, rajaKlakson, sultanHoreg } from '../../bosses';
import { makeLevels } from '../../core/levels';
import { ambulance, cargo, coffeeBike, couple, dawetCart, goodsTruck, pullCart, pushBike, safeTow, sateCart, sweeper, tofuTruck, vegCart } from '../../decoys';
import { bigThree, footPush, hitchhike, illegalParking, loudPipe, parkedAngkot, smoking, snackStop, soundHoreg, students, uTurn, wildAngkot, wildTow, wrongWay } from '../../violations';

const base = [illegalParking, wrongWay, smoking];
const two = [...base, snackStop, bigThree];
const four = [...two, parkedAngkot, hitchhike, uTurn];
const five = [...four, soundHoreg, footPush];
const seven = [...five, wildTow, students];

export const level = makeLevels([
  { title: 'Jalan milik bersama', intro: base, violations: base, note: 'Yang parkir sembarangan bikin jalan macet, dan Kota Kacau naik terus sampai kamu bertindak.' },
  { title: 'Gorengan lima ribu', intro: [snackStop, bigThree, vegCart], violations: two, decoys: [vegCart, cargo], note: 'Pedagang keliling lagi cari nafkah, jangan ditampol.' },
  { title: 'Konvoi nyasar ke pasar', intro: [], convoy: true, note: 'Konvoinya salah jalan, tapi tetap minta didahulukan. Siapkan emak-emak.' },
  { title: 'Dua lagi, berangkat!', intro: [parkedAngkot, hitchhike, uTurn], violations: four, decoys: [vegCart, cargo, couple] },
  { title: 'Genteng pada turun', intro: [soundHoreg, footPush, pushBike], violations: five, decoys: [vegCart, cargo, couple, pushBike] },
  { title: 'Pasar tumpah', intro: [], convoy: true },
  { title: 'Tali jemuran', intro: [wildTow, safeTow, students], violations: seven, decoys: [vegCart, cargo, couple, pushBike, safeTow] },
  { title: 'Kejar setoran', intro: [wildAngkot, loudPipe, ambulance], violations: [...seven, wildAngkot, loudPipe], siren: ambulance },
], { bosses: [nyonyaParkir, sultanHoreg, rajaKlakson, juraganKnalpot], endless: 'Pasar tumpah', siren: ambulance, spawn: [1.02, 0.34], vendorFrom: 3, vendors: [tofuTruck, dawetCart, coffeeBike, sateCart, pullCart, goodsTruck, sweeper] });
