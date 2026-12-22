import Phaser from 'phaser';
import type { Layout } from '../core/layout';
import type { Mood } from '../core/types';
import type { Stage } from './Stage';

/** Warna yang dikalikan ke seluruh dunia 3D. Tulisan dan balon tetap jernih karena ada di atasnya. */
const TINT: Record<Mood, number> = { pagi: 0xfff1dc, siang: 0xffffff, sore: 0xffd3ac, malam: 0x8c94e0, hujan: 0xa3b2cc };
/** Di bawah semua efek 2D, tepat di atas dunia 3D (kedalaman -10). */
const DEPTH = -9;

/** Suasana satu level: warna cahaya, kabut, hujan, dan lampu malam. Semuanya cuma tampilan. */
export class Weather {
  mood: Mood = 'siang';
  private readonly tint: Phaser.GameObjects.Rectangle;
  private readonly mist: Phaser.GameObjects.Image;
  private readonly sun: Phaser.GameObjects.Image;
  private readonly rain: Phaser.GameObjects.TileSprite[];
  private lamps: Phaser.GameObjects.Image[] = [];
  private beams: Phaser.GameObjects.Image[] = [];
  private clock = 0;
  private splashIn = 0;

  constructor(private readonly scene: Phaser.Scene, private readonly stage: Stage, private readonly calm: boolean) {
    this.tint = scene.add.rectangle(0, 0, 10, 10, 0xffffff).setOrigin(0).setDepth(DEPTH).setBlendMode(Phaser.BlendModes.MULTIPLY);
    this.mist = scene.add.image(0, 0, 'fx:mist').setOrigin(0).setDepth(DEPTH + 0.1);
    this.sun = scene.add.image(0, 0, 'fx:glow').setDepth(DEPTH + 0.1).setBlendMode(Phaser.BlendModes.ADD);
    this.rain = [1, 1.7].map((k, i) => scene.add.tileSprite(0, 0, 10, 10, 'fx:rain').setOrigin(0).setDepth(6300 + i).setTileScale(k).setAlpha(i ? 0.5 : 0.35));
  }

  get dark(): boolean { return this.mood === 'malam'; }

  set(mood: Mood, l: Layout): void {
    this.mood = mood;
    this.stage.setWet(mood === 'hujan');
    this.layout(l);
  }

  layout(l: Layout): void {
    const m = this.mood;
    this.tint.setSize(l.w, l.h).setFillStyle(TINT[m]).setVisible(m !== 'siang');
    this.mist.setDisplaySize(l.w, l.roadBottom).setAlpha(0.7).setVisible(m === 'pagi');
    // Matahari rendah: pagi di kiri, sore di kanan.
    this.sun.setVisible(m === 'pagi' || m === 'sore').setTint(m === 'pagi' ? 0xffe9b0 : 0xff9a4a).setAlpha(m === 'pagi' ? 0.45 : 0.55)
      .setPosition(l.w * (m === 'pagi' ? 0.14 : 0.86), l.roadTop * 0.3).setDisplaySize(l.h * 1.1, l.h * 1.1);
    for (const r of this.rain) r.setSize(l.w, l.h).setVisible(m === 'hujan');
    this.lamps.forEach((x) => x.destroy());
    this.lamps = this.dark ? this.stage.bulbs.map((b) => this.light(b.color, 0.75)) : [];
    this.beams.forEach((x) => x.setVisible(false));
  }

  private light(color: number, alpha: number): Phaser.GameObjects.Image {
    return this.scene.add.image(0, 0, 'fx:glow').setDepth(DEPTH + 0.2).setBlendMode(Phaser.BlendModes.ADD).setTint(color).setAlpha(alpha);
  }

  /** cars: letak lampu depan tiap kendaraan di dunia 3D, dan arah jalannya. */
  update(dt: number, l: Layout, cars: readonly { x: number; y: number; z: number; dir: number }[]): void {
    this.clock += dt;
    if (this.mood === 'hujan') {
      if (!this.calm) this.rain.forEach((r, i) => { r.tilePositionY -= dt * (900 + i * 500); r.tilePositionX += dt * (200 + i * 110); });
      if (!this.calm && (this.splashIn -= dt) <= 0) {
        this.splashIn = 0.05;
        const s = this.scene.add.image(Math.random() * l.w, l.roadTop + Math.random() * (l.roadBottom - l.roadTop), 'fx:ring').setDepth(DEPTH + 0.3).setScale(0.02).setAlpha(0.6);
        this.scene.tweens.add({ targets: s, scaleX: 0.13, scaleY: 0.05, alpha: 0, duration: 340, onComplete: () => s.destroy() });
      }
    }
    if (!this.dark) return;
    this.stage.bulbs.forEach((b, i) => {
      const img = this.lamps[i];
      if (!img) return;
      const p = { ...this.stage.toScreen(...b.at) };
      const edge = this.stage.toScreen(b.at[0] + b.size / 2, b.at[1], b.at[2]);
      const on = p.x > -300 && p.x < l.w + 300;
      // Satu dari beberapa lampu selalu kedip-kedip minta diganti.
      const flick = !this.calm && i % 9 === 4 && Math.sin(this.clock * 23 + i) > 0.72 ? 0.25 : 0.75;
      img.setVisible(on).setPosition(p.x, p.y).setDisplaySize(Math.abs(edge.x - p.x) * 2, Math.abs(edge.x - p.x) * 2).setAlpha(flick);
    });
    while (this.beams.length < cars.length) this.beams.push(this.light(0xfff0b8, 0.6));
    this.beams.forEach((b, i) => {
      const c = cars[i];
      if (!c) return void b.setVisible(false);
      const p = { ...this.stage.toScreen(c.x, c.y, c.z) };
      const far = this.stage.toScreen(c.x + c.dir * 1.5, c.y, c.z).x;
      b.setVisible(true).setPosition(p.x + (far - p.x) * 0.42, p.y + 6).setDisplaySize(Math.abs(far - p.x) * 1.3, Math.abs(far - p.x) * 0.55);
    });
  }
}
