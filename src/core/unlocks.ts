import type { Saved } from './storage';

/** Bintang yang dibutuhkan untuk membuka lokasi. Bintang terbaik tiap level dihitung, dari semua lokasi. */
export const UNLOCK: Readonly<Record<string, number>> = { rel: 8, pasar: 24 };
/** Lokasi berikutnya, cuma diumumkan di menu. */
export const SOON = { name: 'Gerbang Tol', text: 'Lagi diaspal. Segera dibuka!' } as const;

export const allStars = (s: Saved): number => Object.values(s.stars).flat().reduce((a, b) => a + b, 0);
/** Yang sudah pernah dimainkan sebelum kuncinya ada tetap terbuka. */
export const isOpen = (s: Saved, map: string): boolean => allStars(s) >= (UNLOCK[map] ?? 0) || map in s.best;
