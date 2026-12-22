/** Suara buatan: dipakai kalau rekamannya belum termuat atau memang belum ada. */
export class Synth {
  constructor(private readonly out: () => { ctx: AudioContext; dest: AudioNode } | null) {}
  private get ctx(): AudioContext | null { return this.out()?.ctx ?? null; }
  private get muted(): boolean { return !this.out(); }
  private siren: { osc: OscillatorNode; gain: GainNode } | null = null;

  slap(): void {
    this.noise(0.09, 1900, 0.9);
    this.tone(190, 60, 0.12, 'sine', 0.6);
  }
  whoosh(): void { this.noise(0.16, 2600, 0.35); this.tone(900, 240, 0.14, 'sine', 0.12); }
  /** Dentuman besar untuk jurus dan tabrakan. */
  boom(): void { this.noise(0.4, 220, 1); this.tone(130, 34, 0.6, 'sine', 0.9); this.tone(1400, 160, 0.16, 'sawtooth', 0.16); }
  /** Suara potret cut-in masuk. */
  cutIn(): void { this.noise(0.3, 3400, 0.45); this.tone(196, 196, 0.5, 'sawtooth', 0.12); this.tone(294, 294, 0.5, 'sawtooth', 0.1, 0.03); this.tone(392, 392, 0.6, 'sawtooth', 0.1, 0.06); }
  /** Knalpot brong: rentetan letupan berat. */
  brong(): void { for (let i = 0; i < 9; i++) { this.tone(95 + (i % 3) * 22, 60, 0.09, 'sawtooth', 0.2, i * 0.085); this.noise(0.05, 300, 0.2); } }
  /** Rombongan moge: deru berat yang bersahutan. */
  bikes(): void { for (let i = 0; i < 16; i++) this.tone(58 + (i % 4) * 9, 44, 0.16, 'sawtooth', 0.16, i * 0.11); this.noise(1.6, 160, 0.4); }
  // Ulti rahasia
  snore(): void { this.tone(70, 110, 0.4, 'sawtooth', 0.16); this.noise(0.25, 900, 0.1); }
  trumpet(): void { this.tone(330, 700, 0.35, 'sawtooth', 0.2); this.tone(340, 520, 0.5, 'square', 0.1, 0.2); }
  thud(): void { this.tone(90, 40, 0.14, 'sine', 0.5); }
  honk(soft: boolean): void { const f = 420 + Math.random() * 180; this.tone(f, f * 0.72, soft ? 0.3 : 0.12, 'sawtooth', soft ? 0.14 : 0.12); this.tone(f * 1.5, f, soft ? 0.26 : 0.1, 'square', 0.05); }
  tok(): void { this.tone(760, 520, 0.09, 'triangle', 0.6); this.noise(0.03, 1500, 0.4); }
  fall(): void { this.tone(1500, 500, 0.48, 'sine', 0.16); }
  cheer(): void { [392, 523, 659, 784].forEach((f, i) => this.tone(f, f, 0.22, 'square', 0.1, i * 0.12)); this.noise(0.8, 2400, 0.2); }
  kretek(): void { for (let i = 0; i < 5; i++) this.noise(0.03, 2400 - i * 250, 0.9); for (let i = 0; i < 6; i++) this.tone(900 - i * 90, 300, 0.03, 'square', 0.25, i * 0.045); this.boom(); }
  /** Anomali emas: gemerincing naik. */
  gold(): void { [1319, 1568, 2093, 2637, 3136].forEach((f, i) => this.tone(f, f, 0.16, 'triangle', 0.14, i * 0.06)); }
  /** Satu dentuman sound horeg. */
  bass(): void { this.tone(72, 36, 0.3, 'sine', 0.8); this.noise(0.05, 5200, 0.12); this.tone(220, 208, 0.1, 'square', 0.05, 0.23); }
  /** Palang kereta: ting-tong berulang. */
  /** Kentongan dan lonceng kecil pedagang keliling. Nadanya karangan sendiri. */
  vendor(): void {
    const notes = [784, 0, 784, 988, 0, 880, 784, 0, 659, 784];
    notes.forEach((f, i) => { if (f) this.tone(f, f * 0.985, 0.13, 'triangle', 0.13, i * 0.14); });
  }
  bell(): void { for (let i = 0; i < 6; i++) this.tone(i % 2 ? 660 : 880, i % 2 ? 650 : 870, 0.26, 'triangle', 0.16, i * 0.3); }
  trainHorn(): void { for (const f of [311, 370, 466]) this.tone(f, f, 1.1, 'sawtooth', 0.09); }
  /** Deru dan sambungan rel. */
  trainPass(): void { for (let i = 0; i < 9; i++) { this.tone(70, 48, 0.12, 'square', 0.22, i * 0.23); this.tone(64, 44, 0.12, 'square', 0.22, i * 0.23 + 0.09); } this.noise(2, 260, 0.5); }
  screech(): void { this.tone(2400, 1500, 0.9, 'sawtooth', 0.06); this.noise(0.9, 3200, 0.3); }
  kling(): void { this.tone(2093, 2093, 0.35, 'sine', 0.14); this.tone(3136, 3136, 0.3, 'sine', 0.08, 0.04); }
  miss(): void { this.noise(0.06, 500, 0.25); }
  wrong(): void { this.tone(220, 110, 0.35, 'sawtooth', 0.22); }
  boing(): void { this.tone(160, 620, 0.28, 'triangle', 0.4); }
  ready(): void { [523, 659, 784].forEach((f, i) => this.tone(f, f, 0.14, 'square', 0.12, i * 0.09)); }
  emak(): void {
    for (let i = 0; i < 4; i++) this.tone(390, 385, 0.16, 'square', 0.2, i * 0.22);
    this.tone(90, 260, 1.5, 'sawtooth', 0.2);
  }
  jackpot(): void {
    this.noise(0.5, 700, 0.9);
    [523, 659, 784, 1047].forEach((f, i) => this.tone(f, f, 0.2, 'square', 0.14, 0.1 + i * 0.1));
  }
  levelUp(): void { [523, 659, 784, 1047].forEach((f, i) => this.tone(f, f, 0.12, 'triangle', 0.3, i * 0.08)); }
  egg(): void { [880, 1175, 880, 1175].forEach((f, i) => this.tone(f, f, 0.09, 'square', 0.1, i * 0.12)); }
  /** Nada ganti dialog di adegan egg. */
  talk(high: boolean): void { for (let i = 0; i < 4; i++) this.tone(high ? 330 : 190, high ? 290 : 170, 0.06, 'triangle', 0.22, i * 0.08); }
  whistle(): void { this.tone(2100, 2300, 0.35, 'square', 0.07); }
  /** Ambulans: ni-nu dua nada, beda jauh dari tot-tot-wiu-wiu. */
  ambulance(): void { for (let i = 0; i < 8; i++) this.tone(i % 2 ? 700 : 940, i % 2 ? 700 : 940, 0.5, 'triangle', 0.16, i * 0.52); }
  end(): void { [784, 659, 523].forEach((f, i) => this.tone(f, f, 0.22, 'triangle', 0.3, i * 0.16)); }

  /** tot-tot, wiu-wiu. */
  sirenOn(): void {
    if (!this.ctx || this.muted || this.siren) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'square';
    gain.gain.value = 0.05;
    for (let i = 0; i < 8; i++) {
      const at = t + i * 2;
      for (const d of [0, 0.22]) {
        osc.frequency.setValueAtTime(310, at + d);
        gain.gain.setValueAtTime(0.07, at + d);
        gain.gain.setValueAtTime(0, at + d + 0.14);
      }
      gain.gain.setValueAtTime(0.05, at + 0.55);
      osc.frequency.setValueAtTime(600, at + 0.55);
      for (let k = 0; k < 2; k++) {
        osc.frequency.linearRampToValueAtTime(1150, at + 0.9 + k * 0.7);
        osc.frequency.linearRampToValueAtTime(600, at + 1.25 + k * 0.7);
      }
    }
    osc.connect(gain).connect(this.out()!.dest);
    osc.start();
    this.siren = { osc, gain };
  }
  sirenOff(): void {
    this.siren?.osc.stop();
    this.siren?.gain.disconnect();
    this.siren = null;
  }

  private tone(f0: number, f1: number, dur: number, type: OscillatorType, vol: number, delay = 0): void {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime + delay;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f0, t);
    o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g).connect(this.out()!.dest);
    o.start(t);
    o.stop(t + dur);
  }
  private noise(dur: number, freq: number, vol: number): void {
    if (!this.ctx || this.muted) return;
    const n = Math.floor(this.ctx.sampleRate * dur);
    const buf = this.ctx.createBuffer(1, n, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2;
    const src = this.ctx.createBufferSource();
    const f = this.ctx.createBiquadFilter();
    const g = this.ctx.createGain();
    src.buffer = buf;
    f.type = 'bandpass';
    f.frequency.value = freq;
    f.Q.value = 0.7;
    g.gain.value = vol;
    src.connect(f).connect(g).connect(this.out()!.dest);
    src.start();
  }
}
