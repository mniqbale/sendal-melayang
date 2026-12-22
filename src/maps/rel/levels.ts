import { juraganKnalpot, nyonyaParkir, rajaKlakson, sultanHoreg } from '../../bosses';
import { makeLevels } from '../../core/levels';
import { ambulance, cargo, coffeeBike, couple, dawetCart, goodsTruck, lollipop, pullCart, pushBike, safeTow, sateCart, sweeper, tofuTruck } from '../../decoys';
import { bigThree, footPush, gateRunner, hitchhike, loudPipe, moge, mogeBoss, smoking, students, trackStopper, wheelie, wildAngkot, wildTow, wrongWay } from '../../violations';

const base = [gateRunner, trackStopper, smoking];
const two = [...base, wrongWay, bigThree];
const four = [...two, footPush, loudPipe];
const five = [...four, hitchhike];
const seven = [...five, wildTow, students];
const gang = { member: moge, boss: mogeBoss, count: 4 };

export const level = makeLevels([
  { title: 'Palang sudah turun', intro: base, violations: base, note: 'Kalau ada yang di atas rel waktu kereta datang, kereta terpaksa ngerem dan kota makin kacau.' },
  { title: 'Muternya jauh, Bang', intro: [wrongWay, bigThree, couple], violations: two, decoys: [couple, lollipop] },
  { title: 'Konvoi lewat rel', intro: [], convoy: true, note: 'Konvoi bersirene ikut lewat sini. Simpan emosimu buat emak-emak.' },
  { title: 'Mogok bukan alasan', intro: [footPush, pushBike, loudPipe], violations: four, decoys: [couple, lollipop, pushBike], note: 'Mulai rame! Pedagang lagi cari nafkah, jangan ditampol.' },
  { title: 'Om, nebeng, Om!', intro: [hitchhike, moge, mogeBoss], violations: five, gang },
  { title: 'Kereta malam', intro: [], convoy: true },
  { title: 'Tali jemuran', intro: [wildTow, safeTow, students], violations: seven, decoys: [couple, lollipop, pushBike, safeTow, cargo] },
  { title: 'Akrobat di perlintasan', intro: [wheelie, wildAngkot, ambulance], violations: [...seven, wheelie, wildAngkot], siren: ambulance },
], { bosses: [rajaKlakson, juraganKnalpot, sultanHoreg, nyonyaParkir], endless: 'Kereta malam', siren: ambulance, gang, spawn: [0.85, 0.3], vendors: [coffeeBike, sweeper, sateCart, pullCart, goodsTruck, tofuTruck, dawetCart] });
