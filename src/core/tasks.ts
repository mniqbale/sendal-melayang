/** Tugas harian dan pencapaian: alasan buat balik lagi besok, dan sumber koin tambahan. */
import { LOCALE } from '../i18n';
import type { Saved } from './storage';

/** Yang dihitung selama bermain. */
export const COUNTERS = ['slaps', 'levels', 'stars', 'bosses', 'convoys', 'golds', 'emaks', 'murkas', 'events'] as const;
export type Counter = (typeof COUNTERS)[number];
export type Tally = Record<Counter, number>;
export const emptyTally = (): Tally => ({ slaps: 0, levels: 0, stars: 0, bosses: 0, convoys: 0, golds: 0, emaks: 0, murkas: 0, events: 0 });

export interface Task { count: Counter; need: number; text: string; coins: number }

/** Satu dari tiap kelompok tiap hari, jadi selalu ada yang gampang, sedang, dan menantang. */
const POOL: readonly (readonly Task[])[] = [
  [
    { count: 'slaps', need: 60, text: 'Tindak 60 pelanggar', coins: 40 },
    { count: 'levels', need: 5, text: 'Selesaikan 5 level', coins: 40 },
    { count: 'murkas', need: 5, text: 'Masuk Mode Murka 5 kali', coins: 40 },
  ],
  [
    { count: 'stars', need: 15, text: 'Kumpulkan 15 bintang', coins: 70 },
    { count: 'emaks', need: 5, text: 'Panggil emak-emak 5 kali', coins: 70 },
    { count: 'convoys', need: 2, text: 'Bubarkan 2 konvoi', coins: 70 },
    { count: 'golds', need: 2, text: 'Tampol 2 anomali emas', coins: 70 },
  ],
  [
    { count: 'bosses', need: 2, text: 'Tumbangkan 2 bos', coins: 120 },
    { count: 'slaps', need: 200, text: 'Tindak 200 pelanggar', coins: 120 },
    { count: 'levels', need: 15, text: 'Selesaikan 15 level', coins: 120 },
    { count: 'events', need: 1, text: 'Ikuti 1 kejadian viral', coins: 120 },
  ],
];

/** Tanggal di perangkat pemain. */
export function today(now = new Date()): string {
  const two = (n: number): string => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${two(now.getMonth() + 1)}-${two(now.getDate())}`;
}
/** Tiga tugas untuk tanggal ini. Semua pemain dapat tugas yang sama. */
export function tasksOf(day: string): Task[] {
  const n = Math.floor(Date.parse(`${day}T00:00:00Z`) / 86_400_000) || 0;
  return POOL.map((list, i) => list[(n * (i + 1) + i) % list.length]!);
}

/** Ganti hari: tugasnya baru, hitungannya dari nol. */
export function refreshDaily(s: Saved, day = today()): void {
  if (s.daily.day === day) return;
  s.daily = { day, at: [0, 0, 0], got: [false, false, false] };
}
export function countDaily(s: Saved, add: Tally, day = today()): void {
  refreshDaily(s, day);
  tasksOf(day).forEach((t, i) => { s.daily.at[i] = Math.min(t.need, (s.daily.at[i] ?? 0) + add[t.count]); });
}

export interface Feat { id: string; text: string; coins: number; have: (s: Saved) => number; need: number }
const sum = (x: Iterable<number>): number => [...x].reduce((a, b) => a + b, 0);
const BOSSES = ['juraganKnalpot', 'nyonyaParkir', 'sultanHoreg', 'rajaKlakson'];
/** Beberapa tingkat dari satu pencapaian. Tingkat berikutnya baru tampil setelah yang ini diambil. */
const ladder = (id: string, have: Feat['have'], steps: readonly [need: number, coins: number][], text: (n: number) => string): Feat[] =>
  steps.map(([need, coins], i) => ({ id: `${id}-${'abcdefgh'[i]}`, need, coins, have, text: text(need) }));

export const FEATS: readonly Feat[][] = [
  ladder('tampol', (s) => sum(Object.values(s.book)), [[100, 50], [500, 120], [2000, 300], [6000, 800]], (n) => `Tindak ${n.toLocaleString(LOCALE)} pelanggar`),
  ladder('level', (s) => Math.max(0, ...Object.values(s.best).map((b) => b.level)), [[6, 60], [11, 150], [16, 300], [21, 600]], (n) => `Sampai level ${n} di map mana pun`),
  ladder('bintang', (s) => sum(Object.values(s.stars).flat()), [[15, 60], [45, 200], [90, 450], [150, 1000]], (n) => `Kumpulkan ${n} bintang di semua map`),
  ladder('viral', (s) => s.eggs.length, [[1, 60], [3, 150], [6, 350], [9, 900]], (n) => `Ikuti ${n} kejadian viral yang berbeda`),
  ladder('bos', (s) => BOSSES.filter((b) => (s.book[b] ?? 0) > 0).length, [[1, 80], [2, 160], [4, 500]], (n) => `Tumbangkan ${n} bos yang berbeda`),
  ladder('kombo', (s) => s.combos.length, [[1, 100], [3, 300], [5, 700]], (n) => `Temukan ${n} setelan rahasia`),
];
/** Tingkat yang sedang dikejar dari tiap pencapaian (null kalau sudah tamat). */
export const currentFeats = (s: Saved): (Feat | null)[] => FEATS.map((l) => l.find((f) => !s.claimed.includes(f.id)) ?? null);

/** Berapa hadiah yang siap diambil. */
export function rewardsReady(s: Saved): number {
  const day = tasksOf(s.daily.day || today());
  return day.filter((t, i) => !s.daily.got[i] && (s.daily.at[i] ?? 0) >= t.need).length + currentFeats(s).filter((f) => f && f.have(s) >= f.need).length;
}
export function claimTask(s: Saved, i: number): number {
  const t = tasksOf(s.daily.day)[i];
  if (!t || s.daily.got[i] || (s.daily.at[i] ?? 0) < t.need) return 0;
  s.daily.got[i] = true;
  s.coins += t.coins;
  return t.coins;
}
export function claimFeat(s: Saved, id: string): number {
  const f = currentFeats(s).find((x) => x?.id === id);
  if (!f || f.have(s) < f.need) return 0;
  s.claimed.push(f.id);
  s.coins += f.coins;
  return f.coins;
}
