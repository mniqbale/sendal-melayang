import { expect, it } from 'vitest';
import { parseSaved } from '../src/core/storage';
import { Training, type LessonCard, type OnRoad } from '../src/core/training';
import { UNLOCK, allStars, isOpen } from '../src/core/unlocks';
import { MAPS } from '../src/maps';

/** Pemain tiruan. slaps: apakah pelanggar yang lewat tengah ditampol. */
function run(slaps: (n: number) => boolean): { cards: LessonCard[]; seconds: number; done: boolean } {
  const cards: LessonCard[] = [];
  let road: (OnRoad & { bad: boolean; judged: boolean })[] = [];
  let [done, ulti, emak, seen] = [false, false, 0, 0];
  const t = new Training({
    send: ({ who }) => road.push({ id: who.id, at: 0, bad: 'points' in who, judged: false }),
    card: (c) => cards.push(c), goal: () => undefined, fillUlti: () => { ulti = true; }, done: () => { done = true; },
  });
  let s = 0;
  for (; s < 240 && !done; s += 0.05) {
    for (const v of road) v.at += 0.05 / 5;
    for (const v of [...road]) if (v.bad && !v.judged && v.at > 0.5) {
      v.judged = true;
      if (!slaps(seen++)) continue;
      road = road.filter((x) => x !== v);
      t.hit();
    }
    road = road.filter((v) => v.at < 1);
    if (ulti && cards.includes('ulti') && !emak) { emak = s; t.emakCalled(); }
    t.update(0.05, road, emak > 0 && s - emak < 3);
  }
  return { cards, seconds: s, done };
}

it('latihan selesai, dan tiap penjelasan muncul sekali dengan urutan yang benar', () => {
  const r = run(() => true);
  expect(r.done).toBe(true);
  expect(r.cards).toEqual(['violator', 'hit', 'decoy', 'ulti', 'time', 'chaos']);
  expect(r.seconds).toBeLessThan(60);
});
it('yang sering meleset tetap bisa menyelesaikannya', () => {
  const r = run((n) => n % 3 === 2);
  expect(r.done).toBe(true);
  expect(r.cards.slice(0, 2)).toEqual(['violator', 'hit']);
});

it('lokasi terbuka dari bintang, dan yang sudah pernah dimainkan tidak terkunci lagi', () => {
  const s = parseSaved(null);
  expect(MAPS.map((m) => isOpen(s, m.id))).toEqual([true, false, false]);
  s.stars = { perempatan: [3, 2, 2, 1] };
  expect(allStars(s)).toBe(UNLOCK.rel);
  expect(MAPS.map((m) => isOpen(s, m.id))).toEqual([true, true, false]);
  s.best.pasar = { score: 10, level: 1 };
  expect(isOpen(s, 'pasar')).toBe(true);
  for (const id of Object.keys(UNLOCK)) expect(MAPS.some((m) => m.id === id)).toBe(true);
});
