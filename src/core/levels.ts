import { tr } from '../i18n';
import { CONFIG } from './config';
import { missionsFor, targets } from './missions';
import type { Decoy, Level, Mood, Violation } from './types';

/** Satu langkah perkenalan. violations dan decoys berlaku terus sampai langkah yang menggantinya. */
export type Step = Pick<Level, 'title' | 'intro'> & Partial<Omit<Level, 'missions' | 'boss' | 'tier' | 'number'>>;

export interface Tuning {
  /** Judul level setelah semua hal baru dikenalkan. */
  endless: string;
  /** Bos tiap level kelipatan 5, bergiliran. */
  bosses: readonly Violation[];
  /** Ambulans yang lewat di level tanpa akhir. */
  siren: Level['siren'];
  /** Rombongan moge, berselang-seling dengan ambulans di level tanpa akhir. */
  gang?: Level['gang'];
  seconds?: number;
  /** Jeda antar kendaraan di level 1, dan jeda paling rapat yang didekati pelan-pelan. */
  spawn?: [number, number];
  violatorChance?: number;
  /** Pedagang dan pekerja jalanan. Mulai lewat di langkah vendorFrom, bertambah dua jenis tiap langkah. */
  vendors?: readonly Decoy[];
  vendorFrom?: number;
}

/** Level bertema setelah langkah perkenalan habis. of: pelanggar yang mendominasi, kalau ada di map itu. */
interface Theme { mood?: Mood; title: string; note: string; of?: string; speed?: number; spawn?: number }
const THEMES: readonly Theme[] = [
  { title: 'Malam knalpot', mood: 'malam', of: 'loudPipe', note: 'Malam ini semua mendadak jadi pembalap. Yang brong paling banyak.' },
  { title: 'Tumpah ruah', spawn: 0.8, note: 'Jalanan penuh, tapi pada pelan. Pilih sasaran baik-baik.', speed: 0.85 },
  { title: 'Lawan arah berjamaah', of: 'wrongWay', note: 'Satu orang motong jalan, sekampung ikut.' },
  { title: 'Tarik tiga sekeluarga', of: 'bigThree', note: 'Helmnya satu, yang naik bertiga.' },
  { title: 'Kejar tayang', speed: 1.18, spawn: 1.12, note: 'Kendaraannya nggak sebanyak biasanya, tapi ngebut semua.' },
  { title: 'Asap di mana-mana', of: 'smoking', note: 'Abu rokoknya ke belakang semua.' },
  { title: 'Bubaran sekolah', of: 'students', note: 'Anak sekolah pulang. Ditegur aja, jangan ditampol.' },
  { title: 'Mudik lokal', of: 'phone', note: 'Semua lihat peta di HP, nggak ada yang lihat jalan.' },
];

/** Waktu dan cuaca berganti tiap level, jadi satu permainan terasa seperti seharian di jalan. */
const MOODS: readonly Mood[] = ['siang', 'pagi', 'siang', 'sore', 'malam', 'pagi', 'hujan', 'siang', 'sore', 'malam'];

/** Naik cepat di awal, lalu melandai: k = 1 menghasilkan 0, dan makin besar makin dekat ke 1. */
const ease = (k: number, pace: number): number => 1 - Math.exp(-(k - 1) / pace);

/**
 * Menyusun level dari daftar langkah. Tiap level kelipatan 5 berisi bos, jadi langkahnya
 * tidak dilewati, cuma bergeser. Setelah langkah terakhir, temanya berganti-ganti.
 */
export function makeLevels(steps: readonly Step[], t: Tuning): (n: number) => Level {
  const [spawn, tight] = t.spawn ?? [0.95, 0.3];
  return (n) => {
    const every = CONFIG.boss.every;
    const boss = n % every === 0 ? t.bosses[(n / every - 1) % t.bosses.length] : undefined;
    // Langkah ke-k, tanpa menghitung level bos.
    const k = n - Math.floor(n / every);
    let violations: Level['violations'] = [];
    let decoys: Level['decoys'] = [];
    for (const s of steps.slice(0, k)) {
      violations = s.violations ?? violations;
      decoys = s.decoys ?? decoys;
    }
    const vendors = (t.vendors ?? []).slice(0, Math.max(0, k - (t.vendorFrom ?? 4) + 1) * 2);
    decoys = [...decoys, ...vendors.filter((v) => !decoys.includes(v))];
    const late = k - steps.length;
    const convoy = !boss && (late > 0 ? k % 3 === 0 : steps[k - 1]!.convoy === true);
    const known = targets(violations).map((v) => v.id);
    const themes = THEMES.filter((x) => !x.of || known.includes(x.of) || violations.some((v) => v.id === x.of));
    const theme = late > 0 && !convoy && !boss ? themes[(late - 1) % themes.length] : undefined;
    const step: Step = boss ? { title: tr`Bos: ${boss.name}`, intro: [boss], note: 'Dia lengah waktu ngoceh: tampolanmu dua kali lebih sakit. Jangan sampai dia kabur.' }
      : steps[k - 1] ?? { title: theme?.title ?? t.endless, note: theme?.note, intro: [], ...(convoy ? {} : k % 2 ? { siren: t.siren } : { gang: t.gang, siren: t.gang ? undefined : t.siren }) };
    const speed = 1 + 1.75 * ease(k, 9) + Math.max(0, n - 11) * 0.1;
    const gap = tight + (spawn - tight) * (1 - ease(k, 5.5));
    const draft = {
      seconds: boss ? CONFIG.boss.seconds : t.seconds ?? 35,
      speed: Math.min(5, speed * (boss ? 0.9 : theme?.speed ?? 1)),
      // Selama ada bos, jalanannya lebih lengang; anak buahnya yang bikin rame.
      spawnEvery: Math.max(0.18, gap * (boss ? 1.35 : theme?.spawn ?? 1) - Math.max(0, n - 11) * 0.009),
      violatorChance: Math.min(0.52, (t.violatorChance ?? 0.38) + n * 0.01) * (boss ? 0.75 : 1),
      decoyChance: Math.min(0.6, 0.45 + (k - 1) * 0.02),
      crowd: Math.min(14, k * 2),
      mood: theme?.mood ?? MOODS[(n - 1) % MOODS.length]!,
      ...step, convoy, number: n, violations, decoys, boss, tier: Math.max(1, Math.floor(n / every)),
    };
    return { ...draft, ...missionsFor(draft, theme?.of) };
  };
}
