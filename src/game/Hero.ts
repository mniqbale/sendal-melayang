import { sharpness } from '../art/photos';
import type { Pose } from '../art/hero';
import type { Stage } from './Stage';

interface Ghost { bb: Phaser.GameObjects.Billboard3D; life: number }

const SIZE = 0.004;

/** Pendekar Sandal: melesat ke sasaran, menampol, lalu kembali ke trotoar. */
export class Hero {
  private readonly bb: Phaser.GameObjects.Billboard3D;
  private readonly shade: Phaser.GameObjects.Mesh3D;
  private ghosts: Ghost[] = [];
  x = 0;
  private y = 0;
  z = 0;
  private vy = 0;
  private wait = 0;
  private pose: Pose = 'idle';
  private squash = 0;
  private clock = 0;
  private facing = 1;
  /** Mode Murka: badannya berpendar merah, bayangannya ikut merah, dan pose berapinya dipakai. */
  private mad = false;
  get angry(): boolean { return this.mad; }
  set angry(on: boolean) {
    this.mad = on;
    this.set(this.pose);
  }

  constructor(private readonly stage: Stage, private readonly scale: number, private readonly calm: boolean, private readonly aside: boolean) {
    this.bb = stage.sprite('hero:idle', SIZE * scale);
    this.shade = stage.shadow();
    [this.x, , this.z] = this.home();
  }

  private home(): [number, number, number] {
    const f = this.stage.frame;
    // Di perlintasan rel dia berdiri di samping, biar nggak ketabrak kereta.
    return [this.stage.heroX(this.aside), 0, f.near + 1.15];
  }

  setVisible(on: boolean): void {
    this.bb.setVisible(on);
    this.shade.setVisible(on);
  }

  /** Pindah sekejap ke sasaran, meninggalkan bayangan di sepanjang jalurnya. */
  strike(x: number, z: number, height: number, big = false, pose: Pose = big ? 'spin' : 'slap'): number {
    const from: [number, number, number] = [this.x, this.y, this.z];
    const side = x >= this.x ? -1 : 1;
    this.facing = -side;
    this.x = x + side * 0.95;
    this.y = height;
    this.z = z + 0.12;
    this.vy = 2.2;
    this.set(pose);
    this.squash = 1;
    this.wait = big || pose === 'whistle' ? 0.6 : 0.34;
    if (!this.calm) {
      // Jurus besar disorot kamera dari dekat, jadi bayangannya cukup di ujung lintasan.
      const n = big ? 3 : 6;
      for (let i = 0; i < n; i++) {
        const t = big ? 0.72 + i * 0.08 : i / n;
        this.ghost(from[0] + (this.x - from[0]) * t, from[1] + (this.y - from[1]) * t + Math.sin(t * Math.PI) * 0.6, from[2] + (this.z - from[2]) * t, 'dash', big ? 0.1 + i * 0.04 : 0.14 + t * 0.26, big ? 0xffcf33 : this.angry ? 0xff3b30 : 0xffe2a8);
      }
    }
    return this.facing;
  }

  regret(): void {
    this.set('oops');
    this.wait = 0.7;
  }

  private ghost(x: number, y: number, z: number, pose: Pose, life: number, tint: number): void {
    const bb = this.stage.sprite(`hero:${pose}`, SIZE * this.scale).setPosition(x, y, z).setTint(tint);
    bb.setFlip(this.facing < 0);
    this.ghosts.push({ bb, life });
  }

  private set(pose: Pose): void {
    this.pose = pose;
    const key = this.textureOf(pose);
    this.bb.setTexture(key);
    this.bb.setSizeToFrame((SIZE * this.scale) / sharpness(key));
  }
  /** Pose berapi saat Mode Murka, selain itu pose biasa dengan baju yang sedang dipakai. */
  private textureOf(pose: Pose): string {
    const has = (k: string): boolean => this.stage.scene.textures.exists(k) && sharpness(k) > 1;
    if (this.mad && has(`hero:rage-${pose}`)) return `hero:rage-${pose}`;
    return `hero:${pose}`;
  }

  /** real: waktu nyata, supaya bayangan tetap memudar saat adegan membeku. */
  update(dt: number, real: number): void {
    this.clock += dt;
    for (const g of this.ghosts) {
      g.life -= real;
      g.bb.setAlpha(Math.max(0, Math.min(0.6, g.life * 2.4)));
      if (g.life <= 0) g.bb.destroy();
    }
    this.ghosts = this.ghosts.filter((g) => g.life > 0);

    if (this.wait > 0) {
      this.wait -= dt;
      this.vy -= 13 * dt;
      this.y = Math.max(0, this.y + this.vy * dt);
      if (this.wait <= 0) {
        // Salto balik ke trotoar.
        const [hx, , hz] = this.home();
        if (Math.hypot(hx - this.x, hz - this.z) > 0.5 && !this.calm) {
          this.facing = hx >= this.x ? 1 : -1;
          for (let i = 0; i < 4; i++) this.ghost(this.x + (hx - this.x) * (i / 4), 0.3, this.z + (hz - this.z) * (i / 4), 'dash', 0.1 + i * 0.05, 0xffe2a8);
        }
        [this.x, this.y, this.z] = [hx, 0, hz];
        this.squash = 0.8;
        this.set('idle');
      }
    }
    this.squash = Math.max(0, this.squash - dt * 5);
    const breathe = this.pose === 'idle' && !this.calm ? Math.sin(this.clock * 5) * 0.025 : 0;
    const q = this.calm ? 0 : Math.sin(this.squash * Math.PI) * 0.22;
    this.bb.setPosition(this.x, this.y, this.z).setFlip(this.facing < 0);
    if (this.angry) this.bb.setTint(Math.sin(this.clock * 18) > 0 ? 0xff7a6a : 0xffb0a0);
    else this.bb.setTint(0xffffff);
    this.bb.setScale(1 + q - breathe, 1 - q + breathe, 1);
    this.bb.setRotation(this.pose === 'spin' && !this.calm ? -this.facing * this.clock * 22 : 0);
    this.shade.setPosition(this.x, 0.02, this.z).setScale(1.1 * this.scale, 1, 0.42 * this.scale);
  }

  destroy(): void {
    this.ghosts.forEach((g) => g.bb.destroy());
    this.bb.destroy();
    this.shade.destroy();
  }
}
