import { PHOTOS, photoName } from '../art/photos';
import type { Egg, Mood } from '../eggs/types';

/** Letak telapak kaki di gambar (0 kiri, 1 kanan), supaya badannya tidak bergeser waktu ganti ekspresi. */
const feet = new Map<string, number>();
export const feetOf = (key: string): number => feet.get(key) ?? 0.5;

const suffix = { marah: 'Marah', kaget: 'Kaget' } as const;
export const moodKey = (egg: string, who: string, mood: Mood): string => (mood === 'biasa' ? `egg:${egg}:${who}` : `egg:${egg}:${who}:${mood}`);

function findFeet(c: HTMLCanvasElement): number {
  const h = Math.max(4, Math.round(c.height * 0.1));
  const d = c.getContext('2d', { willReadFrequently: true })!.getImageData(0, c.height - h, c.width, h).data;
  let [lo, hi] = [c.width, 0];
  for (let i = 3; i < d.length; i += 4) if (d[i]! > 128) { const x = ((i - 3) / 4) % c.width; lo = Math.min(lo, x); hi = Math.max(hi, x); }
  return hi > lo ? (lo + hi) / 2 / c.width : 0.5;
}

/**
 * Memuat ekspresi tokoh satu kejadian viral. Dipanggil begitu kerumunannya muncul, bukan di awal
 * permainan, jadi memori HP tidak penuh gambar yang belum tentu dipakai. Kalau gagal atau
 * belum ada gambarnya, tokohnya tetap memakai wajah biasa.
 */
export async function loadMoods(game: Phaser.Game, egg: Egg): Promise<void> {
  await Promise.all(Object.keys(egg.cast).map(async (who) => {
    const base = moodKey(egg.id, who, 'biasa');
    const name = photoName(base);
    if (!name || !game.textures.exists(base)) return;
    const from = game.textures.get(base).getSourceImage() as HTMLCanvasElement;
    if (!feet.has(base)) feet.set(base, findFeet(from));
    const photo = new Image();
    photo.src = PHOTOS[name]!;
    await photo.decode();
    // Lembar ekspresi dipotong dengan skala yang sama dengan gambar biasanya.
    const k = from.height / photo.naturalHeight;
    await Promise.all((['marah', 'kaget'] as const).map(async (mood) => {
      const url = PHOTOS[name + suffix[mood]];
      const key = moodKey(egg.id, who, mood);
      if (!url || game.textures.exists(key)) return;
      const img = new Image();
      img.src = url;
      await img.decode();
      if (game.textures.exists(key)) return;
      const c = document.createElement('canvas');
      c.width = Math.round(img.naturalWidth * k);
      c.height = Math.round(img.naturalHeight * k);
      c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height);
      feet.set(key, findFeet(c));
      game.textures.addCanvas(key, c);
    }));
  })).catch(() => undefined);
}
