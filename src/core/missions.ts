import { t, tr } from '../i18n';
import type { Run } from './run';
import type { Level, Mission, MissionKind, Violation } from './types';

/** Yang harus dijaga sampai akhir, kebalikan dari yang dikejar. */
const GUARD: ReadonlySet<MissionKind> = new Set(['wrong', 'escaped', 'calm']);
export const isGuard = (m: Mission): boolean => GUARD.has(m.kind);

type Draft = Omit<Level, 'missions' | 'focus'>;

/** Pelanggar yang bisa dijadikan sasaran misi: selalu lewat di aspal dan kelihatan jelas melanggar. */
export const targets = (list: readonly Violation[]): Violation[] =>
  list.filter((v) => !v.place && !v.gang && !v.unlockedBy && !v.loud && v.weight > 0
    && (v.behavior === 'straight' || v.behavior === 'againstFlow' || v.behavior === 'laneSplit' || v.behavior === 'weave'));

/** Perkiraan jumlah pelanggar yang lewat di level ini. */
const traffic = (l: Draft): number => (l.seconds / l.spawnEvery) * l.violatorChance;

/**
 * Dua misi tiap level: satu dikejar, satu dijaga. Selalu sama untuk level yang sama,
 * jadi pemain bisa mengulang level itu untuk mengejar bintangnya. Level bertema membawa
 * pelanggar pilihannya sendiri (focus).
 */
export function missionsFor(l: Draft, focus?: string): { missions: Mission[]; focus?: string } {
  const n = l.number;
  const guard: Mission[] = [
    { kind: 'wrong', need: 0, text: 'Jangan salah tampol' },
    { kind: 'escaped', need: 3, text: 'Paling banyak 3 yang lolos' },
    { kind: 'calm', need: 50, text: 'Kota Kacau di bawah 50% di akhir' },
  ];
  const keep = guard[(n - 1) % guard.length]!;
  const name = (id: string): string => t(l.violations.find((v) => v.id === id)?.name ?? id).toLowerCase();
  const kindMission = (id: string): Mission => {
    const need = Math.max(3, Math.min(7, Math.round(traffic(l) * 0.16)));
    return { kind: 'kind', need, of: id, text: tr`Tindak ${need} ${name(id)}` };
  };
  if (l.boss) return { missions: [{ kind: 'boss', need: 1, text: tr`Tumbangkan ${l.boss.name}` }, keep] };
  if (l.convoy) return { missions: [{ kind: 'convoy', need: 1, text: 'Bubarkan konvoinya' }, keep] };
  if (focus) return { missions: [kindMission(focus), keep], focus };
  const slaps = Math.max(8, Math.min(30, Math.round(traffic(l) * 0.55)));
  const pool = targets(l.violations);
  const chase = pool[(n * 7) % Math.max(1, pool.length)];
  const options: Mission[] = [
    { kind: 'slap', need: slaps, text: `Tampol ${slaps} pelanggar` },
    ...(chase ? [kindMission(chase.id)] : []),
    { kind: 'combo', need: Math.min(18, 7 + Math.floor(n / 2)), text: `Tampol ${Math.min(18, 7 + Math.floor(n / 2))} kali beruntun` },
    { kind: 'murka', need: 1, text: 'Masuk Mode Murka' },
    { kind: 'emak', need: 1, text: 'Panggil emak-emak' },
  ];
  if (l.gang && n % 2 === 0) options.unshift({ kind: 'gang', need: 1, text: 'Tampol ketua rombongan moge' });
  const goal = options[(n - 1) % options.length]!;
  return { missions: [goal, keep], ...(goal.kind === 'kind' && goal.of ? { focus: goal.of } : {}) };
}

/** Menghitung misi selama satu level berjalan. */
export class Goals {
  private readonly at: { slaps: number; wrong: number; escaped: number; convoys: number; bosses: number; murkas: number; emaks: number; of: number[] };
  private readonly told: boolean[];

  constructor(readonly level: Level, run: Run) {
    this.at = {
      slaps: total(run), wrong: run.wrong, escaped: run.escaped, convoys: run.convoysBeaten, bosses: run.bossesBeaten, murkas: run.murkas, emaks: run.emaks,
      of: level.missions.map((m) => run.hits.get(m.kind === 'gang' ? 'mogeBoss' : m.of ?? '') ?? 0),
    };
    this.told = level.missions.map(() => false);
  }

  /** Angka misi ke-i sekarang. */
  value(i: number, run: Run): number {
    const m = this.level.missions[i]!;
    switch (m.kind) {
      case 'slap': return total(run) - this.at.slaps;
      case 'kind': return (run.hits.get(m.of ?? '') ?? 0) - this.at.of[i]!;
      case 'gang': return (run.hits.get('mogeBoss') ?? 0) - this.at.of[i]!;
      case 'combo': return run.levelBest;
      case 'murka': return run.murkas - this.at.murkas;
      case 'emak': return run.emaks - this.at.emaks;
      case 'convoy': return run.convoysBeaten - this.at.convoys;
      case 'boss': return run.bossesBeaten - this.at.bosses;
      case 'wrong': return run.wrong - this.at.wrong;
      case 'escaped': return run.escaped - this.at.escaped;
      case 'calm': return Math.round(run.chaos);
    }
  }

  state(i: number, run: Run): { text: string; done: boolean; failed: boolean; count: string } {
    const m = this.level.missions[i]!;
    const v = this.value(i, run);
    if (isGuard(m)) {
      // Kota Kacau masih bisa turun lagi, jadi baru gagal kalau levelnya selesai.
      const over = v > m.need;
      return { text: m.text, done: !over, failed: over && m.kind !== 'calm', count: m.kind === 'calm' ? `${v}%` : m.need ? `${v}/${m.need}` : '' };
    }
    return { text: m.text, done: v >= m.need, failed: false, count: m.need > 1 ? `${Math.min(v, m.need)}/${m.need}` : '' };
  }

  /** Kabar yang belum disampaikan: misi tercapai (true) atau gagal (false). Masing-masing sekali. */
  news(run: Run): [Mission, boolean][] {
    const out: [Mission, boolean][] = [];
    this.level.missions.forEach((m, i) => {
      if (this.told[i]) return;
      const s = this.state(i, run);
      if (!(isGuard(m) ? s.failed : s.done)) return;
      this.told[i] = true;
      out.push([m, !isGuard(m)]);
    });
    return out;
  }

  finish(run: Run): { text: string; done: boolean }[] {
    return this.level.missions.map((m, i) => ({ text: m.text, done: this.state(i, run).done }));
  }
}

const total = (run: Run): number => [...run.hits.values()].reduce((a, b) => a + b, 0);
