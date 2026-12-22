import { expect, it } from 'vitest';
import server from '../supabase/functions/papan-skor/index.ts?raw';
import vite from '../vite.config.ts?raw';
import client from '../src/online.ts?raw';
import { maxScore, minSeconds, MAPS as BOARD_MAPS, NAME, plausible, safeCountry, safeName, validStart } from '../supabase/functions/papan-skor/aturan';
import { MAPS } from '../src/maps';
import { COMBOS, ITEMS } from '../src/gear';
import { alias, BOARD_URL, flagOf, parseRows, parseSpot, rankText } from '../src/online';
import { countryOf } from '../src/core/zones';
import { play } from './player';

it('semua map punya papan, dan titik mulainya dikenal server', () => {
  expect([...BOARD_MAPS].sort()).toEqual(MAPS.map((m) => m.id).sort());
  expect([1, 6, 11, 96].every(validStart)).toBe(true);
  expect([0, 2, 5, 1.5, '1', 101].some(validStart)).toBe(false);
});

it('pemain sangat jago tetap dianggap wajar', () => {
  const gear = Object.fromEntries(ITEMS.map((i) => [i.id, 3]));
  for (const m of MAPS) for (const c of COMBOS) {
    const wear = Object.fromEntries(c.needs.map((id) => [ITEMS.find((i) => i.id === id)!.slot, id]));
    let seconds = 0;
    let checked = 0;
    play(m, { react: 0.05, fooledByDecoy: 0, fooledByOthers: 0, pace: 0.03 }, 3, [1280, 720], { gear, wear, skills: {} }, {
      levelDone: (next) => {
        const s = (globalThis as unknown as { S: { run: { score: number }; clock: number } }).S;
        seconds = s.clock;
        checked++;
        expect(plausible({ from: 1, level: next.number, score: s.run.score, seconds })).toBe(true);
      },
    });
    expect(checked).toBeGreaterThan(3);
  }
}, 60_000);

it('skor karangan ditolak', () => {
  const ok = { from: 1, level: 3, score: 20_000, seconds: 110 };
  expect(plausible(ok)).toBe(true);
  expect(plausible({ ...ok, score: maxScore(1, 3) + 1 })).toBe(false);
  expect(plausible({ ...ok, seconds: minSeconds(1, 3) - 1 })).toBe(false);
  expect(plausible({ ...ok, level: 0 })).toBe(false);
  for (const score of [NaN, -5, 1.5, Infinity, '20000' as never]) expect(plausible({ ...ok, score })).toBe(false);
});

it('nama disaring: link, kode, dan kata kasar ditolak, nama biasa lolos', () => {
  for (const good of ['Budi', 'Emak Matic', 'Siti_99', 'Nazila', 'Kasur Empuk', 'Asuransi', 'José', '田中さん'.slice(0, 2), 'Pak-RT 05']) expect(safeName(good), good).toBe(good);
  for (const bad of ['', 'x', ' ', '___', '<b>x</b>', "a'; drop", 'slot88.com', 'http://a', 'a\u202eb', 'k0nt0l', 'K o n t o l', 'koonntooll', 'SL0T gacor', 'Admin', 'mniqbale', 'a'.repeat(31), 5, null]) expect(safeName(bad), String(bad)).toBeNull();
  expect(safeName('  Emak   Matic ')).toBe('Emak Matic');
});

it('nama samaran selalu lolos saringan', () => {
  for (let i = 0; i < 400; i++) {
    const n = alias();
    expect(safeName(n), n).toBe(n);
    expect(n.length).toBeLessThanOrEqual(NAME.max);
  }
});

it('negara dibaca dari zona waktu, termasuk nama lamanya', () => {
  for (const [zone, code] of [['Asia/Jakarta', 'ID'], ['Asia/Makassar', 'ID'], ['Asia/Jayapura', 'ID'], ['Asia/Calcutta', 'IN'], ['Asia/Saigon', 'VN'], ['Europe/Kiev', 'UA'], ['America/Argentina/Buenos_Aires', 'AR'], ['Asia/Kuala_Lumpur', 'MY']] as const) {
    expect(countryOf(zone), zone).toBe(code);
    expect(safeCountry(code)).toBe(code);
  }
  for (const zone of ['UTC', '', 'Etc/GMT+7', 'constructor/x', 'Asia/']) expect(countryOf(zone), zone).toBeNull();
  for (const c of ['ZZ', 'id', '<b>', 5, null, 'DI']) expect(safeCountry(c)).toBeNull();
});

it('isi papan dari server tidak dipercaya mentah-mentah', () => {
  expect(parseRows(null)).toBeNull();
  expect(parseRows([{ nama: 'Budi', negara: 'ID', skor: 10, level: 1 }, { nama: 5 }, null, { nama: 'A', negara: '<b>', skor: 1, level: 1 }]))
    .toEqual([{ id: null, name: 'Budi', country: 'ID', score: 10, level: 1 }, { id: null, name: 'A', country: null, score: 1, level: 1 }]);
  expect(parseRows([{ id: 7, nama: null, negara: 'ID', skor: 10, level: 1 }])).toEqual([{ id: 7, name: null, country: 'ID', score: 10, level: 1 }]);
  expect(flagOf('ID')).toBe('🇮🇩');
});

it('posisi persis sampai 100, lalu kira-kira', () => {
  expect([1, 100, 101, 137, 237, 999, 1000, 1249, 12345].map(rankText)).toEqual(['Posisi 1', 'Posisi 100', 'Sekitar posisi 100', 'Sekitar posisi 150', 'Sekitar posisi 250', 'Sekitar posisi 1.000', 'Sekitar posisi 1.000', 'Sekitar posisi 1.200', 'Sekitar posisi 12.300']);
  expect(parseSpot(null)).toBeNull();
  expect(parseSpot({ id: 3, nama: 'Budi', negara: 'ID', skor: 10, level: 1, posisi: 4, jumlah: 9 })).toEqual({ row: { id: 3, name: 'Budi', country: 'ID', score: 10, level: 1 }, rank: 4, of: 9 });
});

it('tidak ada kunci rahasia di game, dan alamatnya diizinkan', () => {
  expect(client).not.toMatch(/service_role|sb_secret|eyJ/);
  expect(vite).toContain(new URL(BOARD_URL).origin);
  expect(server).toContain('SUPABASE_SERVICE_ROLE_KEY');
});
