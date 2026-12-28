import { t } from '../i18n';
import Phaser from 'phaser';
import type { Layout } from '../core/layout';
import { FONT } from './style';

/** Jeda minimal antar kilatan (detik). Batas aman WCAG: maksimal 3 kilatan per detik. */
const FLASH_GAP = 1.2;

/** Mengatur waktu dan efek satu layar penuh: freeze, slow motion, garis kecepatan, dan cut-in. */
export class Director {
  flashEnabled = true;
  private frozen = 0;
  private slowLeft = 0;
  private slowRate = 1;
  private clock = 0;
  private lastFlash = -10;
  private flashLeft = 0;
  readonly lines: Phaser.GameObjects.Image;
  private linesLeft = 0;
  private linesFor = 1;
  private linesAlpha = 0;
  private readonly filters: { active: boolean }[];
  private name: { text: Phaser.GameObjects.Text; t: number } | null = null;
  private cut: { box: Phaser.GameObjects.Container; streaks: Phaser.GameObjects.TileSprite; face: Phaser.GameObjects.Image; t: number; seconds: number; then: () => void } | null = null;

  constructor(private readonly scene: Phaser.Scene, private readonly layout: () => Layout, private readonly density: () => number, private readonly calm: boolean) {
    this.lines = scene.add.image(0, 0, 'fx:radial').setDepth(6800).setVisible(false);
    const list = scene.cameras.main.filters.internal;
    const gray = list.addColorMatrix();
    gray.colorMatrix.grayscale(1);
    this.filters = [gray, list.addThreshold(0.42, 0.5)];
    this.filters.forEach((f) => (f.active = false));
  }

  /** Nama jurus, dibanting ke layar. Memakai waktu nyata, jadi tetap bergerak saat freeze. */
  title(source: string): void {
    const text = t(source);
    this.name?.text.destroy();
    const l = this.layout();
    const label = this.scene.add.text(l.w / 2, l.h * 0.27, text, {
      fontFamily: FONT, fontSize: `${Math.round(Math.min(112, (l.w * 1.5) / text.length))}px`, color: '#ffcf33', stroke: '#2a2233', strokeThickness: 20,
    }).setOrigin(0.5).setAngle(-6).setDepth(8500).setResolution(this.density());
    this.name = { text: label, t: 0 };
    this.updateTitle(0);
  }
  private updateTitle(dt: number): void {
    if (!this.name) return;
    const { text } = this.name;
    const t = (this.name.t += dt);
    const l = this.layout();
    const slam = this.calm ? 1 : Math.min(1, t / 0.1);
    const out = Math.max(0, (t - 0.95) / 0.2);
    const jolt = this.calm ? 0 : Math.max(0, 0.3 - t) * 40;
    text.setScale(2.1 - slam * 1.1).setAlpha(Math.min(1, 0.3 + slam) * Math.max(0, 1 - out));
    text.setPosition(l.w / 2 + Math.sin(t * 90) * jolt + out * l.w * 0.3, l.h * 0.27 + Math.cos(t * 70) * jolt * 0.6);
    if (out < 1) return;
    text.destroy();
    this.name = null;
  }

  get busy(): boolean { return this.cut !== null; }

  /** Mengubah waktu nyata jadi waktu permainan. 0 berarti membeku. */
  update(dt: number): number {
    this.clock += dt;
    this.updateTitle(dt);
    if (this.flashLeft > 0 && (this.flashLeft -= dt) <= 0) this.filters.forEach((f) => (f.active = false));
    if (this.linesLeft > 0) {
      this.linesLeft -= dt;
      const k = Math.max(0, this.linesLeft / this.linesFor);
      const l = this.layout();
      const size = Math.hypot(l.w, l.h) * 1.55;
      this.lines.setVisible(k > 0).setAlpha(this.linesAlpha * Math.min(1, k * 2)).setDisplaySize(size * (1.25 - k * 0.25), size * (1.25 - k * 0.25));
      this.lines.rotation += dt * 0.5;
    }
    if (this.cut) return this.updateCut(dt);
    if (this.frozen > 0) {
      this.frozen -= dt;
      return 0;
    }
    if (this.slowLeft > 0) {
      this.slowLeft -= dt;
      return dt * this.slowRate;
    }
    return dt;
  }

  freeze(seconds: number): void {
    if (!this.calm) this.frozen = Math.max(this.frozen, seconds);
  }
  slow(rate: number, seconds: number): void {
    if (this.calm) return;
    this.slowRate = rate;
    this.slowLeft = seconds;
  }

  speedLines(x: number, y: number, seconds: number, color = 0xffffff, alpha = 0.75): void {
    if (this.calm) return;
    this.lines.setPosition(x, y).setTint(color);
    this.linesLeft = this.linesFor = seconds;
    this.linesAlpha = alpha;
  }

  /** Satu bingkai hitam-putih. Dibatasi jaraknya, dan bisa dimatikan pemain. */
  impactFrame(): void {
    if (this.calm || !this.flashEnabled || this.clock - this.lastFlash < FLASH_GAP) return;
    this.lastFlash = this.clock;
    this.flashLeft = 0.1;
    this.filters.forEach((f) => (f.active = true));
  }

  /** Pita potret melintang dengan nama jurus. Permainan berhenti selama ini. */
  cutIn(face: string, source: string, color: number, then: () => void): void {
    if (this.calm) return then();
    const title = t(source);
    // Sudah ada potret yang tampil (mis. Mode Murka pas jurus amarah): antre di belakangnya.
    // Dulu potret kedua menimpa yang pertama, dan yang pertama tertinggal di layar selamanya.
    if (this.cut) {
      const before = this.cut.then;
      this.cut.then = () => {
        before();
        this.cutIn(face, title, color, then);
      };
      return;
    }
    const l = this.layout();
    const s = this.scene;
    const band = Math.min(l.h * 0.36, l.w * 0.4);
    const w = l.w * 1.35;
    const streaks = s.add.tileSprite(0, 0, w, band, 'fx:streaks').setAlpha(0.55);
    const img = s.add.image(0, 0, s.textures.exists(`cut:${face}`) ? `cut:${face}` : 'cut:hero');
    img.setScale((band * 0.98) / img.height);
    const text = s.add.text(0, band * 0.5, title, {
      fontFamily: FONT, fontSize: `${Math.round(Math.min(92, (l.w * 1.5) / title.length))}px`, color: '#ffffff', stroke: '#2a2233', strokeThickness: 18, align: 'center',
    }).setOrigin(0.5).setResolution(this.density()).setName('title');
    const box = s.add.container(l.w / 2, l.h * 0.46, [
      s.add.rectangle(0, 0, w, band + 22, 0x2a2233), s.add.rectangle(0, 0, w, band, color), streaks, img, text,
    ]).setDepth(9000).setAngle(-7);
    this.cut = { box, streaks, face: img, t: 0, seconds: 1, then };
    this.speedLines(l.w / 2, l.h / 2, 1, 0x2a2233, 0.5);
  }

  private updateCut(dt: number): number {
    const c = this.cut!;
    c.t += dt;
    const l = this.layout();
    // Masuk cepat, menahan sambil terus bergeser, lalu melesat keluar.
    const enter = Math.min(1, c.t / 0.16);
    const leave = Math.max(0, (c.t - c.seconds + 0.16) / 0.16);
    c.box.scaleY = Math.max(0.02, enter * (1 - leave));
    c.face.x = (1 - enter) * l.w * 0.9 - (c.t - 0.16) * l.w * 0.06 - leave * l.w;
    c.streaks.tilePositionX += dt * 2600;
    const title = c.box.getByName('title') as Phaser.GameObjects.Text;
    const pop = Math.min(1, Math.max(0, (c.t - 0.22) / 0.12));
    title.setScale(pop ? 2.2 - pop * 1.2 : 0).setX(Math.sin(c.t * 60) * 3 * (1 - pop));
    if (c.t < c.seconds) return 0;
    c.box.destroy();
    this.cut = null;
    c.then();
    return 0;
  }

  reset(): void {
    this.frozen = this.slowLeft = this.linesLeft = this.flashLeft = 0;
    this.filters.forEach((f) => (f.active = false));
    this.lines.setVisible(false);
    this.cut?.box.destroy();
    this.cut = null;
    this.name?.text.destroy();
    this.name = null;
  }
}
