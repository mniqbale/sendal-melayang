import { expect, it } from 'vitest';
import { EVENT_GOSSIP, GOSSIP, GOSSIP_MAX, MOMENTS } from '../src/core/gossip';
import { EGGS } from '../src/eggs';
import { makeLayout, heroX, hangouts } from '../src/core/layout';
import { SIZE, Traffic } from '../src/core/traffic';
import { MAPS } from '../src/maps';
import * as violations from '../src/violations';

it('obrolan warga pendek-pendek, dan semua kejadian viral pernah digosipkan', () => {
  const talks = [...Object.values(GOSSIP), ...Object.values(EVENT_GOSSIP), ...Object.values(MOMENTS)].flat();
  for (const t of talks) {
    expect(t.length).toBeGreaterThan(0);
    expect(t.length).toBeLessThanOrEqual(3);
    for (const l of t) expect(l.length, l).toBeLessThanOrEqual(GOSSIP_MAX);
  }
  expect(Object.keys(EVENT_GOSSIP).sort()).toEqual(EGGS.map((e) => e.id).sort());
});

it('anomali trotoar tidak pernah tertutup Pak Soleh atau muncul di atas rel, di layar apa pun', () => {
  const spots = Object.values(violations).filter((v) => v.place);
  for (const map of MAPS) for (const [w, h] of [[1440, 800], [1280, 720], [844, 390], [390, 844], [820, 1180]] as const) {
    let r = 77;
    const rnd = (): number => ((r = (r * 16807) % 2147483647) / 2147483647);
    const l = makeLayout(w, h);
    const t = new Traffic(map, l, {}, rnd);
    t.level = { ...map.level(9), violations: spots, violatorChance: 1, spawnEvery: 0.5 };
    const seen = new Set<string>();
    const ids = new Set<number>();
    for (let i = 0; i < 60 * 200; i++) {
      t.update(1 / 60);
      for (const v of t.vehicles.values()) {
        if (!v.spot || ids.has(v.id)) continue;
        ids.add(v.id);
        const half = (SIZE[v.kind][0] * l.s) / 2;
        const near = v.y > l.roadBottom;
        seen.add(near ? 'dekat' : 'jauh');
        if (near) expect(Math.abs(v.x - heroX(l, map.heroAt === 'side')), `${map.id} ${w} hero`).toBeGreaterThanOrEqual(half + 80 * l.s);
        else for (const x of hangouts(l)) expect(Math.abs(v.x - x)).toBeGreaterThanOrEqual(half + 80 * l.s);
        if (map.train) expect(v.x + half < l.crossL || v.x - half > l.crossR, `${map.id} ${w} rel`).toBe(true);
      }
    }
    // Selalu ada tempat di seberang. Trotoar dekat cuma dipakai kalau tidak tertutup tombol.
    expect(seen.has('jauh'), `${map.id} ${w}x${h}`).toBe(true);
    if (!map.train) expect(seen.has('dekat'), `${map.id} ${w}x${h}`).toBe(!l.tight);
  }
});
