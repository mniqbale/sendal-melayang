import { t } from '../i18n';
import Phaser from 'phaser';
import type { Layout } from '../core/layout';
import { FONT } from './style';

export interface Point { x: number; y: number }
interface Bubble {
  box: Phaser.GameObjects.Container; tail: Phaser.GameObjects.Graphics; w: number; h: number;
  quiet: boolean; who: string; head: () => Point | null; at: Point; from: number; left: number; age: number;
}

/** Balon tidak boleh menutupi papan skor di atas dan tombol di bawah. */
const TOP = 96;
const BOTTOM = 110;
const GAP = 14;

/** Balon dialog di jalan: menempel di atas kepala yang bicara dan ikut dia bergerak. */
export class Bubbles {
  private list: Bubble[] = [];

  constructor(private readonly scene: Phaser.Scene, private readonly layout: () => Layout, private readonly density: () => number, private readonly calm: boolean) {}

  /**
   * `head` memberi titik kepala di layar, atau null kalau orangnya sudah tidak ada (balonnya diam di tempat terakhir).
   * `quiet`: celetukan lewat, lebih kecil, dan mengalah kalau ada dialog lain.
   * `seconds`: lama rekaman suaranya; tanpa rekaman, lamanya ikut panjang kalimat.
   */
  say(who: string, line: string, head: () => Point | null, seconds = 0, color = '#2a2233', quiet = false): boolean {
    const start = head();
    if (!start || (quiet && this.list.some((b) => b.who !== who))) return false;
    if (!quiet) this.list.filter((b) => b.quiet && b.who !== who).forEach((b) => this.remove(b));
    this.drop(who);
    // Paling banyak tiga balon sekaligus, supaya tetap terbaca.
    while (this.list.length >= 3) this.remove(this.list[0]!);
    const text = t(line);
    const l = this.layout();
    // Ukuran dihitung dari piksel layar sebenarnya: di HP satu satuan jalan lebih kecil dari satu piksel.
    const k = l.w / innerWidth;
    const size = Phaser.Math.Clamp(innerWidth / 46, 16, 25) * k * (quiet ? 0.84 : 1);
    const label = this.scene.add.text(0, 0, text, { fontFamily: FONT, fontSize: `${Math.round(size)}px`, color, align: 'center', wordWrap: { width: Math.min(260 * k, l.w * 0.6) } })
      .setOrigin(0.5).setResolution(this.density());
    const w = label.width + 26 * k;
    const h = label.height + 16 * k;
    const back = this.scene.add.graphics();
    back.fillStyle(0x2a2233).fillRoundedRect(-w / 2 - 3, -h / 2 - 3, w + 6, h + 6, 15).fillStyle(0xfffdf5).fillRoundedRect(-w / 2, -h / 2, w, h, 12);
    const tail = this.scene.add.graphics();
    const box = this.scene.add.container(0, 0, [back, tail, label]).setDepth(quiet ? 7890 : 7900);
    const b: Bubble = { quiet, box, tail, w, h, who, head, at: start, from: start.y, left: Math.max(1.1 + text.length * 0.025, seconds + 0.2) + (quiet ? 0.5 : 0), age: 0 };
    this.list.push(b);
    this.place(b, 1);
    return true;
  }

  update(dt: number): void {
    for (const b of [...this.list]) {
      b.age += dt;
      b.left -= dt;
      if (b.left <= 0) { this.remove(b); continue; }
      this.place(b, this.calm ? 1 : Math.min(1, dt * 14));
      const pop = this.calm ? 1 : Math.min(1, 0.6 + b.age * 4);
      b.box.setScale(pop).setAlpha(Math.min(1, b.left / 0.18));
    }
  }

  drop(who: string): void { this.list.filter((b) => b.who === who).forEach((b) => this.remove(b)); }
  clear(): void { [...this.list].forEach((b) => this.remove(b)); }
  private remove(b: Bubble): void {
    b.box.destroy();
    this.list = this.list.filter((x) => x !== b);
  }

  private place(b: Bubble, ease: number): void {
    const l = this.layout();
    const k = l.w / innerWidth;
    const head = b.head();
    if (head) {
      b.at.x += (Phaser.Math.Clamp(head.x, 10, l.w - 10) - b.at.x) * ease;
      // Yang terbang jauh ke atas tidak dikejar sampai langit, supaya balonnya tetap terbaca di dekat jalan.
      b.at.y += (Math.max(head.y, b.from - 120 * k) - b.at.y) * ease;
    }
    const x = Phaser.Math.Clamp(b.at.x, b.w / 2 + 8, l.w - b.w / 2 - 8);
    let y = Phaser.Math.Clamp(b.at.y - b.h / 2 - GAP * k, TOP * k + b.h / 2, l.h - BOTTOM * k - b.h / 2);
    // Balon yang datang belakangan mengalah: naik, atau turun kalau di atas sudah mentok.
    for (const o of this.list) {
      if (o === b) break;
      if (Math.abs(o.box.x - x) >= (o.w + b.w) / 2 + 6 || Math.abs(o.box.y - y) >= (o.h + b.h) / 2 + 6) continue;
      const up = o.box.y - (o.h + b.h) / 2 - 8;
      y = up - b.h / 2 >= TOP * k ? up : o.box.y + (o.h + b.h) / 2 + 8;
    }
    b.box.setPosition(x, y);
    const tx = Phaser.Math.Clamp(b.at.x - x, -b.w / 2 + 18, b.w / 2 - 18);
    const by = b.h / 2;
    b.tail.clear().fillStyle(0x2a2233).fillTriangle(tx - 11, by, tx + 11, by, tx, by + 17).fillStyle(0xfffdf5).fillTriangle(tx - 7, by - 2, tx + 7, by - 2, tx, by + 11);
  }
}
