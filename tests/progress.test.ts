import { describe, expect, it } from 'vitest';
import { CONFIG } from '../src/core/config';
import { makeLayout } from '../src/core/layout';
import { Run } from '../src/core/run';
import { Session } from '../src/core/session';
import { parseSaved } from '../src/core/storage';
import { claimFeat, claimTask, countDaily, currentFeats, emptyTally, refreshDaily, rewardsReady, tasksOf, today } from '../src/core/tasks';
import { SKILLS, perksOf, skillPrice, train } from '../src/gear';
import { PLAIN } from '../src/gear/types';
import { ULTIS } from '../src/gear/ultis';
import { MAPS } from '../src/maps';
import { smoking } from '../src/violations';
import { seeded } from './helpers';
import { play } from './player';

const map = MAPS[0]!;

describe('Skill, ulti, dan kombo', () => {
  it('makin sering dipakai di level yang sama makin lama terisi, dan segar lagi di level berikutnya', () => {
    const r = new Run();
    r.jurusOn = true;
    r.beginLevel(PLAIN);
    const hitsToRage = (): number => { r.murka = 0; r.rage = 0; let n = 0; while (r.murka === 0) { r.hit(smoking); n++; } return n; };
    const first = hitsToRage();
    expect(hitsToRage()).toBeGreaterThan(first);
    expect(r.ultiNeed).toBe(CONFIG.ulti.need);
    r.ulti = r.ultiNeed;
    expect(r.callEmak()).toBe(true);
    expect(r.ultiNeed).toBe(CONFIG.ulti.need + CONFIG.ulti.more);
    r.beginLevel(PLAIN);
    expect(r.ultiNeed).toBe(CONFIG.ulti.need);
  });
  it('kombo pijat langsung terisi separuh lagi, yang lain mulai dari nol', () => {
    for (const u of Object.values(ULTIS)) {
      const r = new Run();
      r.jurusOn = true;
      r.beginLevel(PLAIN);
      r.jurus = r.jurusNeed;
      expect(r.callJurus(u)).toBe(true);
      expect(r.jurus).toBe(Math.round(r.jurusNeed * u.refund));
    }
    expect(ULTIS.pijat.refund).toBeGreaterThan(0);
  });
  it('jamu menyelamatkan kota sekali saja', () => {
    const r = new Run();
    r.jamu = 1;
    r.addChaos(200);
    expect([r.over, r.chaos]).toEqual([false, CONFIG.jamu]);
    r.addChaos(200);
    expect(r.over).toBe(true);
  });
});

describe('Latihan', () => {
  it('harganya dua kali lipat tiap tingkat, mentok di 5, dan efeknya masuk ke permainan', () => {
    const c = { gear: {}, wear: {}, skills: {} as Record<string, number> };
    const s = SKILLS.find((x) => x.id === 'napas')!;
    expect(train(c, s, s.price - 1)).toBeNull();
    let coins = 100_000;
    let last = 0;
    for (let i = 0; i < 5; i++) {
      const price = skillPrice(c, s)!;
      if (last) expect(price).toBe(last * 2);
      last = price;
      coins = train(c, s, coins)!;
    }
    expect(skillPrice(c, s)).toBeNull();
    expect(train(c, s, coins)).toBeNull();
    expect(perksOf(c, Math.random).perks.murka).toBeCloseTo(3);
  });
  it('semua latihan dan barang termahal pun tidak bikin abadi', () => {
    const all = { gear: { emas: 3, songket: 3, pantai: 3, peci: 3, baplang: 3, arisan: 3 }, wear: { sandal: 'emas', sarung: 'songket', kaos: 'pantai', kepala: 'peci', kumis: 'baplang', bala: 'arisan' }, skills: Object.fromEntries(SKILLS.map((s) => [s.id, 5])) };
    const levels = Array.from({ length: 9 }, (_, i) => play(map, { react: 0.9, fooledByDecoy: 0.25, fooledByOthers: 0.02, pace: 0.55 }, i + 1, [390, 844], all)).sort((a, b) => a - b);
    expect(levels[4]).toBeGreaterThan(9);
    expect(levels[4]).toBeLessThan(24);
  }, 60_000);
});

describe('Kejadian viral dan karakter langka', () => {
  const start = (seen: readonly string[], dry: number, seed: number): string | null => {
    let got: string | null = null;
    const s = new Session(map, makeLayout(390, 844), { eggAppears: (id) => { got ??= id; } }, seeded(seed));
    s.eggLog = { seen, dry };
    s.begin({ ...map.level(2), violatorChance: 0, decoyChance: 0 });
    for (let i = 0; i < 40 && s.timeLeft > 1; i++) { s.run.chaos = 0; s.update(0.9); }
    return got;
  };
  it('yang belum pernah dilihat didahulukan, dan makin lama tidak ketemu makin besar peluangnya', () => {
    const seen = map.eggs.slice(1);
    const count = (dry: number): number => Array.from({ length: 200 }, (_, i) => start(seen, dry, i + 1)).filter((id) => {
      if (id) expect(id).toBe(map.eggs[0]);
      return id;
    }).length;
    expect(count(9)).toBeGreaterThan(count(0) * 2);
  });
  it('sebelum kejadiannya diikuti, karakternya tidak pernah lewat di map dan level mana pun', async () => {
    const all = Object.values(await import('../src/violations'));
    const rare = new Set(all.filter((v) => v.unlockedBy).map((v) => v.id));
    for (const m of MAPS) for (let n = 1; n <= 40; n++) {
      const l = m.level(n);
      for (const v of [...l.violations, ...l.intro]) expect(rare.has(v.id), `${m.id} ${n}`).toBe(false);
      expect(rare.has(l.focus ?? '')).toBe(false);
    }
  });
});

describe('Tugas harian dan pencapaian', () => {
  it('tiga tugas yang sama sepanjang hari, ganti besoknya, dan hadiahnya cuma sekali', () => {
    const s = parseSaved(null);
    refreshDaily(s, '2026-12-22');
    const [first] = tasksOf('2026-12-22');
    expect(tasksOf('2026-12-22')).toHaveLength(3);
    expect(claimTask(s, 0)).toBe(0);
    countDaily(s, { ...emptyTally(), [first!.count]: first!.need }, '2026-12-22');
    expect(rewardsReady(s)).toBeGreaterThan(0);
    expect(claimTask(s, 0)).toBe(first!.coins);
    expect(claimTask(s, 0)).toBe(0);
    expect(s.coins).toBe(first!.coins);
    refreshDaily(s, '2026-12-23');
    expect(s.daily.at).toEqual([0, 0, 0]);
  });
  it('pencapaian naik tingkat setelah diambil, dan simpanannya selamat bolak-balik', () => {
    const s = parseSaved(null);
    s.book = { smoking: 600 };
    const a = currentFeats(s)[0]!;
    expect(claimFeat(s, a.id)).toBe(a.coins);
    const b = currentFeats(s)[0]!;
    expect(b.need).toBeGreaterThan(a.need);
    expect(claimFeat(s, b.id)).toBe(b.coins);
    refreshDaily(s, today());
    expect(parseSaved(JSON.stringify(s))).toEqual({ ...s });
  });
});
