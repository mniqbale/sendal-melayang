import { TrafficLight, type Light } from '../mechanics/trafficLight';
import { CONFIG } from './config';
import { hangouts, heroX, stopLine, type Layout } from './layout';
import type { Decoy, GameMap, Kind, Level, Violation } from './types';

/** Panjang dan tinggi kendaraan sebelum dikali skala layout. */
export const SIZE: Readonly<Record<Kind, readonly [number, number]>> = {
  motor: [112, 106], mobil: [184, 92], angkot: [178, 112],
  patwal: [112, 106], pejabat: [204, 104], ambulans: [190, 112], gerobak: [132, 112],
  bak: [200, 106], derek: [336, 84], stut: [214, 106], moge: [136, 106], horeg: [236, 150], sepeda: [112, 112],
  bos: [290, 165],
};

export interface Vehicle {
  readonly id: number;
  readonly kind: Kind;
  readonly variant: number;
  /** Titik tengah. */
  x: number;
  y: number;
  /** -1 untuk yang lewat di tengah jalan (konvoi, ambulans). */
  lane: number;
  dir: 1 | -1;
  v: number;
  cruise: number;
  violation: Violation | null;
  decoy: Decoy | null;
  /** Sudah terlihat melanggar. Begitu true, tetap true walau lampu berganti. */
  caught: boolean;
  /** Harus menunggu lampu. */
  holds: boolean;
  /** Sudah diputuskan mau melanggar lampu merah atau tidak. */
  decided: boolean;
  /** Mau belok kiri, dan sudah keluar dari lajurnya. */
  turning: boolean;
  turned: boolean;
  /** Tidak ikut antrean: nyelip atau zig-zag. */
  free: boolean;
  /** Tempat berhenti menghalangi jalan. */
  stopAt: number | null;
  stopped: number;
  convoy: boolean;
  /** Yang lewat di tengah jalan: geseran dari garis tengah, dalam lebar lajur. */
  offset: number;
  /** Putar balik: 0 baru mulai berputar, 1 sudah lurus lagi. */
  swing: number;
  fromY: number;
  /** Anomali emas. */
  gold: boolean;
  /** Anomali di luar jalan: tinggi di layar, sisa detik tampil, dan lama tampil seluruhnya. */
  spot: { y: number; wait: number; stay: number } | null;
  boss: BossState | null;
}

export interface BossState {
  hp: number;
  max: number;
  /** datang → mondar-mandir → (berhenti ngoceh) → kabur kalau waktunya habis. */
  mode: 'enter' | 'patrol' | 'talk' | 'leave';
  /** Sisa detik sampai mode berikutnya. */
  left: number;
  /** Ocehan ke berapa: yang genap sambil memanggil anak buah. */
  talks: number;
}

/** Titik tengah dan setengah ukuran. */
export interface Box { x: number; y: number; hw: number; hh: number }

export interface TrafficEvents {
  escaped?: (v: Vehicle) => void;
  removed?: (v: Vehicle) => void;
  light?: (l: Light) => void;
  convoyGone?: () => void;
  bossTalks?: (v: Vehicle, calls: boolean) => void;
  bossGone?: (v: Vehicle) => void;
}

const pickWeighted = <T extends { weight: number }>(list: readonly T[], rnd: () => number): T | null => {
  let r = rnd() * list.reduce((a, x) => a + x.weight, 0);
  for (const x of list) if ((r -= x.weight) < 0) return x;
  return list[0] ?? null;
};
const ON_RED: ReadonlySet<string> = new Set(['stopOnZebra', 'turnLeft', 'runRed', 'stopOnTrack']);
/** Berhenti sendiri di tengah jalan; baru dihitung melanggar setelah berhenti. */
const stops = (v: Violation): boolean => v.behavior === 'block' || v.behavior === 'uTurn';
const onRed = (v: Violation): boolean => ON_RED.has(v.behavior);
/** Yang melewati rel harus mulai secepat ini setelah palang tertutup, supaya keburu sebelum kereta. */
const DASH_WINDOW = 1.2;

/** Simulasi lalu lintas. Tidak tahu apa-apa soal Phaser, jadi gampang dites. */
export class Traffic {
  readonly vehicles = new Map<number, Vehicle>();
  readonly light: TrafficLight | null;
  level: Level;
  /** Pelanggar bermotor berikutnya berlapis emas. */
  goldNext = false;
  /** Anomali langka yang sudah terbuka (lihat Violation.unlockedBy), ikut diundi di semua level. */
  bonus: readonly Violation[] = [];
  /** Anak buah bos yang belum datang. */
  private squad = 0;
  /** Jalan latihan: yang lewat cuma yang ditaruh lewat place(). */
  quiet = false;
  private nextId = 1;
  private spawnIn = 0.1;
  private convoyActive = false;

  constructor(
    private readonly map: GameMap,
    public layout: Layout,
    private readonly on: TrafficEvents = {},
    private readonly rnd: () => number = Math.random,
  ) {
    this.light = map.light ? new TrafficLight(map.light) : null;
    this.level = map.level(1);
  }

  update(dt: number): void {
    if (this.light?.update(dt)) this.lightChanged(this.light.state);
    this.spawnIn -= dt;
    if (this.spawnIn <= 0 && !this.quiet) {
      this.trySpawn();
      this.spawnIn = this.squad > 0 ? CONFIG.boss.summonGap : this.level.spawnEvery * (0.7 + this.rnd() * 0.6);
    }
    this.move(dt);
    this.cull();
  }

  /** Menaruh satu kendaraan di tepi layar (jalan latihan). Jalannya pelan, supaya sempat dilihat. */
  place(who: Violation | Decoy, lane: number): void {
    const l = this.layout;
    const violation = 'points' in who ? who : null;
    const decoy = violation ? null : (who as Decoy);
    const kind: Kind = violation ? violation.kind ?? 'motor' : decoy!.kind;
    const dir = (violation?.behavior === 'againstFlow' ? -l.lanes[lane]!.dir : l.lanes[lane]!.dir) as 1 | -1;
    const len = SIZE[kind][0] * l.s;
    const cruise = Math.max(120, l.w * 0.15);
    const v = this.add({ kind, variant: Math.floor(this.rnd() * 12), x: dir === 1 ? -len / 2 : l.w + len / 2, y: 0, lane, dir, v: cruise, cruise, violation, decoy, free: true, caught: violation !== null });
    v.y = this.roadY(v, l);
  }

  len(v: Vehicle): number {
    return SIZE[v.kind][0] * this.layout.s;
  }
  isViolating(v: Vehicle): boolean {
    return v.violation !== null && v.caught;
  }

  onScreen(v: Vehicle): boolean {
    return Math.abs(v.x - this.layout.w / 2) < this.layout.w / 2;
  }
  isGuarded(v: Vehicle): boolean {
    return v.violation?.gang === 'boss' && [...this.vehicles.values()].some((o) => o.violation?.gang === 'member');
  }

  /**
   * Kendaraan di titik ini. Kalau bertumpuk, pelanggar didahulukan biar adil.
   * box memberi kotak kendaraan di layar; tanpa itu dipakai posisi di jalan.
   */
  pick(x: number, y: number, box: (v: Vehicle) => Box = (v) => this.roadBox(v)): Vehicle | null {
    let best: Vehicle | null = null;
    let bestRank = -1;
    for (const v of this.vehicles.values()) {
      const b = box(v);
      if (Math.abs(x - b.x) > b.hw + 8 || Math.abs(y - b.y) > b.hh + 8) continue;
      const rank = (this.isViolating(v) && !this.isGuarded(v) ? (v.boss ? 5e5 : 1e6) : v.convoy ? 1e5 : 0) + v.y;
      if (rank > bestRank) [best, bestRank] = [v, rank];
    }
    return best;
  }
  private roadBox(v: Vehicle): Box {
    return { x: v.x, y: v.y, hw: this.len(v) / 2, hh: (SIZE[v.kind][1] * this.layout.s) / 2 };
  }

  /** Untuk pemain keyboard: kendaraan di lajur ini yang paling dekat ke tengah, pelanggar atau bukan. */
  pickLane(lane: number): Vehicle | null {
    const mid = this.layout.w / 2;
    let best: Vehicle | null = null;
    // Rombongan di tengah jalan bisa dikejar dari dua lajur dalam. Ketuanya belakangan.
    const gang = [...this.vehicles.values()].filter((v) => v.violation?.gang && this.onScreen(v) && (v.offset === 0 || lane === (v.offset < 0 ? 1 : 2)));
    if ((lane === 1 || lane === 2) && gang.length) return gang.find((v) => !this.isGuarded(v)) ?? gang[0]!;
    for (const v of this.vehicles.values()) {
      if (v.lane !== lane || v.turned || v.x < 0 || v.x > this.layout.w) continue;
      if (!best || Math.abs(v.x - mid) < Math.abs(best.x - mid)) best = v;
    }
    // Bos bisa dikejar dari dua lajur dalam, kalau di lajur itu tidak ada pelanggar lain.
    if ((lane === 1 || lane === 2) && !(best && this.isViolating(best))) {
      const boss = this.boss;
      if (boss && this.onScreen(boss)) return boss;
    }
    return best;
  }

  get boss(): Vehicle | null {
    for (const v of this.vehicles.values()) if (v.boss) return v;
    return null;
  }

  /** Bos masuk dari kiri lewat tengah jalan. */
  spawnBoss(violation: Violation, tier: number): Vehicle {
    const l = this.layout;
    const hp = violation.boss!.hp + CONFIG.boss.hpUp * (tier - 1);
    const v = CONFIG.boss.speed * (violation.speed ?? 1) * Math.max(0.8, Math.min(1.3, l.w / 1100));
    this.squad = 0;
    return this.add({
      kind: 'bos', variant: 0, x: -l.margin - (SIZE.bos[0] * l.s) / 2, y: this.middle(l), lane: -1, dir: 1, v, cruise: v, violation, caught: true,
      boss: { hp, max: hp, mode: 'enter', left: 0, talks: 0 },
    });
  }
  /** Waktunya habis: bos tancap gas ke kanan. */
  bossLeaves(): void {
    const v = this.boss;
    if (!v || v.boss!.mode === 'leave') return;
    v.boss!.mode = 'leave';
    v.dir = 1;
    v.cruise = (this.layout.w + 2 * this.layout.margin) / 2.2;
  }
  /** Bos tumbang: anak buahnya yang belum datang batal. */
  dismissSquad(): void { this.squad = 0; }

  private moveBoss(v: Vehicle, dt: number): void {
    const b = v.boss!;
    const { w } = this.layout;
    const traits = v.violation!.boss!;
    const fast = b.mode === 'enter' ? 2 : 1;
    const target = b.mode === 'talk' ? 0 : v.cruise * fast;
    v.v += Math.max(-900 * dt, Math.min(900 * dt, target - v.v));
    v.x += v.v * v.dir * dt;
    if (b.mode === 'leave') return;
    if (b.mode === 'enter') {
      if (v.x < w * 0.3) return;
      b.mode = 'patrol';
      b.left = 1.2;
      return;
    }
    if (b.mode === 'patrol' && ((v.dir === 1 && v.x > w * 0.74) || (v.dir === -1 && v.x < w * 0.26))) {
      v.dir = v.dir === 1 ? -1 : 1;
      v.v = 20;
    }
    if ((b.left -= dt) > 0) return;
    if (b.mode === 'talk') {
      b.mode = 'patrol';
      b.left = traits.every;
      return;
    }
    b.mode = 'talk';
    b.left = traits.talk;
    b.talks++;
    const calls = b.talks % 2 === 0;
    if (calls) this.squad += traits.summon;
    this.on.bossTalks?.(v, calls);
  }

  remove(v: Vehicle): void {
    this.vehicles.delete(v.id);
  }

  spawnConvoy(): void {
    const l = this.layout;
    this.convoyActive = true;
    const kinds: Kind[] = ['patwal', 'pejabat', 'pejabat'];
    const total = kinds.reduce((a, k) => a + SIZE[k][0] * l.s + 26, 0);
    const v = (l.w + 2 * l.margin + total) / CONFIG.convoy.crossSeconds;
    let x = -l.margin;
    kinds.forEach((kind, variant) => {
      const len = SIZE[kind][0] * l.s;
      this.add({ kind, variant, x: x - len / 2, y: this.middle(l), lane: -1, dir: 1, v, cruise: v, convoy: true });
      x -= len + 26;
    });
  }

  /** Berjejer zig-zag di tengah jalan, ketuanya paling belakang. */
  spawnGang({ member, boss, count }: NonNullable<Level['gang']>): void {
    const l = this.layout;
    const gap = SIZE.moge[0] * l.s * 1.02;
    const v = (l.w + 2 * l.margin + gap * (count + 1)) / CONFIG.gang.crossSeconds;
    for (let i = 0; i <= count; i++) {
      const offset = i === count ? 0 : i % 2 ? 0.27 : -0.27;
      const violation = i === count ? boss : member;
      this.add({ kind: 'moge', variant: i, x: -l.margin - gap * (i + 0.5), y: this.middle(l) + offset * l.laneH, lane: -1, dir: 1, v, cruise: v, violation, caught: true, offset });
    }
  }

  spawnSiren(decoy: Decoy): void {
    const l = this.layout;
    const dir = this.rnd() < 0.5 ? 1 : -1;
    const half = (SIZE[decoy.kind][0] * l.s) / 2;
    const v = (l.w + 2 * l.margin) / 5.5;
    this.add({ kind: decoy.kind, variant: 0, x: dir === 1 ? -l.margin - half : l.w + l.margin + half, y: this.middle(l), lane: -1, dir, v, cruise: v, decoy });
  }

  /** Dipanggil saat ukuran layar berubah di tengah permainan. */
  relayout(next: Layout): void {
    const kx = next.w / this.layout.w;
    for (const v of this.vehicles.values()) {
      v.x *= kx;
      if (v.turned) continue;
      if (v.stopAt !== null) v.stopAt *= kx;
      v.swing = 1;
      v.y = this.roadY(v, next);
    }
    this.layout = next;
  }

  private roadY(v: Vehicle, l: Layout): number {
    if (v.spot) return v.spot.y;
    if (v.lane < 0) return this.middle(l) + v.offset * l.laneH;
    if (v.gold) return l.roadTop + l.laneH * ((v.lane < 2 ? 1 : 3) + Math.sin(v.x / 190 + v.id) * 0.4);
    const between = l.roadTop + l.laneH * (v.lane < 2 ? 1 : 3);
    switch (v.violation?.behavior) {
      // Pelawan arah nyelip di pinggir lajur, jadi nggak adu banteng.
      case 'againstFlow': return l.lanes[v.lane]!.y + l.laneH * 0.3;
      case 'laneSplit': return between + l.laneH * 0.06;
      case 'weave': return between + Math.sin(v.x / 150 + v.id) * l.laneH * 0.52;
      default: return l.lanes[v.lane]!.y;
    }
  }

  private middle(l: Layout): number {
    return (l.roadTop + l.roadBottom) / 2;
  }

  private add(p: Pick<Vehicle, 'kind' | 'variant' | 'x' | 'y' | 'lane' | 'dir' | 'v' | 'cruise'> & Partial<Vehicle>): Vehicle {
    const v: Vehicle = {
      violation: null, decoy: null, caught: false, holds: false, decided: false,
      turning: false, turned: false, free: false, stopAt: null, stopped: 0, convoy: false, offset: 0, swing: 1, fromY: 0, gold: false, spot: null, boss: null, ...p, id: this.nextId++,
    };
    this.vehicles.set(v.id, v);
    return v;
  }

  private lightChanged(light: Light): void {
    for (const v of this.vehicles.values()) {
      if (light === 'red') break;
      // Saat kuning, yang sudah mepet garis boleh lanjut. Jadi nggak ada pelanggar "kejebak".
      const obeys = v.lane >= 0 && !v.free && v.violation?.behavior !== 'againstFlow';
      v.holds = light === 'yellow' && obeys && this.distToLine(v) > 60;
      v.decided = false;
    }
    this.on.light?.(light);
  }

  private front(v: Vehicle): number {
    return v.x + (v.dir * this.len(v)) / 2;
  }
  private distToLine(v: Vehicle): number {
    return (stopLine(this.layout, v.dir) - this.front(v)) * v.dir;
  }
  /** Hanya lajur paling pinggir yang bisa belok kiri. */
  private isOuter(lane: number): boolean {
    return lane === 0 || lane === 3;
  }

  /** Muncul tiba-tiba (pof!) di trotoar, diam di tempat, lalu berkedip dan hilang. */
  private spawnSpot(violation: Violation): void {
    const l = this.layout;
    const kind = this.kindOf(violation);
    const len = SIZE[kind][0] * l.s;
    const stay = violation.stopSeconds ?? CONFIG.spot.stay;
    // Trotoar Pak Soleh sering sempit. Kalau di sana tidak ada tempat kosong, pindah ke seberang.
    const nearX = violation.place === 'trotoar' ? this.spotX(true, len) : null;
    const x = nearX ?? this.spotX(false, len);
    if (x === null) return;
    const y = nearX === null ? l.roadTop - l.laneH * 0.45 : l.roadBottom + l.laneH * 0.5;
    this.add({
      kind, variant: Math.floor(this.rnd() * 12), x, y, lane: -1, dir: this.rnd() < 0.5 ? 1 : -1,
      v: 0, cruise: 0, violation, caught: true, free: true, spot: { y, wait: stay, stay },
    });
  }
  /**
   * Tempat kosong di trotoar untuk anomali selebar len. Tidak pernah di atas rel, tidak tertutup
   * Pak Soleh, tombol pojok, pos jaga, warga yang nongkrong, atau anomali lain. null: tidak ada tempat.
   */
  private spotX(near: boolean, len: number): number | null {
    const l = this.layout;
    // Di HP yang direbahkan, tombolnya memenuhi trotoar dekat.
    if (near && l.tight) return null;
    // Perspektif: trotoar dekat melebar keluar layar, trotoar jauh menyempit.
    const edge = l.w * (near ? (l.w >= 760 ? 0.29 : 0.09) : -0.02) + len / 2;
    const taken: [number, number, number][] = near ? [] : hangouts(l).map((x) => [x, 110 * l.s, 110 * l.s]);
    if (near) { const x = heroX(l, this.map.heroAt === 'side'); taken.push([x, 112 * l.s, 112 * l.s]); }
    // Kiri rel: pos jaga dan penjaganya. Kanan rel: rambu silang dan penonton kereta.
    if (this.map.train) taken.push([(l.crossL + l.crossR) / 2, (l.crossR - l.crossL) / 2 + (near ? 95 * l.s : l.w > 760 ? 205 : 140), (l.crossR - l.crossL) / 2 + (near ? 95 * l.s : 215)]);
    for (const v of this.vehicles.values()) if (v.spot && v.y > l.roadBottom === near) taken.push([v.x, this.len(v) / 2 + 20, this.len(v) / 2 + 20]);
    let free: [number, number][] = [[edge, l.w - edge]];
    for (const [at, left, right] of taken) {
      const [a, b] = [at - left - len / 2, at + right + len / 2];
      free = free.flatMap(([p, q]): [number, number][] => (b <= p || a >= q ? [[p, q]] : [[p, a], [b, q]])).filter(([p, q]) => q > p);
    }
    let r = this.rnd() * free.reduce((sum, [p, q]) => sum + q - p, 0);
    for (const [p, q] of free) { if (r <= q - p) return p + r; r -= q - p; }
    return null;
  }
  private moveSpot(v: Vehicle, dt: number): void {
    v.spot!.wait -= dt;
  }

  /** Rupa anomali dibuat acak: kira-kira sepertiganya muncul sebagai kendaraan lain. */
  private kindOf(v: Violation): Kind {
    const base = v.kind ?? 'motor';
    if (!v.kinds?.length || this.rnd() >= 0.35) return base;
    return v.kinds[Math.floor(this.rnd() * v.kinds.length)] ?? base;
  }

  private trySpawn(): void {
    const l = this.layout;
    const level = this.level;
    const all = [...this.vehicles.values()];
    const blockers = all.filter((v) => v.stopAt !== null);
    const pool = this.bonus.length ? [...level.violations, ...this.bonus] : level.violations;
    const open = pool.filter((v) => !onRed(v) && (!stops(v) || blockers.length < 2) && !(v.loud && all.some((o) => o.violation?.loud)));
    // Yang jalan pelan dibatasi, biar lalu lintasnya tetap mengalir.
    const slow = all.filter((v) => ((v.violation ?? v.decoy)?.speed ?? 1) < 0.8).length;
    const tidy = slow < CONFIG.traffic.maxSlow ? level.decoys : level.decoys.filter((d) => (d.speed ?? 1) >= 0.8);
    // Emas selalu motor yang bisa nyelip, jadi dia benar-benar kabur kalau tidak cepat ditampol.
    const shiny = level.violations.filter((v) => !v.kind && !v.kinds && (v.behavior === 'straight' || v.behavior === 'laneSplit') && v.punishment !== 'escort');
    const gold = this.goldNext && shiny.length > 0;
    const favored = level.focus ? open.map((v) => (v.id === level.focus ? { ...v, weight: v.weight * CONFIG.traffic.focus, real: v } : { ...v, real: v })) : null;
    const draw = (): Violation | null => (favored ? pickWeighted(favored, this.rnd)?.real ?? null : pickWeighted(open, this.rnd));
    // Anak buah bos selalu yang jalan di aspal.
    const gangster = !gold && this.squad > 0 ? pickWeighted(open.filter((v) => !v.place && !stops(v) && v.punishment !== 'escort'), this.rnd) : null;
    const picked = gold ? pickWeighted(shiny, this.rnd) : gangster ?? (this.rnd() < level.violatorChance ? draw() : null);
    // Anomali di luar jalan raya punya tempat dan cara munculnya sendiri.
    if (picked?.place) {
      if (!all.some((o) => o.spot && o.violation?.place === picked.place)) this.spawnSpot(picked);
      return;
    }
    const violation = picked;
    const decoy = !violation && this.rnd() < level.decoyChance ? pickWeighted(tidy, this.rnd) : null;
    const r = this.rnd();
    const kind: Kind = violation ? this.kindOf(violation) : decoy ? decoy.kind : r < 0.5 ? 'motor' : r < 0.82 ? 'mobil' : 'angkot';
    const len = SIZE[kind][0] * l.s;
    const behavior = violation?.behavior;
    const against = behavior === 'againstFlow';
    const waits = violation !== null && stops(violation);
    const free = gold || behavior === 'laneSplit' || behavior === 'weave';
    for (const lane of [0, 1, 2, 3].sort(() => this.rnd() - 0.5)) {
      // Yang berhenti sembarangan selalu di pinggir, satu per lajur.
      if (behavior === 'block' && (!this.isOuter(lane) || blockers.some((b) => b.lane === lane))) continue;
      // Yang mau putar balik selalu dari lajur dalam.
      if (behavior === 'uTurn' && (this.isOuter(lane) || blockers.some((b) => !this.isOuter(b.lane)))) continue;
      const info = l.lanes[lane]!;
      const dir = (against ? -info.dir : info.dir) as 1 | -1;
      const x = dir === 1 ? -l.margin - len / 2 - 10 : l.w + l.margin + len / 2 + 10;
      const blocked = all.some(
        (o) => (free ? o.free && o.dir === dir : !o.free && o.lane === lane && o.dir === dir) && !o.turned && Math.abs(o.x - x) < (this.len(o) + len) / 2 + 30,
      );
      if (blocked) continue;
      const pace = level.speed * Math.max(0.85, Math.min(1.25, l.w / 1100));
      const cruise = (against ? 150 : 190 + this.rnd() * 70) * pace * (gold ? CONFIG.gold.speed : ((violation ?? decoy)?.speed ?? 1));
      const v = this.add({
        kind, variant: Math.floor(this.rnd() * 12), x, y: 0, lane, dir, v: cruise, cruise, violation, decoy, free, gold,
        // Yang mau berhenti sembarangan belum salah sampai dia benar-benar berhenti.
        caught: violation !== null && !waits,
        holds: !against && !free && this.light !== null && this.light.state !== 'green',
        stopAt: waits ? this.blockSpot(len, dir) : null,
        // Belok kiri saat hijau itu sah, dan jadi pengecoh alami untuk yang belok saat merah.
        turning: !violation && this.isOuter(lane) && this.rnd() < 0.3 && level.violations.some((q) => q.behavior === 'turnLeft'),
      });
      v.y = this.roadY(v, l);
      if (gold) this.goldNext = false;
      if (gangster) this.squad--;
      return;
    }
  }

  /** Tempat berhenti yang kelihatan pemain, dan tidak di tengah simpang. */
  private blockSpot(len: number, dir: 1 | -1): number {
    const l = this.layout;
    if (!this.light) return l.w * (0.2 + this.rnd() * 0.6);
    // Di perlintasan selalu sebelum rel, jadi antrean di belakangnya tidak mengular ke atas rel.
    const left = this.map.train ? dir === 1 : this.rnd() < 0.5;
    const lo = left ? len / 2 + 10 : l.zebraR + l.zebraW + len / 2 + 24;
    const hi = left ? l.zebraL - len / 2 - 24 : l.w - len / 2 - 10;
    return hi > lo ? lo + (hi - lo) * this.rnd() : (lo + hi) / 2;
  }

  /** Kendaraan terdepan di lampu merah: tertib, atau ikut melanggar? */
  private decideAtRed(v: Vehicle): void {
    const red = this.level.violations.filter((x) => onRed(x) && (x.behavior !== 'turnLeft' || this.isOuter(v.lane)));
    const dashes = (x: Violation): boolean => x.behavior === 'runRed' || x.behavior === 'stopOnTrack';
    // Penerobos menunggu palangnya benar-benar tertutup dulu, baru nekat.
    if (red.some(dashes) && this.light!.state !== 'red') return;
    v.decided = true;
    // Palang kereta paling bikin orang nekat.
    const chance = red.some(dashes) ? 0.85 : this.level.violatorChance + 0.15;
    if (v.violation || v.decoy || this.rnd() > chance) return;
    const choice = pickWeighted(red.filter((x) => !dashes(x) || this.light!.elapsed < DASH_WINDOW), this.rnd);
    if (!choice) return;
    v.violation = choice;
    v.turning = choice.behavior === 'turnLeft';
    if (v.turning || choice.behavior === 'runRed') v.holds = false;
    if (choice.behavior === 'runRed') v.cruise = Math.max(v.cruise, 230);
  }

  /** Sejauh apa dia melewati garis berhenti. */
  private overrun(v: Vehicle): number {
    const l = this.layout;
    if (v.violation?.behavior === 'stopOnZebra') return 14 + l.zebraW * 0.9;
    if (v.violation?.behavior === 'stopOnTrack') return Math.abs((l.crossL + l.crossR) / 2 - stopLine(l, v.dir)) + this.len(v) / 2;
    return 0;
  }

  /** Kendaraan yang badannya ada di atas rel. */
  onTrack(): Vehicle[] {
    const l = this.layout;
    return [...this.vehicles.values()].filter((v) => v.lane >= 0 && v.x + this.len(v) / 2 > l.crossL && v.x - this.len(v) / 2 < l.crossR);
  }

  private move(dt: number): void {
    const l = this.layout;
    // Kalau kereta sudah dekat, yang paling nekat pun berhenti di palang.
    const wall = this.map.train !== undefined && this.light!.state === 'red' && this.light!.elapsed > DASH_WINDOW;
    // Begitu keretanya mengecek rel, yang belum sampai di rel tidak boleh masuk lagi.
    const sealed = wall && this.light!.elapsed >= this.map.train!.checkAt - 0.05;
    for (const v of this.vehicles.values()) {
      if (v.swing < 1) {
        v.swing = Math.min(1, v.swing + dt / CONFIG.traffic.swingSeconds);
        v.y = v.fromY + (l.lanes[v.lane]!.y - v.fromY) * v.swing;
      }
      if (v.boss) this.moveBoss(v, dt);
      else if (v.spot) this.moveSpot(v, dt);
      else if (v.lane < 0) v.x += v.v * v.dir * dt;
      else if (v.turned) v.y -= v.v * v.dir * dt;
      else if (v.free) {
        const dist = this.distToLine(v);
        const room = wall && dist > -20 ? Math.max(0, dist) : Infinity;
        const target = Math.min(v.cruise, room * 3);
        v.v += Math.max(-1800 * dt, Math.min(700 * dt, target - v.v));
        v.x += Math.min(v.v * dt, room) * v.dir;
        v.y = this.roadY(v, l);
      }
    }
    for (let lane = 0; lane < 4; lane++) {
      for (const dir of [1, -1] as const) {
        const queue = [...this.vehicles.values()]
          .filter((v) => v.lane === lane && v.dir === dir && !v.turned && !v.free)
          .sort((a, b) => (b.x - a.x) * dir);
        let ahead: Vehicle | null = null;
        let leaderSeen = false;
        for (const v of queue) {
          let room = Infinity;
          const dist = this.distToLine(v);
          if (v.holds) {
            if (!leaderSeen && !v.decided && dist > 0 && dist < 260) this.decideAtRed(v);
            leaderSeen = true;
            if (v.holds) room = dist + this.overrun(v);
          } else if (wall && dist > -20) room = Math.max(0, dist);
          if (sealed) {
            const toTrack = dir === 1 ? l.crossL - this.front(v) : this.front(v) - l.crossR;
            if (toTrack >= 0) room = Math.min(room, toTrack);
          }
          if (v.stopAt !== null) room = Math.min(room, Math.max(0, (v.stopAt - v.x) * dir));
          if (ahead) room = Math.min(room, (ahead.x - v.x) * dir - (this.len(ahead) + this.len(v)) / 2 - 14);
          room = Math.max(0, room);
          const target = Math.min(v.turning && dist < 0 ? v.cruise * 0.7 : v.cruise, room * 2.6);
          v.v += Math.max(-1400 * dt, Math.min(420 * dt, target - v.v));
          v.x += Math.min(v.v * dt, room) * dir;
          if (v.violation && onRed(v.violation) && this.light?.state === 'red' && this.distToLine(v) < -12) v.caught = true;
          if (v.stopAt !== null && Math.abs(v.stopAt - v.x) < 6) {
            v.caught = true;
            v.stopped += dt;
            if (v.stopped > (v.violation?.stopSeconds ?? Infinity)) {
              if (v.violation?.behavior === 'uTurn') this.uTurn(v);
              else v.stopAt = null;
            }
          }
          if (v.turning) {
            const street = dir === 1 ? l.crossL + (l.crossR - l.crossL) * 0.35 : l.crossR - (l.crossR - l.crossL) * 0.35;
            if ((v.x - street) * dir >= 0) {
              v.x = street;
              v.turned = true;
            }
          }
          ahead = v;
        }
      }
    }
  }

  /** Muter ke lajur dalam seberang, kalau di situ ada celah. Kalau belum ada, dia tetap menghalangi. */
  private uTurn(v: Vehicle): void {
    const lane = 3 - v.lane;
    const tight = [...this.vehicles.values()].some((o) => o.lane === lane && !o.free && !o.turned && Math.abs(o.x - v.x) < (this.len(o) + this.len(v)) / 2 + 24);
    if (tight) return;
    v.fromY = v.y;
    v.swing = 0;
    v.lane = lane;
    v.dir = v.dir === 1 ? -1 : 1;
    v.stopAt = null;
    v.v = 60;
    v.decided = true;
    v.holds = this.light !== null && this.light.state !== 'green' && this.distToLine(v) > 0;
  }

  private cull(): void {
    const l = this.layout;
    for (const v of this.vehicles.values()) {
      const half = this.len(v) / 2 + 12;
      const gone = v.spot ? v.spot.wait <= 0 : v.turned ? v.y < l.roadTop - 420 || v.y > l.roadBottom + 260 : v.dir === 1 ? v.x > l.w + l.margin + half : v.x < -l.margin - half;
      if (!gone) continue;
      this.remove(v);
      if (v.boss) {
        this.on.bossGone?.(v);
        this.on.removed?.(v);
        continue;
      }
      if (this.isViolating(v)) this.on.escaped?.(v);
      this.on.removed?.(v);
    }
    if (this.convoyActive && ![...this.vehicles.values()].some((v) => v.convoy)) {
      this.convoyActive = false;
      this.on.convoyGone?.();
    }
  }
}
