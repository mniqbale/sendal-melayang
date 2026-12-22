import { GANGS, RAIL_GANGS } from '../core/gossip';
import Phaser from 'phaser';
import { FX, paintSky } from '../art/fx';
import { CUTIN, DEFAULT_LOOK, emakArt, heroArt, type Look } from '../art/hero';
import { EMAK_PHOTO, PHOTOS, PHOTO_FOR, loadFacades, paintPhoto, photoFor, photoName, repaintPhoto, repaintWith } from '../art/photos';
import { HEADROOM, dressable, outfitted } from '../art/outfit';
import { ULTI_ART } from '../art/ulti';
import { TEXTURES, dataUri, svg } from '../art/sprites';
import * as bosses from '../bosses';
import * as decoys from '../decoys';
import { EGGS } from '../eggs';
import type { GameMap, Violation } from '../core/types';
import * as violations from '../violations';

/** Gambar yang berubah mengikuti isi lemari Pak Soleh. */
const worn = (look: Look): Record<string, string> => ({
  ...Object.fromEntries(Object.entries(heroArt(look)).map(([pose, s]) => [`hero:${pose}`, s])),
  emak: emakArt(look.emak),
});

/**
 * Mengganti baju tokoh. Teksturnya dilukis ulang di tempat, karena World3D menyimpan
 * tekstur berdasarkan namanya.
 */
let dressing = 0;
export async function dress(game: Phaser.Game, look: Look): Promise<void> {
  const turn = ++dressing;
  await Promise.all(Object.entries(worn(look)).map(async ([key, source]) => {
    // Pak Soleh dari foto: barang dari lapak dipakaikan ke fotonya (outfit.ts).
    // Pose Mode Murka dan setelan kombo punya baju sendiri, jadi dibiarkan.
    if (key.startsWith('hero:') && photoFor(key)) {
      const name = photoName(key);
      if (!name || !dressable(name) || !game.textures.exists(key)) return;
      const art = await outfitted(name, look);
      if (turn !== dressing) return;
      const tex = game.textures.get(key) as Phaser.Textures.CanvasTexture;
      repaintWith(tex.getSourceImage() as HTMLCanvasElement, key, art);
      tex.refresh();
      return;
    }
    // Emak-emak dari foto: ganti fotonya sesuai emak yang dipakai.
    const photo = key === 'emak' ? PHOTOS[EMAK_PHOTO[look.emak] ?? 'emakBike'] : undefined;
    if (photo && game.textures.exists(key)) {
      const tex = game.textures.get(key) as Phaser.Textures.CanvasTexture;
      try {
        await repaintPhoto(tex.getSourceImage() as HTMLCanvasElement, key, photo);
        if (turn === dressing) tex.refresh();
        return;
      } catch {
        // Gagal: pakai gambar buatan kode di bawah.
      }
    }
    const img = new Image();
    img.src = dataUri(source);
    await img.decode();
    // Kalau pemain ganti baju lagi sebelum selesai, yang terakhir yang menang.
    if (turn !== dressing) return;
    const tex = game.textures.get(key) as Phaser.Textures.CanvasTexture;
    const c = tex.getContext();
    c.clearRect(0, 0, tex.width, tex.height);
    c.drawImage(img, 0, 0, tex.width, tex.height);
    tex.refresh();
  }));
}

/** Versi emas dari sebuah gambar: garisnya tetap gelap, isinya jadi kilau emas. */
export function gild(game: Phaser.Game, key: string): string {
  const name = `emas:${key}`;
  if (game.textures.exists(name)) return name;
  const from = game.textures.get(key).getSourceImage() as HTMLCanvasElement;
  const tex = game.textures.createCanvas(name, from.width, from.height)!;
  const c = tex.getContext();
  c.drawImage(from, 0, 0);
  const px = c.getImageData(0, 0, from.width, from.height);
  const d = px.data;
  for (let i = 0; i < d.length; i += 4) {
    const l = (d[i]! * 0.3 + d[i + 1]! * 0.59 + d[i + 2]! * 0.11) / 255;
    if (l < 0.22) continue;
    const t = Math.min(1, (l - 0.22) / 0.6);
    d[i] = 214 + 41 * t;
    d[i + 1] = 128 + 108 * t;
    d[i + 2] = 8 + 132 * t * t;
  }
  c.putImageData(px, 0, 0);
  tex.refresh();
  return name;
}

const a0 = (all: Record<string, string>): string => Object.values(all)[0]!;

/** Semua gambar di game: nama tekstur → SVG. */
function collect(maps: readonly GameMap[]): Record<string, string> {
  const all = { ...TEXTURES, ...ULTI_ART };
  Object.assign(all, worn(DEFAULT_LOOK));
  for (const [who, s] of Object.entries(CUTIN)) all[`cut:${who}`] = s;
  // Potret mata tambahan: Mode Murka, tiap ulti, dan emak-emak yang lebay. Tanpa foto, pakai potret lama.
  for (const key of ['rage', 'hero-teriak', 'hero-dingin', 'hero-haru']) all[`cut:${key}`] = CUTIN.hero;
  for (let i = 0; i < 4; i++) all[`cut:emak${i}`] = CUTIN.emak;
  // Pak Soleh Mode Murka dan setelan kombo, emak-emak versi ulti. Tanpa foto, pakai gambar biasa.
  const hero = heroArt(DEFAULT_LOOK);
  for (const pose of ['idle', 'dash', 'slap'] as const) all[`hero:rage-${pose}`] = hero[pose];
  for (const b of Object.values(bosses)) all[`cut:${b.id}`] = CUTIN.hero;
  all['emak:murka'] = emakArt('sendiri');
  // Emak dari lapak: bawa panci, dan rombongan satu RT. Tanpa foto, pakai gambar lama.
  all['emak:panci'] = emakArt('panci');
  all['emak:arisan'] = emakArt('arisan');
  all['cut:emak-panci'] = CUTIN.emak;
  all['cut:emak-arisan'] = CUTIN.emak;
  // Simbol emosi di kejadian viral. Tanpa foto, gambar sederhana.
  all['emosi:marah'] = svg(100, 100, '<path d="M42 12 Q42 42 12 42 M58 12 Q58 42 88 42 M42 88 Q42 58 12 58 M58 88 Q58 58 88 58" stroke="#d92323" stroke-width="12" fill="none"/>');
  all['emosi:ngeles'] = svg(100, 100, '<path d="M50 10 Q80 55 50 80 Q20 55 50 10Z" fill="#7fd0ff" stroke="#2a2233" stroke-width="6"/>');
  all['emosi:kaget'] = svg(100, 100, '<path d="M50 40 V8 M30 46 L10 20 M70 46 L90 20" stroke="#ffcf33" stroke-width="12"/>');
  // Kepulan asap "pof" anomali trotoar; tanpa foto, awan sederhana.
  all['fx:pof'] = svg(200, 140, '<path d="M30 110 Q0 80 30 60 Q30 20 75 30 Q100 0 135 25 Q185 20 175 65 Q200 95 165 115 Q100 135 30 110Z" fill="#fffdf5" stroke="#2a2233" stroke-width="7"/>');
  // Kereta tampak depan dan samping. Tanpa foto, muka sederhana.
  const kereta = (body: string, line: string): string => svg(200, 240, `<rect x="6" y="6" width="188" height="214" rx="26" fill="${body}" stroke="#2a2233" stroke-width="9"/><rect x="24" y="40" width="70" height="62" fill="#8fd0dc" stroke="#2a2233" stroke-width="7"/><rect x="106" y="40" width="70" height="62" fill="#8fd0dc" stroke="#2a2233" stroke-width="7"/><rect x="8" y="126" width="184" height="26" fill="${line}"/><circle cx="46" cy="176" r="15" fill="#fff3b0" stroke="#2a2233" stroke-width="6"/><circle cx="154" cy="176" r="15" fill="#fff3b0" stroke="#2a2233" stroke-width="6"/>`);
  const gerbong = (line: string): string => svg(360, 130, `<rect x="4" y="6" width="352" height="104" fill="#fffdf5" stroke="#2a2233" stroke-width="7"/><path d="M8 84 H352" stroke="${line}" stroke-width="12"/><path d="M24 44 H336" stroke="#5f8fa8" stroke-width="32" stroke-dasharray="40 14"/>`);
  // Atap dilihat dari atas, digambar kode: alur, sambungan, kotak AC, dan kipas lokomotif.
  const grill = (y: number, h: number, col: string): string => `<rect x="52" y="${y}" width="96" height="${h}" rx="8" fill="${col}" stroke="#2a2233" stroke-width="6"/>` + Array.from({ length: Math.floor((h - 14) / 12) }, (_, k) => `<path d="M64 ${y + 14 + k * 12} H136" stroke="#2a2233" stroke-width="4"/>`).join('');
  const fan = (y: number): string => `<circle cx="100" cy="${y}" r="42" fill="#5a5361" stroke="#2a2233" stroke-width="7"/><path d="M100 ${y - 34} V${y + 34} M66 ${y} H134 M76 ${y - 24} L124 ${y + 24} M124 ${y - 24} L76 ${y + 24}" stroke="#2a2233" stroke-width="7"/><circle cx="100" cy="${y}" r="9" fill="#a39ba8" stroke="#2a2233" stroke-width="4"/>`;
  const atap = (base: string, line: string, line2: string, parts: string): string => svg(200, 600, `<rect width="200" height="600" fill="${base}"/><rect width="13" height="600" fill="${line}"/><rect x="187" width="13" height="600" fill="${line}"/><rect x="13" width="7" height="600" fill="${line2}"/><rect x="180" width="7" height="600" fill="${line2}"/><path d="M40 0 V600 M160 0 V600" stroke="#8f87a3" stroke-width="4"/><path d="M20 100 H180 M20 200 H180 M20 300 H180 M20 400 H180 M20 500 H180" stroke="#8f87a3" stroke-width="3"/><path d="M30 60 q14 40 4 90 M168 330 q-12 60 0 110 M36 470 q10 30 2 70" stroke="#a08b78" stroke-width="7" opacity=".45" fill="none"/>${parts}<rect x="4" y="4" width="192" height="592" fill="none" stroke="#2a2233" stroke-width="8"/>`);
  const ac = grill(70, 110, '#c2bab0') + grill(420, 110, '#c2bab0');
  all['kereta:lokoAtap'] = atap('#f4f0e6', '#1746a2', '#ff7a3d', fan(90) + fan(190) + grill(262, 96, '#8f87a3') + fan(430) + '<rect x="78" y="500" width="44" height="60" fill="#3d3744" stroke="#2a2233" stroke-width="6"/>');
  all['kereta:lokoAtapG'] = atap('#d8d3e2', '#1746a2', '#ff7a3d', ac);
  all['kereta:komuterAtap'] = atap('#d8d3e2', '#e4312b', '#ffcf33', ac);
  all['kereta:komuterAtapP'] = atap('#d8d3e2', '#e4312b', '#ffcf33', grill(40, 90, '#c2bab0') + grill(480, 90, '#c2bab0') + '<path d="M58 240 L142 360 M142 240 L58 360 M44 300 H156" stroke="#2a2233" stroke-width="9"/>');
  all['kereta:loko'] = kereta('#fffdf5', '#ff7a3d');
  all['kereta:komuter'] = kereta('#e4312b', '#ffcf33');
  all['kereta:lokoSisi'] = gerbong('#1746a2');
  all['kereta:komuterSisi'] = gerbong('#e4312b');
  for (const g of [...GANGS, ...RAIL_GANGS]) { all[`warga:${g}`] = a0(all); if (GANGS.includes(g)) all[`warga:${g}:heboh`] = a0(all); }
  // Batasnya tidak penting di sini; kita cuma mengumpulkan gambarnya.
  for (const map of maps) for (const p of map.props({ left: -20, right: 20, far: -4, near: 4, crossL: -1, crossR: 1 })) if (p.kind === 'sprite') all[p.name] = p.svg;
  for (const a of [...Object.values(violations), ...Object.values(bosses), ...Object.values(decoys)]) {
    a.sprites.forEach((s, i) => (all[`${a.id}:${i}`] = s));
    // Rupa tambahan dari foto: lebih banyak varian daripada gambar buatan kode.
    const extra = PHOTO_FOR[a.id]?.length ?? 0;
    if (a.sprites.length) for (let i = a.sprites.length; i < extra; i++) all[`${a.id}:${i}`] = a.sprites[i % a.sprites.length]!;
    // Anomali yang kadang muncul sebagai kendaraan lain.
    for (const kind of ('kinds' in a ? a.kinds ?? [] : [])) {
      const n = PHOTO_FOR[`${a.id}.${kind}`]?.length ?? 0;
      for (let i = 0; i < n; i++) all[`${a.id}.${kind}:${i}`] = a.sprites[0]!;
    }
  }
  // Kerumunan kejadian viral dan motor yang tabrakan.
  for (let i = 0; i < 4; i++) all[`crowd:${i}`] = all[`ped${i}`] ?? a0(all);
  for (let i = 0; i < 3; i++) all[`crash:${i}`] = all[`ped${i}`] ?? a0(all);
  for (const v of Object.values<Violation>(violations)) for (const [part, s] of Object.entries(v.scene ?? {})) all[`${v.id}:${part}`] = s;
  for (const egg of EGGS) {
    for (const [who, a] of Object.entries(egg.cast)) all[`egg:${egg.id}:${who}`] = a.sprite;
    for (const p of egg.props ?? []) all[`egg:${egg.id}:${p.key}`] = p.sprite;
  }
  return all;
}

/** Kendaraan yang bisa lewat kapan saja, termasuk di belakang menu. */
const ALWAYS = ['motor', 'mobil', 'angkot', 'emak'];
/**
 * Gambar yang harus ada sebelum menu tampil: lokasi ini dan level awalnya. Sisanya (bos, kejadian
 * viral, lokasi lain, karakter langka) dimuat sambil pemain di menu atau di level 1.
 */
function isEarly(first: GameMap, maps: readonly GameMap[]): (key: string) => boolean {
  const props = (m: GameMap): string[] => m.props({ left: -20, right: 20, far: -4, near: 4, crossL: -1, crossR: 1 }).flatMap((p) => (p.kind === 'sprite' ? [p.name] : []));
  const mine = new Set(props(first));
  const other = new Set(maps.flatMap(props).filter((n) => !mine.has(n)));
  const early = [1, 2].map((n) => first.level(n));
  const ids = new Set([...ALWAYS, ...early.flatMap((l) => [...l.violations, ...l.decoys].map((x) => x.id))]);
  const casts = new Set<string>([...Object.values(violations), ...Object.values(bosses), ...Object.values(decoys)].map((x) => x.id));
  return (key) => {
    const [head, part] = key.split(/[:.]/) as [string, string?];
    if (['egg', 'crowd', 'crash', 'emosi', 'ulti'].includes(head) || other.has(head)) return false;
    if (head === 'kereta' || (head === 'warga' && part!.startsWith('rel'))) return !!first.train;
    if (head === 'cut' && part! in bosses) return false;
    return !casts.has(head) || ids.has(head);
  };
}

async function loadOne(game: Phaser.Game, key: string, source: string): Promise<void> {
  const img = new Image();
  img.src = dataUri(source);
  await img.decode();
  // Ada gambar dari Gemini/Flow: pakai itu, dengan ukuran gambar lamanya.
  const photo = photoFor(key);
  if (photo) {
    try {
      const c = await paintPhoto(key, photo, img.naturalWidth, img.naturalHeight, key.startsWith('hero:') && dressable(photoName(key) ?? '') ? HEADROOM : 0);
      game.textures.addCanvas(key, c);
      return;
    } catch {
      // Gagal dimuat: tetap pakai gambar buatan kode.
    }
  }
  // Tokoh egg tampil besar, jadi digambar dua kali lebih tajam.
  const k = key.startsWith('egg:') ? 2 : 1;
  const c = document.createElement('canvas');
  c.width = img.naturalWidth * k;
  c.height = img.naturalHeight * k;
  c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height);
  game.textures.addCanvas(key, c);
}

type Progress = (done: number) => void;

/**
 * Memuat gambar jadi tekstur dalam dua tahap. Selesai begitu tahap pertama siap;
 * hasilnya fungsi untuk memuat sisanya, sedikit demi sedikit supaya permainan tidak tersendat.
 */
export async function loadTextures(game: Phaser.Game, maps: readonly GameMap[], first: GameMap, progress?: Progress): Promise<(more?: Progress) => Promise<void>> {
  for (const [name, [size, paint]] of Object.entries(FX)) {
    const t = game.textures.createCanvas(`fx:${name}`, size, size)!;
    paint(t.getContext(), size);
    t.refresh();
  }
  const sky = game.textures.createCanvas('sky', 1024, 512)!;
  paintSky(sky.getContext(), 1024, 512);
  sky.refresh();
  const faces = new Set(first.props({ left: -20, right: 20, far: -4, near: 4, crossL: -1, crossR: 1 }).flatMap((p) => ('face' in p ? [p.face] : [])));
  await loadFacades((name) => faces.has(name));
  const list = Object.entries(collect(maps));
  const early = isEarly(first, maps);
  const now = list.filter(([key]) => early(key));
  const later = list.filter(([key]) => !early(key));
  let count = 0;
  await Promise.all(now.map(async ([key, source]) => {
    await loadOne(game, key, source);
    progress?.(++count / now.length);
  }));
  return async (more) => {
    let done = 0;
    const queue = [...later];
    const worker = async (): Promise<void> => {
      for (let job = queue.shift(); job; job = queue.shift()) {
        await loadOne(game, ...job);
        more?.(++done / later.length);
      }
    };
    await Promise.all([loadFacades((name) => !faces.has(name)), worker(), worker(), worker(), worker()]);
  };
}
