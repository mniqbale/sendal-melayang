import { describe, expect, it } from 'vitest';
import { AMOUNT, SAMPLE_QRIS, crc16, parseQris, qrisName, qrisNmid, validAmount, withAmount } from '../src/core/qris';
import { CONTRIBUTE } from '../src/contribute';
import { CREATOR } from '../src/creator';

it('link dan QRIS di halaman Pembuat benar, kalau sudah diisi', () => {
  expect(new URL(CONTRIBUTE.repo).origin).toBe('https://github.com');
  if (CREATOR.treat.qris) expect(() => parseQris(CREATOR.treat.qris)).not.toThrow();
  for (const m of CREATOR.treat.menu) expect(validAmount(m.amount)).toBe(true);
});

describe('QRIS', () => {
  it('angka pemeriksanya sesuai standar', () => {
    expect(crc16('123456789')).toBe('29B1');
  });
  it('yang berubah cuma jenis dan nominalnya; penerimanya tetap sama', () => {
    const before = parseQris(SAMPLE_QRIS);
    const after = parseQris(withAmount(SAMPLE_QRIS, 7_500));
    expect(after.get('54')).toBe('7500');
    expect(after.get('01')).toBe('12');
    for (const [tag, value] of before) if (!['01', '63'].includes(tag)) expect(after.get(tag)).toBe(value);
    expect(after.size).toBe(before.size + 1);
    expect([...after.keys()]).toEqual([...after.keys()].sort());
    expect(qrisName(withAmount(SAMPLE_QRIS, 7_500))).toBe(qrisName(SAMPLE_QRIS));
  });
  it('nomor merchant nasional terbaca', () => {
    expect(qrisNmid(withAmount(SAMPLE_QRIS, 5_000))).toMatch(/^ID\d{13}$/);
  });
  it('mengganti nominal yang sudah ada tidak menumpuk', () => {
    expect(withAmount(withAmount(SAMPLE_QRIS, 5_000), 20_000)).toBe(withAmount(SAMPLE_QRIS, 20_000));
  });
  it('QRIS rusak atau nominal aneh ditolak', () => {
    for (const bad of ['', 'halo', SAMPLE_QRIS.slice(0, -1), SAMPLE_QRIS.replace('JAKARTA', 'JAKARTO')]) expect(() => withAmount(bad, 5_000)).toThrow();
    for (const n of [0, -5_000, 999, 1.5, NaN, AMOUNT.max + 1]) expect(() => withAmount(SAMPLE_QRIS, n)).toThrow();
  });
});
