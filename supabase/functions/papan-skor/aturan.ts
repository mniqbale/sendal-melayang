// Aturan Papan Skor. Tanpa isi khusus server, jadi ikut diuji bersama game (tests/board.test.ts).
export const MAPS = ['perempatan', 'rel', 'pasar'] as const;
export const NAME = { min: 2, max: 30 } as const;
const BOSS_EVERY = 5;

/** Waktu tersingkat (detik) untuk sampai di level itu. Level bos bisa selesai cepat kalau bosnya tumbang. */
export function minSeconds(from: number, level: number): number {
  let s = 0;
  for (let n = from; n < level; n++) s += n % BOSS_EVERY === 0 ? 5 : 30;
  return s;
}
/** Skor tertinggi yang masuk akal. Sekitar satu setengah kali pemain tiruan yang nyaris sempurna. */
export function maxScore(from: number, level: number): number {
  let s = 0;
  for (let n = from; n <= level; n++) s += 20_000 + 6_000 * n;
  return s;
}
/** Main selalu mulai dari level 1, atau dari level sesudah bos. */
export const validStart = (n: unknown): n is number => typeof n === 'number' && Number.isInteger(n) && n >= 1 && n <= 96 && n % BOSS_EVERY === 1;

export function plausible(p: { from: number; level: number; score: number; seconds: number }): boolean {
  const { from, level, score, seconds } = p;
  return Number.isInteger(level) && level >= from && level <= 200 && Number.isInteger(score) && score > 0
    && score <= maxScore(from, level) && seconds >= minSeconds(from, level);
}

/** Kode negara yang dikenal, dua huruf berurutan. */
const COUNTRIES = 'ADAEAFAGAIALAMAOAQARASATAUAWAXAZBABBBDBEBFBGBHBIBJBLBMBNBOBQBRBSBTBWBYBZCACCCDCFCGCHCICKCLCMCNCOCRCUCVCWCXCYCZDEDJDKDMDODZECEEEGEHERESETFIFJFKFMFOFRGAGBGDGEGFGGGHGIGLGMGNGPGQGRGSGTGUGWGYHKHNHRHTHUIDIEILIMINIOIQIRISITJEJMJOJPKEKGKHKIKMKNKPKRKWKYKZLALBLCLILKLRLSLTLULVLYMAMCMDMEMFMGMHMKMLMMMNMOMPMQMRMSMTMUMVMWMXMYMZNANCNENFNGNINLNONPNRNUNZOMPAPEPFPGPHPKPLPMPNPRPSPTPWPYQARERORSRURWSASBSCSDSESGSHSISJSKSLSMSNSOSRSSSTSVSXSYSZTCTDTFTGTHTJTKTLTMTNTOTRTTTVTWTZUAUGUMUSUYUZVAVCVEVGVIVNVUWFWSYEYTZAZMZW';
/** Negara dari zona waktu perangkat pemain. Cuma untuk hiasan bendera, jadi tidak dianggap bukti apa pun. */
export const safeCountry = (c: unknown): string | null =>
  typeof c === 'string' && /^[A-Z]{2}$/.test(c) && COUNTRIES.match(/../g)!.includes(c) ? c : null;

/** Yang ditolak di bagian mana pun dari nama. */
const ANYWHERE = ['kontol', 'memek', 'ngentot', 'entot', 'jembut', 'ngewe', 'colmek', 'bokep', 'lonte', 'pelacur', 'bangsat', 'fuck', 'bitch', 'nigger', 'nigga', 'faggot', 'vagina', 'porn', 'hitler',
  'gacor', 'maxwin', 'togel', 'slot88', 'judol', 'pinjol', 'mniqbale', 'moderator'];
/** Yang cuma ditolak kalau berdiri sendiri, karena sering jadi bagian kata biasa. */
const WORDS = ['asu', 'nazi', 'coli', 'itil', 'titit', 'pepek', 'perek', 'cunt', 'penis', 'shit', 'rape', 'sex', 'seks', 'slot', 'judi', 'casino', 'admin', 'resmi', 'official'];
const LEET: Readonly<Record<string, string>> = { 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't', 8: 'b' };

/** Nama yang boleh tampil, atau null. Cuma huruf, angka, spasi, garis bawah, dan strip: tidak bisa jadi link atau kode. */
export function safeName(raw: unknown): string | null {
  if (typeof raw !== 'string' || raw.length > 120) return null;
  const name = raw.normalize('NFKC').trim().replace(/ +/g, ' ');
  const size = [...name].length;
  if (size < NAME.min || size > NAME.max || !/^[\p{L}\p{N} _-]+$/u.test(name) || !/[\p{L}\p{N}]/u.test(name)) return null;
  const low = name.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');
  const plain = low.replace(/[0134578]/g, (c) => LEET[c]!);
  const squeeze = (t: string): string => t.replace(/[^\p{L}\p{N}]/gu, '');
  const once = (t: string): string => t.replace(/(.)\1+/gu, '$1');
  const forms = [low, plain].map(squeeze).flatMap((t) => [t, once(t)]);
  if (ANYWHERE.some((w) => forms.some((t) => t.includes(w) || t.includes(once(w))))) return null;
  const words = [low, plain].flatMap((t) => [...t.split(/[^\p{L}\p{N}]+/u), squeeze(t)]);
  return WORDS.some((w) => words.includes(w) || words.map(once).includes(w)) ? null : name;
}
