import { t, tr } from '../i18n';
import type { Blame } from './run';
import type { Session } from './session';

/** Berita koran di layar hasil. Murni teks, jadi gampang dites dan diterjemahkan. */
export interface News { headline: string; lead: string; caption: string; ad: string; photo: 'boss' | 'malu' | 'marah' | 'bangga'; cause: string }

/** Kata kerja untuk judul: anak-anak ditegur, sisanya ditampol. */
export interface Names { [id: string]: { name: string; gentle: boolean } }

const CAUSE: Record<Blame, string> = {
  escaped: 'pelanggar yang lolos', wrong: 'salah tampol', convoy: 'konvoi yang lolos',
  train: 'kereta yang terpaksa ngerem', drip: 'jalanan macet dan bising', boss: 'ulah bos jalanan',
};

/** Iklan baris. Semua usaha karangan. */
const ADS = [
  'DIJUAL sendal kiri. Yang kanan masih dicari pemiliknya.',
  'HILANG kesabaran, terakhir terlihat di lampu merah.',
  'TERIMA jahit sendal putus. Bisa ditunggu, bisa ditampol.',
  'DICARI helm yang dipakai di kepala, bukan di siku.',
  'KURSUS menyalakan sein. Belok kiri, seinnya juga kiri.',
  'DIKONTRAKKAN trotoar. Bercanda, itu buat pejalan kaki.',
  'DIJUAL knalpot bekas, alasan: dimusuhi satu RT.',
  'PIJAT pundak khusus korban macet. Datang, duduk, curhat.',
];

const cap = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);

export function blameOf(s: Session): Blame | null {
  return [...s.run.blame].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
}

export function writeNews(s: Session, names: Names, record: boolean, pick: number = Math.floor(Math.random() * ADS.length)): News {
  const r = s.run;
  const n = s.level.number;
  const total = [...r.hits.values()].reduce((a, b) => a + b, 0);
  const [topId, topN] = [...r.hits].sort((a, b) => b[1] - a[1])[0] ?? ['', 0];
  const top = names[topId];
  const blame = blameOf(s);
  const cause = blame ? CAUSE[blame] : 'tidak diketahui';
  const ad = ADS[pick % ADS.length]!;
  const more = total ? tr`${total} pelanggar sempat ditindak sebelum kota menyerah di level ${n}.` : tr`Kota menyerah di level ${n} tanpa satu sendal pun mendarat.`;
  const base = { ad, cause };
  if (s.boss === 'here' || s.boss === 'gone') {
    const boss = s.level.boss!.name;
    return { ...base, photo: 'boss', headline: tr`${boss} menguasai jalan, warga gigit sendal`, lead: tr`Pak Soleh sudah melawan, tapi ${boss} masih terlalu banyak gaya. ${more}`, caption: tr`${boss}, tertawa di lokasi.` };
  }
  if (!total) return { ...base, photo: 'malu', headline: 'Sendal nganggur, kota bubar sendiri', lead: tr`Saksi mata melihat Pak Soleh berdiri saja di trotoar. ${more}`, caption: 'Pak Soleh mengaku sedang menghemat sendal.' };
  if (r.wrong >= 6 && r.wrong * 2 >= total) return { ...base, photo: 'malu', headline: tr`${r.wrong} orang tak bersalah kena sendal nyasar`, lead: tr`Korban terakhir: ${(t(s.lastWrong ?? 'Pengendara biasa')).toLowerCase()}. "Saya cuma lewat," katanya. ${more}`, caption: 'Pak Soleh minta maaf sambil sembunyikan sendal.' };
  if (r.bossesBeaten) {
    const beaten = r.bossesBeaten;
    return { ...base, photo: 'bangga', headline: beaten > 1 ? tr`${beaten} bos jalanan tumbang oleh sendal jepit` : s.lastBoss?.boss?.news ?? 'Bos jalanan tumbang oleh sendal jepit', lead: tr`Warga sempat sujud syukur di zebra cross. Sayangnya, ${cause} bikin kota kacau lagi. ${more}`, caption: 'Pak Soleh dan sendalnya yang legendaris.' };
  }
  if (record) return { ...base, photo: 'bangga', headline: 'Rekor baru! Sendal Pak Soleh pecahkan sejarah', lead: tr`Belum pernah kota bertahan selama ini. Penyebab bubarnya: ${cause}. ${more}`, caption: 'Pak Soleh menolak sendalnya dimuseumkan.' };
  if (r.convoysBeaten) return { ...base, photo: 'marah', headline: 'Konvoi tot-tot bubar diseruduk emak-emak', lead: tr`Sein kiri, belok kanan, konvoi tercerai-berai. Tapi ${cause} tetap bikin kota kacau. ${more}`, caption: 'Pak Soleh memantau dari trotoar.' };
  if (top && topN >= 4) return { ...base, photo: 'marah', headline: tr`${cap(t(top.name).toLowerCase())} ${top.gentle ? 'ditegur' : 'ditampol'} ${topN} kali dalam sehari`, lead: tr`Pihak yang bersangkutan mengaku tidak kapok. Kota akhirnya kacau karena ${cause}. ${more}`, caption: 'Pak Soleh, sesaat sebelum sendal mendarat.' };
  return { ...base, photo: 'malu', headline: 'Kota kacau balau, Pak Soleh cari sendal sebelah', lead: tr`Penyebab utamanya ${cause}. ${more}`, caption: 'Pak Soleh berjanji besok lebih fokus.' };
}
