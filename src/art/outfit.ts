import { DEFAULT_LOOK, type Look } from './hero';
import { PHOTOS } from './photos';

/**
 * Memakaikan barang dari lapak ke foto Pak Soleh.
 *
 * Fotonya cuma satu setelan. Warna sarung, baju, dan sandal diganti lewat masker per pose
 * (scripts/olah-masker.py) dengan bayangan foto aslinya dipertahankan, dan motifnya ikut
 * miringnya badan. Kalau memakai topi, rambut di bawahnya dihapus dulu; kalau ganti kumis,
 * kumis bawaannya dicukur dulu. Jadi barangnya terlihat dipakai, bukan ditempel.
 */

interface Spot { x: number; y: number; w: number; tilt: number }
interface Pose {
  /** Tengah garis bawah topi dan lebarnya. Sama dengan HEAD di scripts/olah-masker.py. */
  hat: Spot;
  /** Tengah kumis dan lebarnya. */
  beard: Spot;
  /** Miringnya badan (derajat), untuk motif kain. */
  lean: number;
  /** Lambang di dada: titik tengah. */
  chest: { x: number; y: number };
  /** Kepalanya menoleh ke kiri. */
  left?: boolean;
}
export const ANCHORS: Readonly<Record<string, Pose>> = {
  heroIdle: { hat: { x: 0.43, y: 0.165, w: 0.355, tilt: 0 }, beard: { x: 0.505, y: 0.3, w: 0.2, tilt: 2 }, lean: 0, chest: { x: 0.43, y: 0.55 } },
  heroDash: { hat: { x: 0.635, y: 0.125, w: 0.335, tilt: 2 }, beard: { x: 0.695, y: 0.268, w: 0.195, tilt: 9 }, lean: 24, chest: { x: 0.56, y: 0.46 } },
  heroSlap: { hat: { x: 0.533, y: 0.125, w: 0.29, tilt: 3 }, beard: { x: 0.575, y: 0.268, w: 0.165, tilt: 10 }, lean: 14, chest: { x: 0.43, y: 0.49 } },
  heroSpin: { hat: { x: 0.465, y: 0.105, w: 0.27, tilt: -6 }, beard: { x: 0.44, y: 0.262, w: 0.165, tilt: -17 }, lean: 0, chest: { x: 0.5, y: 0.5 }, left: true },
  heroOops: { hat: { x: 0.49, y: 0.14, w: 0.52, tilt: 0 }, beard: { x: 0.555, y: 0.275, w: 0.31, tilt: 4 }, lean: 0, chest: { x: 0.45, y: 0.47 } },
  heroWhistle: { hat: { x: 0.45, y: 0.13, w: 0.345, tilt: 0 }, beard: { x: 0.565, y: 0.275, w: 0.125, tilt: 6 }, lean: 6, chest: { x: 0.42, y: 0.5 } },
};
/** Ruang kosong di atas kepala (bagian dari tinggi foto), supaya topi tidak terpotong. */
export const HEADROOM = 0.2;

const same = (a: unknown, b: unknown): boolean => JSON.stringify(a) === JSON.stringify(b);

const rgb = (hex: string): [number, number, number] => {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
const step = (a: number, b: number, x: number): number => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

const images = new Map<string, Promise<HTMLImageElement>>();
function image(name: string): Promise<HTMLImageElement> | null {
  const url = PHOTOS[name];
  if (!url) return null;
  let p = images.get(name);
  if (!p) {
    const img = new Image();
    img.src = url;
    p = img.decode().then(() => img);
    images.set(name, p);
  }
  return p;
}

/** Bisa dipakaikan baju: ada fotonya, maskernya, dan titik tempelnya. */
export const dressable = (name: string): boolean => !!PHOTOS[name] && !!PHOTOS[`mask-${name}`] && !!PHOTOS[`kepala-${name}`] && name in ANCHORS;

const canvas = (w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d', { willReadFrequently: true })!];
};
function pixels(img: CanvasImageSource, w: number, h: number): Uint8ClampedArray {
  const [, g] = canvas(w, h);
  g.drawImage(img, 0, 0, w, h);
  return g.getImageData(0, 0, w, h).data;
}

/** Foto pose `name` yang sudah memakai `look`, dengan HEADROOM di atasnya. */
export async function outfitted(name: string, look: Look): Promise<HTMLCanvasElement> {
  const pose = ANCHORS[name]!;
  const [photo, mask, head] = await Promise.all([image(name)!, image(`mask-${name}`)!, image(`kepala-${name}`)!]);
  const W = photo.naturalWidth;
  const H = photo.naturalHeight;
  const pad = Math.round(H * HEADROOM);
  const [body, g] = canvas(W, H);
  g.drawImage(photo, 0, 0);
  const px = g.getImageData(0, 0, W, H);
  const cover = pixels(head, W, H);
  recolor(px, pixels(mask, W, H), W, H, look, pose);
  const hat = look.hat === 'peci' || look.hat === 'blangkon' ? look.hat : null;
  const beard = look.beard === 'lele' ? await image('accLele') : look.beard === 'baplang' ? await image('accBaplang') : null;
  if (beard) shave(px, cover, W, H);
  const [hand, hg] = canvas(W, H);
  if (hat) {
    const keep = new ImageData(new Uint8ClampedArray(px.data), W, H);
    for (let i = 0; i < px.data.length; i += 4) {
      if (cover[i]! > 127) px.data[i + 3] = 0;
      if (cover[i + 2]! <= 127) keep.data[i + 3] = 0;
    }
    hg.putImageData(keep, 0, 0);
  }
  g.putImageData(px, 0, 0);

  const [out, o] = canvas(W, H + pad);
  o.drawImage(body, 0, pad);
  o.translate(0, pad);
  if (beard) {
    const s = pose.beard;
    const w = s.w * W * (look.beard === 'lele' ? 1.3 : 1.42);
    const h = (w * beard.naturalHeight) / beard.naturalWidth;
    place(o, s, W, H, pose.left, () => o.drawImage(beard, -w / 2, look.beard === 'lele' ? -h * 0.14 : -h * 0.52, w, h));
  }
  if (hat) {
    const w = pose.hat.w * W;
    if (hat === 'peci') place(o, pose.hat, W, H, pose.left, () => peci(o, w));
    else {
      const art = (await image('accBlangkon'))!;
      const bw = w * 1.24;
      const bh = (bw * art.naturalHeight) / art.naturalWidth;
      place(o, pose.hat, W, H, pose.left, () => o.drawImage(art, -bw * 0.52, -bh * 0.76, bw, bh));
    }
    o.drawImage(hand, 0, 0);
  }
  return out;
}

function place(o: CanvasRenderingContext2D, s: Spot, W: number, H: number, left: boolean | undefined, draw: () => void): void {
  o.save();
  o.translate(s.x * W, s.y * H);
  o.rotate((s.tilt * Math.PI) / 180);
  if (left) o.scale(-1, 1);
  draw();
  o.restore();
}

/** Peci: bagian bawahnya melengkung mengikuti dahi, atasnya sedikit lebih sempit. */
function peci(o: CanvasRenderingContext2D, w: number): void {
  const h = w * 0.4;
  const half = w * 0.53;
  const shape = (): void => {
    o.beginPath();
    o.moveTo(-half, 0);
    o.quadraticCurveTo(0, h * 0.24, half, 0);
    o.lineTo(half * 0.9, -h);
    o.quadraticCurveTo(0, -h * 1.17, -half * 0.88, -h * 0.94);
    o.closePath();
  };
  o.lineJoin = 'round';
  shape();
  const shade = o.createLinearGradient(-half, 0, half, 0);
  shade.addColorStop(0, '#17141f');
  shade.addColorStop(0.45, '#2b2738');
  shade.addColorStop(0.62, '#3a3549');
  shade.addColorStop(1, '#1b1824');
  o.fillStyle = shade;
  o.fill();
  o.save();
  o.clip();
  // Kilau beludru, dan lipatan khas di tengah atasnya.
  o.fillStyle = 'rgb(255 255 255 / .13)';
  o.beginPath();
  o.moveTo(half * 0.18, -h * 1.2);
  o.lineTo(half * 0.42, -h * 1.2);
  o.lineTo(half * 0.5, h * 0.3);
  o.lineTo(half * 0.32, h * 0.3);
  o.fill();
  o.strokeStyle = 'rgb(255 255 255 / .2)';
  o.lineWidth = w * 0.012;
  o.beginPath();
  o.moveTo(-half * 0.86, -h * 0.84);
  o.quadraticCurveTo(0, -h * 1.05, half * 0.88, -h * 0.88);
  o.stroke();
  o.restore();
  shape();
  o.strokeStyle = '#120d18';
  o.lineWidth = w * 0.03;
  o.stroke();
}

/** Mencukur kumis bawaan: diganti warna kulit di sekitarnya. */
function shave(px: ImageData, cover: Uint8ClampedArray, W: number, H: number): void {
  const d = px.data;
  let [r, g, b, n] = [0, 0, 0, 0];
  let [top, low] = [H, 0];
  for (let i = 0; i < d.length; i += 4) if (cover[i + 1]! > 127) { const y = Math.floor(i / 4 / W); top = Math.min(top, y); low = Math.max(low, y); }
  // Rata-rata kulit terang di pita wajah yang sama.
  for (let y = top; y <= low; y++) for (let x = 0; x < W; x++) {
    const i = (y * W + x) * 4;
    if (cover[i + 1]! > 127 || d[i]! < 215 || d[i + 1]! < 130 || d[i + 1]! > 200 || d[i + 2]! > 150 || d[i + 3]! < 250) continue;
    r += d[i]!; g += d[i + 1]!; b += d[i + 2]!; n++;
  }
  if (!n) return;
  for (let i = 0; i < d.length; i += 4) if (cover[i + 1]! > 127) { d[i] = r / n; d[i + 1] = g / n; d[i + 2] = b / n; }
}

/** Motif kain: satu petak kecil yang diulang dan diputar mengikuti badan. Kosong berarti polos. */
function weave(W: number, H: number, size: number, lean: number, draw: (c: CanvasRenderingContext2D, s: number) => void): Uint8ClampedArray {
  const [tile, t] = canvas(size, size);
  draw(t, size);
  const [, g] = canvas(W, H);
  g.translate(W / 2, H / 2);
  g.rotate((lean * Math.PI) / 180);
  g.fillStyle = g.createPattern(tile, 'repeat')!;
  g.fillRect(-W * 1.5, -H * 1.5, W * 3, H * 3);
  return g.getImageData(0, 0, W, H).data;
}
/** Mega mendung: awan berlapis, berselang dua warna. */
const clouds = (a: string, b: string) => (c: CanvasRenderingContext2D, s: number): void => {
  const puff = (x: number, y: number, color: string): void => {
    for (const [r, on] of [[1, true], [0.7, false], [0.42, true]] as const) {
      c.globalCompositeOperation = on ? 'source-over' : 'destination-out';
      c.fillStyle = color;
      c.beginPath();
      for (const [dx, dy, k] of [[0, 0, 0.17], [-0.15, 0.06, 0.12], [0.15, 0.06, 0.12], [0.26, 0.09, 0.07], [-0.26, 0.09, 0.07]] as const) {
        c.moveTo(x + dx * s * r + k * s * r, y + dy * s * r);
        c.arc(x + dx * s * r, y + dy * s * r, k * s * r, 0, 7);
      }
      c.fill();
    }
    c.globalCompositeOperation = 'source-over';
  };
  puff(s * 0.3, s * 0.24, a);
  puff(s * 0.72, s * 0.72, b);
};
/** Gajah tidur di atas awan, dengan bintang. */
const sleepy = (white: string, star: string) => (c: CanvasRenderingContext2D, s: number): void => {
  const dot = (x: number, y: number, rx: number, ry: number, color: string): void => {
    c.fillStyle = color;
    c.beginPath();
    c.ellipse(x * s, y * s, rx * s, ry * s, 0, 0, 7);
    c.fill();
  };
  for (const [x, y] of [[0.3, 0.3], [0.74, 0.78]] as const) {
    dot(x, y + 0.09, 0.22, 0.07, white);
    dot(x - 0.12, y + 0.05, 0.08, 0.07, white);
    dot(x + 0.01, y, 0.15, 0.09, '#9aa3bd');
    dot(x - 0.13, y + 0.02, 0.075, 0.07, '#9aa3bd');
    dot(x - 0.09, y + 0.01, 0.045, 0.055, '#e7a9bd');
  }
  c.fillStyle = star;
  for (const [x, y] of [[0.78, 0.2], [0.2, 0.75]] as const) {
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const [r, a] = [i % 2 ? 0.035 : 0.085, (i / 10) * Math.PI * 2 - Math.PI / 2];
      c.lineTo((x + Math.cos(a) * r) * s, (y + Math.sin(a) * r) * s);
    }
    c.fill();
  }
};
/** Soang terbang di antara awan emas. */
const geese = (gold: string) => (c: CanvasRenderingContext2D, s: number): void => {
  c.fillStyle = gold;
  for (const [x, y] of [[0.72, 0.24], [0.24, 0.74]] as const) for (const [dx, k] of [[-0.09, 0.05], [0, 0.075], [0.1, 0.05]] as const) {
    c.beginPath();
    c.arc((x + dx) * s, (y - k * 0.3) * s, k * s, 0, 7);
    c.fill();
  }
  c.fillStyle = c.strokeStyle = '#fff6e6';
  c.lineWidth = s * 0.045;
  c.lineCap = 'round';
  for (const [x, y] of [[0.26, 0.26], [0.74, 0.76]] as const) {
    c.beginPath();
    c.ellipse(x * s, y * s, 0.12 * s, 0.055 * s, -0.25, 0, 7);
    c.fill();
    c.beginPath();
    c.moveTo((x + 0.09) * s, (y - 0.03) * s);
    c.quadraticCurveTo((x + 0.12) * s, (y - 0.12) * s, (x + 0.19) * s, (y - 0.12) * s);
    c.stroke();
    c.beginPath();
    c.moveTo((x - 0.02) * s, y * s);
    c.lineTo((x - 0.1) * s, (y - 0.17) * s);
    c.lineTo((x + 0.05) * s, (y - 0.03) * s);
    c.fill();
  }
};

/** Songket: belah ketupat benang emas. */
const diamonds = (gold: string, pale: string) => (c: CanvasRenderingContext2D, s: number): void => {
  const gem = (x: number, y: number, r: number, color: string, w = 0): void => {
    c.beginPath();
    c.moveTo(x * s, (y - r) * s);
    c.lineTo((x + r) * s, y * s);
    c.lineTo(x * s, (y + r) * s);
    c.lineTo((x - r) * s, y * s);
    c.closePath();
    if (w) { c.strokeStyle = color; c.lineWidth = w * s; c.stroke(); } else { c.fillStyle = color; c.fill(); }
  };
  gem(0.5, 0.5, 0.42, gold, 0.07);
  gem(0.5, 0.5, 0.16, pale);
  for (const [x, y] of [[0, 0], [1, 0], [0, 1], [1, 1]] as const) gem(x, y, 0.13, gold);
};
/** Kemeja pantai: bunga sepatu dan daun. */
const beach = (petal: string) => (c: CanvasRenderingContext2D, s: number): void => {
  for (const [x, y] of [[0.27, 0.28], [0.75, 0.76]] as const) {
    c.fillStyle = '#bff0c0';
    for (const a of [0.5, 2.4, 4.3]) {
      c.beginPath();
      c.ellipse((x + Math.cos(a) * 0.2) * s, (y + Math.sin(a) * 0.2) * s, 0.13 * s, 0.05 * s, a, 0, 7);
      c.fill();
    }
    c.fillStyle = petal;
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      c.beginPath();
      c.arc((x + Math.cos(a) * 0.09) * s, (y + Math.sin(a) * 0.09) * s, 0.075 * s, 0, 7);
      c.fill();
    }
    c.fillStyle = '#ffd23f';
    c.beginPath();
    c.arc(x * s, y * s, 0.045 * s, 0, 7);
    c.fill();
  }
};

/** Lambang Partai Sendal Jepit di dada: ledakan kuning dan sepasang sandal. */
function badge(W: number, H: number, pose: Pose): Uint8ClampedArray {
  const [, g] = canvas(W, H);
  g.translate(pose.chest.x * W, pose.chest.y * H);
  g.rotate((pose.lean * Math.PI) / 180);
  const r = pose.hat.w * W * 0.33;
  g.fillStyle = '#ffcf1f';
  g.beginPath();
  for (let i = 0; i < 24; i++) {
    const [k, a] = [i % 2 ? 0.72 : 1, (i / 24) * Math.PI * 2];
    g.lineTo(Math.cos(a) * r * k, Math.sin(a) * r * k);
  }
  g.fill();
  for (const side of [-1, 1]) {
    g.save();
    g.translate(side * r * 0.24, side * r * 0.06);
    g.rotate(0.5);
    g.fillStyle = '#f3e2bd';
    g.strokeStyle = '#2a2233';
    g.lineWidth = r * 0.07;
    g.beginPath();
    g.ellipse(0, 0, r * 0.2, r * 0.44, 0, 0, 7);
    g.fill();
    g.stroke();
    g.strokeStyle = '#1f6fd0';
    g.lineWidth = r * 0.12;
    g.beginPath();
    g.moveTo(-r * 0.14, r * 0.08);
    g.lineTo(0, -r * 0.2);
    g.lineTo(r * 0.14, r * 0.08);
    g.stroke();
    g.restore();
  }
  return g.getImageData(0, 0, W, H).data;
}

function recolor(px: ImageData, mask: Uint8ClampedArray, W: number, H: number, look: Look, pose: Pose): void {
  const d = px.data;
  const lum = (i: number): number => (d[i]! * 0.3 + d[i + 1]! * 0.59 + d[i + 2]! * 0.11) / 255;
  const sarong = same(look.sarong, DEFAULT_LOOK.sarong) ? null : look.sarong;
  const shirt = same(look.shirt, DEFAULT_LOOK.shirt) ? null : look.shirt;
  const slipper = same(look.slipper, DEFAULT_LOOK.slipper) ? null : look.slipper;
  if (!sarong && !shirt && !slipper) return;
  // Terang rata-rata tiap bagian: warna baru dikalikan terang-gelap foto terhadap angka ini.
  const mid = [0, 1, 2].map((k) => {
    let [sum, n] = [0, 0];
    for (let i = 0; i < d.length; i += 4) if (mask[i + k]! > 127 && lum(i) > 0.25) { sum += lum(i); n++; }
    return n ? sum / n : 1;
  });
  const unit = pose.hat.w * W;
  const { line = '#ffffff', extra = line } = sarong ?? {};
  const cloth = sarong?.kind === 'garis' ? weave(W, H, Math.round(unit * 0.17), pose.lean + 28, (c, s) => { c.fillStyle = line; c.fillRect(0, 0, s * 0.36, s); })
    : sarong?.kind === 'batik' ? weave(W, H, Math.round(unit * 0.5), pose.lean, clouds(line, extra))
      : sarong?.kind === 'gajah' ? weave(W, H, Math.round(unit * 0.56), pose.lean, sleepy(line, extra))
        : sarong?.kind === 'songket' ? weave(W, H, Math.round(unit * 0.3), pose.lean, diamonds(line, extra)) : null;
  const print = shirt?.kind === 'soang' ? weave(W, H, Math.round(unit * 0.56), pose.lean, geese(shirt.b))
    : shirt?.kind === 'pantai' ? weave(W, H, Math.round(unit * 0.5), pose.lean, beach(shirt.b)) : null;
  const logo = shirt?.kind === 'partai' ? badge(W, H, pose) : null;
  /** Masker yang tepinya dihaluskan, supaya tidak bergerigi. */
  const soft = (p: number, k: number): number => {
    const x = p % W;
    const y = (p - x) / W;
    let sum = 0;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const [a, b] = [Math.min(W - 1, Math.max(0, x + dx)), Math.min(H - 1, Math.max(0, y + dy))];
      sum += mask[(b * W + a) * 4 + k]!;
    }
    return sum / 2295;
  };
  const blend = (i: number, c: readonly number[], r: number, a: number): void => {
    const glow = Math.max(0, Math.min(1, (r - 1) * 0.9));
    for (let k = 0; k < 3; k++) {
      const v = c[k]! * Math.min(1, r) + (255 - c[k]!) * glow * 0.5;
      d[i + k] = d[i + k]! + (v - d[i + k]!) * a;
    }
  };
  const mix = (a: readonly number[], b: readonly number[], t: number): number[] => a.map((v, k) => v + (b[k]! - v) * t);
  /** Warna dasar yang ditimpa motifnya. */
  const ink = (base: readonly number[], art: Uint8ClampedArray, i: number): number[] => mix(base, [art[i]!, art[i + 1]!, art[i + 2]!], art[i + 3]! / 255);
  const c = {
    base: rgb(sarong?.base ?? '#000000'), line: rgb(sarong?.line ?? '#000000'), a: rgb(shirt?.a ?? '#000000'),
    sole: rgb(slipper?.sole ?? '#000000'), strap: rgb(slipper?.strap ?? '#000000'),
  };
  for (let p = 0; p < W * H; p++) {
    const i = p * 4;
    if (sarong) {
      const m = soft(p, 0);
      if (m > 0) {
        const r = lum(i) / mid[0]!;
        // Kotak-kotak memakai garis terang yang memang ada di kain fotonya.
        if (cloth) blend(i, ink(c.base, cloth, i), 0.35 + 0.65 * Math.min(r, 1.08), r < 0.55 ? m * step(0.12, 0.55, r) : m);
        else blend(i, mix(c.base, c.line, step(1.05, 1.5, r)), Math.min(1.05, r), m);
        continue;
      }
    }
    if (shirt) {
      const m = soft(p, 1);
      if (m > 0) {
        const r = lum(i) / mid[1]!;
        let color: number[] = c.a;
        if (print) color = ink(c.a, print, i);
        if (logo) color = ink(c.a, logo, i);
        // Sutra: bayangan dan kilaunya lebih tegas.
        blend(i, color, shirt.kind === 'soang' ? 1 + (r - 1) * 1.7 : r, m);
        continue;
      }
    }
    if (slipper) {
      const m = soft(p, 2);
      if (m <= 0) continue;
      const r = lum(i) / mid[2]!;
      blend(i, mix(c.strap, c.sole, step(0.72, 0.95, r)), r < 0.45 ? r : 0.35 + r * 0.65, m);
    }
  }
}
