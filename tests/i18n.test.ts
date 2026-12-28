import { expect, it } from 'vitest';
import { detect, find } from '../src/i18n';
import { EN } from '../src/i18n/en';
import { CATEGORIES } from '../src/core/idea';
import { LINES } from '../src/core/lines';
import { FEATS, tasksOf } from '../src/core/tasks';
import { SOON } from '../src/core/unlocks';
import { CONTRIBUTE, CONTRIBUTORS } from '../src/contribute';
import { CREATOR } from '../src/creator';
import { EGGS } from '../src/eggs';
import { COMBOS, ITEMS, SKILLS, SNACKS } from '../src/gear';
import { CHAPTERS, STORY } from '../src/guide';
import { MAPS } from '../src/maps';
import { STEPS } from '../src/ui/steps';
import page from '../index.html?raw';
import * as bosses from '../src/bosses';
import * as decoys from '../src/decoys';
import * as violations from '../src/violations';

/** Semua teks di dalam sebuah nilai, kecuali yang jelas bukan kalimat (id, alamat, gambar). */
const texts = (x: unknown): string[] =>
  typeof x === 'string' ? [x] : typeof x !== 'object' || x === null ? [] : Object.values(x).flatMap(texts);
const DATES = Array.from({ length: 60 }, (_, i) => new Date(Date.UTC(2026, 0, 1 + i)).toISOString().slice(0, 10));

/** Yang wajib ada bahasa Inggrisnya. Kejadian viral, celetukan, dan obrolan warga menyusul. */
function required(): string[] {
  const { title, text, note, menu } = CREATOR.treat;
  const { download, saved, failed, phone, laptop } = CREATOR.pay;
  return [
    ...texts(LINES),
    ...[...Object.values(violations), ...Object.values(bosses)].flatMap((v) => [v.name, v.hint, ...v.quips, ...(v.boss ? [v.boss.arrive, v.boss.call, v.boss.flee, v.boss.news] : [])]),
    ...Object.values(decoys).flatMap((d) => [d.name, d.hint, ...d.quips]),
    ...ITEMS.flatMap((i) => [i.name, i.blurb, ...i.text, ...(i.swap?.(1).map((s) => s.note) ?? [])]),
    ...COMBOS.flatMap((c) => [c.name, c.clue, c.text, c.ulti.name, c.ulti.text, c.ulti.opening, ...c.ulti.quips, c.ulti.ending]),
    ...SKILLS.flatMap((s) => [s.name, s.blurb, ...[1, 2, 3, 4, 5].map((n) => s.text(n))]), ...SNACKS.flatMap((s) => [s.name, s.blurb, s.text]),
    ...[STORY, ...CHAPTERS].flatMap((c) => [c.title, ...c.text]), ...Object.values(STEPS).flatMap((s) => [s.title, s.text]),
    ...MAPS.flatMap((m) => [m.name, m.blurb, ...Array.from({ length: 40 }, (_, i) => m.level(i + 1)).flatMap((l) => [l.boss ? l.boss.name : l.title, l.note ?? '', ...l.missions.filter((x) => x.kind !== 'kind' && x.kind !== 'boss').map((x) => x.text)])]),
    ...EGGS.flatMap((e) => [e.title, e.stamp]), ...DATES.flatMap((d) => tasksOf(d).map((x) => x.text)), ...FEATS.flat().map((f) => f.text), ...texts(SOON), ...CATEGORIES,
    CREATOR.bio, ...texts(CREATOR.join), title, text, note, ...menu.flatMap((m) => [m.title, m.text]), download, saved, failed, ...texts(phone), ...texts(laptop), CREATOR.promise, CREATOR.thanks,
    CONTRIBUTE.intro, ...texts(CONTRIBUTE.collab), ...texts(CONTRIBUTE.code), ...CONTRIBUTORS.map((c) => c.did),
  ].filter(Boolean);
}

it('semua teks utama punya versi Inggris', () => {
  expect(new Set(required()).size).toBeGreaterThan(600);
  expect([...new Set(required())].filter((x) => find(x) === null)).toEqual([]);
});

it('semua kalimat di index.html punya versi Inggris', () => {
  const html = page.replace(/[\s\S]*<body[^>]*>/, '').replace(/<(script|svg)[\s\S]*?<\/\1>|<!--[\s\S]*?-->|<[^>]*translate="no"[\s\S]*?<\/div>/g, '');
  const found = [...html.matchAll(/(?:aria-label|title|placeholder|alt)="([^"]+)"|>([^<>]+)</g)]
    .map((m) => (m[1] ?? m[2]!).replaceAll('&hellip;', '…').replace(/\s+/g, ' ').trim()).filter((x) => /[a-z]{2}/i.test(x));
  const same = new Set(['Sendal Melayang', 'Sendal', 'Melayang', 'Level 1']);
  expect(found.length).toBeGreaterThan(60);
  expect([...new Set(found)].filter((x) => !same.has(x) && find(x) === null)).toEqual([]);
});

it('tiap isian {0}, {1} dari kalimat Indonesia dipakai di versi Inggrisnya', () => {
  const holes = (x: string): string => [...new Set(x.match(/\{\d\}/g) ?? [])].sort().join();
  expect(Object.entries(EN).filter(([id, en]) => holes(id) !== holes(en))).toEqual([]);
});

it('angka di dalam kalimat ikut pindah, dengan tanda baca Inggris', () => {
  expect(find('Tampol 12 pelanggar')).toBe('Slap 12 offenders');
  expect(find('Mode Murka 3,0 detik lebih lama')).toBe('Rage Mode lasts 3.0 s longer');
  expect(find('Kurang 1.240 koin')).toBe('1,240 coins short');
  expect(find('kalimat yang belum ada')).toBeNull();
});

it('memilih bahasa: pilihan pemain dulu, lalu bahasa browser', () => {
  expect(detect(null, ['en-US', 'en'])).toBe('en');
  expect(detect(null, ['ja'])).toBe('en');
  expect(detect(null, ['en-US', 'id'])).toBe('id');
  expect(detect(null, ['ms-MY'])).toBe('id');
  expect(detect(null, [])).toBe('id');
  expect(detect(null, ['en-US'], 'Asia/Jakarta')).toBe('id');
  expect(detect(null, ['en-US'], 'Asia/Tokyo')).toBe('en');
  expect(detect('en', ['en-US'], 'Asia/Jakarta')).toBe('en');
  expect(detect('en', ['id-ID'])).toBe('en');
  expect(detect('id', ['en-GB'])).toBe('id');
  expect(detect('fr', ['id'])).toBe('id');
});
