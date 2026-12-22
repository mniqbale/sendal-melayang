import { describe, expect, it } from 'vitest';
import { makeLayout, stopLine } from '../src/core/layout';
import { Session } from '../src/core/session';
import { Traffic, type Vehicle } from '../src/core/traffic';
import { MAPS } from '../src/maps';
import { smoking } from '../src/violations';
import { seeded } from './helpers';

const SCREENS = { hp: [390, 844], laptop: [1440, 800] } as const;

for (const map of MAPS) for (const [name, [w, h]] of Object.entries(SCREENS)) {
  describe(`${map.name} (${name})`, () => {
    it('kendaraan searah tidak saling tembus di level mana pun', () => {
      for (let n = 1; n <= 12; n++) {
        const t = new Traffic(map, makeLayout(w, h), {}, seeded(n));
        t.level = map.level(n);
        for (let i = 0; i < 60 * 60; i++) {
          t.update(1 / 60);
          const all = [...t.vehicles.values()].filter((v) => v.lane >= 0 && !v.turned && !v.free);
          for (const a of all) for (const b of all) {
            if (a.id >= b.id || a.lane !== b.lane || a.dir !== b.dir) continue;
            if (Math.abs(a.x - b.x) < (t.len(a) + t.len(b)) / 2 - 1) throw new Error(`level ${n}: tembus`);
          }
        }
      }
    });

    it('yang dicap melanggar memang kelihatan melanggar, dan semua jenis muncul', () => {
      const t = new Traffic(map, makeLayout(w, h), {}, seeded(7));
      t.level = map.level(9);
      const seen = new Set<string>();
      const known = new Set<number>();
      let legalTurns = 0;
      for (let i = 0; i < 60 * 420; i++) {
        t.update(1 / 60);
        for (const v of t.vehicles.values()) {
          if (v.turned && !v.violation) legalTurns++;
          if (!t.isViolating(v) || known.has(v.id)) continue;
          known.add(v.id);
          // Yang menghalangi jalan harus disingkirkan, kalau tidak yang lain tidak kebagian tempat.
          if (v.violation!.behavior === 'block' || v.violation!.behavior === 'uTurn') t.remove(v);
          seen.add(v.violation!.id);
          const { behavior } = v.violation!;
          if (behavior === 'againstFlow') expect(v.dir).toBe(-t.layout.lanes[v.lane]!.dir);
          if (behavior === 'block' || behavior === 'uTurn') expect(v.v).toBeLessThan(40);
          if (['stopOnZebra', 'turnLeft', 'runRed', 'stopOnTrack'].includes(behavior)) {
            expect(t.light!.state).toBe('red');
            expect((v.x + (v.dir * t.len(v)) / 2 - stopLine(t.layout, v.dir)) * v.dir).toBeGreaterThan(0);
          }
        }
      }
      expect([...seen].sort()).toEqual(t.level.violations.map((v) => v.id).sort());
      if (seen.has('leftTurn')) expect(legalTurns).toBeGreaterThan(0);
    });
  });
}

it('kereta tidak pernah bertemu kendaraan di rel, di level mana pun', () => {
  const map = MAPS.find((m) => m.train)!;
  let halts = 0;
  for (let seed = 1; seed <= 12; seed++) {
    const s = new Session(map, makeLayout(390, 844), { trainHalted: () => halts++ }, seeded(seed));
    s.begin({ ...map.level(seed), seconds: 200, convoy: seed % 3 === 0 });
    for (let i = 0; i < 60 * 190; i++) {
      s.run.chaos = 0;
      s.update(1 / 60);
      const light = s.traffic.light!;
      if (light.state !== 'red' || light.elapsed < map.train!.arriveAt) continue;
      expect(s.traffic.onTrack().map((v) => v.violation?.id ?? v.kind)).toEqual([]);
      expect([...s.traffic.vehicles.values()].some((v) => v.lane < 0)).toBe(false);
    }
  }
  expect(halts).toBeGreaterThan(0);
});

it('tap di tempat bertumpuk memilih pelanggar, bukan orang tertib', () => {
  const t = new Traffic(MAPS[0]!, makeLayout(1440, 800), {}, seeded(1));
  const base: Vehicle = {
    id: 900, kind: 'mobil', variant: 0, x: 300, y: 310, lane: 0, dir: 1, v: 0, cruise: 0, violation: null, decoy: null,
    caught: false, holds: false, decided: false, turning: false, turned: false, free: false, stopAt: null, stopped: 0, convoy: false, offset: 0, swing: 1, fromY: 0, gold: false, spot: null, boss: null,
  };
  t.vehicles.set(900, base);
  t.vehicles.set(901, { ...base, id: 901, kind: 'motor', y: 300, violation: smoking, caught: true });
  expect(t.pick(300, 305)?.id).toBe(901);
  expect(t.pick(900, 305)).toBeNull();
});

it('anomali di luar jalan muncul di trotoar, diam di tempat, lalu hilang sendiri', async () => {
  const { parkirTrotoar, motorTrotoar } = await import('../src/violations');
  const l = makeLayout(1440, 800);
  const escaped: number[] = [];
  const t = new Traffic(MAPS[0]!, l, { escaped: (v) => escaped.push(v.id) }, seeded(3));
  t.level = { ...MAPS[0]!.level(3), violations: [], violatorChance: 1 };
  t.bonus = [parkirTrotoar, motorTrotoar];
  const seen = new Map<number, number>();
  for (let i = 0; i < 60 * 40; i++) {
    t.update(1 / 60);
    for (const v of t.vehicles.values()) {
      if (!v.spot) continue;
      // Selalu di luar badan jalan, sudah dianggap melanggar sejak awal, dan tidak bergerak.
      expect(v.y < l.roadTop || v.y > l.roadBottom).toBe(true);
      expect(t.isViolating(v)).toBe(true);
      expect(v.x).toBeGreaterThan(0);
      expect(v.x).toBeLessThan(l.w);
      if (seen.has(v.id)) expect(v.x).toBe(seen.get(v.id));
      seen.set(v.id, v.x);
    }
  }
  expect(seen.size).toBeGreaterThan(1);
  // Yang hilang tanpa ditampol dihitung lolos.
  expect(escaped.some((id) => seen.has(id))).toBe(true);
});
