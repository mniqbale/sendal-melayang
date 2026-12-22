import type { Light } from '../mechanics/trafficLight';
import { CONFIG } from './config';
import type { Layout } from './layout';
import { PLAIN, type Kit } from '../gear/types';
import type { Ulti } from '../gear/ultis';
import { Run } from './run';
import { Traffic, type Vehicle } from './traffic';
import { Goals } from './missions';
import type { Decoy, GameMap, Level, Mission, Violation } from './types';

export interface SessionEvents {
  hit?: (v: Vehicle, points: number) => void;
  /** lost: null kalau dimaafkan. */
  wrong?: (v: Vehicle, lost: number | null) => void;
  /** Pelanggar di dekat sasaran yang ikut kena. */
  splash?: (v: Vehicle, points: number) => void;
  /** Minggir sendiri karena takut. */
  scared?: (v: Vehicle) => void;
  goldAppears?: (v: Vehicle) => void;
  goldGone?: () => void;
  /** Kabar soal perlengkapan di awal level. */
  geared?: (note: string) => void;
  bounced?: (v: Vehicle) => void;
  /** Ketua rombongan masih dijaga anak buahnya. */
  guarded?: (v: Vehicle) => void;
  gangStart?: () => void;
  missed?: () => void;
  escaped?: (v: Vehicle) => void;
  swept?: (v: Vehicle, points: number) => void;
  ultiDone?: (kind: Ulti) => void;
  convoyStart?: () => void;
  convoyDown?: (cars: Vehicle[], points: number) => void;
  convoyEscaped?: () => void;
  bossStart?: (v: Vehicle) => void;
  /** Lagi ngoceh (lengah). calls: sambil memanggil anak buah. */
  bossTalks?: (v: Vehicle, calls: boolean) => void;
  bossHit?: (v: Vehicle, damage: number, points: number, how: BossBlow) => void;
  bossDown?: (v: Vehicle, points: number) => void;
  bossLeaving?: (v: Vehicle) => void;
  bossEscaped?: (v: Vehicle) => void;
  /** Satu misi tercapai, atau batasnya terlewat. */
  mission?: (m: Mission, done: boolean) => void;
  siren?: (d: Decoy) => void;
  /** Kereta ngerem; kendaraan yang di atas rel ngacir. */
  trainHalted?: (onTrack: Vehicle[]) => void;
  removed?: (v: Vehicle) => void;
  light?: (l: Light) => void;
  /** Meteran ulti (bantuan emak-emak) baru saja penuh. */
  ultiReady?: () => void;
  jurusReady?: () => void;
  /** Emak-emak dan jurus kombo dipakai berdekatan. */
  extra?: () => void;
  /** Mode Murka mulai dan selesai. */
  murka?: () => void;
  murkaEnd?: () => void;
  /** Jamu dari warung menyelamatkan kota. */
  jamu?: () => void;
  eggAppears?: (id: string) => void;
  eggGone?: () => void;
  levelDone?: (next: Level, report: LevelReport) => void;
  over?: () => void;
}

export type BossBlow = 'slap' | 'emak' | 'ulti';
/** Hasil satu level untuk kartu di antara dua level. */
export interface LevelReport { level: Level; stars: number; missions: { text: string; done: boolean }[]; coins: number }

/** Satu permainan dari level 1 sampai kota kacau. Semua aturan ada di sini, tanpa tampilan. */
export class Session {
  readonly run = new Run();
  readonly traffic: Traffic;
  level: Level;
  timeLeft: number;
  convoy: 'none' | 'waiting' | 'passing' | 'done' = 'none';
  /** Posisi emak-emak yang sedang lewat; t berjalan dari 0 sampai 1. */
  emak: { t: number; x: number; y: number } | null = null;
  /** Detik sampai sandal bisa dipakai lagi. */
  cooldown = 0;
  /** Egg yang sedang bisa diklik. */
  egg: { id: string; left: number } | null = null;
  /** Sisa detik kereta tertahan. */
  trainHalt = 0;
  /** Ulti rahasia yang sedang tampil. Selama itu lalu lintas berhenti menonton. */
  ulti: { kind: Ulti; t: number; x: number } | null = null;
  /** Ulti dari kombo yang dipakai, kalau ada. */
  secret: Ulti | undefined;
  /** Detik berjalan, dan kapan emak-emak serta jurus terakhir dipakai (untuk Kemarahan Ekstra). */
  private clock = 0;
  private lastEmak = -99;
  private lastJurus = -99;
  /** Sisa detik lalu lintas melambat. */
  slowLeft = 0;
  /** Bosnya di level ini: belum datang, sedang di jalan, tumbang, atau kabur. */
  boss: 'none' | 'waiting' | 'here' | 'down' | 'gone' = 'none';
  goals!: Goals;
  /** Orang tertib terakhir yang kena tampol. */
  lastWrong: string | null = null;
  /** Bos terakhir yang tumbang. */
  lastBoss: Violation | null = null;
  /** Yang sudah kena serudukan emak atau ulti yang sedang lewat. */
  private bossStruck = new Set<BossBlow>();
  private trackChecked = false;
  /** Kejadian viral yang sudah pernah diikuti, dan level berturut-turut tanpa kejadian. Diisi dari simpanan pemain. */
  eggLog: { seen: readonly string[] | null; dry: number } = { seen: null, dry: 0 };
  /** Jalan latihan: waktu tidak berjalan dan tidak bisa kalah (lihat Training). */
  practice = false;
  private eggAt = -1;
  /** false: gambar kejadian viral belum selesai dimuat, jadi kerumunannya ditunda. */
  eggsReady: () => boolean = () => true;
  private sirenAt = -1;
  private gangAt = -1;
  private goldAt = -1;
  /** Yang sudah dicek: takut atau tidak. */
  private readonly met = new Set<number>();
  private done = false;

  constructor(
    private readonly map: GameMap,
    layout: Layout,
    private readonly on: SessionEvents = {},
    private readonly rnd: () => number = Math.random,
    private readonly gear: (rnd: () => number) => Kit = () => ({ perks: PLAIN }),
  ) {
    this.traffic = new Traffic(map, layout, {
      escaped: (v) => {
        if (v.gold) return this.on.goldGone?.();
        if (!this.practice) this.run.violatorEscaped(v.violation?.escapeChaos);
        this.on.escaped?.(v);
      },
      removed: (v) => this.on.removed?.(v),
      light: (l) => {
        this.trackChecked = false;
        this.on.light?.(l);
      },
      convoyGone: () => {
        if (this.convoy !== 'passing') return;
        this.convoy = 'done';
        this.run.addChaos(CONFIG.chaos.convoyEscaped, 'convoy');
        this.on.convoyEscaped?.();
      },
      bossTalks: (v, calls) => this.on.bossTalks?.(v, calls),
      bossGone: (v) => {
        this.boss = 'gone';
        this.run.addChaos(CONFIG.boss.escaped, 'boss');
        this.on.bossEscaped?.(v);
      },
    }, rnd);
    this.level = map.level(1);
    this.timeLeft = this.level.seconds;
    this.begin(this.level);
  }

  /** Memulai level berikutnya. Dipanggil setelah pemain siap. */
  begin(level: Level): void {
    this.level = level;
    this.traffic.level = level;
    this.timeLeft = level.seconds;
    this.done = false;
    const { perks, note, ulti } = this.gear(this.rnd);
    this.secret = ulti;
    this.run.jurusOn = !!ulti;
    this.run.beginLevel(perks);
    this.goals = new Goals(level, this.run);
    this.boss = level.boss ? 'waiting' : 'none';
    if (note) this.on.geared?.(note);
    this.goldAt = this.rnd() < CONFIG.gold.chance + perks.gold ? level.seconds * (0.25 + this.rnd() * 0.5) : -1;
    this.convoy = level.convoy ? 'waiting' : 'none';
    this.gangAt = level.gang ? level.seconds * CONFIG.gang.atTimeLeft : -1;
    this.sirenAt = level.siren ? level.seconds * (0.35 + this.rnd() * 0.3) : -1;
    // Egg tidak muncul di level konvoi, biar perhatian pemain nggak pecah.
    const lucky = this.map.eggs.length > 0 && !level.convoy && !level.boss && this.rnd() < this.eggChance;
    this.eggAt = lucky ? level.seconds * (0.4 + this.rnd() * 0.35) : -1;
  }

  /** Mengosongkan jalan untuk latihan. */
  startPractice(): void {
    this.practice = this.traffic.quiet = true;
    this.eggAt = this.goldAt = -1;
    if (this.traffic.light) this.traffic.light.paused = true;
  }

  update(dt: number): void {
    if (this.done) return;
    if (this.practice) this.run.chaos = Math.min(this.run.chaos, 60);
    this.clock += dt;
    if (this.ulti) {
      // Emak-emak tetap jalan selama jurus tampil: dua-duanya bisa barengan.
      this.updateEmak(dt);
      return this.updateUlti(dt);
    }
    this.cooldown = Math.max(0, this.cooldown - dt);
    if (this.run.cool(dt)) this.on.murkaEnd?.();
    if (!this.practice) this.timeLeft = Math.max(0, this.timeLeft - dt);
    this.updateTrain(dt);
    if (this.convoy === 'waiting' && this.timeLeft <= CONFIG.convoy.atSecondsLeft && this.roadClear()) {
      this.convoy = 'passing';
      this.traffic.spawnConvoy();
      this.on.convoyStart?.();
    }
    if (this.boss === 'waiting' && this.timeLeft <= CONFIG.boss.enterAt && this.roadClear()) {
      this.boss = 'here';
      const chief = this.traffic.spawnBoss(this.level.boss!, this.level.tier);
      this.on.bossStart?.(chief);
    }
    if (this.boss === 'here' && this.timeLeft <= 0 && this.traffic.boss?.boss?.mode !== 'leave') {
      const v = this.traffic.boss;
      this.traffic.bossLeaves();
      if (v) this.on.bossLeaving?.(v);
    }
    if (this.level.gang && this.gangAt >= 0 && this.timeLeft <= this.gangAt && this.roadClear()) {
      this.gangAt = -1;
      this.traffic.spawnGang(this.level.gang);
      this.on.gangStart?.();
    }
    if (this.level.siren && this.sirenAt >= 0 && this.timeLeft <= this.sirenAt && this.roadClear()) {
      this.sirenAt = -1;
      this.traffic.spawnSiren(this.level.siren);
      this.on.siren?.(this.level.siren);
    }
    if (this.eggAt >= 0 && this.timeLeft <= this.eggAt && this.eggsReady()) this.showEgg();
    if (this.egg && (this.egg.left -= dt) <= 0) {
      this.egg = null;
      this.on.eggGone?.();
    }
    if (this.goldAt >= 0 && this.timeLeft <= this.goldAt) {
      this.goldAt = -1;
      this.traffic.goldNext = true;
    }
    this.slowLeft = Math.max(0, this.slowLeft - dt);
    this.traffic.update(this.slowLeft > 0 ? dt * 0.5 : dt);
    this.greet();
    for (const v of this.traffic.vehicles.values()) if (v.violation?.drip && this.traffic.isViolating(v) && (v.stopAt !== null || (v.violation.loud && this.traffic.onScreen(v)))) this.run.addChaos(v.violation.drip * dt, 'drip');
    const chief = this.traffic.boss;
    if (chief && this.traffic.onScreen(chief)) this.run.addChaos(CONFIG.boss.drip * dt, 'boss');
    this.updateEmak(dt);
    if (!this.practice) for (const [m, done] of this.goals.news(this.run)) this.on.mission?.(m, done);
    if (this.run.jamuDrunk) {
      this.run.jamuDrunk = false;
      this.on.jamu?.();
    }
    if (this.run.over) {
      this.done = true;
      this.on.over?.();
    } else if (this.timeLeft <= 0 && !this.emak && this.convoy !== 'passing' && this.convoy !== 'waiting' && this.boss !== 'here' && this.boss !== 'waiting') {
      this.done = true;
      // Misi dihitung sebelum bonus selesai level menurunkan Kota Kacau.
      const missions = this.goals.finish(this.run);
      const stars = missions.filter((m) => m.done).length;
      const coins = Math.round(stars * CONFIG.star.coins * this.run.perks.coins);
      this.run.earn(stars * CONFIG.star.coins);
      this.run.score += CONFIG.score.levelClear * this.level.number;
      this.run.addChaos(-CONFIG.chaos.levelClear - this.run.perks.levelCalm);
      this.run.earn(CONFIG.coins.levelClear + this.level.number);
      this.on.levelDone?.(this.map.level(this.level.number + 1), { level: this.level, stars: stars + 1, missions, coins });
    }
  }

  /** Untuk mode uji: Mode Murka langsung mulai. */
  forceMurka(): void {
    this.run.murka = this.run.murkaSeconds;
    this.run.murkas++;
    this.run.rage = CONFIG.rage.max;
    this.slowLeft = Math.max(this.slowLeft, CONFIG.murka.seconds);
    this.on.murka?.();
  }

  /** Mengayun sandal. False kalau sandalnya belum siap. */
  slap(v: Vehicle | null): boolean {
    if (this.done || this.ulti || this.cooldown > 0) return false;
    const { perks } = this.run;
    const angry = this.run.murka > 0 ? CONFIG.murka.cooldown : 1;
    this.cooldown = (v ? CONFIG.cooldown.hit * perks.cooldown : CONFIG.cooldown.miss * perks.miss) * angry;
    if (!v) this.on.missed?.();
    else if (v.convoy) this.on.bounced?.(v);
    else if (v.boss) {
      const angryHit = this.run.murka > 0;
      this.cooldown = CONFIG.boss.cooldown * (angryHit ? 0.6 : 1) * Math.min(1, perks.cooldown);
      this.hurtBoss(v, (v.boss.mode === 'talk' ? CONFIG.boss.weak : 1) * (angryHit ? CONFIG.boss.murka : 1) * perks.bossHit, 'slap');
    }
    else if (this.traffic.isGuarded(v)) this.on.guarded?.(v);
    else if (this.traffic.isViolating(v)) {
      const before = this.run.ultiReady;
      const jurusBefore = this.run.jurusReady;
      const points = this.run.hit(v.violation as Violation, v.gold);
      this.traffic.remove(v);
      this.on.hit?.(v, points);
      this.splash(v, perks.reach + (this.run.murka > 0 ? CONFIG.murka.splash : 0));
      if (this.run.murkaStarted) {
        this.run.murkaStarted = false;
        this.slowLeft = Math.max(this.slowLeft, CONFIG.murka.seconds);
        this.on.murka?.();
      }
      if (!before && this.run.ultiReady) this.on.ultiReady?.();
      if (!jurusBefore && this.run.jurusReady) this.on.jurusReady?.();
    } else {
      const lost = this.run.hitInnocent(v.decoy?.chaos);
      if (lost !== null) this.lastWrong = v.decoy?.name ?? 'Pengendara biasa';
      this.on.wrong?.(v, lost);
    }
    return true;
  }

  private hurtBoss(v: Vehicle, damage: number, how: BossBlow): void {
    const b = v.boss!;
    // Yang sudah kabur tetap bisa ditampol sampai hilang dari layar.
    const real = Math.min(b.hp, damage);
    b.hp -= real;
    const points = this.run.hitBoss(real);
    if (b.hp > 0) return this.on.bossHit?.(v, real, points, how);
    this.boss = 'down';
    this.lastBoss = v.violation;
    this.traffic.dismissSquad();
    this.traffic.remove(v);
    const bonus = this.run.bossDown(v.violation!, this.level.tier);
    // Menang cepat: tidak perlu menunggu waktunya habis.
    this.timeLeft = Math.min(this.timeLeft, 3);
    this.on.bossDown?.(v, bonus);
  }

  /** Yang paling dekat dulu. Anak-anak dan ketua yang masih dikawal tidak ikut kena. */
  private splash(from: Vehicle, count: number): void {
    const far = CONFIG.reach * this.traffic.layout.s;
    const gap = (v: Vehicle): number => Math.hypot(v.x - from.x, v.y - from.y);
    const near = [...this.traffic.vehicles.values()]
      .filter((v) => !v.boss && this.traffic.isViolating(v) && !this.traffic.isGuarded(v) && v.violation?.punishment !== 'escort' && gap(v) < far)
      .sort((a, b) => gap(a) - gap(b));
    for (const v of near.slice(0, count)) {
      const points = this.run.hit(v.violation as Violation, v.gold);
      this.traffic.remove(v);
      this.on.splash?.(v, points);
    }
  }

  /** Pertama kali pelanggar kelihatan: yang emas diumumkan, dan yang penakut minggir sendiri. */
  private greet(): void {
    for (const v of this.traffic.vehicles.values()) {
      if (this.met.has(v.id) || !this.traffic.isViolating(v) || !this.traffic.onScreen(v)) continue;
      this.met.add(v.id);
      if (v.gold) this.on.goldAppears?.(v);
      else if (this.run.perks.scare && !v.violation?.gang && !v.boss && this.rnd() < this.run.perks.scare) {
        this.traffic.remove(v);
        this.on.scared?.(v);
      }
    }
  }

  /** Panggil emak-emak (meteran emosi). Boleh selagi jurus kombo tampil. */
  callEmak(): boolean {
    if (this.done || this.emak || !this.run.callEmak()) return false;
    const l = this.traffic.layout;
    this.emak = { t: 0, x: -l.margin - 120, y: (l.roadTop + l.roadBottom) / 2 };
    this.bossStruck.delete('emak');
    this.lastEmak = this.clock;
    this.checkExtra(this.lastJurus);
    return true;
  }

  /** Pakai jurus kombo (meteran jurus). Boleh selagi emak-emak lewat. */
  callJurus(): boolean {
    if (this.done || this.ulti || !this.secret || !this.run.callJurus(this.secret)) return false;
    const l = this.traffic.layout;
    this.ulti = { kind: this.secret, t: 0, x: -l.margin - 200 };
    this.bossStruck.delete('ulti');
    this.lastJurus = this.clock;
    this.checkExtra(this.lastEmak);
    return true;
  }

  /** Yang satunya dipakai belum lama ini: Kemarahan Ekstra. */
  private checkExtra(other: number): void {
    if (this.clock - other > CONFIG.extra.window) return;
    this.lastEmak = this.lastJurus = -99;
    this.run.extra();
    this.slowLeft = Math.max(this.slowLeft, CONFIG.extra.murka);
    this.on.extra?.();
  }

  private get freshEggs(): string[] { const { seen } = this.eggLog; return seen ? this.map.eggs.filter((id) => !seen.includes(id)) : []; }
  /** Langka, tapi pemain yang belum lengkap koleksinya makin lama makin beruntung. */
  private get eggChance(): number {
    const { chance, luck, most } = CONFIG.egg;
    return this.freshEggs.length ? Math.min(most, chance + this.eggLog.dry * luck) : chance;
  }
  /** Yang belum pernah dilihat didahulukan. */
  private pickEgg(): string | undefined {
    const list = this.freshEggs.length ? this.freshEggs : this.map.eggs;
    return list[Math.floor(this.rnd() * list.length)];
  }

  showEgg(id: string | undefined = this.pickEgg()): void {
    this.eggAt = -1;
    if (!id || this.egg) return;
    this.egg = { id, left: CONFIG.egg.pingSeconds };
    this.on.eggAppears?.(id);
  }
  openEgg(): string | null {
    const id = this.egg?.id ?? null;
    this.egg = null;
    return id;
  }

  /** Tengah jalan kosong. Di perlintasan rel, konvoi dan ambulans cuma lewat selagi palangnya terbuka. */
  private roadClear(): boolean {
    // Yang lewat di tengah jalan cuma satu rombongan sekali waktu.
    if ([...this.traffic.vehicles.values()].some((v) => v.lane < 0)) return false;
    return !this.map.train || this.traffic.light!.state === 'green';
  }

  private updateTrain(dt: number): void {
    const { train } = this.map;
    const { light } = this.traffic;
    if (!train || !light) return;
    const crossing = [...this.traffic.vehicles.values()].some((v) => v.lane < 0);
    light.paused = crossing || this.trainHalt > 0;
    this.trainHalt = Math.max(0, this.trainHalt - dt);
    if (light.state !== 'red' || light.elapsed < train.checkAt || this.trackChecked) return;
    this.trackChecked = true;
    const stuck = this.traffic.onTrack();
    if (!stuck.length) return;
    this.trainHalt = CONFIG.trainHaltSeconds;
    light.paused = true;
    stuck.forEach((v) => this.traffic.remove(v));
    if (stuck.some((v) => v.violation)) {
      this.run.combo = 0;
      this.run.addChaos(CONFIG.chaos.trainHalted, 'train');
    }
    this.on.trainHalted?.(stuck);
  }

  private updateEmak(dt: number): void {
    const e = this.emak;
    if (!e) return;
    const l = this.traffic.layout;
    const before = e.x;
    e.t += dt / CONFIG.emakSeconds;
    e.x = -l.margin - 120 + (l.w + 2 * l.margin + 280) * e.t;
    // Ngambil jalur kiri dulu, baru banting ke kanan.
    e.y = (l.roadTop + l.roadBottom) / 2 - Math.sin(e.t * Math.PI * 2.5) * (l.roadBottom - l.roadTop) * 0.26;
    const near = [...this.traffic.vehicles.values()].filter((v) => v.x > before - 60 && v.x < e.x + 60);
    if (near.some((v) => v.convoy)) this.defeatConvoy();
    for (const v of near) {
      if (v.boss) {
        this.strikeBoss(v, 'emak', CONFIG.boss.emak);
        continue;
      }
      if (v.convoy || !this.traffic.isViolating(v)) continue;
      const points = v.gold ? this.run.hit(v.violation as Violation, true) : this.run.sweep(v.violation as Violation);
      this.traffic.remove(v);
      this.on.swept?.(v, points);
    }
    if (e.t >= 1) this.emak = null;
  }

  /** Semua pelanggar kena, termasuk konvoi dan ketua yang dikawal. Orang tertib aman. */
  private updateUlti(dt: number): void {
    const u = this.ulti!;
    const { kind } = u;
    const l = this.traffic.layout;
    u.t = Math.min(1, u.t + dt / kind.seconds);
    const go = (u.t - kind.hitAt) / (1 - kind.hitAt);
    if (go >= 0) {
      u.x = kind.mode === 'smash' ? Infinity : -l.margin - 200 + (l.w + 2 * l.margin + 500) * go;
      const hit = [...this.traffic.vehicles.values()].filter((v) => v.x < u.x + 40);
      if (hit.some((v) => v.convoy)) this.defeatConvoy();
      for (const v of hit) {
        if (v.boss) {
          this.strikeBoss(v, 'ulti', CONFIG.boss.ulti);
          continue;
        }
        if (v.convoy || !this.traffic.isViolating(v)) continue;
        const points = v.gold ? this.run.hit(v.violation as Violation, true) : this.run.sweep(v.violation as Violation, kind);
        this.traffic.remove(v);
        this.on.swept?.(v, points);
      }
    }
    if (u.t < 1) return;
    this.ulti = null;
    this.slowLeft = kind.slow;
    this.on.ultiDone?.(kind);
  }

  /** Emak-emak dan ulti mengenai bos sekali saja tiap lewat. */
  private strikeBoss(v: Vehicle, how: BossBlow, damage: number): void {
    if (this.bossStruck.has(how) || !this.traffic.onScreen(v)) return;
    this.bossStruck.add(how);
    this.hurtBoss(v, damage, how);
  }

  private defeatConvoy(): void {
    if (this.convoy !== 'passing') return;
    this.convoy = 'done';
    this.run.convoysBeaten++;
    this.run.score += CONFIG.score.convoy;
    this.run.earn(CONFIG.coins.convoy);
    const cars = [...this.traffic.vehicles.values()].filter((v) => v.convoy);
    cars.forEach((v) => this.traffic.remove(v));
    this.on.convoyDown?.(cars, CONFIG.score.convoy);
  }
}
