import { EVENT_GOSSIP, GANGS, GOSSIP, MOMENTS, RAIL_GANGS, type Gang, type Moment, type Talk } from '../core/gossip';
import { hangouts, type Layout } from '../core/layout';
import { METER, metersOf, photoName } from '../art/photos';
import type { Point } from './Bubbles';
import type { Stage } from './Stage';
import { draw } from './draw';

type Billboard3D = Phaser.GameObjects.Billboard3D;
interface Group { gang: Gang; bb: Billboard3D; x: number; z: number; tall: number; wild: number }
type Say = (who: string, text: string, head: () => Point | null) => boolean;

const UNITS = 0.005;
/** Jeda antar kalimat yang bersahutan, dan antar obrolan. */
const BEAT = 0.25;
const PAUSE: readonly [number, number] = [3.2, 6];

/** Warga yang nongkrong di pinggir jalan: ngobrolin yang viral, dan heboh kalau ada tampolan. */
export class Hangout {
  private groups: Group[] = [];
  private talk: { group: Group; lines: Talk; at: number; wait: number } | null = null;
  private next = 2;
  private news: { at: Moment; until: number } | null = null;
  private fresh: string | null = null;
  private clock = 0;

  /** seen: kejadian viral yang pernah ditonton pemain, jadi bahan gosip. */
  constructor(private readonly stage: Stage, private readonly say: Say, private readonly seen: () => readonly string[], private readonly calm: boolean) {}

  /** Mengisi tempat nongkrong. Kelompoknya diacak tiap level. */
  fill(l: Layout, rail: boolean): void {
    this.clear();
    const { frame } = this.stage;
    const pool = [...GANGS].sort(() => Math.random() - 0.5);
    const fans = [...RAIL_GANGS].sort(() => Math.random() - 0.5);
    const spots = hangouts(l);
    // Di pinggir rel, sebagian yang nongkrong adalah penonton kereta.
    spots.forEach((x, i) => this.add(rail && i === 0 && spots.length > 1 ? fans[1]! : pool[i]!, l, this.stage.x(x), frame.far - 0.55, x > l.w / 2));
    if (rail) this.add(fans[0]!, l, frame.crossR + 1.5, frame.far - 0.95, true);
  }
  clear(): void {
    for (const g of this.groups) g.bb.destroy();
    this.groups = [];
    this.talk = null;
  }
  get empty(): boolean { return this.groups.length === 0; }

  private add(gang: Gang, l: Layout, x: number, z: number, flip: boolean): void {
    const key = `warga:${gang}`;
    const bb = this.stage.sprite(key, UNITS * l.s).setPosition(x, 0, z).setFlip(flip);
    this.groups.push({ gang, bb, x, z, tall: (metersOf(photoName(key) ?? '') ?? 1.7) * METER * l.s, wild: 0 });
  }

  /** Ada kejadian: kelompok yang kelihatan jadi heboh, dan obrolan berikutnya soal itu. */
  react(at: Moment, wild = true): void {
    this.news = { at, until: this.clock + 7 };
    // Obrolan biasa boleh dipotong kejadian baru.
    if (!this.talk) this.next = Math.min(this.next, 0.9);
    if (wild) for (const g of this.groups) g.wild = 1.6;
  }
  /** Kejadian viral barusan ditonton: jadi gosip pertama sesudahnya. */
  watched(id: string): void {
    this.fresh = id;
    this.next = Math.min(this.next, 1.5);
  }

  update(dt: number, l: Layout, quiet: boolean): void {
    this.clock += dt;
    this.groups.forEach((g, i) => {
      const was = g.wild > 0;
      g.wild = Math.max(0, g.wild - dt);
      const wild = g.wild > 0;
      const key = `warga:${g.gang}`;
      if (was !== wild || (wild && g.bb.texture.key === key)) {
        const to = wild && photoName(`${key}:heboh`) ? `${key}:heboh` : key;
        if (g.bb.texture.key !== to) this.stage.retexture(g.bb, to, UNITS * l.s);
      }
      const bob = this.calm ? 0 : wild ? Math.abs(Math.sin(this.clock * 11 + i)) * 0.09 : this.talk?.group === g ? Math.abs(Math.sin(this.clock * 8)) * 0.03 : 0;
      g.bb.setPosition(g.x, bob, g.z);
    });
    if (quiet || dt <= 0) return;
    if (this.talk) return this.continue(dt);
    if ((this.next -= dt) > 0) return;
    this.next = 0.6;
    const visible = this.groups.filter((g) => { const p = this.stage.toScreen(g.x, 0, g.z); return p.x > l.w * 0.02 && p.x < l.w * 0.98; });
    if (!visible.length) return;
    const group = draw(visible);
    this.talk = { group, lines: this.topic(group), at: 0, wait: 0 };
    this.continue(0);
  }

  private topic({ gang }: Group): Talk {
    if (this.news && this.clock < this.news.until) {
      const { at } = this.news;
      this.news = null;
      return draw(MOMENTS[at]);
    }
    if (this.fresh && EVENT_GOSSIP[this.fresh]) {
      const talk = draw(EVENT_GOSSIP[this.fresh]!);
      this.fresh = null;
      return talk;
    }
    const old = this.seen().filter((id) => EVENT_GOSSIP[id]);
    // Penonton kereta lebih sering ngobrol soal kereta.
    if (old.length && GANGS.includes(gang) && Math.random() < 0.3) return draw(EVENT_GOSSIP[draw(old)]!);
    return draw(GOSSIP[gang]);
  }

  private continue(dt: number): void {
    const t = this.talk!;
    if ((t.wait -= dt) > 0) return;
    const line = t.lines[t.at];
    if (line === undefined) {
      this.talk = null;
      this.next = PAUSE[0] + Math.random() * (PAUSE[1] - PAUSE[0]);
      return;
    }
    const { group } = t;
    // Kalimat ganjil dan genap keluar dari orang yang berbeda di kelompok itu.
    const side = t.lines.length > 1 ? (t.at % 2 ? 0.2 : -0.2) : 0;
    const said = this.say('warga', line, () => (group.bb.world ? { ...this.stage.toScreen(group.x + side, group.tall, group.z) } : null));
    if (!said) {
      // Ada dialog lain. Tunggu sebentar; obrolan yang sudah jalan dilanjutkan, yang belum mulai dibatalkan.
      t.wait = 0.4;
      if (t.at === 0) { this.talk = null; this.next = 0.8; }
      return;
    }
    t.at++;
    t.wait = 1.6 + line.length * 0.025 + BEAT;
  }
}
