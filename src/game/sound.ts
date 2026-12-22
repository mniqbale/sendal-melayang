import { AUDIO } from '../audio/files';
import { clipFor, voiceFiles } from '../audio/lookup';
import { Synth } from './synth';

/** Detik pertama dan terakhir yang benar-benar berbunyi. */
function edges(buf: AudioBuffer): [number, number] {
  const d = buf.getChannelData(0);
  let a = 0;
  let b = d.length - 1;
  while (a < b && Math.abs(d[a]!) < 1e-4) a++;
  while (b > a && Math.abs(d[b]!) < 1e-4) b--;
  return [a / buf.sampleRate, (b + 1) / buf.sampleRate];
}

/** sfx: tampolan dan tombol. anomaly: suara dan mesin para anomali. street: suasana jalan. */
export type Bus = 'sfx' | 'anomaly' | 'street' | 'music';
/** Pengaturan suara yang bisa diubah pemain, 0 sampai 1. */
export type Volumes = Record<Bus, number>;
type Mood = 'menu' | 'play' | 'quiet';

/** Efek dan musik dimuat setelah sentuhan pertama. Suara orang dimuat saat orangnya muncul. */
const EARLY = [
  'klik', 'klik-ok', 'tampol-1', 'tampol-2', 'tampol-3', 'tampol-4', 'tampol-kuat', 'angin-1', 'angin-2', 'angin-3', 'angin-4',
  'lagu', 'suasana', 'ledakan', 'emak', 'soleh-haa', 'soleh-marah', 'ulti-1', 'ulti-2', 'ulti-3', 'ulti-4', 'ulti-5', 'hasil',
  'totot', 'ambulans', 'moge', 'brong', 'standing', 'palang', 'kereta', 'tukang-tahu', 'brak', 'eh-eh', 'kerumunan',
];
/** Kekerasan dasar tiap jalur, sebelum dikali pengaturan pemain. */
const VOLUME: Record<Bus, number> = { sfx: 0.9, anomaly: 1, street: 1, music: 0.55 };
const MUSIC: Record<Mood, { song: number; street: number }> = {
  menu: { song: 1, street: 0 },
  play: { song: 0.38, street: 0.75 },
  quiet: { song: 0.2, street: 0 },
};

/**
 * Semua suara game. Rekaman asli ada di assets/audio. Kalau sebuah rekaman belum
 * termuat atau memang belum ada, suara buatan (Synth) yang dipakai.
 */
export class Sound {
  muted = false;
  /** Dialog para anomali boleh bersuara. */
  dialogue = true;
  private wanted: Volumes = { sfx: 1, anomaly: 1, street: 1, music: 1 };
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private buses = new Map<Bus, GainNode>();
  private bank = new Map<string, AudioBuffer>();
  private pending = new Map<string, Promise<void>>();
  private voices: AudioBufferSourceNode[] = [];
  private loops = new Map<string, { src: AudioBufferSourceNode; gain: GainNode }>();
  private murmur: { src: AudioBufferSourceNode; gain: GainNode } | null = null;
  private drizzle: { src: AudioBufferSourceNode; gain: GainNode } | null = null;
  private mood: Mood = 'menu';
  private lastTofu = -99;
  private readonly synth = new Synth(() => (this.ctx && !this.muted ? { ctx: this.ctx, dest: this.bus('sfx') } : null));

  /** Browser hanya mengizinkan suara setelah pemain menyentuh layar. */
  unlock(): void {
    try {
      if (!this.ctx) {
        this.ctx = new AudioContext();
        this.master = this.ctx.createGain();
        this.master.connect(this.ctx.destination);
        void this.preload();
      }
      void this.ctx.resume().catch(() => undefined);
    } catch {
      this.ctx = null;
    }
  }
  setMuted(m: boolean): void {
    this.muted = m;
    if (this.master) this.master.gain.value = m ? 0 : 1;
    if (m) this.synth.sirenOff();
  }
  /** Atur kekerasan satu jalur suara (0 sampai 1). Langsung terdengar. */
  setVolume(bus: Bus, v: number): void {
    this.wanted[bus] = Math.max(0, Math.min(1, v));
    const g = this.buses.get(bus);
    if (g && this.ctx) g.gain.setTargetAtTime(VOLUME[bus] * this.wanted[bus], this.ctx.currentTime, 0.05);
  }
  setDialogue(on: boolean): void {
    this.dialogue = on;
    if (!on) this.hush();
  }
  pause(p: boolean): void {
    if (!this.ctx) return;
    void (p ? this.ctx.suspend() : this.ctx.resume()).catch(() => undefined);
  }

  // ---------- musik dan suasana ----------

  /** Di menu lagunya penuh; waktu main lagunya pelan dan suara jalan raya masuk. */
  music(mood: Mood): void {
    this.mood = mood;
    const want = MUSIC[mood];
    this.loop('lagu', want.song, 'music');
    this.loop('suasana', want.street, 'street');
  }
  private loop(name: string, vol: number, bus: Bus): void {
    if (!this.ctx) return;
    const now = this.loops.get(name);
    if (now) {
      now.gain.gain.setTargetAtTime(vol, this.ctx.currentTime, 0.4);
      return;
    }
    const buf = this.bank.get(name);
    if (!buf || vol <= 0) return;
    const src = this.ctx.createBufferSource();
    const gain = this.ctx.createGain();
    src.buffer = buf;
    src.loop = true;
    // Lompati jeda hening yang ditambahkan mp3 di awal dan akhir, supaya sambungannya rapat.
    const [from, to] = edges(buf);
    src.loopStart = from;
    src.loopEnd = to;
    gain.gain.value = 0;
    gain.gain.setTargetAtTime(vol, this.ctx.currentTime, 0.6);
    src.connect(gain).connect(this.bus(bus));
    src.start(0, from);
    this.loops.set(name, { src, gain });
  }

  // ---------- suara orang ----------

  /** Kalimat ini sudah punya rekaman suara. */
  has(group: string, line: string): boolean {
    return this.dialogue && clipFor(group, line) !== null;
  }
  /** Ucapkan kalimat yang tampil di layar; mengembalikan lamanya (detik). 0 dan diam kalau rekamannya belum ada. */
  say(group: string, line: string): number {
    if (!this.dialogue) return 0;
    const clip = clipFor(group, line);
    if (!clip) return 0;
    const buf = this.bank.get(clip.file);
    if (!buf) {
      void this.fetch(clip.file);
      return 0;
    }
    // Paling banyak dua orang bicara bersamaan; yang paling lama dipotong.
    if (this.voices.length >= 2) this.voices.shift()?.stop();
    const src = this.play(buf, 'anomaly', 1, clip.at, clip.end - clip.at);
    if (!src) return 0;
    this.voices.push(src);
    src.onended = () => { this.voices = this.voices.filter((s) => s !== src); };
    return clip.end - clip.at;
  }
  /** Potong semua yang sedang bicara (alasan yang kepotong tampolan). */
  hush(): void {
    for (const v of this.voices.splice(0)) v.stop();
  }
  /** Muat rekaman suara satu kelompok, biar siap waktu ditampol. */
  prepare(group: string): void {
    for (const f of voiceFiles(group)) void this.fetch(f);
  }

  // ---------- efek ----------

  slap(strong = false): void { this.sample(strong ? ['tampol-kuat'] : ['tampol-1', 'tampol-2', 'tampol-3', 'tampol-4'], () => this.synth.slap(), 1, 0.08); }
  whoosh(): void { this.sample(['angin-1', 'angin-2', 'angin-3', 'angin-4'], () => this.synth.whoosh(), 0.8, 0.1); }
  boom(): void { this.sample(['ledakan'], () => this.synth.boom()); }
  /** Potret jurus masuk. */
  cutIn(): void { this.sample(['soleh-haa'], () => this.synth.cutIn()); }
  /** Teriakan THE POWER OF EMAK-EMAK! */
  emak(): void { this.sample(['emak'], () => this.synth.emak()); }
  /** Pukulan saat ulti atau emak-emak menyapu jalan. */
  ultiHit(): void { this.sample(['ulti-1', 'ulti-2', 'ulti-3', 'ulti-4'], () => this.synth.slap(), 0.75, 0.06); }
  jackpot(): void { this.sample(['ulti-5'], () => this.synth.jackpot()); }
  /** Meteran marah penuh. */
  ready(): void { this.sample(['soleh-marah'], () => this.synth.ready()); }
  brong(): void { this.sample(['brong'], () => this.synth.brong(), 0.8, 0, 'anomaly'); }
  wheelie(): void { this.sample(['standing'], () => undefined, 0.8, 0, 'anomaly'); }
  bikes(): void { this.sample(['moge'], () => this.synth.bikes(), 1, 0, 'anomaly'); }
  bell(): void { this.sample(['palang'], () => this.synth.bell()); }
  /** Kereta lewat: rekamannya sudah termasuk klakson. */
  train(): void { this.sample(['kereta'], () => { this.synth.trainHorn(); this.synth.trainPass(); }); }
  trainHorn(): void { this.synth.trainHorn(); }
  /** Kejadian viral: "Eh, eh, kenapa tuh?!" dan orang-orang bergumam, sekitar 10 detik. */
  crowd(): void {
    this.crowdTo(0, 0.05);
    const buf = this.bank.get('eh-eh') ?? this.bank.get('kerumunan');
    if (!this.ctx || this.muted) return;
    if (!buf) return this.synth.cheer();
    const src = this.ctx.createBufferSource();
    const gain = this.ctx.createGain();
    src.buffer = buf;
    src.connect(gain).connect(this.bus('street'));
    src.start();
    const me = { src, gain };
    this.murmur = me;
    src.onended = () => { if (this.murmur === me) this.murmur = null; };
  }
  /** Kecilkan gumaman kerumunan ke `level`; 0 = menghilang lalu berhenti. */
  crowdTo(level: number, ease = 0.15): void {
    const m = this.murmur;
    if (!m || !this.ctx) return;
    m.gain.gain.setTargetAtTime(level, this.ctx.currentTime, ease);
    if (level > 0) return;
    m.src.stop(this.ctx.currentTime + ease * 5);
    this.murmur = null;
  }
  /** Bunyi tabrakan kejadian viral. */
  brak(): void { this.sample(['brak'], () => this.synth.thud()); }
  ambulance(): void { this.sample(['ambulans'], () => this.synth.ambulance(), 1, 0, 'anomaly'); }
  end(): void { this.sample(['hasil'], () => this.synth.end()); }
  /** Tukang tahu lewat. Pakai rekaman teriakan sendiri (assets/audio/tukang-tahu.mp3) kalau sudah ada. Paling sering sekali tiap 40 detik, biar nggak bikin pusing. */
  tofu(): void {
    if (!this.ctx || this.ctx.currentTime - this.lastTofu < 40) return;
    this.lastTofu = this.ctx.currentTime;
    this.sample(['tukang-tahu'], () => this.synth.vendor(), 0.7, 0, 'anomaly');
  }
  click(ok = false): void { this.sample([ok ? 'klik-ok' : 'klik'], () => undefined); }

  sirenOn(): void {
    if (!this.ctx || this.muted || this.loops.has('totot')) return;
    if (!this.bank.has('totot')) return this.synth.sirenOn();
    this.loop('totot', 0.9, 'sfx');
  }
  sirenOff(): void {
    this.synth.sirenOff();
    const l = this.loops.get('totot');
    if (!l || !this.ctx) return;
    l.gain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.08);
    l.src.stop(this.ctx.currentTime + 0.4);
    this.loops.delete('totot');
  }

  /** Desis hujan selama levelnya hujan. Ikut pengaturan suasana jalan. */
  rain(on: boolean): void {
    if (!this.ctx) return;
    if (!on) {
      this.drizzle?.gain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.4);
      this.drizzle?.src.stop(this.ctx.currentTime + 2);
      this.drizzle = null;
      return;
    }
    if (this.drizzle) return;
    const { ctx } = this;
    const buf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    const soft = ctx.createBiquadFilter();
    soft.type = 'bandpass';
    soft.frequency.value = 2400;
    soft.Q.value = 0.4;
    const gain = ctx.createGain();
    gain.gain.value = 0;
    gain.gain.setTargetAtTime(0.09, ctx.currentTime, 0.6);
    src.connect(soft).connect(gain).connect(this.bus('street'));
    src.start();
    this.drizzle = { src, gain };
  }

  // Suara buatan yang belum ada rekamannya.
  gold(): void { this.synth.gold(); }
  bass(): void { this.synth.bass(); }
  screech(): void { this.synth.screech(); }
  kling(): void { this.synth.kling(); }
  miss(): void { this.synth.miss(); }
  wrong(): void { this.synth.wrong(); }
  boing(): void { this.synth.boing(); }
  levelUp(): void { this.synth.levelUp(); }
  egg(): void { this.synth.egg(); }
  talk(high: boolean): void { this.synth.talk(high); }
  whistle(): void { this.synth.whistle(); }
  snore(): void { this.synth.snore(); }
  trumpet(): void { this.synth.trumpet(); }
  thud(): void { this.synth.thud(); }
  honk(soft: boolean): void { this.synth.honk(soft); }
  tok(): void { this.synth.tok(); }
  fall(): void { this.synth.fall(); }
  cheer(): void { this.synth.cheer(); }
  kretek(): void { this.synth.kretek(); }

  // ---------- dalaman ----------

  private bus(name: Bus): GainNode {
    let g = this.buses.get(name);
    if (!g) {
      g = this.ctx!.createGain();
      g.gain.value = VOLUME[name] * this.wanted[name];
      g.connect(this.master!);
      this.buses.set(name, g);
    }
    return g;
  }
  /** Putar salah satu rekaman secara acak; kalau belum ada, pakai suara buatan. */
  private sample(names: string[], fallback: () => void, vol = 1, wobble = 0, bus: Bus = 'sfx'): void {
    if (!this.ctx || this.muted) return;
    const name = names[Math.floor(Math.random() * names.length)]!;
    const buf = this.bank.get(name);
    if (!buf) return fallback();
    this.play(buf, bus, vol, 0, undefined, 1 + (Math.random() * 2 - 1) * wobble);
  }
  private play(buf: AudioBuffer, bus: Bus, vol: number, at = 0, dur?: number, rate = 1): AudioBufferSourceNode | null {
    if (!this.ctx || this.muted) return null;
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    src.playbackRate.value = rate;
    let out: AudioNode = src;
    if (vol !== 1) {
      const g = this.ctx.createGain();
      g.gain.value = vol;
      out = src.connect(g);
    }
    out.connect(this.bus(bus));
    src.start(0, at, dur);
    return src;
  }
  private async preload(): Promise<void> {
    for (const name of EARLY) {
      await this.fetch(name);
      if (name === 'suasana') this.music(this.mood); // lagu dan suasana jalan begitu siap
    }
  }
  private fetch(name: string): Promise<void> {
    const url = AUDIO[name];
    if (!url || !this.ctx || this.bank.has(name)) return Promise.resolve();
    let job = this.pending.get(name);
    if (!job) {
      const ctx = this.ctx;
      job = bytes(url)
        .then((b) => ctx.decodeAudioData(b))
        .then((buf) => void this.bank.set(name, buf))
        .catch(() => undefined); // rusak atau tidak didukung: tetap pakai suara buatan
      this.pending.set(name, job);
    }
    return job;
  }
}

/**
 * Versi satu file menyimpan suara sebagai data: URL, yang dibaca tanpa koneksi.
 * Versi berpaket (scripts/pecah.mjs) menulis "suara:<nama file>", isinya ada di paket yang dimuat belakangan.
 */
async function bytes(url: string): Promise<ArrayBuffer> {
  if (url.startsWith('suara:')) {
    const pack = await (globalThis as { __suara?: Promise<Record<string, string>> }).__suara;
    url = pack?.[url.slice('suara:'.length)] ?? '';
  }
  if (!url.startsWith('data:')) return (await fetch(url)).arrayBuffer();
  const raw = atob(url.slice(url.indexOf(',') + 1));
  const out = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
  return out.buffer;
}
