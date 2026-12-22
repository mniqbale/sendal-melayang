import { describe, expect, it } from 'vitest';
import { CONFIG } from '../src/core/config';
import { makeLayout } from '../src/core/layout';
import { Run } from '../src/core/run';
import { Session } from '../src/core/session';
import { ambulance } from '../src/decoys';
import { MAPS } from '../src/maps';
import { smoking } from '../src/violations';
import { seeded } from './helpers';
import { play, type Skill } from './player';

const map = MAPS[0]!;
const layout = makeLayout(1440, 800);

describe('Run', () => {
  it('tampolan beruntun menaikkan pengali sampai batas', () => {
    const r = new Run();
    for (let i = 0; i < CONFIG.combo.step; i++) expect(r.hit(smoking)).toBe(100);
    // Tampolan ke-6: pengali x2 (emosinya belum penuh, jadi belum Mode Murka).
    expect(r.hit(smoking)).toBe(200);
    for (let i = 0; i < 100; i++) r.hit(smoking);
    expect(r.multiplier).toBe(CONFIG.combo.maxMultiplier);
  });
  it('emosi 100% memicu Mode Murka, lalu emosinya reda bersamaan', () => {
    const r = new Run();
    let hits = 0;
    while (r.murka === 0) { r.hit(smoking); hits++; }
    expect(hits).toBeGreaterThan(5);
    expect(r.rage).toBe(CONFIG.rage.max);
    expect(r.murka).toBe(CONFIG.murka.seconds);
    expect(r.murkaStarted).toBe(true);
    // Selama mengamuk, tampolan tidak menambah emosi.
    r.hit(smoking);
    expect(r.cool(CONFIG.murka.seconds / 2)).toBe(false);
    expect(r.rage).toBeCloseTo(CONFIG.rage.max / 2);
    expect(r.cool(CONFIG.murka.seconds)).toBe(true);
    expect([r.murka, r.rage]).toEqual([0, 0]);
  });
  it('tiga meteran terpisah: emosi, ulti emak-emak, dan kombo', () => {
    const r = new Run();
    r.hit(smoking);
    expect([r.rage, r.ulti, r.jurus]).toEqual([CONFIG.rage.perHit, 1, 0]); // kombo cuma terisi dengan setelan rahasia
    for (let i = 1; i < CONFIG.ulti.need; i++) r.hit(smoking);
    expect(r.ultiReady).toBe(true);
    // Salah tampol menurunkan emosi tapi tidak mengurangi ulti.
    r.murka = 0;
    r.rage = 50;
    r.hitInnocent();
    expect(r.rage).toBe(50 - CONFIG.rage.wrong);
    expect(r.ultiReady).toBe(true);
    expect(r.callEmak()).toBe(true);
    expect(r.ulti).toBe(0);
  });
  it('salah tampol: skor turun tapi tidak minus, kota makin kacau', () => {
    const r = new Run();
    expect(r.hitInnocent()).toBe(0);
    expect(r.chaos).toBe(CONFIG.chaos.wrong);
    expect(r.combo).toBe(0);
  });
  it('kalau kota sudah kacau, tidak bisa diselamatkan lagi', () => {
    const r = new Run();
    while (!r.ultiReady) r.hit(smoking);
    while (!r.over) r.violatorEscaped();
    expect(r.callEmak()).toBe(false);
    r.hit(smoking);
    expect(r.over).toBe(true);
  });
});

describe('Session', () => {
  it('hukuman tetap berlaku walau tidak ada yang mendengarkan kejadiannya', () => {
    const s = new Session(map, layout, {}, seeded(1));
    s.traffic.spawnSiren(ambulance);
    s.slap([...s.traffic.vehicles.values()].find((v) => v.decoy === ambulance)!);
    expect(s.run.chaos).toBe(ambulance.chaos);
  });
  it('sandal ada jedanya', () => {
    const s = new Session(map, layout, {}, seeded(1));
    expect(s.slap(null)).toBe(true);
    expect(s.slap(null)).toBe(false);
    s.update(0.4);
    expect(s.slap(null)).toBe(true);
  });
  it('konvoi kebal sandal, bubar diseruduk emak-emak, dan bonusnya cuma sekali', () => {
    let down = 0;
    const s = new Session(map, layout, { convoyDown: () => down++ }, seeded(2));
    s.begin(map.level(3));
    s.run.ulti = CONFIG.ulti.need;
    while (s.convoy !== 'passing') { s.run.chaos = 0; s.update(1 / 30); }
    for (let i = 0; i < 60; i++) { s.run.chaos = 0; s.update(1 / 30); }
    const car = [...s.traffic.vehicles.values()].find((v) => v.convoy)!;
    s.slap(car);
    expect(s.traffic.vehicles.has(car.id)).toBe(true);
    expect(s.callEmak()).toBe(true);
    for (let i = 0; i < 60; i++) { s.run.chaos = 0; s.update(1 / 30); }
    expect(down).toBe(1);
    expect(s.run.convoysBeaten).toBe(1);
  });
  it('egg muncul kira-kira sesuai peluangnya, dan tidak di level konvoi', () => {
    let n = 0;
    for (let i = 0; i < 2000; i++) {
      const s = new Session(map, layout, { eggAppears: () => n++ }, seeded(i));
      for (let t = 0; t < s.level.seconds - 1; t += 0.5) { s.run.chaos = 0; s.update(0.5); }
    }
    expect(n / 2000).toBeGreaterThan(CONFIG.egg.chance * 0.6);
    expect(n / 2000).toBeLessThan(CONFIG.egg.chance * 1.4);
  });
});

for (const m of MAPS) describe(`Tingkat kesulitan ${m.name}`, () => {
  const median = (who: Skill | 'asal' | 'diam'): number =>
    Array.from({ length: 15 }, (_, i) => play(m, who, i + 1)).sort((a, b) => a - b)[7]!;
  it('asal tampol atau diam saja langsung kalah', () => {
    expect(median('asal')).toBeLessThanOrEqual(2);
    expect(median('diam')).toBe(1);
  }, 60_000);
  it('pemula sampai ke konvoi pertama, pemain biasa lebih jauh, dan yang jago paling jauh', () => {
    const baru = median({ react: 1.3, fooledByDecoy: 0.45, fooledByOthers: 0.04, pace: 0.8 });
    const biasa = median({ react: 0.9, fooledByDecoy: 0.25, fooledByOthers: 0.02, pace: 0.55 });
    const jago = median({ react: 0.55, fooledByDecoy: 0.08, fooledByOthers: 0.005, pace: 0.35 });
    expect(baru).toBeGreaterThanOrEqual(3);
    expect(baru).toBeLessThanOrEqual(7);
    expect(biasa).toBeGreaterThan(baru);
    expect(biasa).toBeLessThanOrEqual(14);
    expect(jago).toBeGreaterThan(biasa);
  }, 120_000);
});
