/**
 * QRIS adalah teks berisi potongan "tag + panjang + isi", ditutup angka pemeriksa (CRC).
 * Di sini nominal disisipkan ke QRIS statis milik pembuat. Tujuan uangnya tidak pernah diubah.
 */
const TAG = { kind: '01', amount: '54', currency: '53', country: '58', name: '59', crc: '63' } as const;
const RUPIAH = '360';
/** Batas supaya salah ketik tidak jadi kejutan. */
export const AMOUNT = { min: 1_000, max: 500_000 } as const;

type Field = readonly [tag: string, value: string];

/** CRC-16/CCITT-FALSE, sesuai standar EMV. */
export function crc16(text: string): string {
  let crc = 0xffff;
  for (let i = 0; i < text.length; i++) {
    crc ^= text.charCodeAt(i) << 8;
    for (let b = 0; b < 8; b++) crc = ((crc & 0x8000 ? (crc << 1) ^ 0x1021 : crc << 1) & 0xffff);
  }
  return crc.toString(16).toUpperCase().padStart(4, '0');
}

const write = (fields: readonly Field[]): string => {
  const body = `${fields.map(([t, v]) => t + String(v.length).padStart(2, '0') + v).join('')}${TAG.crc}04`;
  return body + crc16(body);
};

/** Potongan tag, tanpa pemeriksaan. Dipakai juga untuk isi yang bersarang. */
function split(text: string): Map<string, string> {
  const out = new Map<string, string>();
  let i = 0;
  while (i < text.length) {
    const size = Number(text.slice(i + 2, i + 4));
    const value = text.slice(i + 4, i + 4 + size);
    if (!/^\d{4}$/.test(text.slice(i, i + 4)) || value.length !== size) throw new Error('QRIS: potongannya tidak lengkap');
    out.set(text.slice(i, i + 2), value);
    i += 4 + size;
  }
  return out;
}

/** Mengurai dan memeriksa QRIS. Melempar Error kalau rusak, jadi tidak pernah ada QR yang salah tampil. */
export function parseQris(text: string): Map<string, string> {
  const out = split(text);
  if (out.get(TAG.crc) !== crc16(text.slice(0, -4))) throw new Error('QRIS: angka pemeriksanya tidak cocok');
  if (out.get(TAG.currency) !== RUPIAH || out.get(TAG.country) !== 'ID' || !out.get(TAG.name)) throw new Error('QRIS: bukan QRIS rupiah');
  return out;
}

export const qrisName = (text: string): string => parseQris(text).get(TAG.name)!;

/** Nomor merchant nasional (NMID), kalau dicantumkan penerbitnya. */
export const qrisNmid = (text: string): string | undefined => {
  const national = parseQris(text).get('51');
  return national ? split(national).get('02') : undefined;
};

export const validAmount = (n: number): boolean => Number.isInteger(n) && n >= AMOUNT.min && n <= AMOUNT.max;

/** QRIS yang sama, dengan nominal sudah terisi. */
export function withAmount(text: string, amount: number): string {
  if (!validAmount(amount)) throw new Error('QRIS: nominal di luar batas');
  const fields = parseQris(text);
  fields.set(TAG.kind, '12');
  fields.set(TAG.amount, String(amount));
  fields.delete(TAG.crc);
  return write([...fields].sort(([a], [b]) => Number(a) - Number(b)));
}

/** QRIS karangan untuk tes dan mode uji. Tidak bisa dibayar. */
export const SAMPLE_QRIS = write([
  ['00', '01'], ['01', '11'], ['26', '0016ID.CO.CONTOH.WWW0118000000000000000000'], ['51', '0014ID.CO.QRIS.WWW0215ID00000000000000303UMI'], ['52', '5814'],
  ['53', RUPIAH], ['58', 'ID'], ['59', 'CONTOH JANGAN DIBAYAR'], ['60', 'JAKARTA'], ['61', '10110'],
]);
