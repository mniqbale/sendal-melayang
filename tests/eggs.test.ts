import { describe, expect, it } from 'vitest';
import { CONFIG } from '../src/core/config';
import { EGGS, findEgg } from '../src/eggs';
import { EggPlayer } from '../src/eggs/player';
import { MAX_LINE } from '../src/eggs/types';
import { MAPS } from '../src/maps';

it('semua egg di map benar-benar ada, dan id-nya unik', () => {
  for (const m of MAPS) for (const id of m.eggs) expect(findEgg(id), id).toBeDefined();
  expect(new Set(EGGS.map((e) => e.id)).size).toBe(EGGS.length);
});

for (const egg of EGGS) describe(egg.title, () => {
  it('datanya lengkap dan dialognya cukup pendek', () => {
    expect(egg.id).toMatch(/^[a-z-]{1,40}$/);
    expect(egg.basis.length).toBeGreaterThan(20);
    expect(Object.values(egg.cast).some((a) => a.role === 'pelanggar')).toBe(true);
    expect(egg.lines.some((l) => l.excuse)).toBe(true);
    for (const who of Object.keys(egg.cast)) expect(egg.slapped[who]?.length, `reaksi ${who}`).toBeGreaterThan(0);
    for (const l of [...egg.lines, ...egg.watched, ...Object.values(egg.slapped).flat()]) {
      expect(egg.cast[l.who], l.who).toBeDefined();
      expect(l.text.length, l.text).toBeLessThanOrEqual(MAX_LINE);
    }
  });
  it('debatnya selesai sendiri dalam 8 sampai 20 detik', () => {
    const p = new EggPlayer(egg);
    let t = 0;
    while (p.phase !== 'selesai') { p.update(0.1); t += 0.1; }
    expect(t).toBeGreaterThan(8);
    expect(t).toBeLessThan(20);
  });
  it('tampolan cuma menyela: cerita tetap jalan sampai penutup (punchline tidak hilang)', () => {
    for (const who of Object.keys(egg.cast)) {
      for (let cut = 0; cut < egg.lines.length; cut++) {
        const p = new EggPlayer(egg);
        const heard: string[] = [];
        let last: unknown = null;
        let t = 0;
        while (p.phase !== 'selesai' && t < 60) {
          if (p.line !== last) { last = p.line; heard.push(p.line!.text); }
          if (p.index === cut && p.phase === 'debat' && !p.result) p.slap(who);
          p.update(0.1); t += 0.1;
        }
        expect(t, `${who}@${cut}`).toBeLessThan(30);
        for (const l of egg.watched) expect(heard, `${who}@${cut}`).toContain(l.text);
        for (const l of egg.lines.slice(cut + 1)) expect(heard, `${who}@${cut}`).toContain(l.text);
        for (const l of egg.slapped[who]!) expect(heard).toContain(l.text);
      }
    }
  });
  it('memotong alasan pelanggar memberi bonus paling besar, dan cuma tampolan pertama yang dihitung', () => {
    const who = Object.keys(egg.cast).find((k) => egg.cast[k]!.role === 'pelanggar')!;
    const p = new EggPlayer(egg);
    while (!(p.line?.excuse && p.line.who === who)) p.update(0.1);
    expect(p.slap(who)).toMatchObject({ points: CONFIG.egg.interruptPoints, interrupted: true });
    expect(p.slap(who)).toBeNull();
    const q = new EggPlayer(egg);
    while (q.line?.who === who) q.update(0.1);
    expect(q.slap(who)?.points).toBe(CONFIG.egg.points);
  });
});

it('tokoh egg saling berhadapan: kiri menghadap kanan, kanan menghadap kiri', () => {
  for (const egg of EGGS) {
    for (const [who, a] of Object.entries(egg.cast)) {
      const flipped = a.flip ?? a.x > 0.55;
      if (a.x < 0.45) expect(flipped, `${egg.id}:${who}`).toBe(false);
      if (a.x > 0.55) expect(flipped, `${egg.id}:${who}`).toBe(true);
    }
  }
});
