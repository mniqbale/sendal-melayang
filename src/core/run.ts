import { CONFIG } from './config';
import { PLAIN, type Perks } from '../gear/types';
import type { Ulti } from '../gear/ultis';
import type { Violation } from './types';

const clamp = (x: number, max: number): number => Math.max(0, Math.min(max, x));

export type Blame = 'escaped' | 'wrong' | 'convoy' | 'train' | 'drip' | 'boss';

/** Skor, combo, emosi, dan Kota Kacau dalam satu permainan. Murni hitungan. */
export class Run {
  score = 0;
  combo = 0;
  bestCombo = 0;
  /** Emosi Pak Soleh, 0 sampai 100. Penuh: Mode Murka. */
  rage = 0;
  /** Isi ulti (bantuan emak-emak). */
  ulti = 0;
  chaos = 0;
  wrong = 0;
  escaped = 0;
  convoysBeaten = 0;
  bossesBeaten = 0;
  /** Berapa kali Mode Murka mulai, dan emak-emak dipanggil. */
  murkas = 0;
  emaks = 0;
  /** Tampolan beruntun terpanjang di level ini. */
  levelBest = 0;
  /** Penyebab Kota Kacau → total naiknya. Dipakai berita di layar hasil. */
  readonly blame = new Map<Blame, number>();
  golds = 0;
  /** Sisa detik Mode Murka. */
  murka = 0;
  /** True sekali saat Mode Murka baru mulai (dibaca dan dihapus oleh Session). */
  murkaStarted = false;
  /** Isi kombo (kekuatan Pak Soleh). Cuma terisi kalau setelan rahasia sedang dipakai (jurusOn). */
  jurus = 0;
  jurusOn = false;
  /** Berapa kali tiap kekuatan dipakai di level ini. Makin sering, makin lama terisi lagi. */
  private used = { murka: 0, ulti: 0, jurus: 0 };
  /** Jamu yang dibawa, dan tandanya kalau barusan diminum (dibaca dan dihapus oleh Session). */
  jamu = 0;
  jamuDrunk = false;
  /** Efek perlengkapan di level ini. */
  perks: Perks = PLAIN;
  /** Sisa jatah di level ini. */
  pardons = 0;
  comboSaves = 0;
  private purse = 0;
  private banked = 0;
  /** id pelanggar → berapa kali ditampol. */
  readonly hits = new Map<string, number>();

  get multiplier(): number {
    return Math.min(CONFIG.combo.maxMultiplier, 1 + Math.floor(this.combo / CONFIG.combo.step));
  }
  get ultiNeed(): number { return Math.min(CONFIG.ulti.most, CONFIG.ulti.need - this.perks.ultiNeed + this.used.ulti * CONFIG.ulti.more); }
  get jurusNeed(): number { return Math.min(CONFIG.jurus.most, CONFIG.jurus.need - this.perks.jurusNeed + this.used.jurus * CONFIG.jurus.more); }
  get ultiReady(): boolean { return this.ulti >= this.ultiNeed; }
  get jurusReady(): boolean { return this.jurusOn && this.jurus >= this.jurusNeed; }
  get murkaSeconds(): number { return CONFIG.murka.seconds + this.perks.murka; }
  get over(): boolean { return this.chaos >= CONFIG.chaos.max; }

  get coins(): number { return Math.floor(this.purse); }
  /** Koin yang belum masuk dompet. Aman dipanggil berkali-kali. */
  takeCoins(): number {
    const n = this.coins - this.banked;
    this.banked = this.coins;
    return n;
  }
  earn(coins: number): void { this.purse += coins * this.perks.coins; }

  beginLevel(perks: Perks): void {
    this.perks = perks;
    this.pardons = perks.pardon;
    this.comboSaves = perks.comboSave;
    this.levelBest = this.combo;
    this.used = { murka: 0, ulti: 0, jurus: 0 };
    this.ulti = Math.min(this.ulti, this.ultiNeed);
    this.jurus = Math.min(this.jurus, this.jurusNeed);
    this.rage = clamp(this.rage + perks.headStart, CONFIG.rage.max);
  }

  addChaos(n: number, from?: Blame): void {
    // Sekali kalah tetap kalah: meteran penuh tidak bisa turun lagi.
    if (this.over) return;
    if (from && n > 0) this.blame.set(from, (this.blame.get(from) ?? 0) + n);
    this.chaos = clamp(this.chaos + n, CONFIG.chaos.max);
    if (this.over && this.jamu > 0) {
      this.jamu--;
      this.chaos = CONFIG.jamu;
      this.jamuDrunk = true;
    }
  }

  hit(v: Violation, gold = false): number {
    const angry = this.murka > 0 ? CONFIG.murka.score : 1;
    const points = Math.round(v.points * this.multiplier * this.perks.score * angry * (gold ? CONFIG.gold.points : 1));
    this.score += points;
    this.count(v);
    this.combo++;
    this.bestCombo = Math.max(this.bestCombo, this.combo);
    this.levelBest = Math.max(this.levelBest, this.combo);
    const step = this.combo % CONFIG.combo.step === 0;
    // Emosi naik tiap tampolan (lebih cepat kalau beruntun). Penuh: Mode Murka. Selama mengamuk emosinya reda.
    if (this.murka <= 0) {
      const rage = (CONFIG.rage.perHit + (this.combo >= CONFIG.combo.step ? CONFIG.rage.comboBonus : 0)) * this.perks.rage / (1 + this.used.murka * CONFIG.rage.tired);
      this.rage = gold ? CONFIG.rage.max : clamp(this.rage + rage, CONFIG.rage.max);
      if (this.rage >= CONFIG.rage.max) {
        this.murka = this.murkaSeconds;
        this.used.murka++;
        this.murkas++;
        this.murkaStarted = true;
      }
    }
    this.ulti = Math.min(this.ultiNeed, this.ulti + (gold ? CONFIG.ulti.gold : 1));
    if (this.jurusOn && this.combo >= 2) this.jurus = Math.min(this.jurusNeed, this.jurus + 1);
    if (gold) this.golds++;
    this.earn(gold ? CONFIG.coins.gold : v.gang === 'boss' ? CONFIG.coins.boss : CONFIG.coins.hit);
    if (step) this.earn(CONFIG.coins.combo);
    this.addChaos(-CONFIG.chaos.hit - (step ? this.perks.comboCalm : 0));
    return points;
  }

  /** Putus, kecuali masih ada jatah dari sarung. */
  /** Mengurangi sisa Mode Murka. True kalau barusan habis. */
  cool(dt: number): boolean {
    if (this.murka <= 0) return false;
    this.murka = Math.max(0, this.murka - dt);
    // Meteran emosi turun pelan selama Mode Murka, habis bersamaan dengan amukannya.
    this.rage = clamp((CONFIG.rage.max * this.murka) / this.murkaSeconds, CONFIG.rage.max);
    return this.murka === 0;
  }

  private breakCombo(): void {
    if (this.combo > 0 && this.comboSaves > 0) this.comboSaves--;
    else this.combo = 0;
  }

  /** Salah tampol. Mengembalikan poin yang benar-benar hilang, atau null kalau dimaafkan. */
  hitInnocent(chaos: number = CONFIG.chaos.wrong): number | null {
    if (this.pardons > 0) {
      this.pardons--;
      return null;
    }
    const lost = this.lose(CONFIG.score.wrong);
    this.wrong++;
    this.breakCombo();
    // Salah orang bikin Pak Soleh malu: emosinya turun (kecuali sedang mengamuk).
    if (this.murka <= 0) this.rage = clamp(this.rage - CONFIG.rage.wrong, CONFIG.rage.max);
    if (!this.jurusReady) this.jurus = Math.max(0, this.jurus - CONFIG.jurus.wrong);
    this.addChaos(chaos * this.perks.wrong, 'wrong');
    return lost;
  }

  lose(points: number): number {
    const lost = Math.min(this.score, points);
    this.score -= lost;
    return lost;
  }

  violatorEscaped(chaos: number = CONFIG.chaos.escaped): void {
    this.escaped++;
    this.breakCombo();
    this.addChaos(chaos * this.perks.escaped, 'escaped');
  }

  /** Memakai meteran ulti untuk memanggil emak-emak. False kalau belum penuh. */
  callEmak(): boolean {
    if (!this.ultiReady || this.over) return false;
    this.ulti = 0;
    this.used.ulti++;
    this.emaks++;
    this.addChaos(-CONFIG.chaos.emak - this.perks.emakCalm);
    return true;
  }

  /** Memakai kombo. False kalau belum penuh atau tidak sedang memakai setelan rahasia. */
  callJurus(ulti: Ulti): boolean {
    if (!this.jurusReady || this.over) return false;
    this.used.jurus++;
    this.jurus = Math.round(this.jurusNeed * ulti.refund);
    this.addChaos(-ulti.calm);
    return true;
  }

  /** Bos kena tampol: poin dan sedikit emosi, tanpa mengisi ulti (biar tidak jadi celengan). */
  hitBoss(damage: number): number {
    const points = Math.round(CONFIG.boss.points * damage * this.multiplier * this.perks.score);
    this.score += points;
    if (this.murka <= 0) this.rage = clamp(this.rage + 2, CONFIG.rage.max - 1);
    return points;
  }
  bossDown(v: Violation, tier: number): number {
    const points = CONFIG.boss.down * tier;
    this.score += points;
    this.bossesBeaten++;
    this.earn(CONFIG.boss.coins);
    this.addChaos(-CONFIG.boss.calm);
    this.count(v);
    return points;
  }

  /** Ulti dan kombo dipakai berdekatan. */
  extra(): void {
    this.score += CONFIG.extra.score;
    this.earn(CONFIG.extra.coins);
    this.murka = Math.max(this.murka, CONFIG.extra.murka);
  }

  /** Disapu emak-emak atau ulti: dapat poin, tapi tidak mengisi emosi lagi. */
  sweep(v: Violation, ulti?: Ulti): number {
    const points = Math.round(v.points * this.perks.emakScore * this.perks.score * (ulti?.score ?? 1));
    this.score += points;
    this.earn(ulti?.coins ?? CONFIG.coins.hit);
    this.count(v);
    return points;
  }

  private count(v: Violation): void {
    this.hits.set(v.id, (this.hits.get(v.id) ?? 0) + 1);
  }
}
