import { CONFIG } from '../core/config';
import type { Egg, EggLine } from './types';

export interface SlapResult { points: number; interrupted: boolean; confiscated: boolean }

const reading = (l: EggLine): number => 1.1 + l.text.length * 0.03;

/**
 * Memutar dialog egg. Tidak tahu apa-apa soal tampilan.
 *
 * Tampolan cuma menyela: reaksi singkat tampil dulu, lalu ceritanya lanjut sampai penutup,
 * supaya punchline-nya tetap terdengar. Alasan yang kepotong tidak diulang (itu lucunya);
 * kalimat lain yang tersela diulang dari awal, jadi tidak ada yang terlewat.
 */
export class EggPlayer {
  phase: 'debat' | 'reaksi' | 'selesai' = 'debat';
  result: SlapResult | null = null;
  /** Posisi di cerita utama (dialog + penutup). */
  index = 0;
  private readonly story: readonly EggLine[];
  private reaction: readonly EggLine[] = [];
  private at = 0;
  private left: number;

  /** `voice`: lama rekaman suara kalimat itu (0 kalau belum ada), supaya suaranya tidak terpotong kalimat berikutnya. */
  constructor(readonly egg: Egg, private readonly voice: (l: EggLine) => number = () => 0) {
    this.story = [...egg.lines, ...egg.watched];
    this.left = this.secondsFor(this.story[0]!);
  }
  private secondsFor(l: EggLine): number { return Math.max(reading(l), this.voice(l) + 0.25); }

  get line(): EggLine | null {
    if (this.phase === 'selesai') return null;
    return this.phase === 'reaksi' ? this.reaction[this.at]! : this.story[this.index]!;
  }

  isOnStage(who: string): boolean {
    return this.result !== null || this.index >= (this.egg.cast[who]?.entersAt ?? 0);
  }

  /** Mengembalikan true saat pindah ke dialog berikutnya (atau selesai). */
  update(dt: number): boolean {
    if (this.phase === 'selesai' || (this.left -= dt) > 0) return false;
    if (this.phase === 'reaksi') {
      if (++this.at >= this.reaction.length) this.phase = 'debat';
    } else this.index++;
    if (this.phase === 'debat' && this.index >= this.story.length) this.phase = 'selesai';
    else this.left = this.secondsFor(this.line!);
    return true;
  }

  /** Hanya tampolan pertama yang dihitung dan disela reaksi; sisanya cuma buat seru-seruan. */
  slap(who: string): SlapResult | null {
    const role = this.egg.cast[who]?.role;
    if (this.result || this.phase !== 'debat' || !role) return null;
    const line = this.line;
    const interrupted = role === 'pelanggar' && line?.who === who && line.excuse === true;
    this.result = {
      interrupted,
      confiscated: role === 'petugas',
      points: role === 'pelanggar' ? (interrupted ? CONFIG.egg.interruptPoints : CONFIG.egg.points) : 0,
    };
    if (line?.excuse) this.index++;
    this.reaction = this.egg.slapped[who]!;
    this.at = 0;
    this.phase = 'reaksi';
    this.left = this.secondsFor(this.reaction[0]!);
    return this.result;
  }
}
