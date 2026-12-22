export interface EggActor {
  name: string;
  /** SVG. Berdiri atau di kendaraan, menghadap kanan. */
  sprite: string;
  /** Bawaannya: yang di kanan (x > 0,55) menghadap kiri, sisanya menghadap kanan. */
  flip?: boolean;
  /** Posisi mendatar di layar, 0 (kiri) sampai 1 (kanan). */
  x: number;
  /** Tinggi gambar dibanding tokoh lain. */
  scale?: number;
  /** Baru masuk mulai dialog ke-n. */
  entersAt?: number;
  /**
   * pelanggar: sasaran yang benar.
   * petugas: kalau kena, sandal disita.
   * saksi: kalau kena, cuma dapat reaksi lucu.
   */
  role: 'pelanggar' | 'petugas' | 'saksi';
}

/** biasa dipakai juga waktu ngeles. */
export type Mood = 'biasa' | 'marah' | 'kaget';

export interface EggLine {
  who: string;
  text: string;
  /** Ekspresi yang bicara. Kosong: ditebak dari kalimatnya (lihat moodOf). */
  mood?: Mood;
  /** Alasan pelanggar. Memotong bagian ini memberi bonus paling besar. */
  excuse?: boolean;
}

export interface Egg {
  id: string;
  title: string;
  /** Kejadian nyata yang jadi inspirasi, tanpa nama orang. */
  basis: string;
  cast: Record<string, EggActor>;
  lines: readonly EggLine[];
  /** Cap besar saat pelanggar kena tampol. */
  stamp: string;
  /** Reaksi singkat setelah tampolan, sesuai siapa yang kena. Cuma menyela: ceritanya lanjut lagi sesudahnya. */
  slapped: Record<string, readonly EggLine[]>;
  /** Penutup (punchline). Selalu diputar, ditampol atau tidak. */
  watched: readonly EggLine[];
  /** Benda di latar adegan (tidak bisa ditampol), mis. motor yang rebah. */
  props?: readonly { key: string; x: number; sprite: string }[];
}

/** Batas teks satu balon, supaya terbaca sambil main. */
export const MAX_LINE = 42;

/** Ekspresi untuk satu kalimat: teriak = marah, kaget = "Aduh", "Lho", "?!", selain itu biasa. */
export function moodOf(l: EggLine): Mood {
  if (l.mood) return l.mood;
  if (l.excuse) return 'biasa';
  if (/^(aduh|lho|wah|waduh|oh\b|kok)|\?!/i.test(l.text)) return 'kaget';
  return l.text.endsWith('!') || l.text === l.text.toUpperCase() ? 'marah' : 'biasa';
}
