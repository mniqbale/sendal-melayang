import { CONFIG } from '../src/core/config';
import { describe, expect, it } from 'vitest';
import { makeLayout } from '../src/core/layout';
import { Session } from '../src/core/session';
import { MAPS } from '../src/maps';
import { moge, mogeBoss, uTurn } from '../src/violations';
import { seeded } from './helpers';

const map = MAPS[0]!;

describe('Rombongan moge', () => {
  const start = (): Session => {
    const s = new Session(map, makeLayout(390, 844), {}, seeded(3));
    s.begin({ ...map.level(6), violatorChance: 0, decoyChance: 0 });
    while (![...s.traffic.vehicles.values()].some((v) => v.violation === mogeBoss && s.traffic.onScreen(v))) s.update(1 / 30);
    return s;
  };
  const hit = (s: Session, boss: boolean): void => {
    s.cooldown = 0;
    s.slap([...s.traffic.vehicles.values()].find((v) => v.violation === (boss ? mogeBoss : moge))!);
  };
  it('ketuanya kebal sampai anak buahnya habis', () => {
    const s = start();
    hit(s, true);
    expect(s.run.hits.get('mogeBoss')).toBeUndefined();
    while ([...s.traffic.vehicles.values()].some((v) => v.violation === moge)) hit(s, false);
    hit(s, true);
    expect(s.run.hits.get('mogeBoss')).toBe(1);
    expect(s.run.chaos).toBe(0);
  });
  it('bisa dikejar pakai keyboard dari lajur dalam', () => {
    const s = start();
    const first = s.traffic.pickLane(1) ?? s.traffic.pickLane(2);
    expect(first?.violation?.gang).toBeDefined();
  });
  it('emak-emak menyapu semuanya sekalian', () => {
    const s = start();
    s.run.ulti = CONFIG.ulti.need;
    s.callEmak();
    for (let i = 0; i < 60; i++) s.update(1 / 30);
    expect([...s.traffic.vehicles.values()].some((v) => v.violation?.gang)).toBe(false);
  });
});

it('yang putar balik akhirnya jalan ke arah sebaliknya, di lajur yang benar', () => {
  for (const m of MAPS.filter((x) => x.level(8).violations.includes(uTurn))) {
    const s = new Session(m, makeLayout(390, 844), {}, seeded(5));
    s.begin({ ...m.level(9), seconds: 200, violations: [uTurn], violatorChance: 0.4, siren: undefined } as never);
    const first = new Map<number, number>();
    let turned = 0;
    for (let i = 0; i < 60 * 190; i++) {
      s.run.chaos = 0;
      s.update(1 / 60);
      for (const v of s.traffic.vehicles.values()) {
        if (v.violation !== uTurn) continue;
        if (!first.has(v.id)) first.set(v.id, v.dir);
        if (v.dir === first.get(v.id)) continue;
        turned++;
        expect(v.dir).toBe(s.traffic.layout.lanes[v.lane]!.dir);
      }
    }
    expect(turned).toBeGreaterThan(0);
  }
});
