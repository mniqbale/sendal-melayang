import type { Look } from '../art/hero';
import type { Ulti } from './ultis';

/** Semua yang bisa diubah perlengkapan. Yang bawaannya 1 dikalikan, yang bawaannya 0 ditambahkan. */
export const PLAIN = {
  /** Pengali jeda sandal setelah kena, dan setelah meleset. */
  cooldown: 1, miss: 1,
  score: 1, coins: 1, rage: 1,
  /** Pengali Kota Kacau saat salah tampol dan saat ada yang lolos. */
  wrong: 1, escaped: 1,
  /** Pengali poin sapuan emak-emak, dan Kota Kacau yang ikut turun. */
  emakScore: 1, emakCalm: 0,
  /** Pelanggar lain di dekatnya yang ikut kena. */
  reach: 0,
  /** Jatah per level: salah tampol yang dimaafkan, dan combo yang tidak putus. */
  pardon: 0, comboSave: 0,
  /** Kota Kacau turun tiap 5 tampolan beruntun, dan tiap selesai level. */
  comboCalm: 0, levelCalm: 0,
  /** Emosi gratis di awal level. */
  headStart: 0,
  /** Peluang pelanggar minggir sendiri begitu kelihatan. */
  scare: 0,
  /** Tambahan peluang anomali emas di tiap level. */
  gold: 0,
  /** Dari latihan: detik tambahan Mode Murka, dan isi ulti serta kombo yang lebih sedikit. */
  murka: 0, ultiNeed: 0, jurusNeed: 0,
  /** Pengali tampolan ke bos. */
  bossHit: 1,
};
export type Perks = typeof PLAIN;
export type Effect = Partial<Perks>;

export const SLOTS = ['sandal', 'sarung', 'kaos', 'kepala', 'kumis', 'bala'] as const;
export type Slot = (typeof SLOTS)[number];
/** Tingkat barang. 3 paling tinggi. */
export type Tier = 1 | 2 | 3;

export interface Item {
  id: string;
  slot: Slot;
  name: string;
  /** Satu kalimat becandaan. Efeknya ditulis di text. */
  blurb: string;
  /** Harga tingkat 1. Tingkat berikutnya 2 dan 4 kali lipat. 0 = sudah punya dari awal. */
  price: number;
  /** Efek untuk tingkat 1, 2, dan 3. Barang bawaan tidak punya efek. */
  effects: readonly [] | readonly [Effect, Effect, Effect];
  text: readonly [] | readonly [string, string, string];
  /** Perubahan pada gambar tokohnya. */
  look?: Partial<Look>;
  /** Efeknya diundi ulang tiap level. */
  swap?: (tier: Tier) => readonly { note: string; effect: Effect }[];
}

/** Setelan yang kalau dipakai bareng punya bonus. Pemain harus menemukannya sendiri. */
export interface Combo {
  id: string;
  name: string;
  clue: string;
  needs: readonly string[];
  effect: Effect;
  text: string;
  /** Menggantikan emak-emak selama kombonya aktif. */
  ulti: Ulti;
}

/** Yang dibawa pemain ke satu level. */
export interface Kit { perks: Perks; note?: string; ulti?: Ulti }

/** Yang dimiliki dan dipakai pemain. */
export interface Closet {
  /** id barang → tingkatnya. */
  gear: Record<string, number>;
  /** slot → id barang yang dipakai. */
  wear: Record<string, string>;
  /** id latihan → tingkatnya. */
  skills?: Record<string, number>;
}

export const combine = (effects: readonly Effect[]): Perks => {
  const out = { ...PLAIN };
  for (const e of effects) for (const [k, v] of Object.entries(e) as [keyof Perks, number][]) out[k] = PLAIN[k] === 1 ? out[k] * v : out[k] + v;
  return out;
};
