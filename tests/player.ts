import { makeLayout } from '../src/core/layout';
import { Session, type SessionEvents } from '../src/core/session';
import { perksOf, type Closet } from '../src/gear';
import type { GameMap } from '../src/core/types';
import { seeded } from './helpers';

export interface Skill {
  /** Detik dari pelanggaran terlihat sampai ditampol. */
  react: number;
  /** Peluang mengira pengecoh itu pelanggar, dan orang biasa itu pelanggar. */
  fooledByDecoy: number;
  fooledByOthers: number;
  /** Detik di antara dua tampolan. */
  pace: number;
}

/** Pemain tiruan. Mengembalikan level tempat kota jadi kacau (maksimal 30). */
export function play(map: GameMap, skill: Skill | 'asal' | 'diam', seed: number, size: [number, number] = [390, 844], closet?: Closet, on: SessionEvents = {}): number {
  const rnd = seeded(seed * 7919);
  let over = false;
  const s = new Session(map, makeLayout(...size), {
    ...on,
    over: () => { over = true; on.over?.(); },
    levelDone: (next, report) => { on.levelDone?.(next, report); s.begin(next); },
  }, seeded(seed), closet && ((r) => perksOf(closet, r)));
  (globalThis as { S?: unknown }).S = s;
  const seen = new Map<number, { at: number; target: boolean }>();
  let t = 0;
  let nextSlap = 0;
  while (!over && s.level.number < 30) {
    t += 1 / 30;
    s.update(1 / 30);
    if (skill === 'diam') continue;
    const l = s.traffic.layout;
    const visible = [...s.traffic.vehicles.values()].filter((v) => v.x > 20 && v.x < l.w - 20 && !v.convoy);
    if (skill === 'asal') {
      if (visible.length) s.slap(visible[Math.floor(rnd() * visible.length)]!);
      continue;
    }
    for (const v of visible) {
      const bad = s.traffic.isViolating(v) && !s.traffic.isGuarded(v);
      const old = seen.get(v.id);
      if (!old) seen.set(v.id, { at: t, target: bad || rnd() < (v.decoy ? skill.fooledByDecoy : skill.fooledByOthers) });
      else if (bad && !old.target) seen.set(v.id, { at: t, target: true });
    }
    if (s.run.ultiReady && (s.convoy === 'passing' || (!s.level.convoy && (s.run.chaos > 60 || s.boss === 'here')))) s.callEmak();
    if (t < nextSlap) continue;
    const chase = (x: (typeof visible)[number]): boolean => { const k = seen.get(x.id); return !!k?.target && !s.traffic.isGuarded(x) && t - k.at > skill.react; };
    // Pelanggar biasa didahulukan, bosnya dicicil di sela-selanya.
    const v = visible.find((x) => !x.boss && chase(x)) ?? visible.find(chase);
    if (v && s.slap(v)) {
      seen.set(v.id, { at: v.boss ? t - skill.react : t, target: !!v.boss });
      nextSlap = t + skill.pace;
    }
  }
  return s.level.number;
}
