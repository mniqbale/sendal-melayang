import Phaser from 'phaser';
import { facadeOf, sharpness } from '../art/photos';
import { heroX, type Layout } from '../core/layout';
import type { Frame, GameMap, Prop } from '../core/types';

/** Jalan diregangkan ke belakang, supaya lajur tetap mudah dibedakan dari sudut rendah. */
const DEPTH = 1.5;
/** Satuan 3D per unit Layout. */
export const U = 0.01;

export interface Shot {
  /** Posisi kamera relatif terhadap titik yang dilihat. */
  from: [number, number, number];
  look: [number, number, number];
  /** Kemiringan dalam radian. */
  roll?: number;
  /** 0 = kamera biasa, 1 = sepenuhnya shot ini. */
  weight: number;
  in: number;
  hold: number;
  out: number;
}

type V3 = [number, number, number];
const mix = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const ease = (t: number): number => t * t * (3 - 2 * t);

/** Dunia 3D: lantai, gedung, dan kamera. Tidak tahu aturan main. */
export class Stage {
  readonly world: Phaser.GameObjects.World3D;
  frame!: Frame;
  private l!: Layout;
  private quality = 1;
  private density = 1;
  private base: { pos: V3; look: V3 } = { pos: [0, 8, 12], look: [0, 0, 0] };
  private shot: { s: Shot; t: number } | null = null;
  private shakeLeft = 0;
  private shakeSize = 0;
  private clock = 0;
  private readonly out = new Phaser.Math.Vector3();
  private lamps: { light: string; mesh: Phaser.GameObjects.Mesh3D }[] = [];

  constructor(readonly scene: Phaser.Scene, public map: GameMap, private readonly calm: boolean) {
    this.world = scene.add.world3D(0, 0, 64, 64).setOrigin(0).setDepth(-10);
    this.world.setAmbientColor(0xb9b0cc).setDirectionalLight(-0.45, -1, -0.75, 0xfff0d0, 0.75).setFog(0x8fd0c4, 22, 60);
    this.world.setSky('sky');
    this.world.camera.setPerspective(36, 0.5, 120);
  }

  x(sx: number): number { return (sx - this.l.w / 2) * U; }
  heroX(aside: boolean): number { return this.x(heroX(this.l, aside)); }
  z(sy: number): number { return (sy - (this.l.roadTop + this.l.roadBottom) / 2) * U * DEPTH; }

  /** Titik 3D ke posisi di layar (unit Layout). */
  toScreen(x: number, y: number, z: number): { x: number; y: number } {
    const p = this.world.camera.project(x, y, z, this.out);
    const k = this.l.w / this.world.width;
    return { x: p.x * k, y: p.y * k };
  }

  /** Gambar yang disimpan lebih tajam dikecilkan lagi, jadi ukurannya di dunia tetap sama. */
  sprite(key: string, unitsPerPixel: number): Phaser.GameObjects.Billboard3D {
    return this.world.addBillboard(0, 0, 0, key).setSizeToFrame(unitsPerPixel / sharpness(key)).setTransparent().setLighting(false);
  }
  /** Ganti gambar sebuah sprite dengan ukuran yang benar. */
  retexture(bb: Phaser.GameObjects.Billboard3D, key: string, unitsPerPixel: number): void {
    bb.setTexture(key).setSizeToFrame(unitsPerPixel / sharpness(key));
  }
  shadow(): Phaser.GameObjects.Mesh3D {
    return this.world.addPlane(0, 0.015, 0, 1, 1, 'shadow').setTransparent().setLighting(false).setAlpha(0.4);
  }

  // ---------- membangun lokasi ----------

  /** Titik lampu jalan dan toko, dinyalakan malam hari (lihat Weather). */
  readonly bulbs: { at: V3; size: number; color: number }[] = [];
  private wet = false;
  setWet(wet: boolean): void {
    if (wet === this.wet) return;
    this.wet = wet;
    this.paintGround();
  }

  build(l: Layout, density: number): void {
    this.l = l;
    this.bulbs.length = 0;
    this.density = density;
    this.applySize();
    this.world.removeAll();
    this.world.setSky('sky');
    this.lamps = [];
    const half = (l.w / 2 + l.margin) * U;
    this.frame = { left: -half, right: half, far: this.z(l.roadTop), near: this.z(l.roadBottom), crossL: this.x(l.crossL), crossR: this.x(l.crossR) };
    this.ground();
    for (const p of this.map.props(this.frame)) this.prop(p);
    if (this.map.light && !this.map.train) for (const x of [this.x(l.zebraL - 30), this.x(l.zebraR + l.zebraW + 30)]) this.trafficLight(x, this.frame.far - 0.35);
    this.fitCamera();
  }

  paintLight(on: string): void {
    const color: Record<string, number> = { red: 0xff3b30, yellow: 0xffc82e, green: 0x3ddc68 };
    for (const { light, mesh } of this.lamps) mesh.setTint(light === on ? color[light]! : 0x4a4458);
  }

  /** Melukis lantai. Mengembalikan letaknya: kiri, atas, lebar, dan tinggi dalam unit Layout. */
  private paintGround(): [number, number, number, number] {
    const l = this.l;
    const x0 = -l.margin - 400;
    const y0 = l.roadTop - 1700;
    const w = l.w + 2 * l.margin + 800;
    const h = l.roadBottom + 330 - y0;
    const kx = 2048 / w;
    const ky = 2048 / h;
    const key = 'ground';
    // Teksturnya dilukis ulang, jangan dihapus lalu dibuat lagi: World3D menyimpan tekstur
    // berdasarkan namanya, jadi lantainya akan hitam setelah ukuran layar berubah.
    const { textures } = this.scene;
    const tex = textures.exists(key) ? (textures.get(key) as Phaser.Textures.CanvasTexture) : textures.createCanvas(key, 2048, 2048)!;
    const c = tex.getContext();
    c.setTransform(kx, 0, 0, ky, -x0 * kx, -y0 * ky);
    this.map.paintGround(c, l, this.wet);
    tex.refresh();
    return [x0, y0, w, h];
  }
  private ground(): void {
    const key = 'ground';
    const [x0, y0, w, h] = this.paintGround();
    this.world.addPlane(this.x(x0 + w / 2), 0, this.z(y0 + h / 2), w * U, h * U * DEPTH, key).setLighting(false);
  }

  private face(name: string): string {
    const key = `face:${name}`;
    if (!this.scene.textures.exists(key)) {
      const photo = facadeOf(name);
      // Gedung tinggi: satu gambar muka disusun beberapa lantai ke atas.
      const tall = photo && name.startsWith('tower');
      const tex = this.scene.textures.createCanvas(key, 256, tall ? 1024 : 256)!;
      if (tall) for (let i = 0; i < 5; i++) tex.getContext().drawImage(photo, photo.width * 0.02, photo.height * 0.04, photo.width * 0.66, photo.height * 0.62, 0, i * 205, 256, 205);
      else if (photo) tex.getContext().drawImage(photo, 0, 0, 256, 256);
      else this.map.faces[name]!(tex.getContext());
      tex.refresh();
    }
    return key;
  }

  private prop(p: Prop): void {
    const w = this.world;
    switch (p.kind) {
      case 'building': {
        const y = p.y ?? 0;
        w.addBox(p.x, y + p.h / 2, p.z - p.d / 2, p.w, p.h, p.d).setTint(p.color);
        // Pinggiran gelap di atap dan sisi: garis tepi ala komik.
        w.addBox(p.x, y + p.h + 0.03, p.z - p.d / 2 + 0.03, p.w + 0.08, 0.12, p.d + 0.1).setTint(0x2a2233);
        // Atapnya genteng, atau dak beton untuk gedung tinggi dan ruko.
        const flat = p.face.startsWith('tower') || p.face === 'rukoKuning' || p.face === 'indoApril';
        if (p.d > 1) w.addPlane(p.x, y + p.h + 0.1, p.z - p.d / 2, p.w * 0.96, p.d * 0.95, flat ? 'fx:slab' : 'fx:roof').setLighting(false);
        w.addQuad(p.x, y + p.h / 2, p.z + 0.015, p.w, p.h, this.face(p.face)).setLighting(false);
        // Etalase toko di pinggir jalan ikut menyala.
        if (!y && p.z > this.frame.far - 2.2 && !p.face.startsWith('tower')) this.bulbs.push({ at: [p.x, p.h * 0.32, p.z + 0.1], size: p.w * 1.5, color: 0xffb45e });
        break;
      }
      case 'tent': {
        const roof = w.addBox(p.x, 1.28, p.z + 0.42, p.w, 0.06, 0.95, this.face(p.face)).setLighting(false);
        roof.rotationX = 0.34;
        for (const s of [-1, 1]) w.addCylinder(p.x + s * p.w * 0.46, 0.55, p.z + 0.82, 0.025, 1.1, undefined, undefined, 6).setTint(0x2a2233);
        break;
      }
      case 'pole':
        w.addCylinder(p.x, p.h / 2, p.z, 0.06, p.h, undefined, undefined, 8).setTint(0x3d3448);
        w.addBox(p.x, p.h - 0.15, p.z, 0.8, 0.07, 0.07).setTint(0x3d3448);
        this.bulbs.push({ at: [p.x, p.h - 0.35, p.z + 0.1], size: 2.6, color: 0xffd58a });
        break;
      case 'cable':
        w.addQuad((p.x1 + p.x2) / 2, p.y - 0.5, p.z, p.x2 - p.x1, 1.1, 'fx:cable').setDoubleSided().setTransparent().setLighting(false);
        break;
      case 'sprite':
        w.addBillboard(p.x, 0, p.z, p.name).setSizeToFrame(p.h / this.scene.textures.getFrame(p.name).height).setLighting(false).setFlip(p.flip === true);
        break;
      case 'gantry':
        for (const x of [p.x1, p.x2]) w.addCylinder(x, p.h / 2, p.z, 0.055, p.h, undefined, undefined, 8).setTint(0x8f87a3);
        w.addBox((p.x1 + p.x2) / 2, p.h - 0.1, p.z, p.x2 - p.x1 + 0.2, 0.08, 0.08).setTint(0x8f87a3);
        w.addBox((p.x1 + p.x2) / 2, p.h - 0.3, p.z, p.x2 - p.x1, 0.035, 0.05).setTint(0x6b6480);
        // Isolator cokelat tempat kabelnya digantung.
        w.addBox((p.x1 + p.x2) / 2, p.h - 0.4, p.z, 0.07, 0.24, 0.07).setTint(0x8a4a2f);
        break;
      case 'wire':
        w.addBox(p.x, p.y, (p.z1 + p.z2) / 2, 0.018, 0.018, Math.abs(p.z2 - p.z1)).setTint(0x2a2233).setLighting(false);
        break;
    }
  }

  private trafficLight(x: number, z: number): void {
    this.world.addCylinder(x, 0.6, z, 0.05, 1.2, undefined, undefined, 8).setTint(0x2a2233);
    this.world.addBox(x, 1.75, z, 0.56, 1.5, 0.22).setTint(0xffcf33);
    this.world.addBox(x, 1.75, z + 0.02, 0.48, 1.42, 0.22).setTint(0x2a2233);
    ['red', 'yellow', 'green'].forEach((light, i) => {
      const mesh = this.world.addSphere(x, 2.19 - i * 0.44, z + 0.12, 0.18, undefined, undefined, 12).setLighting(false);
      this.lamps.push({ light, mesh });
    });
  }

  // ---------- kamera ----------

  /** Mencari jarak kamera supaya lajur terdekat pas selebar layar dan tepi jalan ada di tempatnya. */
  private fitCamera(): void {
    const cam = this.world.camera;
    const pitch = this.l.h > this.l.w ? 0.66 : 0.56;
    const edge = this.l.w * U * 0.5;
    let d = 14;
    let tz = 0;
    for (let i = 0; i < 60; i++) {
      cam.setPosition(0, Math.sin(pitch) * d, tz + Math.cos(pitch) * d).lookAt(0, 0, tz).update();
      const nearLane = this.toScreen(edge, 0, this.frame.near * 0.7);
      const kerb = this.toScreen(0, 0, this.frame.near);
      d *= 1 + ((nearLane.x - this.l.w) / this.l.w) * 0.8;
      tz += ((kerb.y - this.l.roadBottom) / this.l.h) * d * 0.5;
    }
    this.base = { pos: [cam.x, cam.y, cam.z], look: [0, 0, tz] };
  }

  play(s: Shot): void {
    if (!this.calm) this.shot = { s, t: 0 };
  }
  shake(size: number, seconds: number): void {
    if (this.calm || size < this.shakeSize * (this.shakeLeft > 0 ? 1 : 0)) return;
    this.shakeSize = size;
    this.shakeLeft = seconds;
  }

  /** Dijalankan dengan waktu nyata, jadi kamera tetap bergerak saat adegan membeku. */
  update(dt: number): void {
    this.clock += dt;
    const cam = this.world.camera;
    let { pos, look } = this.base;
    let roll = 0;
    if (!this.calm) {
      // Kamera genggam: selalu hidup sedikit.
      pos = [pos[0] + Math.sin(this.clock * 0.7) * 0.07, pos[1] + Math.sin(this.clock * 1.1) * 0.04, pos[2]];
    }
    if (this.shot) {
      const { s } = this.shot;
      const t = (this.shot.t += dt);
      const k = t < s.in ? ease(t / s.in) : t < s.in + s.hold ? 1 : 1 - ease(Math.min(1, (t - s.in - s.hold) / s.out));
      const w = k * s.weight;
      look = mix(look, s.look, w);
      pos = mix(pos, [s.look[0] + s.from[0], s.look[1] + s.from[1], s.look[2] + s.from[2]], w);
      roll = (s.roll ?? 0) * k;
      if (t > s.in + s.hold + s.out) this.shot = null;
    }
    if (this.shakeLeft > 0) {
      this.shakeLeft -= dt;
      const a = this.shakeSize * Math.min(1, this.shakeLeft * 6);
      pos = [pos[0] + Math.sin(this.clock * 91) * a, pos[1] + Math.sin(this.clock * 113 + 1) * a, pos[2]];
      roll += Math.sin(this.clock * 77) * a * 0.06;
    }
    cam.setPosition(...pos).lookAt(...look);
    cam.rotationZ = roll;
    cam.update();
  }

  // ---------- ketajaman ----------

  /** Menurunkan ketajaman dunia 3D di perangkat yang kewalahan. Teks dan menu tetap tajam. */
  lowerQuality(): boolean {
    if (this.quality <= 0.5) return false;
    this.quality = Math.max(0.5, this.quality - 0.2);
    this.applySize();
    return true;
  }
  private applySize(): void {
    const k = Math.min(2, Math.max(this.density, 1.35)) * this.quality;
    this.world.resize(Math.round(this.l.w * k), Math.round(this.l.h * k));
    this.world.setDisplaySize(this.l.w, this.l.h);
  }
}
