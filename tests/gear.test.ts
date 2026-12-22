import { describe, expect, it } from 'vitest';
import { CONFIG } from '../src/core/config';
import { makeLayout } from '../src/core/layout';
import { Session } from '../src/core/session';
import type { Vehicle } from '../src/core/traffic';
import { COMBOS, ITEMS, SLOTS, activeCombos, buy, nextPrice, outfit, perksOf, starter, tierOf, type Closet } from '../src/gear';
import { PLAIN } from '../src/gear/types';
import { MAPS } from '../src/maps';
import { smoking } from '../src/violations';
import { seeded } from './helpers';
import { play } from './player';

const map = MAPS[0]!;
const empty = (): Closet => ({ gear: {}, wear: {} });
const wearing = (ids: readonly string[], tier = 3): Closet => ({
  gear: Object.fromEntries(ids.map((i) => [i, tier])),
  wear: Object.fromEntries(ids.map((i) => [ITEMS.find((x) => x.id === i)!.slot, i])),
});
const start = (c: Closet, on = {}, level = 1): Session => {
  const s = new Session(map, makeLayout(390, 844), on, seeded(4), (r) => perksOf(c, r));
  s.begin({ ...map.level(level), violatorChance: 0, decoyChance: 0, convoy: false });
  return s;
};
const put = (s: Session, over: Partial<Vehicle>): Vehicle => {
  const id = 9000 + s.traffic.vehicles.size;
  const v = { id, kind: 'motor', variant: 0, x: 300, y: 400, lane: 0, dir: 1, v: 0, cruise: 0, violation: null, decoy: null, caught: false, holds: false, decided: false, turning: false, turned: false, free: false, stopAt: null, stopped: 0, convoy: false, offset: 0, swing: 1, fromY: 0, gold: false, ...over } as Vehicle;
  s.traffic.vehicles.set(id, v);
  return v;
};

describe('Lapak', () => {
  it('isinya rapi: tiap bagian punya barang bawaan, dan kombo memakai bagian yang berbeda', () => {
    for (const slot of SLOTS) expect(ITEMS.filter((i) => i.slot === slot && i.price === 0)).toHaveLength(1);
    expect(new Set(ITEMS.map((i) => i.id)).size).toBe(ITEMS.length);
    for (const c of COMBOS) expect(new Set(c.needs.map((id) => ITEMS.find((i) => i.id === id)!.slot)).size).toBe(c.needs.length);
  });
  it('beli, naik tingkat, dan mentok di tingkat 3', () => {
    const c = empty();
    const peci = ITEMS.find((i) => i.id === 'peci')!;
    expect(buy(c, peci, peci.price - 1)).toBeNull();
    let coins = peci.price * 7;
    for (let i = 0; i < 3; i++) coins = buy(c, peci, coins)!;
    expect(coins).toBe(0);
    expect(tierOf(c, peci)).toBe(3);
    expect(nextPrice(c, peci)).toBeNull();
    expect(buy(c, peci, 99_999)).toBeNull();
    expect(outfit(c)).toContain(peci);
  });
  it('simpanan yang dioprek kembali ke barang bawaan', () => {
    const c = { gear: { peci: 0 }, wear: { kepala: 'peci', sandal: 'peci', kumis: 'tidak-ada' } };
    expect(outfit(c)).toEqual(SLOTS.map(starter));
    expect(perksOf(c, Math.random).perks).toEqual(PLAIN);
  });
  it('setelan lengkap menyalakan kombonya', () => {
    for (const c of COMBOS) expect(activeCombos(wearing(c.needs, 1))).toContain(c);
    expect(activeCombos(empty())).toEqual([]);
  });
  it('sendal musala ketuker tiap level', () => {
    const r = seeded(2);
    expect(new Set(Array.from({ length: 40 }, () => perksOf(wearing(['musala']), r).note)).size).toBe(5);
  });
});

describe('Efek barang', () => {
  it('sendal refleksi ikut mengenai pelanggar terdekat, dan tidak menyentuh orang tertib', () => {
    const s = start(wearing(['refleksi'], 1));
    const a = put(s, { violation: smoking, caught: true });
    const b = put(s, { violation: smoking, caught: true, x: 360 });
    const far = put(s, { violation: smoking, caught: true, x: 700 });
    const good = put(s, { x: 320 });
    s.slap(a);
    expect([a, b, far, good].map((v) => s.traffic.vehicles.has(v.id))).toEqual([false, false, true, true]);
  });
  it('jatah maaf dan jatah combo habis dipakai, lalu penuh lagi di level berikutnya', () => {
    const s = start(wearing(['wudu', 'gajah', 'peci'], 1));
    const slapGood = (): void => { s.cooldown = 0; s.slap(put(s, {})); };
    slapGood();
    expect(s.run.chaos).toBe(0);
    slapGood();
    expect(s.run.chaos).toBeCloseTo(CONFIG.chaos.wrong * 0.75);
    s.begin(map.level(2));
    expect(s.run.pardons).toBe(1);
    const t = start(wearing(['antiangin'], 1));
    t.run.combo = 7;
    t.run.violatorEscaped();
    expect(t.run.combo).toBe(7);
    t.run.violatorEscaped();
    expect(t.run.combo).toBe(0);
  });
  it('perlengkapan terbaik pun tidak bikin abadi', () => {
    const best = wearing(['wudu', 'gajah', 'peci', 'kutang', 'baplang', 'arisan']);
    const levels = Array.from({ length: 9 }, (_, i) => play(map, { react: 0.9, fooledByDecoy: 0.25, fooledByOthers: 0.02, pace: 0.55 }, i + 1, [390, 844], best)).sort((a, b) => a - b);
    expect(levels[4]).toBeGreaterThan(6);
    expect(levels[4]).toBeLessThan(18);
  }, 60_000);
});

describe('Emas dan koin', () => {
  it('kena emas: emosi langsung penuh (Mode Murka), ulti terisi, koin banyak, poin tiga kali', () => {
    const s = start(empty());
    s.slap(put(s, { violation: smoking, caught: true, gold: true }));
    expect(s.run.murka).toBeGreaterThan(0);
    expect(s.run.ulti).toBe(CONFIG.ulti.gold);
    expect(s.run.coins).toBe(CONFIG.coins.gold);
    expect(s.run.score).toBe(smoking.points * CONFIG.gold.points);
  });
  it('emas yang lolos tidak menghukum pemain', () => {
    let gone = 0;
    const s = start(empty(), { goldGone: () => gone++ });
    put(s, { violation: smoking, caught: true, gold: true, free: true, x: 5000 });
    s.update(1 / 60);
    expect(gone).toBe(1);
    expect(s.run.chaos).toBe(0);
  });
  it('emas muncul di semua map, kira-kira sesuai peluangnya', () => {
    for (const m of MAPS) {
      let n = 0;
      for (let i = 0; i < 150; i++) {
        const s = new Session(m, makeLayout(390, 844), { goldAppears: () => n++ }, seeded(i));
        for (let t = 0; t < 34 * 30; t++) { s.run.chaos = 0; s.update(1 / 30); }
      }
      expect(n / 150).toBeGreaterThan(CONFIG.gold.chance * 0.65);
      expect(n / 150).toBeLessThan(CONFIG.gold.chance * 1.35);
    }
  });
  it('koin tidak pernah masuk dompet dua kali', () => {
    const s = start(empty());
    s.run.earn(7.5);
    expect(s.run.takeCoins()).toBe(7);
    expect(s.run.takeCoins()).toBe(0);
    s.run.earn(0.5);
    expect(s.run.takeCoins()).toBe(1);
  });
});

describe('Ulti rahasia (jurus kombo)', () => {
  for (const c of COMBOS) it(`${c.ulti.id}: menyapu semua pelanggar dan konvoi, tapi orang tertib aman`, () => {
    let swept = 0;
    let down = 0;
    let ended = 0;
    const s = start(wearing(c.needs, 1), { swept: () => swept++, convoyDown: () => down++, ultiDone: () => ended++ });
    const good = put(s, { x: 200 });
    for (const x of [80, 400, 640]) put(s, { violation: smoking, caught: true, x });
    s.traffic.spawnConvoy();
    s.convoy = 'passing';
    s.run.chaos = 90;
    s.run.ulti = CONFIG.ulti.need;
    // Ulti penuh tidak memakai kombo: kombo punya meterannya sendiri.
    expect(s.callJurus()).toBe(false);
    s.run.jurus = CONFIG.jurus.need;
    expect(s.callJurus()).toBe(true);
    expect(s.emak).toBeNull();
    expect(s.run.ulti).toBe(CONFIG.ulti.need);
    const time = s.timeLeft;
    for (let i = 0; i < 30 * 6 && s.ulti; i++) s.update(1 / 30);
    expect([swept, down, ended]).toEqual([3, 1, 1]);
    expect(s.traffic.vehicles.has(good.id)).toBe(true);
    expect(s.timeLeft).toBe(time);
    expect(s.run.chaos).toBeLessThanOrEqual(90 - c.ulti.calm);
    expect(s.run.jurus).toBe(Math.round(s.run.jurusNeed * c.ulti.refund));
  });
  it('jurus terisi dari tampolan beruntun, berkurang kalau salah tampol', () => {
    const s = start(wearing(COMBOS[0]!.needs, 1));
    expect(s.run.jurusOn).toBe(true);
    s.run.hit(smoking);
    expect(s.run.jurus).toBe(0); // tampolan pertama belum beruntun
    for (let i = 0; i < 5; i++) s.run.hit(smoking);
    expect(s.run.jurus).toBe(5);
    s.run.pardons = 0; // jatah maaf dari perlengkapan dihabiskan dulu
    s.run.hitInnocent();
    expect(s.run.jurus).toBe(5 - CONFIG.jurus.wrong);
  });
  it('tanpa setelan rahasia, jurus tidak terisi dan yang datang emak-emak', () => {
    const s = start(empty());
    for (let i = 0; i < 20; i++) s.run.hit(smoking);
    expect(s.run.jurus).toBe(0);
    expect(s.callJurus()).toBe(false);
    s.run.ulti = CONFIG.ulti.need;
    s.callEmak();
    expect(s.ulti).toBeNull();
    expect(s.emak).not.toBeNull();
  });
  it('emak-emak dan jurus dipakai berdekatan: Kemarahan Ekstra', () => {
    let extra = 0;
    const s = start(wearing(COMBOS[0]!.needs, 1), { extra: () => extra++ });
    s.run.ulti = CONFIG.ulti.need;
    s.run.jurus = CONFIG.jurus.need;
    const before = s.run.score;
    expect(s.callJurus()).toBe(true);
    s.update(1);
    expect(s.callEmak()).toBe(true); // emak-emak tetap bisa dipanggil selagi jurus tampil
    expect(extra).toBe(1);
    expect(s.run.score).toBeGreaterThanOrEqual(before + CONFIG.extra.score);
    expect(s.run.murka).toBeGreaterThan(0);
  });
  it('kalau jaraknya terlalu jauh, tidak ada Kemarahan Ekstra', () => {
    let extra = 0;
    const s = start(empty(), { extra: () => extra++ });
    s.run.ulti = CONFIG.ulti.need;
    s.callEmak();
    expect(extra).toBe(0);
  });
});
