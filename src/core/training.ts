import type { Decoy, Violation } from './types';
import { cargo, lollipop } from '../decoys';
import { bigThree, smoking, wrongWay } from '../violations';

/** Kartu penjelasan yang dipakai di latihan. */
export type LessonCard = 'violator' | 'hit' | 'decoy' | 'oops' | 'ulti' | 'time' | 'chaos';
export interface Extra { who: Violation | Decoy; lane: number }
export interface TrainingHooks {
  /** Menaruh satu kendaraan di tepi layar. */
  send: (e: Extra) => void;
  /** Menghentikan permainan sebentar dan menjelaskan. */
  card: (what: LessonCard) => void;
  goal: (text: string) => void;
  /** Mengisi penuh meteran ulti. */
  fillUlti: () => void;
  done: () => void;
}
/** Yang sedang kelihatan di jalan. at: 0 baru masuk, 1 sudah di tepi seberang. */
export interface OnRoad { id: string; at: number }

const NEED = 3;
/** Gelombang "coba sendiri": dua pelanggar tiap satu orang tertib. */
const WAVE: readonly Extra[] = [
  { who: smoking, lane: 0 }, { who: bigThree, lane: 3 }, { who: cargo, lane: 1 },
  { who: wrongWay, lane: 2 }, { who: smoking, lane: 1 }, { who: lollipop, lane: 3 },
];
const CROWD: readonly Extra[] = [{ who: smoking, lane: 0 }, { who: bigThree, lane: 2 }, { who: wrongWay, lane: 1 }, { who: smoking, lane: 3 }];

/**
 * Jalan latihan untuk pemain baru: sepi, tanpa hitungan waktu, dan tidak bisa kalah.
 * Tiap pelajaran menyiapkan sendiri siapa yang lewat, dan baru lanjut setelah pemain berhasil.
 */
export class Training {
  private lesson: 'tampol' | 'pengecoh' | 'sendiri' | 'ulti' | 'selesai' = 'tampol';
  private wait = 0.6;
  private shown = new Set<LessonCard>();
  private slapped = 0;
  private wave = 0;
  private sent = false;
  private called = false;

  constructor(private readonly on: TrainingHooks) {
    on.goal('Latihan 1/4: tampol si perokok');
  }

  private card(what: LessonCard): void {
    if (this.shown.has(what)) return;
    this.shown.add(what);
    this.on.card(what);
  }
  private next(lesson: Training['lesson'], goal: string, wait: number): void {
    this.lesson = lesson;
    this.sent = false;
    this.wait = wait;
    this.on.goal(goal);
  }

  /** Pelanggar kena tampol (atau disapu emak-emak: byEmak). */
  hit(byEmak = false): void {
    if (this.lesson === 'tampol') {
      this.card('hit');
      this.next('pengecoh', 'Latihan 2/4: yang ini biarkan lewat', 0.8);
    } else if (this.lesson === 'sendiri' && !byEmak) {
      this.slapped++;
      if (this.slapped < NEED) return this.on.goal(`Latihan 3/4: tampol ${NEED} pelanggar (${this.slapped}/${NEED})`);
      this.next('ulti', 'Latihan 4/4: panggil emak-emak', 0.6);
    }
  }
  wrong(): void { this.card('oops'); }
  emakCalled(): void { this.called = true; }

  update(dt: number, road: readonly OnRoad[], emakHere: boolean): void {
    this.wait -= dt;
    const ready = this.wait <= 0;
    switch (this.lesson) {
      case 'tampol':
      case 'pengecoh': {
        const who = this.lesson === 'tampol' ? smoking : lollipop;
        const one = road.find((v) => v.id === who.id);
        if (one) {
          if (one.at > 0.3) this.card(this.lesson === 'tampol' ? 'violator' : 'decoy');
        } else if (this.sent && this.lesson === 'pengecoh') {
          this.next('sendiri', `Latihan 3/4: tampol ${NEED} pelanggar (0/${NEED})`, 0.4);
        } else if (ready) {
          // Lolos di pelajaran pertama: kirim lagi sampai kena.
          this.on.send({ who, lane: this.lesson === 'tampol' ? 1 : 2 });
          this.sent = true;
          this.wait = 1.2;
        }
        break;
      }
      case 'sendiri':
        if (!ready) break;
        this.on.send(WAVE[this.wave++ % WAVE.length]!);
        this.wait = 1.7;
        break;
      case 'ulti':
        if (this.called) {
          if (emakHere) break;
          this.lesson = 'selesai';
          this.on.goal('');
          this.card('time');
          this.card('chaos');
          this.on.done();
          break;
        }
        if (ready) {
          for (const e of CROWD) if (road.length < 6) this.on.send(e);
          this.wait = 3.4;
          if (!this.sent) this.on.fillUlti();
          this.sent = true;
        }
        if (road.filter((v) => v.at > 0.18 && v.at < 0.9).length >= 3) this.card('ulti');
        break;
      case 'selesai': break;
    }
  }
}
