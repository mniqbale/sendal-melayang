import { expect, it } from 'vitest';
import { parseSaved } from '../src/core/storage';

const kosong = { best: {}, stars: {}, book: {}, eggs: [], coins: 0, gear: {}, wear: {}, skills: {}, snacks: [], daily: { day: '', at: [], got: [] }, claimed: [], dry: 0, combos: [], ultis: [], map: '', muted: false, flash: true,
  volume: { music: 80, street: 80, anomaly: 100, sfx: 100 }, talk: true, agreed: false, tutored: false, player: { id: '', name: '', flag: true } };

it('data tersimpan yang rusak atau dioprek dianggap kosong', () => {
  for (const raw of [null, '', '{', 'null', '[]', '"x"', '{"bestLevel":1e99}', '{"eggs":"x"}', '{"eggs":[1,null,"<b>"]}', '{"book":[1]}', '{"book":{"<img>":3}}', '{"map":"../x"}', '{"coins":-5,"wear":{"sandal":"<b>"}}', '{"coins":1e99}', 'x'.repeat(20_001)]) {
    expect(parseSaved(raw)).toEqual(kosong);
  }
  expect(parseSaved('{"book":{"smoking":"9","zebra":4},"best":{"rel":{"score":-1,"level":3}}}')).toEqual({ ...kosong, book: { smoking: 0, zebra: 4 }, best: { rel: { score: 0, level: 3 } }, tutored: true });
});

it('rekor dari versi satu map pindah ke Perempatan', () => {
  expect(parseSaved('{"bestScore":1200,"bestLevel":4,"muted":true,"flash":false,"eggs":["a-b","a-b","A B"]}'))
    .toEqual({ ...kosong, best: { perempatan: { score: 1200, level: 4 } }, muted: true, flash: false, eggs: ['a-b'], tutored: true });
});

it('pengaturan suara dibatasi 0 sampai 100', () => {
  const d = parseSaved('{"volume":{"music":40,"street":-3,"anomaly":1e9,"sfx":"x"},"talk":false,"agreed":true}');
  expect(d.volume).toEqual({ music: 40, street: 0, anomaly: 0, sfx: 100 });
  expect(d.talk).toBe(false);
  expect(d.agreed).toBe(true);
});

it('tutorial: pemain baru ikut, yang sudah pernah main tidak dipaksa', () => {
  expect(parseSaved(null).tutored).toBe(false);
  expect(parseSaved('{"tutored":true}').tutored).toBe(true);
  expect(parseSaved('{"best":{"perempatan":{"score":10,"level":2}}}').tutored).toBe(true);
});
