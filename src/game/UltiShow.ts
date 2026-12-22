import type { Layout } from '../core/layout';
import type { Ulti } from '../gear/ultis';
import type { Director } from './Director';
import type { Stage } from './Stage';
import type { Sound } from './sound';

type Billboard = Phaser.GameObjects.Billboard3D;
/** Yang dibutuhkan adegan dari PlayScene. */
export interface UltiTools {
  scene: Phaser.Scene;
  stage: Stage;
  director: Director;
  sfx: Sound;
  layout: Layout;
  calm: boolean;
  say: (x: number, y: number, text: string, size: number) => void;
  cloud: (x: number, y: number, z: number, n: number, k: number) => void;
}

const clamp = (x: number): number => Math.max(0, Math.min(1, x));

/** Satu pertunjukan ulti rahasia. Cuma gambar; siapa yang kena ditentukan Session. */
export class UltiShow {
  private readonly cast: { bb: Billboard; lag: number; z: number; seed: number }[] = [];
  private readonly shade: Phaser.GameObjects.Mesh3D;
  private night: Phaser.GameObjects.Rectangle | null = null;
  private clock = 0;
  private beat = 0;
  private spoke = false;
  private landed = false;

  constructor(readonly ulti: Ulti, private readonly t: UltiTools) {
    this.shade = t.stage.shadow().setVisible(false);
    const add = (key: string, size: number, lag = 0, z = 0): Billboard => {
      const bb = t.stage.sprite(`ulti:${key}`, size * t.layout.s).setPosition(-99, 0, 0);
      this.cast.push({ bb, lag, z, seed: this.cast.length * 1.7 });
      return bb;
    };
    // Benda raksasa harus tetap muat di layar HP yang tegak.
    const wide = (px: number, part: number): number => Math.min(0.0062, (t.layout.w * 0.01 * part) / px / t.layout.s);
    switch (ulti.id) {
      case 'gajah':
        add('gajah-tidur', 0.0062).setOrigin(0.5, 0.5);
        break;
      case 'soang':
        add('soang', 0.0062);
        for (let i = 0; i < 15; i++) add('soang-galak', 0.0036 + (i % 3) * 0.0006, 0.2 + (i % 5) * 0.75, -1 + (i % 4) * 0.66);
        break;
      case 'ronda':
        add('kentongan', 0.0048);
        for (let i = 0; i < 9; i++) add(`bapak${i % 3}`, 0.0052, 0.3 + (i % 3) * 1.3, -0.95 + Math.floor(i / 3) * 0.95);
        this.night = t.scene.add.rectangle(t.layout.w / 2, t.layout.h / 2, t.layout.w * 1.4, t.layout.h * 1.4, 0x101a4a).setDepth(5000).setAlpha(0);
        break;
      case 'baliho':
        add('baliho', wide(1120, 0.68));
        break;
      case 'pijat':
        add('tangan', wide(840, 0.62));
        break;
    }
  }

  /** p: kemajuan adegan. front: posisi sapuan di dunia 3D. */
  update(p: number, front: number, dt: number): void {
    const { stage, director, sfx, layout, calm, say, cloud } = this.t;
    const { ulti } = this;
    this.clock += dt;
    this.beat -= dt;
    const f = stage.frame;
    const depth = (f.near - f.far) / 2;
    const s = layout.s;
    const edge = layout.w * 0.005;
    const main = this.cast[0]!;
    const wake = clamp(p / ulti.hitAt);
    const moving = p >= ulti.hitAt;
    if (!this.spoke && wake > 0.35) {
      this.spoke = true;
      say(layout.w / 2, layout.h * 0.42, ulti.opening, 46);
    }
    if (moving && !this.landed) {
      this.landed = true;
      sfx.boom();
      director.impactFrame();
      stage.shake(0.3, ulti.mode === 'sweep' ? 2 : 0.8);
      director.speedLines(layout.w / 2, layout.h / 2, 1.1, 0xffffff, 0.6);
    }

    if (ulti.id === 'gajah') {
      const r = 1.05 * s;
      if (!moving) {
        // Nongol dari kiri sambil ngorok, lalu melek.
        const x = -edge * 0.45 - (1 - clamp(wake * 3)) * edge;
        main.bb.setPosition(x, r + (calm ? 0 : Math.sin(this.clock * 4) * 0.06), 0).setScale(1 + (calm ? 0 : Math.sin(this.clock * 4) * 0.03));
        if (wake > 0.6) main.bb.setTexture('ulti:gajah').setSizeToFrame(0.0062 * s);
        if (this.beat <= 0) { this.beat = 0.7; if (wake < 0.6) sfx.snore(); else sfx.trumpet(); }
      } else {
        main.bb.setPosition(front, r + (calm ? 0 : Math.abs(Math.sin(this.clock * 9)) * 0.25), Math.sin(this.clock * 3) * depth * 0.5).setRotation(calm ? 0 : -this.clock * 7);
        if (this.beat <= 0) { this.beat = 0.14; cloud(front - 0.8, 0.2, main.bb.z, 3, 1.5); sfx.thud(); }
      }
      this.shade.setVisible(true).setPosition(main.bb.x, 0.02, main.bb.z).setScale(3 * s, 1, 1.4 * s);
    }

    if (ulti.id === 'soang') {
      if (this.beat <= 0) { this.beat = moving ? 0.13 : 0.9; sfx.honk(!moving); }
      this.cast.forEach((c, i) => {
        const hop = calm ? 0 : Math.abs(Math.sin(this.clock * 13 + c.seed)) * 0.22;
        if (i === 0 && !moving) {
          // Satu soang masuk pelan-pelan dan menatap pemain.
          c.bb.setPosition(-edge * 0.5 - (1 - clamp(wake * 2.2)) * edge, 0, 0).setRotation(calm ? 0 : Math.sin(this.clock * 5) * 0.06);
          if (wake > 0.75) c.bb.setTexture('ulti:soang-galak').setSizeToFrame(0.0062 * s);
        } else if (moving) c.bb.setPosition(front - c.lag * s, hop, c.z * depth * 0.85).setRotation(calm ? 0 : -0.16 + Math.sin(this.clock * 15 + c.seed) * 0.12);
      });
    }

    if (ulti.id === 'ronda') {
      this.night!.setAlpha(0.4 * clamp(p * 7) * clamp((1 - p) * 7));
      if (this.beat <= 0 && p < 0.9) {
        this.beat = moving ? 0.3 : 0.34;
        sfx.tok();
        if (!moving) stage.shake(0.06, 0.12);
      }
      const hit = calm ? 0 : Math.sin(this.beat * 34) * 0.12 * clamp(this.beat * 4);
      main.bb.setPosition(0, moving ? 1.5 + (p - ulti.hitAt) * 22 : 0.1, f.near * 0.5).setRotation(hit);
      this.cast.slice(1).forEach((c) => c.bb.setPosition(moving ? front - c.lag * s : -99, calm ? 0 : Math.abs(Math.sin(this.clock * 8 + c.seed)) * 0.12, c.z * depth * 0.8).setRotation(calm ? 0 : Math.sin(this.clock * 8 + c.seed) * 0.1));
    }

    if (ulti.id === 'baliho') {
      // Bayangannya membesar dulu, baru balihonya sampai.
      const fall = wake ** 3;
      const after = p - ulti.hitAt;
      const bounce = moving && !calm ? Math.abs(Math.sin(after * 22)) * Math.max(0, 0.5 - after * 2.4) : 0;
      main.bb.setPosition(0, moving ? bounce : 13 * (1 - fall), f.near * 0.35).setRotation(calm ? 0 : moving ? Math.sin(after * 30) * Math.max(0, 0.1 - after * 0.3) : Math.sin(this.clock * 3) * 0.08);
      main.bb.setAlpha(clamp((1 - p) * 8));
      this.shade.setVisible(true).setPosition(0, 0.03, f.near * 0.35).setScale(5.6 * s * (0.3 + wake * 0.7), 1, 2.4 * s * (0.3 + wake * 0.7));
      if (this.beat <= 0) { this.beat = moving ? 9 : 0.5; if (moving) sfx.cheer(); else sfx.fall(); }
      if (moving && after < 0.02) cloud(0, 0.2, f.near * 0.4, 9, 2.4);
    }

    if (ulti.id === 'pijat') {
      // Tiga kali tekan: kiri, kanan, lalu tengah paling keras.
      const n = Math.min(2, Math.floor(wake * 3));
      const k = moving ? 1 : wake * 3 - n;
      const down = moving ? Math.max(0, 1 - (p - ulti.hitAt) * 5) : clamp(Math.sin(k * Math.PI) * 1.5);
      const x = moving || n === 2 ? 0 : (n === 0 ? -0.5 : 0.5) * edge;
      main.bb.setPosition(x, 0.1 + (1 - down) * (moving ? 9 : 2.6), 0).setScale(1 + down * 0.06, 1 - down * 0.08, 1);
      this.shade.setVisible(true).setPosition(x, 0.03, 0).setScale(2.4 * s, 1, 1.3 * s);
      if (down > 0.95 && this.beat <= 0) {
        this.beat = 0.6;
        sfx.kretek();
        stage.shake(0.16, 0.3);
        cloud(x, 0.15, 0, 5, 1.6);
        const at = stage.toScreen(x, 0.4, 0);
        say(at.x, at.y + 40, 'KRETEK!', 60);
      }
    }
  }

  destroy(): void {
    this.cast.forEach((c) => c.bb.destroy());
    this.shade.destroy();
    this.night?.destroy();
  }
}
