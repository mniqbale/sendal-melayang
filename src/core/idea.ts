/** Ide dari pemain: isi formulir, pemeriksaan, dan teksnya kalau dikirim manual. */
export const CATEGORIES = [
  'Pelanggar baru', 'Orang tertib', 'Kejadian viral', 'Map baru', 'Bos', 'Barang lapak', 'Dialog lucu', 'Suara dan musik', 'Tampilan',
] as const;
/** Batasnya sama dengan yang diperiksa server (supabase/functions/kirim-ide). */
export const LIMIT = { title: 120, category: 40, story: 1000, account: 60 } as const;

export interface Idea { title: string; category: string; story: string; account: string }
export type IdeaField = keyof Idea;

export const tidy = (i: Idea): Idea => ({
  title: i.title.trim().replace(/\s+/g, ' ').slice(0, LIMIT.title),
  category: i.category.trim().replace(/\s+/g, ' ').slice(0, LIMIT.category),
  story: i.story.trim().slice(0, LIMIT.story),
  account: i.account.trim().replace(/\s+/g, ' ').slice(0, LIMIT.account),
});

/** Kolom pertama yang belum beres, atau null kalau siap dikirim. */
export function problem(i: Idea): { field: IdeaField; text: string } | null {
  const { title, category } = tidy(i);
  if ([...title].length < 3) return { field: 'title', text: 'Isi dulu, ditambahin apa?' };
  if ([...category].length < 2) return { field: 'category', text: 'Pilih kategorinya, atau tulis sendiri.' };
  return null;
}

export const asText = (i: Idea): string => {
  const t = tidy(i);
  return [`Kalau game-nya ditambahin ${t.title}, kayaknya oke deh.`, `Kategori: ${t.category}`, t.story && `\n${t.story}`, t.account && `\nNama akun: ${t.account}`]
    .filter(Boolean).join('\n');
};
