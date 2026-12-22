import { expect, it } from 'vitest';
import { BOOS, CHATTER, CHAT_MAX, CHEERS } from '../src/core/chatter';
import * as decoys from '../src/decoys';
import { EGGS } from '../src/eggs';
import { moodOf } from '../src/eggs/types';
import * as violations from '../src/violations';

it('semua yang lewat punya celetukan, pendek, dan tidak ada yang salah nama', () => {
  const ids = [...Object.values(violations), ...Object.values(decoys)].map((x) => x.id);
  expect(Object.keys(CHATTER).sort()).toEqual([...ids].sort());
  for (const [id, lines] of Object.entries(CHATTER)) for (const l of lines) expect(l.length, `${id}: ${l}`).toBeLessThanOrEqual(CHAT_MAX);
  for (const l of [...CHEERS, ...BOOS]) expect(l.length, l).toBeLessThanOrEqual(CHAT_MAX);
});

it('ekspresi ditebak dari kalimatnya, dan alasan tidak pernah berwajah marah', () => {
  expect(moodOf({ who: 'a', text: 'NAH! KENA JUGA!' })).toBe('marah');
  expect(moodOf({ who: 'a', text: 'Aduh! Siapa yang nimpuk?!' })).toBe('kaget');
  expect(moodOf({ who: 'a', text: 'Saya buru-buru, Bu!', excuse: true })).toBe('biasa');
  // Tiap kejadian memakai ketiga ekspresi.
  for (const e of EGGS) {
    const seen = new Set([...e.lines, ...e.watched, ...Object.values(e.slapped).flat()].map(moodOf));
    expect([...seen].sort(), e.id).toEqual(['biasa', 'kaget', 'marah']);
  }
});
