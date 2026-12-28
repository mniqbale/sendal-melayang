import { t } from '../i18n';
import Phaser from 'phaser';
import { CONFIG } from '../core/config';
import { makeLayout, type Layout } from '../core/layout';
import { Session, type LevelReport } from '../core/session';
import type { Run } from '../core/run';
import { SIZE, type Box, type Vehicle } from '../core/traffic';
import type { Kit, Ulti } from '../gear';
import type { Look } from '../art/hero';
import { BOOS, CHATTER, CHEERS } from '../core/chatter';
import { LINES } from '../core/lines';
import { PEDESTRIANS } from '../art/sprites';
import * as violations from '../violations';
import { METER, metersOf, photoFor, photoName } from '../art/photos';
import type { GameMap, Level } from '../core/types';
import type { SlapResult } from '../eggs/player';
import type { Light } from '../mechanics/trafficLight';
import { Bubbles, type Point } from './Bubbles';
import { Director } from './Director';
import { Hero } from './Hero';
import { RailCrossing } from './RailCrossing';
import { Stage, U } from './Stage';
import { findEgg } from '../eggs';
import { draw } from './draw';
import { Hangout } from './Hangout';
import { Training } from '../core/training';
import { loadMoods } from './moods';
import { gild } from './textures';
import { UltiShow } from './UltiShow';
import { Weather } from './Weather';
import type { Sound } from './sound';
import { FONT } from './style';

export interface GameHooks {
  ready: () => void;
  hud: (s: Session) => void;
  /** Pengumuman penting: spanduk di layar dan pembaca layar. */
  announce: (text: string) => void;
  levelDone: (next: Level, run: Run, report: LevelReport) => void;
  /** Efek perlengkapan untuk level yang mau mulai. */
  gear: (rnd: () => number) => Kit;
  /** Ulti rahasia selesai ditonton. */
  ultiSeen: (u: Ulti) => void;
  openEgg: (id: string) => void;
  finished: (s: Session) => void;
  /** Untuk Buku Anomali. */
  met: (id: string) => void;
  slapped: (id: string) => void;
  /** Egg yang pernah ditonton; membuka anomali langka. */
  seenEggs: () => readonly string[];
  /** Tulisan tugas latihan. Kosong: hilangkan. */
  goal?: (text: string) => void;
  trained?: () => void;
  eggLog: () => { seen: readonly string[]; dry: number };
  /** Tutorial pemain baru: momen pertama yang perlu dijelaskan, dengan posisinya di layar game. */
  coach?: (what: CoachMoment, at?: { x: number; y: number }) => void;
}

export type CoachMoment = 'violator' | 'decoy' | 'hit' | 'oops' | 'murka' | 'ulti' | 'kombo' | 'time' | 'chaos';

type Billboard = Phaser.GameObjects.Billboard3D;
interface View {
  bb: Billboard;
  shade: Phaser.GameObjects.Mesh3D;
  lamp?: Billboard;
  speed: number;
  lean: number;
  hop: number;
  puffIn: number;
  texture: string;
  dir: 1 | -1;
  /** Sisa detik animasi "pof" saat anomali trotoar muncul. */
  pop: number;
}
/** Kendaraan yang sudah kena tampol dan sedang terbang. */
type FlightMode = 'air' | 'scram' | 'escort';
interface Flying { mode: FlightMode; bb: Billboard; p: [number, number, number]; v: [number, number, number]; rot: number; spin: number; life: number; squash: number; trail: number }
interface Fade { bb: Billboard; life: number; full: number; grow: number; size: number; rise: number; alpha: number }
/** Orang yang lewat di trotoar. Cuma suasana. */
interface Stroller { bb: Billboard; x: number; z: number; dir: 1 | -1; speed: number }
interface Walker { bb: Billboard; x: number; from: number; to: number; t: number; seconds: number; phase: number }

/** Potret mata untuk tiap ulti. */
const ULTI_FACE: Record<Ulti['id'], string> = { gajah: 'hero-teriak', baliho: 'hero-dingin', ronda: 'rage', soang: 'hero-teriak', pijat: 'hero-haru' };

const pickOne = <T>(a: readonly T[]): T => a[Math.floor(Math.random() * a.length)]!;
/** Menggambar Session dan meneruskan sentuhan pemain. Tidak ada aturan main di sini. */
export class PlayScene extends Phaser.Scene {
  private layout!: Layout;
  private session!: Session;
  private stage!: Stage;
  private director!: Director;
  private hero!: Hero;
  private weather!: Weather;
  private rail: RailCrossing | null = null;
  private trainHeard = false;
  /** false: lalu lintas latar di belakang menu. */
  private playing = false;
  /** Tutorial sedang berjalan: momen pertama dilaporkan lewat hooks.coach, masing-masing sekali. */
  coaching = false;
  private training: Training | null = null;
  private coached = new Set<CoachMoment>();
  private views = new Map<number, View>();
  private flying: Flying[] = [];
  private readonly bubbles = new Bubbles(this, () => this.layout, () => this.density, window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  private fades: Fade[] = [];
  private walkers: Walker[] = [];
  private strollers: Stroller[] = [];
  /** Detik sampai celetukan berikutnya, dan yang sudah pernah nyeletuk. */
  /** Semua gambar sudah dimuat (lihat loadTextures). */
  complete = false;
  private hangout!: Hangout;
  private chatIn = 3;
  private readonly chatted = new Set<number>();
  private bassIn = 0;
  /** Berkurang kalau perangkatnya kewalahan. */
  private crowdScale = 1;
  private emak: { bb: Billboard; shade: Phaser.GameObjects.Mesh3D; ghostIn: number; friends: Billboard[] } | null = null;
  private backup: Look['emak'] = 'sendiri';
  private show: UltiShow | null = null;
  /** Balon ulti dibatasi, biar layarnya tidak penuh tulisan. */
  private shouts = 0;
  private hurry = false;
  private crowd: { people: Billboard[]; spots: [number, number, number][]; glow: Billboard; label: Phaser.GameObjects.Text; t: number } | null = null;
  private clock = 0;
  private slowFor = 0;
  density = 1;
  private readonly calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  constructor(private map: GameMap, private readonly hooks: GameHooks, private readonly sfx: Sound) {
    super('play');
  }

  create(): void {
    this.stage = new Stage(this, this.map, this.calm);
    this.hangout = new Hangout(this.stage, (who, text, head) => this.bubbles.say(who, text, head, 0, '#3b2f63', true), () => this.hooks.seenEggs(), this.calm);
    this.director = new Director(this, () => this.layout, () => this.density, this.calm);
    this.weather = new Weather(this, this.stage, this.calm);
    this.applyLayout();
    this.session = this.demo();
    this.stage.paintLight('green');
    this.input.addPointer(2);
    this.input.on('pointerdown', (p: Phaser.Input.Pointer) => {
      const at = this.cameras.main.getWorldPoint(p.x, p.y);
      if (this.show) {
        // Sudah pernah nonton? Tap buat mempercepat.
        this.hurry = true;
        return;
      }
      if (this.crowd) {
        const c = this.crowdAt();
        if (Math.hypot(at.x - c.x, at.y - c.y) < 110) return this.openEgg();
      }
      this.slapAt(this.session.traffic.pick(at.x, at.y, (v) => this.boxOf(v)), at.x, at.y);
    });
    this.hooks.ready();
  }

  set flash(on: boolean) { if (this.director) this.director.flashEnabled = on; }

  // ---------- kendali dari luar ----------

  get run(): Run | null { return this.playing ? this.session.run : null; }
  setBackup(kind: Look['emak']): void { this.backup = kind; }
  get mapId(): string { return this.map.id; }
  /** Ganti lokasi. Hanya dari menu. */
  setMap(map: GameMap): void {
    if (map === this.map) return;
    this.map = map;
    if (!this.stage) return;
    this.clear();
    this.stage.map = map;
    this.applyLayout();
    this.session = this.demo();
    this.stage.paintLight('green');
  }

  /** snacks: bekal dari warung untuk permainan ini. */
  startRun(snacks: readonly string[] = []): void {
    this.clear();
    this.chatted.clear();
    this.chatIn = 3;
    this.session = this.newSession();
    this.session.eggsReady = () => this.complete;
    const { run } = this.session;
    if (snacks.includes('kopi')) run.ulti = run.ultiNeed;
    if (snacks.includes('jamu')) run.jamu = 1;
    this.refreshBonus();
    this.setMood();
    this.playing = true;
    this.hero.setVisible(true);
    this.hooks.hud(this.session);
  }

  /** Jalan latihan untuk pemain baru. Selesai: hooks.trained. */
  startTraining(): void {
    this.startRun();
    this.session.startPractice();
    this.coached.clear();
    const spot: Partial<Record<CoachMoment, string>> = { violator: 'smoking', decoy: 'lollipop' };
    this.training = new Training({
      send: ({ who, lane }) => this.session.traffic.place(who, lane),
      card: (what) => {
        const v = [...this.session.traffic.vehicles.values()].find((x) => (x.violation ?? x.decoy)?.id === spot[what]);
        this.hooks.hud(this.session);
        this.hooks.coach?.(what, v ? this.boxOf(v) : undefined);
      },
      goal: (text) => this.hooks.goal?.(text),
      fillUlti: () => { this.session.run.ulti = this.session.run.ultiNeed; this.sfx.ready(); },
      done: () => { this.training = null; this.hooks.trained?.(); },
    });
  }
  /** Setelah latihan, yang dijelaskan di level 1 tinggal yang belum pernah muncul (Mode Murka dan kombo). */
  keepCoaching(): void {
    this.coaching = true;
    this.coached = new Set(['violator', 'decoy', 'hit', 'ulti']);
  }
  private updateTraining(dt: number): void {
    if (!this.training || dt <= 0 || !this.playing) return;
    const { w } = this.layout;
    const road = [...this.session.traffic.vehicles.values()].map((v) => ({ id: (v.violation ?? v.decoy)?.id ?? '', at: v.dir === 1 ? v.x / w : 1 - v.x / w }));
    this.training.update(dt, road, !!this.session.emak);
  }

  beginLevel(level: Level): void {
    this.hangout.clear();
    this.session.eggLog = this.hooks.eggLog();
    this.session.begin(level);
    this.setMood();
    this.refreshBonus();
    this.hooks.hud(this.session);
  }

  private setMood(): void {
    const { mood } = this.session.level;
    if (mood === 'hujan' || mood === 'malam') this.hangout.react(mood, false);
    this.weather.set(mood, this.layout);
    this.sfx.rain(mood === 'hujan');
  }

  /** Kembali ke lalu lintas latar di belakang menu. */
  stopRun(): void {
    this.clear();
    this.session = this.demo();
    this.setMood();
    this.playing = false;
  }

  slapLane(lane: number): void {
    const v = this.session.traffic.pickLane(lane);
    const at = v ? this.boxOf(v) : this.stage.toScreen(0, 0, this.stage.z(this.layout.lanes[lane]!.y));
    this.slapAt(v, at.x, at.y);
  }

  /** Tombol ulti: bantuan emak-emak (meteran ulti). Rupanya mengikuti emak yang dipakai dari lapak. */
  callEmak(): void {
    if (!this.playing || !this.session.callEmak()) return;
    this.training?.emakCalled();
    this.sfx.cutIn();
    this.hooks.hud(this.session);
    const kind = this.backup;
    const words = LINES.emakKinds[kind];
    this.hooks.announce(words.banner);
    const face = kind === 'sendiri' || !this.textures.exists(`cut:emak-${kind}`) || !photoFor(`cut:emak-${kind}`) ? `emak${Math.floor(Math.random() * 4)}` : `emak-${kind}`;
    this.director.cutIn(face, words.cut, 0xd92323, () => {
      const own = `emak:${kind}`;
      const group = kind === 'arisan' && !photoFor(own);
      const key = photoFor(own) ? own : photoFor('emak:murka') ? 'emak:murka' : 'emak';
      const size = kind === 'arisan' && !group ? 0.0092 : 0.0078;
      this.emak = {
        bb: this.stage.sprite(key, size * this.layout.s), shade: this.stage.shadow(), ghostIn: 0,
        // Tanpa gambar rombongan, emak satu RT digambar tiga emak yang diwarnai beda.
        friends: group ? [0, 1, 2].map((i) => this.stage.sprite('emak', 0.0064 * this.layout.s).setTint([0xffe08a, 0xa8e8ff, 0xc8ffb0][i]!)) : [],
      };
      this.sfx.emak();
      this.stage.play({ from: [0, 3.4, 9.5], look: [0, 0.6, 0], roll: -0.07, weight: 0.5, in: 0.25, hold: 1.1, out: 0.5 });
      this.director.speedLines(this.layout.w / 2, this.layout.h * 0.5, 1.6, 0xffffff, 0.4);
      this.stage.shake(kind === 'arisan' ? 0.09 : 0.05, 1.6);
    });
  }

  /** Tombol kombo: kekuatan Pak Soleh dari setelan rahasia (meteran kombo). Bisa barengan ulti. */
  callJurus(): void {
    if (!this.playing || !this.session.callJurus()) return;
    this.sfx.cutIn();
    this.hooks.hud(this.session);
    this.startUlti(this.session.ulti!.kind);
  }

  /** Mode Murka dan Kemarahan Ekstra sama-sama membuat Pak Soleh mengamuk. */
  private rage(title: string, banner: string): void {
    this.hero.angry = true;
    document.body.classList.add('murka');
    this.sfx.ready();
    this.hooks.announce(banner);
    this.director.cutIn('rage', title, 0xd92323, () => {
      this.stage.shake(0.04, 0.5);
      this.director.speedLines(this.layout.w / 2, this.layout.h * 0.6, 1, 0xff3b30, 0.5);
    });
  }

  private startUlti(kind: Ulti): void {
    this.shouts = 0;
    this.hurry = false;
    this.director.cutIn(ULTI_FACE[kind.id], kind.name, 0x7b3fa0, () => {
      this.show = new UltiShow(kind, {
        scene: this, stage: this.stage, director: this.director, sfx: this.sfx, layout: this.layout, calm: this.calm,
        say: (x, y, text, size) => this.floatText(x, y, text, '#ffffff', size),
        cloud: (x, y, z, n, k) => this.cloud(x, y, z, n, k),
      });
      const tall = this.layout.h > this.layout.w ? 1.35 : 1;
      this.stage.play({ from: [0, 3.4 * tall, 9.5 * tall], look: [0, 1.1, 0], roll: -0.04, weight: 0.5, in: 0.5, hold: kind.seconds - 1.2, out: 0.6 });
    });
  }
  private updateUlti(dt: number): void {
    const u = this.session.ulti;
    if (!this.show || !u) return;
    const front = Number.isFinite(u.x) ? this.stage.x(u.x) : 0;
    this.show.update(u.t, front, dt);
  }
  private endUlti(kind?: Ulti): void {
    this.show?.destroy();
    this.show = null;
    this.hurry = false;
    if (!kind) return;
    this.hooks.announce(kind.ending);
    this.hooks.ultiSeen(kind);
  }

  private coach(what: CoachMoment, at?: { x: number; y: number }): void {
    if (!this.coaching || this.coached.has(what)) return;
    this.coached.add(what);
    this.hooks.hud(this.session); // meteran sudah menunjukkan angka terbaru waktu penjelasannya muncul
    this.hooks.coach?.(what, at);
  }
  /** Pelanggar dan orang tertib pertama yang sudah jelas kelihatan di layar. */
  private coachLook(): void {
    const { w } = this.layout;
    for (const v of this.session.traffic.vehicles.values()) {
      if (v.x < w * 0.15 || v.x > w * 0.85 || v.convoy) continue;
      // Sudah sempat nampol sendiri: penjelasan pelanggar tidak perlu lagi.
      if (v.violation && this.session.traffic.isViolating(v) && !this.coached.has('violator') && !this.coached.has('hit')) return this.coach('violator', this.boxOf(v));
      if (v.decoy && this.coached.has('hit') && !this.coached.has('decoy')) return this.coach('decoy', this.boxOf(v));
    }
  }

  /** Untuk mode uji: Mode Murka langsung mulai. */
  forceMurka(): void { if (this.playing) this.session.forceMurka(); }

  /** Untuk mode uji: emosi langsung penuh, lalu ultinya keluar. */
  /** Mode uji: meteran ulti langsung penuh dan emak-emak dipanggil. */
  forceUlti(): void {
    this.session.run.ulti = this.session.run.ultiNeed;
    this.callEmak();
  }
  /** Mode uji: meteran kombo langsung penuh dan kekuatan setelan rahasianya dipakai. */
  forceKombo(): void {
    this.session.run.jurus = this.session.run.jurusNeed;
    this.callJurus();
  }

  /** Untuk mode uji. */
  showEgg(id: string): void {
    this.session.showEgg(id);
  }
  openEgg(): void {
    const id = this.playing ? this.session.openEgg() : null;
    // Di adegan dekat gumaman kerumunan tinggal samar, supaya dialog yang cekcok jelas terdengar.
    this.dropCrowd(id ? 0.07 : 0);
    if (!id) return;
    this.bubbles.clear();
    this.paintBackdrop();
    this.hangout.watched(id);
    this.hooks.openEgg(id);
  }
  eggDone(result: SlapResult | null, watched = false): void {
    this.sfx.crowdTo(0);
    this.refreshBonus();
    if (!result) {
      if (!watched) return;
      // Menonton sampai habis tetap dapat poin dan koin kecil.
      this.session.run.score += CONFIG.egg.watchPoints;
      this.session.run.earn(1);
      this.hooks.hud(this.session);
      return;
    }
    this.session.run.score += result.points;
    this.session.run.earn(CONFIG.coins.egg);
    if (result.confiscated) {
      this.session.cooldown = CONFIG.egg.confiscatedSeconds;
      this.hooks.announce(LINES.banner.confiscated);
    }
    this.hooks.hud(this.session);
  }

  resize(): void {
    if (!this.session) return;
    this.dropAll();
    const next = makeLayout(innerWidth, innerHeight);
    this.session.traffic.relayout(next);
    this.applyLayout();
    this.stage.paintLight(this.session.traffic.light?.state ?? 'green');
    if (this.session.egg) this.showCrowd();
  }

  // ---------- putaran utama ----------

  override update(_: number, ms: number): void {
    const real = Math.min(ms / 1000, 0.05);
    const dt = this.director.update(real);
    this.tweens.timeScale = real > 0 ? Math.max(0.0001, dt / real) : 1;
    this.clock += dt;
    if (dt > 0) {
      // Ulti baru berjalan setelah potretnya lewat.
      if (this.playing) this.session.update(this.hurry ? dt * 3 : dt);
      else this.session.traffic.update(dt);
    }
    if (this.playing) this.hooks.hud(this.session);
    this.syncVehicles(dt);
    if (this.coaching && this.playing) this.coachLook();
    this.updateTraining(dt);
    this.updateHangout(dt);
    this.updateChatter(dt);
    this.syncEmak(dt);
    this.updateUlti(dt);
    this.updateFlying(dt);
    this.updateFades(dt);
    this.updateWalkers(dt);
    this.updateStrollers(dt);
    this.updateBass(dt);
    this.hero.update(dt, real);
    this.updateRail(dt);
    this.syncCrowd(real);
    this.bubbles.update(real);
    this.stage.update(real);
    this.updateWeather(real);
    this.watchSpeed(real);
  }

  private updateWeather(dt: number): void {
    const { s } = this.layout;
    const cars = !this.weather.dark ? [] : [...this.session.traffic.vehicles.values()].filter((v) => !v.spot && this.session.traffic.onScreen(v)).map((v) => ({
      x: this.stage.x(v.x) + (v.dir * this.session.traffic.len(v) * U) / 2, y: 0.35 * s, z: this.stage.z(v.y) + 0.05, dir: v.dir,
    }));
    this.weather.update(dt, this.layout, cars);
  }

  private updateRail(dt: number): void {
    const light = this.session.traffic.light;
    if (!this.rail || !light) return;
    this.rail.update(light, dt);
    const passing = this.rail.passing(light);
    if (passing && !this.trainHeard && this.playing && !light.paused) {
      this.sfx.train();
      this.hangout.react('kereta', false);
      this.stage.shake(0.045, 2.4);
    }
    this.trainHeard = passing;
  }

  /** Kalau perangkat kewalahan selama 2 detik, ketajaman 3D diturunkan. */
  private watchSpeed(real: number): void {
    this.slowFor = this.game.loop.actualFps < 42 ? this.slowFor + real : 0;
    if (this.slowFor > 2) {
      this.slowFor = 0;
      this.crowdScale *= 0.6;
      this.stage.lowerQuality();
    }
  }

  private demo(): Session {
    const s = new Session(this.map, this.layout, { removed: (v) => this.dropView(v.id), light: (l) => this.lightChanged(l) });
    s.traffic.level = { ...this.map.level(2), violatorChance: 0.25 };
    return s;
  }

  /** Anomali langka yang terbuka karena egg yang sudah ditonton. */
  refreshBonus(): void {
    const seen = this.hooks.seenEggs();
    // Anomali langka yang dibuka egg, ditambah anomali di luar jalan raya mulai level 2.
    const offRoad = this.session.level.number >= 2;
    this.session.traffic.bonus = Object.values(violations).filter((v) => (v.unlockedBy ? seen.includes(v.unlockedBy) : v.place !== undefined && offRoad));
  }

  private newSession(): Session {
    return new Session(this.map, this.layout, {
      hit: (v, points) => {
        this.onHit(v, points);
        this.coach('hit');
        this.training?.hit();
      },
      wrong: (v, lost) => {
        const at = this.boxOf(v);
        this.hero.strike(this.stage.x(v.x), this.stage.z(v.y), 0.35);
        this.sfx.slap();
        if (lost === null) {
          this.floatText(at.x, at.y - 60, LINES.forgiven, '#7ed957', 40);
          return;
        }
        this.hero.regret();
        this.sfx.wrong();
        this.spark(at.x, at.y, 0xff8f80, 0.8);
        this.director.freeze(0.07);
        this.stage.shake(0.05, 0.25);
        this.cameras.main.flash(160, 200, 30, 30);
        this.speak(v, draw(v.decoy?.quips ?? LINES.innocent), v.decoy?.id);
        this.crowdSays(BOOS, 0.5);
        this.hangout.react('salah');
        this.training?.wrong();
        this.floatText(at.x, at.y, lost ? `${t('Salah!')}  -${lost}` : 'Salah tampol!', '#ff8f80', 42);
        const view = this.views.get(v.id);
        if (view) view.hop = 1;
      },
      splash: (v, points) => {
        const at = this.boxOf(v);
        this.hooks.slapped(v.violation!.id);
        this.sfx.slap();
        this.spark(at.x, at.y, 0xffcf33, 1);
        this.floatText(at.x, at.y - 44, `+${points}`, '#ffcf33', 36);
        if (v.gold) this.goldRain(v);
        this.launch(v, v.dir, 1.1);
      },
      scared: (v) => {
        this.speak(v, pickOne(LINES.scared));
        this.launch(v, v.dir, 1, 'scram');
      },
      goldAppears: () => {
        this.sfx.gold();
        this.hooks.announce(LINES.banner.gold);
      },
      goldGone: () => this.hooks.announce(LINES.banner.goldGone),
      geared: (note) => this.hooks.announce(note),
      bounced: (v) => {
        const at = this.boxOf(v);
        this.hero.strike(this.stage.x(v.x), this.stage.z(v.y), 0.5);
        this.sfx.boing();
        this.spark(at.x, at.y, 0x7df3ff, 0.9);
        this.director.freeze(0.06);
        this.speak(v, pickOne(LINES.convoy));
        if (!this.session.run.ultiReady) this.floatText(at.x, at.y + 50, LINES.needEmak, '#ffcf33', 26);
      },
      guarded: (v) => {
        const at = this.boxOf(v);
        this.hero.strike(this.stage.x(v.x), this.stage.z(v.y), 0.5);
        this.sfx.boing();
        this.spark(at.x, at.y, 0x7df3ff, 0.9);
        this.speak(v, pickOne(LINES.guarded), 'guarded');
      },
      gangStart: () => {
        this.sfx.bikes();
        this.hooks.announce(LINES.banner.gang);
      },
      missed: () => this.sfx.miss(),
      escaped: (v) => {
        const at = this.boxOf(v);
        this.floatText(Phaser.Math.Clamp(at.x, 70, this.layout.w - 70), at.y, v.violation?.stopSeconds ? LINES.leaving : LINES.escaped, '#ff8f80', 32);
      },
      swept: (v, points) => {
        const at = this.boxOf(v);
        this.sfx.ultiHit();
        this.spark(at.x, at.y, 0xffcf33, 1);
        this.floatText(at.x, at.y - 40, `+${points}`, '#ffcf33', 36);
        const e = this.session.emak;
        const byEmak = !!e && Math.abs(v.x - e.x) < 160;
        if (byEmak && this.backup === 'panci') {
          this.floatText(at.x, at.y - 84, pickOne(LINES.panci), '#fffdf5', 40);
          this.sfx.thud();
        }
        const ulti = byEmak ? undefined : this.session.ulti?.kind;
        if (ulti && this.shouts < ulti.quips.length && Math.abs(v.x - this.layout.w / 2) < this.layout.w / 2) this.speak(v, ulti.quips[this.shouts++]!);
        if (v.gold) this.goldRain(v);
        // Soang, ronda, dan tukang pijat bikin orang kabur; sisanya bikin terbang.
        const flee = ulti && (ulti.id === 'soang' || ulti.id === 'ronda' || ulti.id === 'pijat') && v.violation!.punishment !== 'escort';
        if (flee) this.launch(v, ulti.mode === 'sweep' ? 1 : v.dir, 1, 'scram');
        else this.launch(v, 1, 1.3);
      },
      ultiDone: (kind) => { this.endUlti(kind); this.hangout.react('kombo'); },
      convoyStart: () => {
        this.sfx.sirenOn();
        this.hangout.react('konvoi');
        this.hooks.announce(LINES.banner.convoyStart);
        this.stage.play({ from: [-2.5, 1.6, 6], look: [this.stage.frame.left * 0.5, 0.8, 0], roll: 0.06, weight: 0.4, in: 0.5, hold: 0.5, out: 0.6 });
      },
      convoyDown: (cars, points) => this.onConvoyDown(cars, points),
      convoyEscaped: () => {
        this.sfx.sirenOff();
        this.hooks.announce(LINES.banner.convoyEscaped);
        this.hangout.react('lolos', false);
      },
      bossStart: (v) => {
        this.hangout.react('bos');
        this.sfx.sirenOff();
        this.sfx.trainHorn();
        this.director.cutIn(v.violation!.id, v.violation!.name.toUpperCase(), 0xd92323, () => {
          this.stage.shake(0.1, 0.8);
          this.speak(v, v.violation!.boss!.arrive, v.violation!.id);
        });
      },
      bossTalks: (v, calls) => {
        this.speak(v, calls ? v.violation!.boss!.call : draw(v.violation!.quips), v.violation!.id);
        const at = this.boxOf(v);
        this.floatText(at.x, at.y, LINES.bossWeak, '#7ed957', 40);
      },
      bossHit: (v, damage, _points, how) => {
        const at = this.boxOf(v);
        const [x, z] = [this.stage.x(v.x), this.stage.z(v.y)];
        const heavy = damage > 1;
        // Tiap tampolan mendarat di titik yang sedikit beda, biar bosnya terasa dikeroyok.
        const [px, py] = [at.x + (Math.random() - 0.5) * at.hw, at.y + (Math.random() - 0.5) * at.hh * 0.8];
        if (how === 'slap') this.hero.strike(x, z, 0.8);
        this.sfx.slap(heavy);
        if (how !== 'slap') this.sfx.boom();
        this.spark(px, py, heavy ? 0xffcf33 : 0xffffff, how === 'slap' ? (heavy ? 1.2 : 0.8) : 2.2);
        this.floatText(px, py - 30, `-${Math.round(damage * 10) / 10}`, heavy ? '#ffcf33' : '#ffffff', heavy ? 50 : 36);
        this.director.freeze(heavy ? 0.05 : 0.025);
        this.stage.shake(heavy ? 0.07 : 0.035, 0.16);
        const view = this.views.get(v.id);
        if (view) view.hop = Math.max(view.hop, 0.35);
      },
      bossDown: (v, points) => {
        const at = this.boxOf(v);
        const [x, z] = [this.stage.x(v.x), this.stage.z(v.y)];
        const dir = this.hero.strike(x, z, 1, true);
        this.hooks.slapped(v.violation!.id);
        this.sfx.slap(true);
        this.sfx.boom();
        this.sfx.jackpot();
        this.speak(v, draw(v.violation!.quips), v.violation!.id);
        this.spark(at.x, at.y, 0xffcf33, 3);
        this.cloud(x, 0.3, z, 9, 2);
        this.launch(v, dir, 1.3);
        this.director.impactFrame();
        this.director.freeze(0.4);
        this.director.slow(0.2, 1.4);
        this.director.speedLines(at.x, at.y, 1.5, 0xffffff, 0.85);
        this.stage.shake(0.34, 1);
        const far = this.layout.h > this.layout.w ? 1.4 : 1;
        this.stage.play({ from: [dir * 2.6, 1.4 * far, 6.4 * far], look: [x, 1.2, z], roll: dir * 0.16, weight: 0.75, in: 0.08, hold: 1, out: 0.6 });
        this.director.title(LINES.bossDown);
        this.floatText(this.layout.w / 2, this.layout.h * 0.42, `+${points}`, '#ffcf33', 64);
      },
      bossLeaving: (v) => this.speak(v, v.violation!.boss!.flee, v.violation!.id),
      bossEscaped: () => {
        this.sfx.wrong();
        this.hooks.announce(LINES.banner.bossEscaped);
        this.hangout.react('lolos', false);
      },
      mission: (m, done) => {
        // Bos yang tumbang sudah dirayakan besar-besaran.
        if (m.kind === 'boss') return;
        if (done) this.sfx.gold();
        this.hooks.announce(t(done ? LINES.banner.missionDone : LINES.banner.missionFailed) + t(m.text));
      },
      siren: () => {
        this.sfx.ambulance();
        this.hooks.announce(LINES.banner.ambulance);
      },
      trainHalted: (cars) => {
        this.sfx.screech();
        this.sfx.trainHorn();
        this.hooks.announce(LINES.banner.trainHalted);
        this.hangout.react('mogok');
        this.stage.shake(0.12, 0.8);
        for (const v of cars) {
          this.speak(v, pickOne(LINES.trainStuck));
          this.launch(v, v.dir, 1, 'scram');
        }
      },
      removed: (v) => this.dropView(v.id),
      light: (l) => this.lightChanged(l),
      ultiReady: () => {
        this.sfx.ready();
        this.coach('ulti');
      },
      murka: () => {
        this.rage(LINES.murkaCutIn, LINES.banner.murka);
        this.hangout.react('murka');
        this.coach('murka');
      },
      extra: () => {
        this.rage(LINES.extraCutIn, LINES.banner.extra);
        const { w, h } = this.layout;
        this.floatText(w / 2, h * 0.42, `+${CONFIG.extra.score} ${t('KEMARAHAN EKSTRA!')}`, '#ff3b30', 44);
        this.stage.shake(0.12, 1);
      },
      jurusReady: () => {
        this.sfx.ready();
        this.hooks.announce(LINES.banner.jurusReady);
        this.coach('kombo');
      },
      jamu: () => {
        this.sfx.jackpot();
        this.hooks.announce(LINES.banner.jamu);
        this.stage.shake(0.12, 0.6);
      },
      murkaEnd: () => {
        this.hero.angry = false;
        document.body.classList.remove('murka');
      },
      eggAppears: (id) => this.showCrowd(id),
      eggGone: () => this.dropCrowd(),
      levelDone: (next, report) => {
        this.dropCrowd();
        this.sfx.levelUp();
        this.hooks.levelDone(next, this.session.run, report);
      },
      over: () => {
        this.playing = false;
        this.dropCrowd();
        this.sfx.sirenOff();
        this.sfx.end();
        this.hooks.finished(this.session);
      },
    }, Math.random, this.hooks.gear);
  }

  private lightChanged(l: Light): void {
    this.stage.paintLight(l);
    if (l === 'red' && this.map.pedestrians) this.sendPedestrians();
    if (l !== 'yellow' || !this.map.train || !this.playing) return;
    this.sfx.bell();
    this.hooks.announce(LINES.banner.gateClosing);
  }

  // ---------- tampolan ----------

  private slapAt(v: Vehicle | null, x: number, y: number): void {
    if (!this.playing || this.director.busy || !this.session.slap(v)) return;
    if (!v) this.spark(x, y, 0xffffff, 0.5);
    this.hooks.hud(this.session);
  }

  /** Selama sound horeg lewat, orang lain susah mendengar. Kalimatnya juga diucapkan. */
  /** Titik di atas kepala kendaraan atau orang ini, mengikuti dia walau sedang terbang. */
  private headOf(v: Vehicle): () => Point | null {
    const bb = this.views.get(v.id)?.bb;
    const m = bb ? metersOf(photoName(bb.texture.key.replace(/^emas:/, '')) ?? '') : undefined;
    const tall = m ? m * METER * this.layout.s * this.bulk(v) : SIZE[v.kind][1] * this.layout.s * U;
    return () => (bb?.world ? { ...this.stage.toScreen(bb.x, bb.y + tall, bb.z) } : null);
  }
  /** Orang di jalan bicara: balon di atas kepalanya, dan suaranya kalau sudah direkam. Mengembalikan lama suaranya. */
  private speak(v: Vehicle, line: string, group?: string): number {
    const seconds = group ? this.sfx.say(group, line) : 0;
    this.bubbles.say(`v${v.id}`, line, this.headOf(v), seconds);
    return seconds;
  }
  /** Pak Soleh membalas setelah lawan bicaranya selesai, jadi suaranya tidak bertumpuk. */
  private soleh(after: number): void {
    this.time.delayedCall(Math.max(450, after * 1000 + 100), () => {
      if (!this.playing || this.session.ulti) return;
      const line = draw(LINES.retort);
      this.bubbles.say('soleh', line, () => ({ ...this.stage.toScreen(this.hero.x, 2.0 * METER * this.layout.s * 1.25, this.hero.z) }), this.sfx.say('soleh', line), '#1746a2');
    });
  }
  /** Warga nongkrong. Obrolannya diam waktu ada adegan besar, supaya layarnya tidak penuh tulisan. */
  private updateHangout(dt: number): void {
    if (this.hangout.empty) this.hangout.fill(this.layout, !!this.map.train);
    const s = this.session;
    this.hangout.update(dt, this.layout, !this.playing || s.practice || !!s.ulti || !!s.egg || s.timeLeft < 4);
  }
  /** Sesekali ada yang nyeletuk sambil lewat, sebelum ditampol. Diam selama ada bos, jurus, atau kejadian viral. */
  private updateChatter(dt: number): void {
    if (!this.playing || dt <= 0 || (this.chatIn -= dt) > 0) return;
    this.chatIn = 0.5;
    if (this.session.boss === 'here' || this.session.ulti || this.session.emak || this.session.egg || this.session.convoy === 'passing') return;
    const { w } = this.layout;
    const free = [...this.session.traffic.vehicles.values()].filter((v) => {
      // Cukup jauh dari tepi keluar, jadi balonnya sempat terbaca.
      const ahead = v.dir === 1 ? v.x / w : 1 - v.x / w;
      return !this.chatted.has(v.id) && ahead > (v.spot ? 0.05 : 0.08) && ahead < (v.spot ? 0.95 : 0.5) && !!CHATTER[(v.violation ?? v.decoy)?.id ?? ''];
    });
    if (!free.length) return;
    const v = pickOne(free);
    this.chatted.add(v.id);
    this.bubbles.say(`v${v.id}`, draw(CHATTER[(v.violation ?? v.decoy)!.id]!), this.headOf(v), 0, '#5b5266', true);
    this.chatIn = 2.6 + Math.random() * 2.6;
  }
  /** Komentar salah satu orang di trotoar. */
  private crowdSays(lines: readonly string[], chance: number): void {
    if (Math.random() > chance) return;
    const { w } = this.layout;
    const near = this.strollers.filter((s) => { const x = this.stage.toScreen(s.x, 0, s.z).x; return x > w * 0.12 && x < w * 0.88; });
    if (!near.length) return;
    const { bb } = pickOne(near);
    const tall = 1.7 * METER * this.layout.s;
    this.time.delayedCall(700, () => {
      if (this.playing) this.bubbles.say('trotoar', draw(lines), () => (bb.world ? { ...this.stage.toScreen(bb.x, bb.y + tall, bb.z) } : null), 0, '#12833f', true);
    });
  }
  private reply(v: Vehicle): number {
    // "Nggak kedengeran" cuma kalau knalpot/sound horeg ada di dekatnya, dan tidak selalu.
    const near = (o: Vehicle): boolean => Math.abs(o.x - v.x) < this.layout.w * 0.3;
    const loud = [...this.session.traffic.vehicles.values()].some((o) => o.violation?.loud && near(o) && this.session.traffic.onScreen(o));
    const deaf = loud && !v.violation!.loud && Math.random() < 0.5;
    return this.speak(v, draw(deaf ? LINES.deaf : v.violation!.quips), deaf ? 'deaf' : v.violation!.id);
  }

  private onHit(v: Vehicle, points: number): void {
    const { combo, multiplier } = this.session.run;
    const gentle = v.violation!.punishment === 'escort';
    // Emas selalu dapat jurus penuh.
    if (v.gold) this.goldRain(v);
    const big = !gentle && combo % CONFIG.combo.step === 0;
    this.hooks.slapped(v.violation!.id);
    const at = this.boxOf(v);
    const [x, z] = [this.stage.x(v.x), this.stage.z(v.y)];
    if (gentle) {
      // Anak-anak: peluit, bukan sandal.
      this.hero.strike(x, z, 0, false, 'whistle');
      this.sfx.whistle();
      this.reply(v);
      this.floatText(at.x, at.y + 20, `${t('Ditegur!')}  +${points}`, '#7ed957', 40);
      this.launch(v, v.dir, 1);
      return;
    }
    this.crowdSays(CHEERS, 0.12);
    // Tidak tiap tampolan dibahas, tapi warganya selalu heboh sebentar.
    this.hangout.react('tampol');
    const strike = (): void => {
      const dir = this.hero.strike(x, z, big ? 0.9 : 0.45, big);
      this.sfx.whoosh();
      this.sfx.slap(big);
      const talk = this.reply(v);
      this.launch(v, dir, big ? 1.5 : 1);
      this.cloud(x, 0.2, z, 5, big ? 1.5 : 1);
      this.spark(at.x, at.y, 0xffcf33, big ? 2 : 1.1);
      this.spark(at.x, at.y, 0xffffff, big ? 1.4 : 0.7);
      this.floatText(at.x, at.y, `+${points}${multiplier > 1 ? `  x${multiplier}` : ''}`, '#ffcf33', big ? 58 : 42);
      // Kadang Pak Soleh membalas, muncul di atas kepalanya.
      if (Math.random() < 0.35) this.soleh(talk);
      if (!big) {
        this.director.freeze(0.055);
        this.stage.shake(0.07, 0.18);
        this.stage.play({ from: [x * 0.5, 7, 10], look: [x, 0.5, z], roll: -dir * 0.025, weight: 0.14, in: 0.05, hold: 0.04, out: 0.3 });
        return;
      }
      this.sfx.boom();
      this.director.impactFrame();
      this.director.freeze(0.24);
      this.director.slow(0.35, 0.45);
      this.director.speedLines(at.x, at.y, 0.75, 0xffffff, 0.85);
      this.stage.shake(0.2, 0.5);
      const far = this.layout.h > this.layout.w ? 1.4 : 1;
      this.stage.play({ from: [dir * 2.2, 1.3 * far, 5.6 * far], look: [x - dir * 0.3, 1, z], roll: dir * 0.2, weight: 0.8, in: 0.07, hold: 0.42, out: 0.4 });
    };
    const tier = combo / CONFIG.combo.step - 1;
    const name = LINES.moves[Math.min(tier, LINES.moves.length - 1)]!;
    if (big && tier % 2 === 1) {
      // Tiap 10 tampolan beruntun: jurus lengkap dengan potret.
      const view = this.views.get(v.id);
      view?.bb.setTint(0xffffff);
      this.sfx.cutIn();
      this.director.cutIn('hero', name, 0x1746a2, strike);
    } else {
      strike();
      if (big) this.director.title(name);
    }
  }

  /** Hujan koin dari anomali emas. */
  private goldRain(v: Vehicle): void {
    const at = this.boxOf(v);
    const [x, z] = [this.stage.x(v.x), this.stage.z(v.y)];
    this.sfx.gold();
    this.spark(at.x, at.y, 0xffd84a, 2.4);
    this.director.title(LINES.gold);
    this.floatText(at.x, at.y + 30, `+${Math.round(CONFIG.coins.gold * this.session.run.perks.coins)} ${t('koin')}`, '#ffd84a', 40);
    for (let i = 0; i < (this.calm ? 5 : 14); i++) {
      const a = Math.random() * Math.PI * 2;
      const r = Math.random() * 1.3;
      this.fade(this.stage.sprite('fx:coin', 0.0045).setPosition(x + Math.cos(a) * r, 0.2 + Math.random() * 0.8, z + Math.sin(a) * r), 0.7 + Math.random() * 0.5, 0.15, 2.2, 1);
    }
  }

  private onConvoyDown(cars: Vehicle[], points: number): void {
    // Emak-emak dan konvoinya sama-sama masuk bingkai.
    const ulti = this.session.ulti;
    const x = ulti ? 0 : this.stage.x(this.session.emak?.x ?? this.layout.w / 2) + 1.6;
    this.sfx.sirenOff();
    this.sfx.boom();
    this.sfx.jackpot();
    for (const v of cars) {
      const at = this.boxOf(v);
      this.spark(at.x, at.y, 0xffcf33, 2.2);
      this.cloud(this.stage.x(v.x), 0.3, this.stage.z(v.y), 5, 1.25);
      this.launch(v, 1, 1.5);
    }
    this.director.impactFrame();
    this.director.freeze(0.36);
    this.director.slow(0.22, 1.5);
    this.director.speedLines(this.layout.w / 2, this.layout.h * 0.5, 1.6, 0xffffff, 0.8);
    this.stage.shake(0.34, 0.9);
    this.stage.play({ from: [3.2, 0.9, 6], look: [x, 1.8, 0], roll: 0.22, weight: 0.85, in: 0.08, hold: 1.3, out: 0.6 });
    this.director.title(LINES.convoyDown);
    this.hooks.announce(`Konvoi bubar! +${points}`);
  }

  /** Melepas kendaraan dari lalu lintas dan melemparnya ke udara. */
  private launch(v: Vehicle, dir: number, force: number, as?: FlightMode): void {
    const view = this.views.get(v.id);
    if (!view) return;
    this.views.delete(v.id);
    view.shade.destroy();
    view.lamp?.destroy();
    view.bb.setAlpha(1); // yang sedang berkedip tetap terlihat jelas saat terbang
    const kind = v.violation?.punishment ?? 'launch';
    const mode: FlightMode = as ?? (kind === 'scram' || kind === 'escort' ? kind : 'air');
    if (mode !== 'air') return this.driveOff(view.bb, v, mode, as ? Math.sign(dir) : v.dir);
    const r = Math.random();
    const speed: [number, number, number] = kind === 'turnBack'
      ? [-v.dir * 13 * force, 4.5, 1]
      // Sebagian terbang ke arah kamera, biar terasa ruangnya.
      : r < 0.3 ? [dir * 2.5, 8 * force, 9] : [dir * (3 + r * 5) * force, (11 + r * 4) * force, -7 - r * 5];
    if (kind === 'turnBack') view.bb.setFlip(!view.bb.flipX);
    if (kind === 'foam') this.cloud(view.bb.x, 0.7, view.bb.z, 6, 1.3);
    view.bb.setUpright(false);
    this.flying.push({ mode, bb: view.bb, p: [view.bb.x, view.bb.y + 0.1, view.bb.z], v: speed, rot: 0, spin: dir * (14 + r * 8), life: 1.5, squash: 1, trail: 0 });
  }

  /** Pergi lewat jalan, bukan lewat udara. */
  private driveOff(bb: Billboard, v: Vehicle, mode: 'scram' | 'escort', dir: number): void {
    const go = (b: Billboard, x: number, dir: number, speed: number): void => {
      this.flying.push({ mode, bb: b, p: [x, 0, b.z], v: [dir * speed, 0, 0], rot: 0, spin: 0, life: mode === 'escort' ? 4.5 : 1.6, squash: 1, trail: 0 });
    };
    if (mode === 'scram') {
      this.cloud(bb.x - dir * 0.8, 0.2, bb.z, 5, 1.1);
      bb.setFlip(dir < 0);
      return go(bb, bb.x, dir, 15);
    }
    if (v.violation?.scene) {
      // Sopirnya lanjut jalan, anak-anaknya pulang sama emak.
      go(this.stage.sprite(`${v.violation.id}:free`, 0.005 * this.layout.s).setFlip(v.dir === -1).setPosition(bb.x, 0, bb.z - 0.05), bb.x, v.dir, 8);
      this.stage.retexture(bb, `${v.violation.id}:kids`, 0.005 * this.layout.s);
      bb.x += v.dir * 1.2 * this.layout.s;
    }
    // Digiring pulang ke arah datangnya, dikawal emak-emak.
    bb.setFlip(v.dir === 1);
    const emak = this.stage.sprite('emak', 0.0052 * this.layout.s).setFlip(v.dir === 1);
    emak.setPosition(bb.x + v.dir * 1.15, 0, bb.z + 0.05);
    const tall = 1.8 * METER * this.layout.s;
    this.bubbles.say(`emak${v.id}`, LINES.escort, () => (emak.world ? { ...this.stage.toScreen(emak.x, emak.y + tall, emak.z) } : null), 0, '#a3195b');
    go(bb, bb.x, -v.dir, 3.4);
    go(emak, emak.x, -v.dir, 3.4);
  }

  private updateFlying(dt: number): void {
    for (const f of this.flying) {
      // Penyok dulu selama freeze, baru melesat.
      f.squash = Math.max(0, f.squash - dt * 6);
      const q = this.calm ? 0 : f.squash * 0.45;
      f.bb.setScale(1 + q * 0.6, 1 - q, 1);
      if (dt <= 0) continue;
      f.life -= dt;
      if (f.mode !== 'air') {
        f.p[0] += f.v[0] * dt;
        f.bb.setPosition(f.p[0], this.calm ? 0 : Math.abs(Math.sin(this.clock * 14)) * 0.05, f.p[2]);
        if (f.mode === 'scram' && !this.calm && (f.trail -= dt) <= 0) {
          f.trail = 0.05;
          this.puff(f.p[0] - Math.sign(f.v[0]) * 0.9, 0.2, f.p[2], 0.45, 0.4, 0.7);
        }
        if (f.life <= 0) f.bb.destroy();
        continue;
      }
      f.v[1] -= 9 * dt;
      for (let i = 0; i < 3; i++) f.p[i]! += f.v[i]! * dt;
      f.rot += f.spin * dt;
      f.bb.setPosition(...f.p).setRotation(this.calm ? 0 : f.rot);
      if (!this.calm && (f.trail -= dt) <= 0) {
        f.trail = 0.045;
        this.puff(f.p[0], f.p[1] + 0.4, f.p[2] - 0.1, 0.5, 0.35, 0.5);
      }
      if (f.life > 0 && (f.v[2] > 0 || f.p[1] < 8.5)) continue;
      f.life = 0;
      if (f.v[2] < 0) {
        // Hilang di langit: kling!
        const at = this.stage.toScreen(...f.p);
        const x = Phaser.Math.Clamp(at.x, 40, this.layout.w - 40);
        const star = this.add.image(x, Phaser.Math.Clamp(at.y, 96, this.layout.h * 0.3), 'fx:kling').setDepth(6600).setScale(0);
        this.tweens.add({ targets: star, scale: 0.9, angle: 90, duration: 130, yoyo: true, hold: 60, onComplete: () => star.destroy() });
        this.sfx.kling();
      }
      f.bb.destroy();
    }
    this.flying = this.flying.filter((f) => f.life > 0);
  }

  // ---------- kendaraan ----------

  private textureFor(v: Vehicle): string {
    if (v.violation?.scene && !v.caught) return `${v.violation.id}:free`;
    const actor = v.decoy ?? v.violation;
    // Anomali yang muncul sebagai kendaraan lain memakai gambar "<id>.<jenis>".
    const other = v.violation && v.kind !== (v.violation.kind ?? 'motor');
    const alt = `${actor?.id}.${v.kind}`;
    const own = other ? (this.textures.exists(`${alt}:0`) ? alt : v.kind) : actor?.sprites.length ? actor.id : v.kind;
    let n = 0;
    while (this.textures.exists(`${own}:${n}`)) n++;
    return `${own}:${v.variant % Math.max(1, n)}`;
  }

  /** Di layar lebar bos dibuat lebih raksasa; di HP jalannya sudah penuh. */
  private bulk(v: Vehicle): number {
    return v.boss && this.layout.w > this.layout.h ? 1.5 : 1;
  }
  /** Kotak kendaraan di layar, dengan perspektif. */
  private boxOf(v: Vehicle): Box {
    const x = this.stage.x(v.x);
    const z = this.stage.z(v.y);
    const s = this.layout.s * U * this.bulk(v);
    const half = (SIZE[v.kind][0] * s) / 2;
    const foot = { ...this.stage.toScreen(x - half, 0, z) };
    const right = this.stage.toScreen(x + half, 0, z).x;
    const top = this.stage.toScreen(x, SIZE[v.kind][1] * s, z).y;
    return { x: (foot.x + right) / 2, y: (foot.y + top) / 2, hw: Math.abs(right - foot.x) / 2, hh: Math.abs(foot.y - top) / 2 };
  }

  /** Rekaman suaranya dimuat begitu orangnya muncul; suara mesinnya langsung bunyi. */
  private voiceUp(v: Vehicle): void {
    const id = v.violation?.id;
    if (id) this.sfx.prepare(id);
    if (id === 'soundHoreg') this.sfx.prepare('deaf');
    if (id === 'mogeBoss') this.sfx.prepare('guarded');
    this.sfx.prepare('soleh');
    if (!this.playing) return;
    if (v.violation?.smoke === 'knalpot') this.sfx.brong();
    if (id === 'wheelie') this.sfx.wheelie();
    if (v.decoy?.id === 'tofuTruck') this.sfx.tofu();
  }

  private syncVehicles(dt: number): void {
    const s = this.layout.s;
    for (const v of this.session.traffic.vehicles.values()) {
      let view = this.views.get(v.id);
      if (!view) {
        const texture = v.gold ? gild(this.game, this.textureFor(v)) : this.textureFor(v);
        const bb = this.stage.sprite(texture, 0.005 * s * this.bulk(v));
        bb.setFlip(v.dir === -1);
        view = { bb, shade: this.stage.shadow(), speed: v.v, lean: 0, hop: 0, puffIn: 0, texture, dir: v.dir, pop: 0 };
        if (v.spot) this.poof(v, view);
        if (v.convoy || v.decoy?.siren || v.gold) view.lamp = this.stage.sprite('puff', 0.0062 * s).setOrigin(0.5, 0.5).setBlendMode(Phaser.BlendModes.ADD);
        this.views.set(v.id, view);
        this.voiceUp(v);
      }
      if (v.violation?.scene && view.texture !== this.textureFor(v)) {
        // Mobilnya berhenti: anak-anaknya nongol di depannya.
        view.texture = this.textureFor(v);
        this.stage.retexture(view.bb, view.texture, 0.005 * s);
        view.hop = 0.6;
      }
      if (view.dir !== v.dir && v.swing >= 0.5) {
        view.dir = v.dir;
        view.bb.setFlip(v.dir === -1);
      }
      const x = this.stage.x(v.x);
      const z = this.stage.z(v.y);
      if (dt > 0) {
        // Ngerem: nungging. Ngegas: ndongak. Dihaluskan supaya terasa berbobot.
        const push = Phaser.Math.Clamp((v.v - view.speed) / dt / 900, -1, 1);
        view.speed = v.v;
        view.lean += (push - view.lean) * Math.min(1, dt * 9);
        view.hop = Math.max(0, view.hop - dt * 2.6);
      }
      if (this.playing && !v.convoy && Math.abs(v.x - this.layout.w / 2) < this.layout.w / 2) {
        if (v.decoy) this.hooks.met(v.decoy.id);
        else if (this.session.traffic.isViolating(v)) this.hooks.met(v.violation!.id);
      }
      const stand = v.violation?.wheelie && !this.calm ? 0.52 + Math.sin(this.clock * 5 + v.id) * 0.08 : v.violation?.wheelie ? 0.5 : 0;
      const roll = v.v / 190;
      const beat = this.clock * (9 + (v.id % 4)) + v.id;
      const bump = this.calm ? 0 : Math.abs(Math.sin(beat)) * 0.045 * Math.min(1.4, roll) + Math.sin(view.hop * Math.PI) * 0.5;
      const tip = v.violation?.behavior === 'weave' && !this.calm ? Math.cos(v.x / 150 + v.id) * 0.11 : 0;
      const pulse = this.calm ? 0 : Math.sin(beat * 2) * 0.018;
      // Lagi belok menjauh atau mendekat: badannya menyempit seperti menoleh.
      const turn = v.turned ? 0.5 : v.swing < 1 ? Math.max(0.3, Math.abs(1 - 2 * v.swing)) : 1;
      view.bb.setPosition(x, bump, z).setScale((1 + pulse) * turn, 1 - pulse, 1);
      view.bb.setRotation(v.dir * (stand + tip + (this.calm ? 0 : view.lean * 0.17 + Math.sin(beat) * 0.012)));
      // Berputar di roda belakang, jadi seluruh badannya ikut naik.
      if (stand) view.bb.y += stand * 0.34 * s;
      view.shade.setPosition(x, 0.015, z + 0.04).setScale((this.session.traffic.len(v) * U) * 1.08 * turn * this.bulk(v), 1, 0.44 * s * this.bulk(v));
      if (v.spot) this.spotLook(v.spot, view, dt);
      if (view.lamp && v.gold) {
        view.lamp.setPosition(x, 0.5 * s, z - 0.08).setScale(3.4 + (this.calm ? 0 : Math.sin(this.clock * 9) * 0.4)).setTint(0xffc21a).setAlpha(0.26);
      } else if (view.lamp) {
        const red = this.calm || Math.floor(this.clock * 5 + v.variant) % 2 === 0;
        const h = (v.kind === 'patwal' ? 0.6 : SIZE[v.kind][1] * U) * s;
        view.lamp.setPosition(x + (v.kind === 'patwal' ? -0.45 : -0.1 * v.dir) * s, h, z + 0.05).setTint(red ? 0xff3b30 : 0x3f7bff).setAlpha(0.9);
      }
      if (v.gold && dt > 0 && Math.random() < dt * (this.calm ? 4 : 16)) {
        this.fade(this.stage.sprite('fx:kling', 0.0028).setPosition(x + (Math.random() - 0.5) * 1.1 * s, 0.1 + Math.random() * 0.9 * s, z + 0.06).setTint(0xffe27a), 0.35, 0.5, 0.4, 1);
      }
      if (dt <= 0 || (view.puffIn -= dt) > 0) continue;
      const smoke = (v.violation ?? v.decoy)?.smoke;
      if (smoke === 'sate') {
        view.puffIn = 0.22;
        this.puff(x + v.dir * 0.42 * s, 0.75 * s, z - 0.02, 0.36, 1.1, 0.6, 0xd8d3e2);
      } else if (smoke === 'rokok') {
        view.puffIn = 0.16;
        this.puff(x + v.dir * 0.48 * s, 0.88 * s, z + 0.02, 0.2, 0.9, 0.85);
      } else if (smoke === 'knalpot') {
        view.puffIn = 0.07;
        this.puff(x - v.dir * 0.66 * s, 0.36 * s, z + 0.02, 0.34, 0.85, 0.85, 0x3a3344);
      } else if (v.v > 230 && !this.calm) {
        view.puffIn = 0.2;
        this.puff(x - v.dir * this.session.traffic.len(v) * U * 0.52, 0.1, z, 0.22, 0.4, 0.4);
      }
    }
  }

  private syncEmak(dt: number): void {
    const at = this.session.emak;
    if (!this.emak) return;
    if (!at) {
      this.emak.bb.destroy();
      this.emak.shade.destroy();
      this.emak.friends.forEach((b) => b.destroy());
      this.emak = null;
      return;
    }
    const s = this.layout.s;
    const x = this.stage.x(at.x);
    const z = this.stage.z(at.y);
    const { bb, shade } = this.emak;
    // Kalau pas ada kereta, ya dilompati.
    const light = this.session.traffic.light;
    const jump = this.rail && light && this.rail.passing(light) ? Math.max(0, 1 - Math.abs(x) / 4.2) : 0;
    const leap = Math.sin(Math.min(1, jump * 1.2) * Math.PI * 0.5) * 3.3;
    const wheelie = this.calm ? 0 : 0.26 + Math.sin(at.t * 30) * 0.05;
    bb.setPosition(x, 0.12 + leap + Math.abs(Math.sin(at.t * 34)) * 0.1, z).setRotation(wheelie);
    shade.setPosition(x, 0.02, z).setScale(1.9 * s, 1, 0.7 * s);
    this.emak.friends.forEach((b, i) => b.setPosition(x - (1.5 + i * 0.9) * s, leap + (this.calm ? 0 : Math.abs(Math.sin(at.t * 30 + i)) * 0.14), z + (i - 1) * 0.8).setRotation(wheelie * 0.6));
    if (dt <= 0 || this.calm || (this.emak.ghostIn -= dt) > 0) return;
    this.emak.ghostIn = 0.04;
    this.fade(this.stage.sprite(this.emak.bb.texture.key, 0.0078 * s).setPosition(x - 0.25, 0.12 + leap, z - 0.02).setRotation(wheelie).setTint(0xff5a4d), 0.3, 0.06, 0, 0.5);
    this.puff(x - 1 * s, 0.15, z, 0.55, 0.55, 0.9);
    // Sein kiri, tentunya.
    if (Math.floor(at.t * 14) % 2 === 0) this.fade(this.stage.sprite('puff', 0.008 * s).setPosition(x - 0.7 * s, 0.95 * s, z + 0.06).setTint(0xffa800), 0.1, 0.5, 0, 1);
  }

  // ---------- pejalan kaki dan kerumunan egg ----------

  private sendPedestrians(): void {
    const l = this.layout;
    const f = this.stage.frame;
    for (const zx of [l.zebraL, l.zebraR]) for (let i = 0; i < Math.min(4, 2 + Math.floor(this.session.level.number / 4)); i++) {
      const down = Math.random() < 0.5;
      const [a, b] = [f.far - 0.7, f.near + 0.7];
      const bb = this.stage.sprite(`ped${Math.floor(Math.random() * PEDESTRIANS)}`, 0.0056 * l.s);
      const w: Walker = { bb, x: this.stage.x(zx + l.zebraW * (0.15 + (i % 4) * 0.25)), from: down ? a : b, to: down ? b : a, t: -i * 0.35 - 0.2, seconds: 3.9 + Math.random() * 0.5, phase: i };
      bb.setPosition(w.x, 0, w.from);
      this.walkers.push(w);
    }
  }
  private updateWalkers(dt: number): void {
    for (const w of this.walkers) {
      w.t += dt;
      const t = Phaser.Math.Clamp(w.t / w.seconds, 0, 1);
      const step = this.clock * 12 + w.phase;
      w.bb.setPosition(w.x, t > 0 && !this.calm ? Math.abs(Math.sin(step)) * 0.07 : 0, w.from + (w.to - w.from) * t).setRotation(this.calm ? 0 : Math.sin(step) * 0.09);
      if (t >= 1) w.bb.destroy();
    }
    this.walkers = this.walkers.filter((w) => w.t < w.seconds);
  }

  /** Trotoar makin penuh tiap level. Kebanyakan di sisi jauh, biar tidak menutupi jalan. */
  private updateStrollers(dt: number): void {
    const f = this.stage.frame;
    const edge = f.right * 0.92;
    // Di perlintasan, tidak ada yang jalan di atas rel.
    const keepOff = this.map.train ? f.crossR + 0.7 : 0;
    const want = Math.round(this.session.level.crowd * this.crowdScale);
    while (this.strollers.length < want) {
      const i = this.strollers.length;
      const near = i % 5 === 4;
      const dir = Math.random() < 0.5 ? 1 : -1;
      const bb = this.stage.sprite(`ped${Math.floor(Math.random() * PEDESTRIANS)}`, 0.0054 * this.layout.s).setFlip(dir === -1);
      const start = keepOff * (Math.random() < 0.5 ? 1 : -1);
      this.strollers.push({ bb, x: start + Math.sign(start || dir) * Math.random() * (edge - keepOff), z: near ? f.near + 1.15 : f.far - 0.35 - (i % 3) * 0.14, dir, speed: 0.5 + Math.random() * 0.5 });
    }
    while (this.strollers.length > want) this.strollers.pop()!.bb.destroy();
    this.strollers.forEach((w, i) => {
      w.x += w.dir * w.speed * dt;
      if (keepOff && Math.abs(w.x) < keepOff && w.x * w.dir < 0) {
        w.dir = w.dir === 1 ? -1 : 1;
        w.bb.setFlip(w.dir === -1);
      }
      if (Math.abs(w.x) > edge) w.x = -w.dir * edge;
      const step = this.clock * (7 + w.speed * 4) + i;
      w.bb.setPosition(w.x, this.calm ? 0 : Math.abs(Math.sin(step)) * 0.05, w.z).setRotation(this.calm ? 0 : Math.sin(step) * 0.07);
    });
  }

  /** Sound horeg: tiap dentuman bikin layar geter dan gelombang keluar dari speakernya. */
  private updateBass(dt: number): void {
    if (dt <= 0 || (this.bassIn -= dt) > 0) return;
    this.bassIn = 0.46;
    const { traffic } = this.session;
    for (const v of traffic.vehicles.values()) {
      if (!v.violation?.loud || !traffic.onScreen(v)) continue;
      const at = this.boxOf(v);
      const ring = this.add.image(at.x - v.dir * at.hw * 0.3, at.y, 'fx:ring').setDepth(6400).setTint(0xffcf33).setScale(0.3).setAlpha(0.8);
      this.tweens.add({ targets: ring, scale: 2.2, alpha: 0, duration: 420, ease: 'Quad.Out', onComplete: () => ring.destroy() });
      const view = this.views.get(v.id);
      if (view && !this.calm) view.hop = Math.max(view.hop, 0.16);
      if (!this.playing) continue;
      this.sfx.bass();
      this.stage.shake(0.035, 0.16);
    }
  }

  private crowdSpot(): [number, number] {
    return [-this.layout.w * U * 0.22, this.stage.frame.near + 0.3];
  }
  private crowdAt(): { x: number; y: number } {
    const [x, z] = this.crowdSpot();
    return this.stage.toScreen(x, 0.5, z);
  }
  /** Kerumunan di pinggir jalan. Untuk "Cekcok Emak Matic", dua motor ibu-ibu baru saja senggolan. */
  private showCrowd(id = this.session.egg?.id): void {
    this.dropCrowd();
    const egg = id ? findEgg(id) : undefined;
    if (egg) void loadMoods(this.game, egg);
    const s = this.layout.s;
    const label = this.add.text(0, 0, t(LINES.crowd), { fontFamily: FONT, fontSize: '32px', color: '#ffffff', stroke: '#d92323', strokeThickness: 10 }).setOrigin(0.5).setDepth(7500).setResolution(this.density);
    const crash = id === 'cekcok-matic';
    // [tekstur, geser x, geser z, ikut lompat-lompat]
    const cast: [string, number, number, boolean][] = crash
      ? [['crowd:0', -1.5, -0.25, true], ['crowd:3', 1.55, -0.22, true], ['crash:0', 0, 0, false], ['crash:1', -0.85, 0.12, false], ['crash:2', 0.85, 0.12, false]]
      : [['crowd:1', -1.2, -0.2, true], ['crowd:0', -0.4, 0, true], ['crowd:3', 0.45, -0.15, true], ['crowd:2', 1.3, 0.05, true]];
    this.crowd = {
      // Yang cekcok saling berhadapan: yang di kanan dibalik menghadap kiri.
      people: cast.map(([key, dx]) => this.stage.sprite(key, 0.005 * s).setFlip(key.startsWith('crash:') && dx > 0)),
      spots: cast.map(([, dx, dz, hops]) => [dx * s, dz, hops ? 1 : 0] as [number, number, number]),
      glow: this.stage.sprite('star', 0.0045 * s), label, t: 0,
    };
    // Bunyi supaya pemain sadar ada keributan: "brak", lalu orang-orang ramai.
    this.sfx.egg();
    this.sfx.brak();
    this.sfx.crowd();
    if (!crash) return;
    // Senggolan: bunyi, debu, dan tulisan besar.
    const at = this.crowdAt();
    this.sfx.screech();
    const [x, z] = this.crowdSpot();
    this.puff(x, 0.3, z, 160, 0.6, 0.8);
    this.floatText(at.x, at.y - 80, 'BRAKK!', '#ffcf33', 56);
    this.stage.shake(0.03, 0.25);
  }
  private syncCrowd(dt = 0): void {
    if (!this.crowd) return;
    const [x, z] = this.crowdSpot();
    const c = this.crowd;
    c.t += dt;
    // Penonton berdatangan dari samping selama sedetik pertama.
    const come = this.calm ? 1 : Math.min(1, c.t);
    const hop = (i: number): number => (this.calm ? 0 : Math.abs(Math.sin(this.clock * 9 + i * 1.3)) * 0.12);
    c.people.forEach((p, i) => {
      const [dx, dz, hops] = c.spots[i]!;
      const from = hops ? Math.sign(dx || 1) * 3 * (1 - come) : 0;
      p.setPosition(x + dx + from, hops ? hop(i) : 0, z + dz);
    });
    c.glow.setPosition(x, 0, z - 0.3).setAlpha(this.calm ? 0.9 : 0.65 + Math.sin(this.clock * 8) * 0.3);
    const at = this.stage.toScreen(x, 1.6 * this.layout.s, z);
    // Hitung mundur: pemain tahu masih berapa lama keributannya bisa dilihat.
    const left = Math.ceil(this.session.egg?.left ?? 0);
    c.label.setText(left > 0 ? `${LINES.crowd} ${left}` : LINES.crowd);
    c.label.setPosition(Math.max(at.x, c.label.width / 2 + 10), at.y);
  }
  private dropCrowd(murmur = 0): void {
    this.sfx.crowdTo(murmur);
    this.crowd?.people.forEach((p) => p.destroy());
    this.crowd?.glow.destroy();
    this.crowd?.label.destroy();
    this.crowd = null;
  }

  // ---------- efek ----------

  private fade(bb: Billboard, life: number, grow: number, rise: number, alpha: number): void {
    this.fades.push({ bb, life, full: life, grow, size: 1, rise, alpha });
  }
  private puff(x: number, y: number, z: number, size: number, life: number, alpha: number, tint = 0xffffff): void {
    if (this.fades.length > 90) return;
    this.fade(this.stage.sprite('puff', size / 80).setOrigin(0.5, 0.5).setPosition(x, y, z).setTint(tint), life, 1.6, 0.5, alpha);
  }
  /** Kepulan debu komik yang menyebar dari titik benturan. */
  /** Anomali trotoar muncul tiba-tiba di balik kepulan asap. */
  private poof(v: Vehicle, view: View): void {
    const s = this.layout.s;
    const x = this.stage.x(v.x);
    const z = this.stage.z(v.y);
    view.pop = this.calm ? 0 : 0.35;
    this.sfx.whoosh();
    this.cloud(x, 0.3 * s, z + 0.05, 7, s * 0.45);
    if (!this.calm && this.textures.exists('fx:pof')) {
      this.fade(this.stage.sprite('fx:pof', 0.0026 * s).setPosition(x, 0.15 * s, z + 0.1), 0.5, 0.35, 0.25, 1);
    }
  }
  /** Muncul membesar, diam, lalu berkedip makin cepat dan memudar sebelum hilang. */
  private spotLook(spot: NonNullable<Vehicle['spot']>, view: View, dt: number): void {
    const { blink, fade } = CONFIG.spot;
    if (view.pop > 0) {
      view.pop = Math.max(0, view.pop - dt);
      const t = 1 - view.pop / 0.35;
      const k = t < 0.6 ? 0.2 + (t / 0.6) * 1.0 : 1.2 - ((t - 0.6) / 0.4) * 0.2;
      view.bb.setScale(k, k, 1);
    }
    let alpha = 1;
    if (spot.wait < fade) alpha = Math.max(0, spot.wait / fade);
    else if (spot.wait < blink && !this.calm) alpha = Math.floor(spot.wait * (spot.wait < 1 ? 14 : 7)) % 2 ? 1 : 0.25;
    else if (spot.wait < blink) alpha = 0.6;
    view.bb.setAlpha(alpha);
    view.shade.setAlpha(0.4 * alpha);
  }
  private cloud(x: number, y: number, z: number, n: number, k: number): void {
    if (this.calm) return;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const r = (0.45 + Math.random() * 0.5) * k;
      this.fade(this.stage.sprite('fx:cloud', (0.004 + Math.random() * 0.003) * k).setPosition(x + Math.cos(a) * r, y, z + Math.sin(a) * r * 0.6), 0.45 + Math.random() * 0.2, 0.9, 1, 1);
    }
  }
  private updateFades(dt: number): void {
    if (dt <= 0) return;
    for (const f of this.fades) {
      f.life -= dt;
      const t = 1 - Math.max(0, f.life) / f.full;
      f.bb.y += f.rise * dt;
      f.bb.setScale(f.size + f.grow * t, f.size + f.grow * t, 1).setAlpha(f.alpha * (1 - t));
      if (f.life <= 0) f.bb.destroy();
    }
    this.fades = this.fades.filter((f) => f.life > 0);
  }

  private spark(x: number, y: number, color: number, k: number): void {
    const b = this.add.image(x, y, 'fx:spark').setDepth(6500).setTint(color).setScale(0.35 * k).setAngle(Math.random() * 90);
    const r = this.add.image(x, y, 'fx:ring').setDepth(6499).setTint(color).setScale(0.1 * k);
    this.tweens.add({ targets: b, scale: 1.15 * k, alpha: 0, duration: 280, ease: 'Quart.Out', onComplete: () => b.destroy() });
    this.tweens.add({ targets: r, scale: 1.3 * k, alpha: 0, duration: 340, ease: 'Quart.Out', onComplete: () => r.destroy() });
  }

  private text(x: number, y: number, text: string, color: string, size: number, stroke = 8): Phaser.GameObjects.Text {
    return this.add.text(x, y, t(text), { fontFamily: FONT, fontSize: `${Math.round(size)}px`, color, stroke: '#2a2233', strokeThickness: stroke }).setOrigin(0.5).setDepth(8000).setResolution(this.density);
  }
  private floatText(x: number, y: number, text: string, color: string, size: number): void {
    const t = this.text(x, Math.max(120, y), text, color, size);
    const half = t.width / 2 + 8;
    t.x = Phaser.Math.Clamp(x, half, this.layout.w - half);
    if (!this.calm) {
      t.setScale(1.7).setAngle((Math.random() - 0.5) * 14);
      this.tweens.add({ targets: t, scale: 1, duration: 130, ease: 'Back.Out' });
    }
    this.tweens.add({ targets: t, y: t.y - 46, alpha: 0, delay: 420, duration: 520, ease: 'Cubic.In', onComplete: () => t.destroy() });
  }
  // ---------- bersih-bersih ----------

  private dropView(id: number): void {
    const v = this.views.get(id);
    v?.bb.destroy();
    v?.shade.destroy();
    v?.lamp?.destroy();
    this.views.delete(id);
  }
  /** Melepas semua benda 3D yang bergerak. Yang masih ada di Session dibuat ulang di bingkai berikutnya. */
  private dropAll(): void {
    for (const id of [...this.views.keys()]) this.dropView(id);
    this.bubbles.clear();
    for (const x of [...this.flying, ...this.fades, ...this.walkers, ...this.strollers]) x.bb.destroy();
    this.flying = [];
    this.fades = [];
    this.walkers = [];
    this.strollers = [];
    this.hangout.clear();
    if (this.emak) {
      this.emak.bb.destroy();
      this.emak.shade.destroy();
      this.emak.friends.forEach((b) => b.destroy());
    }
    this.emak = null;
    this.endUlti();
    this.dropCrowd();
  }
  private clear(): void {
    this.training = null;
    this.dropAll();
    this.director.reset();
    this.sfx.sirenOff();
  }

  private applyLayout(): void {
    this.layout = makeLayout(innerWidth, innerHeight);
    const l = this.layout;
    this.density = Phaser.Math.Clamp((Math.min(innerWidth, innerHeight) * devicePixelRatio) / 720, 1, 2);
    this.scale.setGameSize(Math.round(l.w * this.density), Math.round(l.h * this.density));
    this.cameras.main.setOrigin(0).setZoom(this.density);
    this.stage.build(l, this.density);
    this.weather.layout(l);
    this.hero = new Hero(this.stage, l.s, this.calm, this.map.heroAt === 'side');
    this.rail = this.map.train ? new RailCrossing(this.stage, l, this.map.train, this.calm) : null;
    this.hero.setVisible(this.playing);
  }

  /** Latar datar untuk adegan egg. */
  private paintBackdrop(): void {
    const l = this.layout;
    const k = this.density;
    if (this.textures.exists('bg')) this.textures.remove('bg');
    const tex = this.textures.createCanvas('bg', Math.round(l.w * k), Math.round(l.h * k))!;
    tex.getContext().scale(k, k);
    this.map.drawBackdrop(tex.getContext(), l);
    tex.refresh();
  }
}
