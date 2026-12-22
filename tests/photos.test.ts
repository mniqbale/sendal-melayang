import { expect, it } from 'vitest';
import { PHOTOS, PHOTO_FOR, metersOf, photoName } from '../src/art/photos';
import { EGGS } from '../src/eggs';
import { MAPS } from '../src/maps';
import * as violations from '../src/violations';

/** Properti peta: tingginya diatur peta, bukan tabel tinggi asli. */
const PROPS = new Set(['hut', 'rambuKA', 'jemuran', 'kambing', 'tiangListrik', 'tree', 'cart', 'crates', 'umbrellaRed', 'umbrellaBlue', 'kelapa', 'kucing', 'ayam', 'gapura']);

it('setiap nama gambar di PHOTO_FOR ada filenya', () => {
  for (const [key, names] of Object.entries(PHOTO_FOR)) for (const n of names) expect(PHOTOS[n], `${key} → ${n}`).toBeTruthy();
});

it('gambar yang tampil di jalan punya tinggi asli, jadi ukurannya sebanding', () => {
  for (const [key, names] of Object.entries(PHOTO_FOR)) {
    // Potret mata, benda ulti, tiang listrik, dan properti trotoar diukur dengan caranya sendiri.
    if (key.startsWith('cut:') || key.startsWith('ulti:') || key.startsWith('fx:') || key.startsWith('emosi:') || key.startsWith('kereta:') || PROPS.has(key)) continue;
    for (const n of names) expect(metersOf(n), `${key} → ${n}`).toBeGreaterThan(0);
  }
  // Mobil lebih pendek dari angkot, orang lebih pendek dari truk tahu.
  expect(metersOf('sedan')!).toBeLessThan(metersOf('parkedAngkot')!);
  expect(metersOf('ped0')!).toBeLessThan(metersOf('tofuTruck')!);
});

it('varian ke-n memakai gambar ke n % jumlah', () => {
  expect(photoName('mobil:4')).toBe(PHOTO_FOR.mobil![4 % PHOTO_FOR.mobil!.length]);
  expect(photoName('ped3')).toBe('ped3');
  expect(photoName('tidak-ada:0')).toBeNull();
});

it('anomali yang bisa berganti kendaraan punya gambar untuk tiap jenisnya', () => {
  for (const v of Object.values(violations)) {
    for (const kind of v.kinds ?? []) expect(PHOTO_FOR[`${v.id}.${kind}`]?.length ?? PHOTO_FOR[kind]?.length, `${v.id}.${kind}`).toBeGreaterThan(0);
  }
});

it('anomali langka dibuka oleh egg yang benar-benar bisa muncul', () => {
  const rare = Object.values(violations).filter((v) => v.unlockedBy);
  expect(rare.map((v) => v.id)).toContain('naikAnjing');
  // Setiap kejadian viral membuka tepat satu karakter langka.
  expect(rare.map((v) => v.unlockedBy).sort()).toEqual(EGGS.map((e) => e.id).sort());
  for (const v of rare) {
    expect(EGGS.some((e) => e.id === v.unlockedBy)).toBe(true);
    expect(MAPS.some((m) => m.eggs.includes(v.unlockedBy!))).toBe(true);
    // Anjingnya tidak pernah diterbangkan.
    if (v.id === 'naikAnjing') expect(v.punishment).not.toBe('launch');
  }
});
