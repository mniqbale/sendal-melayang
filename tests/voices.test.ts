import { describe, expect, it } from 'vitest';
import { AUDIO } from '../src/audio/files';
import { voiceKey } from '../src/audio/lookup';
import { VOICES } from '../src/audio/voices';
import { LINES } from '../src/core/lines';
import * as violations from '../src/violations';
import { EGGS } from '../src/eggs';

/** Kalimat yang boleh punya suara, per kelompok. */
const quips: Record<string, readonly string[]> = {
  ...Object.fromEntries(Object.values(violations).map((v) => [v.id, v.quips])),
  deaf: LINES.deaf,
  guarded: LINES.guarded,
  soleh: LINES.retort,
  // Kejadian viral: semua kalimat egg-nya (debat, penutup, dan reaksi tampolan).
  ...Object.fromEntries(EGGS.map((e) => [`egg-${e.id}`, [...e.lines, ...e.watched, ...Object.values(e.slapped).flat()].map((l) => l.text)])),
};

describe('suara kalimat', () => {
  it('setiap potongan suara milik kalimat yang memang tampil di layar', () => {
    for (const [group, set] of Object.entries(VOICES)) {
      expect(quips[group], group).toBeDefined();
      for (const line of Object.keys(set.lines)) expect(quips[group], `${group}: ${line}`).toContain(line);
    }
  });

  it('detiknya masuk akal dan tidak saling tumpuk', () => {
    for (const [group, set] of Object.entries(VOICES)) {
      const spans = Object.values(set.lines);
      for (const [a, b] of spans) {
        expect(a, group).toBeGreaterThanOrEqual(0);
        expect(b - a, group).toBeGreaterThan(0.3);
        expect(b - a, group).toBeLessThan(4);
      }
      if (set.file.includes('*')) continue; // satu file per kalimat
      const sorted = spans.filter((x) => !x[2]).sort((x, y) => x[0] - y[0]);
      for (let i = 1; i < sorted.length; i++) expect(sorted[i]![0], group).toBeGreaterThanOrEqual(sorted[i - 1]![1] - 0.05);
    }
  });

  it('file rekamannya ada', () => {
    for (const set of Object.values(VOICES)) {
      for (const line of Object.keys(set.lines)) expect(AUDIO[`suara-${voiceKey(set, line)}`], line).toBeDefined();
    }
  });
});

describe('efek', () => {
  it('semua efek yang dipakai game ada filenya', async () => {
    const src = await import('../src/game/sound.ts?raw');
    const names = new Set([...src.default.matchAll(/'([a-z]+(?:-[a-z0-9]+)*)'/g)].map((m) => m[1]!));
    const used = [...names].filter((n) => /^(tampol|angin|ulti|klik|lagu|suasana|ledakan|emak|soleh|hasil|totot|ambulans|moge|brong|standing|palang|kereta|tahu)/.test(n));
    expect(used.length).toBeGreaterThan(25);
    for (const n of used) expect(AUDIO[n], n).toBeDefined();
  });
});
