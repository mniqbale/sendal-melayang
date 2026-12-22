import { describe, expect, it } from 'vitest';
import * as bosses from '../src/bosses';
import { CONFIG } from '../src/core/config';
import { makeLayout } from '../src/core/layout';
import { writeNews } from '../src/core/news';
import { Session, type LevelReport } from '../src/core/session';
import { MAPS } from '../src/maps';
import { smoking } from '../src/violations';
import { seeded } from './helpers';

const map = MAPS[0]!;
const calm = (s: Session, seconds: number): void => { for (let i = 0; i < seconds * 30; i++) { s.run.chaos = 0; s.update(1 / 30); } };
const bossFight = (on = {}, level = 5): Session => {
  const s = new Session(map, makeLayout(390, 844), on, seeded(4));
  s.begin({ ...map.level(level), violatorChance: 0, decoyChance: 0 });
  while (s.traffic.boss?.boss?.mode !== 'patrol') calm(s, 0.1);
  return s;
};

describe('Misi', () => {
  it('selalu ada dua, tetap sama untuk level yang sama, dan sasarannya benar-benar lewat di level itu', () => {
    for (const m of MAPS) for (let n = 1; n <= 40; n++) {
      const l = m.level(n);
      expect(l.missions).toHaveLength(2);
      expect(m.level(n).missions).toEqual(l.missions);
      for (const x of l.missions) if (x.kind === 'kind') expect(l.violations.map((v) => v.id), `${m.id} ${n}`).toContain(x.of);
      expect(l.missions.some((x) => x.kind === 'convoy')).toBe(l.convoy);
      expect(l.missions.some((x) => x.kind === 'boss')).toBe(n % CONFIG.boss.every === 0);
      if (l.missions.some((x) => x.kind === 'gang')) expect(l.gang).toBeDefined();
    }
  });
  it('level selesai memberi satu bintang ditambah satu tiap misi yang berhasil', () => {
    let report: LevelReport | null = null;
    const told: boolean[] = [];
    const s = new Session(map, makeLayout(390, 844), { levelDone: (_, r) => { report = r; }, mission: (_, done) => told.push(done) }, seeded(1));
    s.begin({ ...map.level(1), violatorChance: 0, decoyChance: 0, missions: [{ kind: 'slap', need: 2, text: 'a' }, { kind: 'wrong', need: 0, text: 'b' }] });
    s.run.hit(smoking);
    s.run.hit(smoking);
    calm(s, 1);
    s.run.hitInnocent();
    calm(s, 40);
    expect(report!.stars).toBe(2);
    expect(report!.missions.map((m) => m.done)).toEqual([true, false]);
    expect(told).toEqual([true, false]);
  });
});

describe('Bos', () => {
  it('tidak ada yang lain lewat tengah jalan, dan bosnya bergantian', () => {
    for (const m of MAPS) {
      const ids = [5, 10, 15, 20].map((n) => {
        const l = m.level(n);
        expect(l.convoy || !!l.gang || !!l.siren).toBe(false);
        return l.boss!.id;
      });
      expect(new Set(ids).size).toBe(Object.keys(bosses).length);
      expect(m.level(6).boss).toBeUndefined();
    }
  });
  it('butuh banyak tampolan, dua kali lebih sakit waktu ngoceh, lalu tumbang', () => {
    let down = 0;
    const s = bossFight({ bossDown: () => down++ });
    const boss = s.traffic.boss!;
    const full = boss.boss!.hp;
    s.cooldown = 0;
    s.slap(boss);
    expect(boss.boss!.hp).toBe(full - 1);
    boss.boss!.mode = 'talk';
    s.cooldown = 0;
    s.slap(boss);
    expect(boss.boss!.hp).toBe(full - 1 - CONFIG.boss.weak);
    while (s.boss === 'here') { s.cooldown = 0; s.slap(boss); }
    expect(down).toBe(1);
    expect(s.run.bossesBeaten).toBe(1);
    expect(s.timeLeft).toBeLessThanOrEqual(3);
  });
  it('emak-emak mengenai bos sekali tiap lewat, tidak langsung menang', () => {
    const s = bossFight();
    const boss = s.traffic.boss!;
    const full = boss.boss!.hp;
    s.run.ulti = CONFIG.ulti.need;
    s.callEmak();
    calm(s, CONFIG.emakSeconds + 0.2);
    expect(boss.boss!.hp).toBe(full - CONFIG.boss.emak);
  });
  it('kalau dibiarkan dia kabur, kota makin kacau, dan levelnya tetap selesai', () => {
    let escaped = 0;
    let done = 0;
    const s = bossFight({ bossEscaped: () => escaped++, levelDone: () => done++ });
    calm(s, 60);
    expect([escaped, done]).toEqual([1, 1]);
    expect(s.run.blame.get('boss')).toBeGreaterThanOrEqual(CONFIG.boss.escaped);
  });
  it('anak buahnya datang waktu dipanggil', () => {
    const s = bossFight();
    s.traffic.level = { ...s.traffic.level, violatorChance: 0 };
    let seen = 0;
    const ids = new Set<number>();
    for (let i = 0; i < 25 * 30; i++) {
      calm(s, 1 / 30);
      for (const v of s.traffic.vehicles.values()) if (!v.boss && v.violation && !v.spot && !ids.has(v.id)) { ids.add(v.id); seen++; }
    }
    expect(seen).toBeGreaterThanOrEqual(s.level.boss!.boss!.summon);
  });
});

describe('Berita', () => {
  const names = { smoking: { name: 'Perokok di motor', gentle: false } };
  const fresh = (): Session => new Session(map, makeLayout(390, 844), {}, seeded(1));
  it('judulnya mengikuti jalannya permainan', () => {
    const idle = fresh();
    expect(writeNews(idle, names, false, 0).headline).toContain('nganggur');
    const wrong = fresh();
    wrong.run.hit(smoking);
    for (let i = 0; i < 7; i++) wrong.run.hitInnocent(1);
    expect(writeNews(wrong, names, true, 0).headline).toContain('7 orang');
    const top = fresh();
    for (let i = 0; i < 5; i++) top.run.hit(smoking);
    expect(writeNews(top, names, false, 0).headline).toBe('Perokok di motor ditampol 5 kali dalam sehari');
    const boss = bossFight();
    expect(writeNews(boss, names, true, 0).headline).toContain(boss.level.boss!.name);
  });
});
