import { t } from '../i18n';
import Phaser from 'phaser';
import { makeLayout, type Layout } from '../core/layout';
import { metersOf, photoName } from '../art/photos';
import { moodOf, type Egg, type Mood } from '../eggs/types';
import { feetOf, loadMoods, moodKey } from './moods';
import { EggPlayer, type SlapResult } from '../eggs/player';
import { clipFor } from '../audio/lookup';
import { Director } from './Director';
import { FONT } from './style';
import type { Sound } from './sound';

export interface EggHooks {
  /** Dialog yang sedang tampil, untuk pembaca layar. */
  say: (name: string, text: string) => void;
  /** watched: ditonton sampai habis (tidak dilewati). */
  done: (egg: Egg, result: SlapResult | null, watched: boolean) => void;
}

interface Actor { img: Phaser.GameObjects.Image; x: number; feet: number; on: boolean; mood: Mood; emote: Phaser.GameObjects.Image }

/** Adegan dekat bergaya video viral. Dialognya diputar oleh EggPlayer. */
export class EggScene extends Phaser.Scene {
  private player!: EggPlayer;
  private l!: Layout;
  private k = 1;
  private actors = new Map<string, Actor>();
  private bubble: Phaser.GameObjects.Container | null = null;
  /** Yang sedang bicara dan ukuran balonnya; balon ikut dia tapi tetap utuh di layar. */
  private speech: { who: string; bw: number; bh: number; tail: Phaser.GameObjects.Graphics } | null = null;
  private clock = 0;
  private freeze = 0;
  private director!: Director;
  private layer!: Phaser.GameObjects.Layer;
  private ui!: Phaser.GameObjects.Layer;
  /** Yang sedang disorot saat adegan membeku. */
  private victim = '';
  private view = { zoom: 1, x: 0, y: 0, roll: 0 };
  /** Layar lebih tinggi daripada lebar (HP berdiri). */
  private tall = false;
  flash = true;
  private rec!: Phaser.GameObjects.Arc;
  private readonly calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  constructor(private readonly hooks: EggHooks, private readonly sfx: Sound) {
    super('egg');
  }

  create(data: { egg: Egg; density: number }): void {
    // Kalimat yang sudah direkam berlangsung selama suaranya (kalau dialog bersuara dinyalakan).
    this.player = new EggPlayer(data.egg, (l) => {
      const c = this.sfx.has(`egg-${data.egg.id}`, l.text) ? clipFor(`egg-${data.egg.id}`, l.text) : null;
      return c ? c.end - c.at : 0;
    });
    this.actors = new Map();
    this.bubble = null;
    this.speech = null;
    this.clock = this.freeze = 0;
    this.k = data.density;
    this.l = makeLayout(innerWidth, innerHeight);
    const { w, h } = this.l;
    const main = this.cameras.main.setZoom(this.k).setBackgroundColor('#2a2233');
    // Dua kamera: satu bergerak mengikuti adegan, satu diam untuk bingkai rekaman.
    const still = this.cameras.add(0, 0, main.width, main.height).setOrigin(0).setZoom(this.k);
    this.layer = this.add.layer();
    const ui = (this.ui = this.add.layer().setDepth(100));
    main.ignore(ui);
    this.director = new Director(this, () => this.l, () => this.k, this.calm);
    this.director.flashEnabled = this.flash;
    still.ignore([this.layer, this.director.lines]);
    this.view = { zoom: 1.5, x: w / 2, y: h * 0.6, roll: 0 };
    this.sfx.prepare(`egg-${data.egg.id}`);

    // Latar: potongan jalan yang sama, diperbesar.
    const zoom = 1.9;
    this.layer.add(this.add.image(w / 2, h * 0.62, 'bg').setOrigin(0.272, this.l.roadTop / h).setScale(zoom / this.k).setTint(0xd8d0e4));
    // HP berdiri: layarnya sempit, jadi tokohnya dikecilkan supaya semuanya muat berdampingan,
    // dan panggungnya dinaikkan ke tengah layar.
    this.tall = w < h * 0.9;
    const feet = h * (this.tall ? 0.7 : 0.84);
    const size = Math.min((h * 0.4) / 270, (w * (this.tall ? 0.27 : 0.36)) / 170);
    // Tinggi orang dewasa (1,7 m) di adegan ini, dalam piksel layar.
    const person = size * 270;
    /** Gambar foto disamakan tingginya dengan ukuran aslinya; gambar buatan kode memakai aturan lama. */
    const fit = (img: Phaser.GameObjects.Image, key: string, scale = 1): void => {
      const m = metersOf(photoName(key) ?? '');
      if (m) return void img.setScale((person * (m / 1.7) * scale) / img.height);
      const natural = img.height / 4;
      // Motor lebih pendek dari orang, jadi dibesarkan supaya sebanding.
      img.setScale(((natural < 200 ? 1.75 : 1) * size * scale) / 4);
    };
    // Penonton di belakang: rombongan yang merekam, anak-anak, penjual es.
    for (let i = 0; i < 6; i++) {
      const key = `crowd:${i % 4}`;
      const p = this.add.image(w * (0.08 + i * 0.17), feet - person * 0.42 - (i % 2) * 14, key).setOrigin(0.5, 1).setTint(0x8d86a0).setFlipX(i % 2 === 1);
      fit(p, key, 0.9);
      this.layer.add(p);
      if (!this.calm) this.tweens.add({ targets: p, y: p.y - 7, duration: 260 + i * 23, yoyo: true, repeat: -1 });
    }
    for (const prop of data.egg.props ?? []) {
      const key = `egg:${data.egg.id}:${prop.key}`;
      const img = this.add.image(prop.x * w, feet - person * 0.12, key).setOrigin(0.5, 1).setDepth(5);
      fit(img, key);
      this.layer.add(img);
    }
    for (const [who, a] of Object.entries(data.egg.cast)) {
      const x = a.x * w;
      const key = `egg:${data.egg.id}:${who}`;
      // Semua gambar menghadap kanan; yang berdiri di kanan dibalik supaya berhadapan.
      const img = this.add.image(x, feet, key).setOrigin(0.5, 1).setFlipX(a.flip ?? a.x > 0.55);
      fit(img, key, a.scale);
      img.setDepth(10);
      this.layer.add(img);
      const emote = this.add.image(0, 0, 'emosi:marah').setDepth(12).setVisible(false);
      this.layer.add(emote);
      this.actors.set(who, { img, x, feet, on: true, mood: 'biasa', emote });
      if (!this.player.isOnStage(who)) {
        img.setX(w * 1.25);
        this.actors.get(who)!.on = false;
      }
    }

    // Biasanya sudah dimuat sejak kerumunannya muncul; ini untuk jaga-jaga.
    void loadMoods(this.game, data.egg).then(() => {
      if (!this.sys.isActive() || this.player?.egg !== data.egg) return;
      for (const [who, act] of this.actors) if (act.mood !== 'biasa') this.feel(who, act.mood);
    });

    // Bingkai rekaman HP.
    const bar = h * 0.085;
    this.rec = this.add.circle(30, bar + 32, 10, 0xff3b30).setDepth(91);
    ui.add([
      this.add.rectangle(w / 2, bar / 2, w, bar, 0x17111f), this.add.rectangle(w / 2, h - bar / 2, w, bar, 0x17111f), this.rec,
      this.label(50, bar + 32, 'REC', 28).setOrigin(0, 0.5), this.label(w / 2, h - bar / 2, 'Tampol pelanggarnya pas dia ngeles (tulisan merah): bonus besar!', Math.max(13, Math.min(28, w / 26, bar * 0.3)))
        .setWordWrapWidth(w * 0.92).setAlign('center'),
    ]);
    this.moveCamera(1);

    this.input.on('pointerdown', (p: Phaser.Input.Pointer) => {
      const at = this.cameras.main.getWorldPoint(p.x, p.y);
      this.slapAt(at.x, at.y);
    });
    this.say();
  }

  /** Untuk keyboard: 1, 2, 3 dari kiri ke kanan. */
  slapNth(n: number): void {
    const a = [...this.actors.values()].filter((x) => x.on).sort((p, q) => p.x - q.x)[n];
    if (a) this.slapAt(a.x, a.feet - a.img.displayHeight * 0.6);
  }

  finish(skipped = false): void {
    this.player.phase = 'selesai';
    this.sfx.hush();
    this.hooks.done(this.player.egg, this.player.result, !skipped);
  }

  override update(_: number, ms: number): void {
    const dt = Math.min(ms / 1000, 0.05);
    this.clock += dt;
    this.rec.setVisible(this.calm || this.clock % 1 < 0.6);
    this.director.update(dt);
    this.moveCamera(dt);
    this.placeBubble();
    if (this.freeze > 0) {
      this.freeze -= dt;
      return;
    }
    if (this.player.update(dt)) {
      if (this.player.phase === 'selesai') return this.finish();
      this.say();
    }
    const talking = this.player.line?.who;
    for (const [who, a] of this.actors) {
      this.placeEmote(who, a);
      if (a.on) a.img.y = a.feet - (who === talking && !this.calm ? Math.abs(Math.sin(this.clock * 13)) * 9 : 0);
    }
  }

  /** Ganti wajah tokoh, kaki tetap di tempat. excuse: keringat ngeles. */
  private feel(who: string, mood: Mood, excuse = false): void {
    const a = this.actors.get(who)!;
    a.mood = mood;
    const id = this.player.egg.id;
    const base = moodKey(id, who, 'biasa');
    const key = this.textures.exists(moodKey(id, who, mood)) ? moodKey(id, who, mood) : base;
    if (a.img.texture.key !== key) {
      const ratio = this.textures.getFrame(key).width;
      a.img.setTexture(key);
      // Selisih letak kaki terhadap gambar biasa, dalam bagian dari lebar gambar yang baru.
      const shift = key === base ? 0.5 : feetOf(key) + ((0.5 - feetOf(base)) * this.textures.getFrame(base).width) / ratio;
      a.img.setOrigin(a.img.flipX ? 1 - shift : shift, 1);
    }
    // Gambar marah dan kaget sudah punya urat dan keringat sendiri; simbolnya cuma untuk yang belum ada gambarnya.
    const face = excuse ? 'ngeles' : key === base ? mood : 'biasa';
    a.emote.setVisible(face !== 'biasa');
    if (face === 'biasa') return;
    a.emote.setTexture(`emosi:${face}`);
    const size = this.l.h * (this.tall ? 0.055 : 0.1);
    a.emote.setScale(size / a.emote.height);
    if (!this.calm) this.tweens.add({ targets: a.emote, scale: { from: a.emote.scale * 1.9, to: a.emote.scale }, duration: 200, ease: 'Back.Out' });
  }
  private placeEmote(who: string, a: Actor): void {
    if (!a.emote.visible) return;
    const back = a.img.flipX ? 1 : -1;
    const h = this.textures.getFrame(moodKey(this.player.egg.id, who, 'biasa')).height * a.img.scaleY;
    const beat = this.calm ? 0 : Math.sin(this.clock * 14) * 3;
    a.emote.setPosition(a.img.x + back * h * 0.2, a.img.y - h * 0.93 + beat).setVisible(a.on).setFlipX(a.img.flipX);
  }

  /** Taruh balon di atas kepala yang bicara (posisi layar), dijepit supaya tetap di dalam layar. */
  private placeBubble(): void {
    const sp = this.speech;
    const a = sp && this.actors.get(sp.who);
    if (!sp || !a || !this.bubble) return;
    const { w, h } = this.l;
    const v = this.view;
    const headX = (a.img.x - v.x) * v.zoom + w / 2;
    const headY = (a.feet - a.img.displayHeight - v.y) * v.zoom + h / 2;
    const top = 64; // di bawah tombol Lewati dan tanda REC
    const x = Phaser.Math.Clamp(headX, sp.bw / 2 + 14, w - sp.bw / 2 - 14);
    const y = Phaser.Math.Clamp(headY - sp.bh / 2 - 34, top + sp.bh / 2, h * 0.7 - sp.bh / 2);
    this.bubble.setPosition(x, y);
    // Ekor balon menunjuk ke kepala, sebisanya.
    const tx = Phaser.Math.Clamp(headX - x, -sp.bw / 2 + 36, sp.bw / 2 - 36);
    const by = sp.bh / 2;
    sp.tail.clear()
      .fillStyle(0x2a2233).fillTriangle(tx - 22, by, tx + 22, by, tx, by + 35)
      .fillStyle(0xfffdf5).fillTriangle(tx - 14, by - 2, tx + 14, by - 2, tx, by + 24);
  }

  /** Kamera condong ke yang sedang bicara, dengan goyangan tangan perekam. */
  private moveCamera(dt: number): void {
    const { w, h } = this.l;
    const who = this.freeze > 0 ? this.victim : this.player.line?.who;
    const a = who ? this.actors.get(who) : undefined;
    const shocked = this.freeze > 0;
    // Di HP berdiri kamera nyaris tidak zoom, supaya semua tokoh tetap kelihatan.
    const zoom = this.calm ? 1 : this.tall ? (shocked ? 1.15 : 1) : shocked ? 1.55 : a ? 1.2 : 1.05;
    const half = [w / 2 / zoom, h / 2 / zoom] as const;
    const tx = Phaser.Math.Clamp((a?.x ?? w / 2) * 0.6 + w * 0.2, half[0], w - half[0]);
    const ty = Phaser.Math.Clamp(h * 0.58, half[1], h - half[1]);
    const t = this.calm ? 1 : Math.min(1, dt * (shocked ? 18 : 9));
    const v = this.view;
    v.zoom += (zoom - v.zoom) * t;
    v.x += (tx - v.x) * t;
    v.y += (ty - v.y) * t;
    v.roll += ((shocked ? 0.07 : Math.sin(this.clock * 1.3) * 0.012) - v.roll) * t;
    const sway = this.calm ? 0 : 5;
    const cam = this.cameras.main;
    cam.setZoom(this.k * v.zoom).setRotation(this.calm ? 0 : v.roll);
    cam.centerOn(v.x + Math.sin(this.clock * 2.1) * sway, v.y + Math.cos(this.clock * 1.7) * sway);
  }

  private slapAt(x: number, y: number): void {
    let who: string | null = null;
    for (const [name, a] of this.actors) {
      if (a.on && Math.abs(x - a.x) < a.img.displayWidth / 2 && y > a.feet - a.img.displayHeight - 10 && y < a.feet + 20) who = name;
    }
    const s = this.add.image(this.l.w * (x < this.l.w / 2 ? 1.1 : -0.1), this.l.h * 0.12, 'sandal').setDepth(80).setScale(0.95);
    this.layer.add(s);
    this.sfx.whoosh();
    this.tweens.add({
      targets: s, x, y, angle: this.calm ? 0 : 560, duration: this.calm ? 1 : 170, ease: 'Quad.In',
      onComplete: () => {
        this.tweens.add({ targets: s, y: y + 220, angle: '+=200', alpha: 0, duration: 420, ease: 'Quad.In', onComplete: () => s.destroy() });
        if (who) this.land(who, x, y);
        else this.sfx.miss();
      },
    });
  }

  private land(who: string, x: number, y: number): void {
    const a = this.actors.get(who)!;
    this.sfx.slap();
    const star = this.add.image(x, y, 'star').setDepth(79).setScale(0.4);
    this.layer.add(star);
    this.tweens.add({ targets: star, scale: 1.5, alpha: 0, duration: 420, ease: 'Quad.Out', onComplete: () => star.destroy() });
    if (!this.calm) this.tweens.add({ targets: a.img, angle: { from: x < this.l.w / 2 ? -16 : 16, to: 0 }, duration: 480, ease: 'Elastic.Out' });
    const result = this.player.slap(who);
    if (!result) return;
    // Hening sejenak: semua kaget, baru bereaksi.
    this.freeze = 0.5;
    this.victim = who;
    this.sfx.hush(); // kalimatnya benar-benar kepotong
    this.sfx.boom();
    this.director.impactFrame();
    this.director.speedLines(x, y, 0.9, 0xffffff, 0.9);
    this.bubble?.destroy();
    this.bubble = null;
    this.speech = null;
    // Semua kaget dulu, yang kena paling kaget.
    for (const name of this.actors.keys()) {
      this.enter(name);
      this.feel(name, 'kaget');
    }
    if (!this.calm) this.cameras.main.shake(220, 0.012);
    const stamp = t(result.points ? this.player.egg.stamp : 'SALAH ORANG!');
    const mark = this.label(this.l.w / 2, this.l.h * 0.24, stamp, Math.min(150, this.l.w / (stamp.length * 0.62)), '#ffcf33').setAngle(-7).setDepth(85).setScale(1.6);
    this.ui.add(mark);
    this.tweens.add({ targets: mark, scale: 1, duration: 130, ease: 'Quad.In' });
    this.tweens.add({ targets: mark, alpha: 0, delay: 900, duration: 250, onComplete: () => mark.destroy() });
    if (result.points) {
      const note = this.label(this.l.w / 2, this.l.h * 0.24 + 92, `${result.interrupted ? `${t('Alasannya kepotong!')}  ` : ''}+${result.points}`, 40).setDepth(85);
      this.ui.add(note);
      this.tweens.add({ targets: note, alpha: 0, delay: 1500, duration: 300, onComplete: () => note.destroy() });
    }
    this.time.delayedCall(450, () => this.say());
  }

  private enter(who: string): void {
    const a = this.actors.get(who)!;
    if (a.on) return;
    a.on = true;
    if (this.player.egg.cast[who]!.role === 'petugas') this.sfx.whistle();
    this.tweens.add({ targets: a.img, x: a.x, duration: this.calm ? 1 : 300, ease: 'Quad.Out' });
  }

  private say(): void {
    const line = this.player.line;
    if (!line) return;
    for (const who of this.actors.keys()) if (this.player.isOnStage(who)) this.enter(who);
    for (const who of this.actors.keys()) this.feel(who, who === line.who ? moodOf(line) : 'biasa', who === line.who && line.excuse === true);
    const cast = this.player.egg.cast[line.who]!;
    // Suara rekaman kalau sudah ada (lihat docs/NASKAH-REKAMAN.md), kalau belum cukup bunyi celoteh.
    if (!this.sfx.has(`egg-${this.player.egg.id}`, line.text)) this.sfx.talk(cast.role !== 'petugas');
    this.sfx.say(`egg-${this.player.egg.id}`, line.text);
    this.hooks.say(cast.name, line.text);
    this.bubble?.destroy();
    const { w } = this.l;
    const text = this.add.text(0, 0, t(line.text), {
      fontFamily: FONT, fontSize: `${Math.min(46, w / 17) * (line.text.length > 34 ? 0.8 : 1)}px`, color: line.excuse ? '#d92323' : '#2a2233', align: 'center', wordWrap: { width: Math.min(430, w * 0.56) },
    }).setOrigin(0.5).setResolution(this.k);
    const bw = text.width + 48;
    const bh = text.height + 36;
    const g = this.add.graphics();
    g.fillStyle(0x2a2233).fillRoundedRect(-bw / 2 - 5, -bh / 2 - 5, bw + 10, bh + 10, 24);
    g.fillStyle(0xfffdf5).fillRoundedRect(-bw / 2, -bh / 2, bw, bh, 20);
    const tail = this.add.graphics();
    // Balon di lapisan layar (tidak ikut zoom kamera), jadi tidak pernah terpotong.
    this.bubble = this.add.container(0, 0, [g, tail, text]).setDepth(60);
    this.ui.add(this.bubble);
    this.speech = { who: line.who, bw, bh, tail };
    this.placeBubble();
    if (!this.calm) this.tweens.add({ targets: this.bubble, scale: { from: 0.6, to: 1 }, duration: 140, ease: 'Back.Out' });
    this.act(line.who, line.excuse === true);
  }

  /**
   * Yang bicara bergerak sesuai kalimatnya: marah maju menunjuk ke lawan bicara, ngeles mengangkat bahu.
   * Yang lain menoleh dan mundur sedikit, jadi adegannya terbaca seperti orang cekcok.
   */
  private act(who: string, excuse: boolean): void {
    if (this.calm) return;
    const a = this.actors.get(who)!;
    const others = [...this.actors.entries()].filter(([k, o]) => k !== who && o.on);
    const target = others.sort((p, q) => Math.abs(p[1].x - a.x) - Math.abs(q[1].x - a.x))[0]?.[1];
    const toward = target ? Math.sign(target.x - a.x) || 1 : 0;
    this.tweens.killTweensOf(a.img);
    a.img.setPosition(a.x, a.feet).setAngle(0);
    if (excuse) {
      // Ngeles: badan mengkerut, angkat bahu dua kali.
      this.tweens.add({ targets: a.img, scaleY: a.img.scaleY * 0.92, scaleX: a.img.scaleX * 1.05, duration: 160, yoyo: true, repeat: 1, ease: 'Sine.InOut' });
      this.tweens.add({ targets: a.img, x: a.x - toward * this.l.w * 0.02, duration: 220, yoyo: true, ease: 'Quad.Out' });
    } else {
      // Marah: maju ke arah lawan, condong, lalu kembali.
      this.tweens.add({ targets: a.img, x: a.x + toward * this.l.w * 0.05, angle: toward * 6, duration: 180, yoyo: true, hold: 500, ease: 'Back.Out' });
      this.tweens.add({ targets: a.img, y: a.feet - 14, duration: 90, yoyo: true, repeat: 2, ease: 'Sine.Out' });
    }
    for (const [, o] of others) {
      this.tweens.killTweensOf(o.img);
      o.img.setPosition(o.x, o.feet).setAngle(0);
      const away = Math.sign(o.x - a.x) || 1;
      this.tweens.add({ targets: o.img, x: o.x + away * this.l.w * 0.015, angle: away * 4, duration: 160, yoyo: true, hold: 300, ease: 'Quad.Out' });
    }
  }

  private label(x: number, y: number, text: string, size: number, color = '#ffffff'): Phaser.GameObjects.Text {
    return this.add.text(x, y, t(text), { fontFamily: FONT, fontSize: `${Math.round(size)}px`, color, stroke: '#2a2233', strokeThickness: Math.max(6, size / 7) })
      .setOrigin(0.5).setDepth(92).setResolution(this.k);
  }
}
