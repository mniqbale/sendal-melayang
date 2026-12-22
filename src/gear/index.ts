import { DEFAULT_LOOK, type Look } from '../art/hero';
import { COMBOS } from './combos';
import { ITEMS } from './items';
import { SKILLS, skillTier } from './skills';
import { SLOTS, combine, type Closet, type Combo, type Item, type Kit, type Perks, type Slot, type Tier } from './types';

export { COMBOS, ITEMS, SLOTS };
export { SKILLS, SNACKS, skillPrice, skillTier, train, type Skill, type Snack } from './skills';
export type { Closet, Combo, Item, Kit, Perks, Slot };
export { ULTIS, type Ulti } from './ultis';

const TOP = 3;
export const starter = (slot: Slot): Item => ITEMS.find((i) => i.slot === slot && i.price === 0)!;

/** Tingkat barang yang dimiliki. 0 = belum punya. Isi simpanan bisa dioprek, jadi selalu dibatasi. */
export function tierOf(c: Closet, i: Item): 0 | Tier {
  if (i.price === 0) return 1;
  const n = c.gear[i.id] ?? 0;
  return Math.max(0, Math.min(TOP, n)) as 0 | Tier;
}
export function worn(c: Closet, slot: Slot): Item {
  const i = ITEMS.find((x) => x.id === c.wear[slot] && x.slot === slot);
  return i && tierOf(c, i) > 0 ? i : starter(slot);
}
export const outfit = (c: Closet): Item[] => SLOTS.map((s) => worn(c, s));

/** Harga tingkat berikutnya, atau null kalau sudah mentok. */
export function nextPrice(c: Closet, i: Item): number | null {
  const n = tierOf(c, i);
  return i.price === 0 || n >= TOP ? null : i.price * 2 ** n;
}

/** Membeli atau menaikkan tingkat. Mengembalikan sisa koin, atau null kalau tidak cukup. */
export function buy(c: Closet, i: Item, coins: number): number | null {
  const price = nextPrice(c, i);
  if (price === null || coins < price) return null;
  if (tierOf(c, i) === 0) c.wear[i.slot] = i.id;
  c.gear[i.id] = tierOf(c, i) + 1;
  return coins - price;
}

export const activeCombos = (c: Closet): Combo[] => {
  const ids = outfit(c).map((i) => i.id);
  return COMBOS.filter((x) => x.needs.every((id) => ids.includes(id)));
};

/** Berapa barang dari kombo ini yang sedang dipakai. */
export const matches = (c: Closet, x: Combo): number => {
  const ids = outfit(c).map((i) => i.id);
  return x.needs.filter((id) => ids.includes(id)).length;
};

export const lookOf = (c: Closet): Look => Object.assign({ ...DEFAULT_LOOK }, ...outfit(c).map((i) => i.look ?? {})) as Look;

/** Efek untuk satu level. Dipanggil ulang tiap level karena sendal musala suka ketuker. */
export function perksOf(c: Closet, rnd: () => number): Kit {
  const combos = activeCombos(c);
  const effects = combos.map((x) => x.effect);
  const kit: Omit<Kit, 'perks'> = combos[0] ? { ulti: combos[0].ulti } : {};
  for (const s of SKILLS) if (skillTier(c, s)) effects.push(s.effect(skillTier(c, s)));
  for (const i of outfit(c)) {
    const tier = tierOf(c, i) as Tier;
    const own = i.effects[tier - 1];
    if (own) effects.push(own);
    if (!i.swap) continue;
    const options = i.swap(tier);
    const got = options[Math.floor(rnd() * options.length)]!;
    effects.push(got.effect);
    kit.note = got.note;
  }
  return { ...kit, perks: combine(effects) };
}
