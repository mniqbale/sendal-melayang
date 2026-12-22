/**
 * Data di perangkat pemain. Isi localStorage bisa diubah siapa saja,
 * jadi selalu dicek ulang dan tidak pernah dipercaya mentah-mentah.
 */
// Nama kuncinya tetap memakai ejaan lama supaya simpanan pemain tidak hilang.
const KEY = 'sandal-melayang:v2';
const OLD_KEY = 'sandal-melayang:v1';

export interface Best { score: number; level: number }

export interface Saved {
  /** id map → rekor. */
  best: Record<string, Best>;
  /** id map → bintang terbaik tiap level (urutan pertama = level 1). */
  stars: Record<string, number[]>;
  /** id anomali yang pernah ditemui → berapa kali ditindak. */
  book: Record<string, number>;
  /** id egg yang pernah dilihat. */
  eggs: string[];
  coins: number;
  /** Isi lapak yang sudah dibeli: id → tingkat, dan slot → id yang dipakai. */
  gear: Record<string, number>;
  wear: Record<string, string>;
  /** id latihan → tingkat. */
  skills: Record<string, number>;
  /** Bekal dari warung untuk permainan berikutnya. */
  snacks: string[];
  /** Tugas harian: tanggalnya, hitungan tiap tugas, dan yang hadiahnya sudah diambil. */
  daily: { day: string; at: number[]; got: boolean[] };
  /** Pencapaian yang hadiahnya sudah diambil. */
  claimed: string[];
  /** Level berturut-turut tanpa kejadian viral. */
  dry: number;
  /** Kombo setelan yang sudah ditemukan. */
  combos: string[];
  /** Ulti rahasia yang sudah pernah ditonton. */
  ultis: string[];
  /** Map terakhir yang dipilih. */
  map: string;
  muted: boolean;
  /** Kilatan hitam-putih. Bisa dimatikan untuk yang sensitif cahaya. */
  flash: boolean;
  /** Kekerasan suara 0–100: musik latar, suasana jalan, suara anomali, efek. */
  volume: { music: number; street: number; anomaly: number; sfx: number };
  /** Dialog anomali bersuara. */
  talk: boolean;
  /** Sudah menyetujui pemberitahuan di layar pembuka. */
  agreed: boolean;
  /** Untuk Papan Skor. id: kode acak perangkat ini, baru dibuat saat pertama kali mengirim skor. */
  player: { id: string; name: string; flag: boolean };
  /** Sudah ikut tutorial (atau sudah pernah main sebelum tutorial ada). */
  tutored: boolean;
}

const ID = /^[a-zA-Z-]{1,40}$/;
const isId = (x: unknown): x is string => typeof x === 'string' && ID.test(x);
const whole = (x: unknown, max: number): number => (typeof x === 'number' && Number.isInteger(x) && x >= 0 && x <= max ? x : 0);
const entries = (x: unknown): [string, unknown][] => (typeof x === 'object' && x !== null && !Array.isArray(x) ? Object.entries(x).filter(([k]) => isId(k)).slice(0, 200) : []);

export function parseSaved(raw: string | null): Saved {
  const out: Saved = { best: {}, stars: {}, book: {}, eggs: [], coins: 0, gear: {}, wear: {}, skills: {}, snacks: [], daily: { day: '', at: [], got: [] }, claimed: [], dry: 0, combos: [], ultis: [], map: '', muted: false, flash: true,
    volume: { music: 80, street: 80, anomaly: 100, sfx: 100 }, talk: true, agreed: false, tutored: false, player: { id: '', name: '', flag: true } };
  if (!raw || raw.length > 20_000) return out;
  try {
    const d: unknown = JSON.parse(raw);
    if (typeof d !== 'object' || d === null) return out;
    const o = d as Record<string, unknown>;
    for (const [id, b] of entries(o.best)) {
      const { score, level } = (typeof b === 'object' && b !== null ? b : {}) as Record<string, unknown>;
      out.best[id] = { score: whole(score, 100_000_000), level: whole(level, 999) };
    }
    for (const [id, list] of entries(o.stars)) if (Array.isArray(list)) out.stars[id] = list.slice(0, 200).map((n) => whole(n, 3));
    // Rekor dari versi yang baru punya satu map.
    const old = { score: whole(o.bestScore, 100_000_000), level: whole(o.bestLevel, 999) };
    if (old.level && !out.best.perempatan) out.best.perempatan = old;
    for (const [id, n] of entries(o.book)) out.book[id] = whole(n, 1_000_000);
    if (Array.isArray(o.eggs)) out.eggs = [...new Set(o.eggs.filter(isId))].slice(0, 100);
    out.coins = whole(o.coins, 10_000_000);
    for (const [id, n] of entries(o.gear)) out.gear[id] = whole(n, 3);
    for (const [slot, id] of entries(o.wear)) if (isId(id)) out.wear[slot] = id;
    for (const [id, n] of entries(o.skills)) out.skills[id] = whole(n, 5);
    if (Array.isArray(o.snacks)) out.snacks = [...new Set(o.snacks.filter(isId))].slice(0, 10);
    const day = (typeof o.daily === 'object' && o.daily !== null ? o.daily : {}) as Record<string, unknown>;
    if (typeof day.day === 'string' && /^\d{4}-\d\d-\d\d$/.test(day.day) && Array.isArray(day.at) && Array.isArray(day.got)) {
      out.daily = { day: day.day, at: day.at.slice(0, 5).map((n) => whole(n, 1_000_000)), got: day.got.slice(0, 5).map((g) => g === true) };
    }
    if (Array.isArray(o.claimed)) out.claimed = [...new Set(o.claimed.filter(isId))].slice(0, 100);
    out.dry = whole(o.dry, 1000);
    if (Array.isArray(o.combos)) out.combos = [...new Set(o.combos.filter(isId))].slice(0, 100);
    if (Array.isArray(o.ultis)) out.ultis = [...new Set(o.ultis.filter(isId))].slice(0, 100);
    if (isId(o.map)) out.map = o.map;
    out.muted = o.muted === true;
    out.flash = o.flash !== false;
    const vol = (typeof o.volume === 'object' && o.volume !== null ? o.volume : {}) as Record<string, unknown>;
    for (const k of ['music', 'street', 'anomaly', 'sfx'] as const) if (typeof vol[k] === 'number') out.volume[k] = whole(vol[k], 100);
    out.talk = o.talk !== false;
    out.agreed = o.agreed === true;
    const who = (typeof o.player === 'object' && o.player !== null ? o.player : {}) as Record<string, unknown>;
    if (typeof who.id === 'string' && /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(who.id)) out.player.id = who.id;
    if (typeof who.name === 'string') out.player.name = who.name.slice(0, 60);
    out.player.flag = who.flag !== false;
    // Yang sudah pernah main sebelum tutorial ada tidak dipaksa ikut.
    out.tutored = o.tutored === true || Object.keys(out.best).length > 0;
  } catch {
    // Data rusak: mulai dari kosong.
  }
  return out;
}

export function load(): Saved {
  try {
    const raw = localStorage.getItem(KEY);
    // Skor versi lama memakai aturan berbeda, jadi yang dibawa cuma pilihan suaranya.
    return raw ? parseSaved(raw) : { ...parseSaved(null), muted: parseSaved(localStorage.getItem(OLD_KEY)).muted };
  } catch {
    return parseSaved(null);
  }
}

export function save(d: Saved): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(d));
  } catch {
    // Mode privat atau penyimpanan penuh: game tetap jalan tanpa rekor tersimpan.
  }
}
