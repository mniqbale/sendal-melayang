import type { Closet, Effect } from './types';

/** Latihan Pak Soleh: menguatkan tenaganya sendiri, tidak tergantung barang yang dipakai. */
export interface Skill {
  id: string;
  name: string;
  blurb: string;
  /** Harga tingkat pertama. Tiap tingkat berikutnya dua kali lipat. */
  price: number;
  icon: string;
  effect: (tier: number) => Effect;
  text: (tier: number) => string;
}
export const SKILL_TOP = 5;

export const SKILLS: readonly Skill[] = [
  { id: 'napas', name: 'Latihan napas', blurb: 'Tarik napas, ingat yang nyalip dari kiri, hembuskan.', price: 200, icon: 'heroRageSlap', effect: (n) => ({ murka: 0.6 * n }), text: (n) => `Mode Murka ${(0.6 * n).toFixed(1).replace('.', ',')} detik lebih lama` },
  { id: 'arisan-rutin', name: 'Arisan rutin', blurb: 'Rajin setor, bala bantuannya cepat datang.', price: 250, icon: 'emakBike', effect: (n) => ({ ultiNeed: n }), text: (n) => `Ulti emak-emak penuh ${n} tampolan lebih cepat` },
  { id: 'jurus-warisan', name: 'Jurus warisan', blurb: 'Diajarkan kakek, sambil menunggu air mendidih.', price: 250, icon: 'heroSpin', effect: (n) => ({ jurusNeed: n }), text: (n) => `Kombo penuh ${n} tampolan lebih cepat` },
  { id: 'angkat-galon', name: 'Angkat galon', blurb: 'Tiga lantai, tanpa lift, tanpa mengeluh.', price: 300, icon: 'heroDash', effect: (n) => ({ bossHit: 1 + 0.15 * n }), text: (n) => `Tampolan ke bos ${15 * n}% lebih sakit` },
  { id: 'olah-sabar', name: 'Olah sabar', blurb: 'Setipis tisu, tapi sekarang tisunya dua lapis.', price: 300, icon: 'heroOops', effect: (n) => ({ wrong: 1 - 0.05 * n, escaped: 1 - 0.03 * n }), text: (n) => `Salah tampol ${5 * n}% dan pelanggar lolos ${3 * n}% lebih ringan` },
  { id: 'celengan', name: 'Celengan ayam', blurb: 'Bunyinya kencang, isinya belum tentu.', price: 200, icon: 'propAyam', effect: (n) => ({ coins: 1 + 0.06 * n }), text: (n) => `Koin naik ${6 * n}%` },
];

export const skillTier = (c: Closet, s: Skill): number => Math.max(0, Math.min(SKILL_TOP, c.skills?.[s.id] ?? 0));
export const skillPrice = (c: Closet, s: Skill): number | null => (skillTier(c, s) >= SKILL_TOP ? null : s.price * 2 ** skillTier(c, s));
/** Naik satu tingkat. Mengembalikan sisa koin, atau null kalau tidak cukup. */
export function train(c: Closet, s: Skill, coins: number): number | null {
  const price = skillPrice(c, s);
  if (price === null || coins < price) return null;
  (c.skills ??= {})[s.id] = skillTier(c, s) + 1;
  return coins - price;
}

/** Bekal dari warung: sekali beli, sekali pakai, otomatis dibawa ke permainan berikutnya. */
export interface Snack { id: string; name: string; blurb: string; text: string; price: number; pic: string }
export const SNACKS: readonly Snack[] = [
  { id: 'kopi', name: 'Kopi tubruk', blurb: 'Ampasnya dikunyah, matanya langsung melek.', text: 'Mulai dengan ulti emak-emak penuh', price: 80, pic: 'faceWarkop' },
  { id: 'gorengan', name: 'Gorengan lima', blurb: 'Ngakunya makan tiga.', text: 'Koin naik 25% selama satu permainan', price: 100, pic: 'propGerobak' },
  { id: 'jamu', name: 'Jamu pahit', blurb: 'Pahitnya sampai ke niat. Tapi manjur.', text: 'Sekali saja, waktu kota sudah kacau, Kota Kacau turun lagi jadi 55%', price: 200, pic: 'dawetCart' },
];
