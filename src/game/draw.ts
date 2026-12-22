/**
 * Kantong kocok: isi dari daftar yang sama tidak diulang sampai semuanya sudah keluar.
 * Dulu dipilih acak biasa, jadi kalimat yang sama sering muncul berturut-turut.
 */
const bags = new WeakMap<readonly unknown[], unknown[]>();
export function draw<T>(list: readonly T[]): T {
  let bag = bags.get(list) as T[] | undefined;
  if (!bag?.length) {
    bag = [...list].sort(() => Math.random() - 0.5);
    bags.set(list, bag);
  }
  return bag.pop()!;
}
