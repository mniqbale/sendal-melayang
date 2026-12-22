import { svg } from '../../art/sprites';
import type { Frame, GameMap, Prop } from '../../core/types';
import { hasFacade } from '../../art/photos';

const INK = '#2a2233';
type C = CanvasRenderingContext2D;

const rect = (c: C, x: number, y: number, w: number, h: number, fill: string, line = 6): void => {
  c.fillStyle = fill;
  c.fillRect(x, y, w, h);
  if (!line) return;
  c.strokeStyle = INK;
  c.lineWidth = line;
  c.strokeRect(x, y, w, h);
};

/** Ruko dua lantai: rolling door atau etalase, jendela, dan papan nama kosong. */
const shop = (wall: string, sign: string, door: string) => (c: C): void => {
  rect(c, 0, 0, 256, 256, wall, 10);
  for (const x of [26, 98, 170]) {
    rect(c, x, 26, 60, 64, '#3f6d80');
    c.fillStyle = '#8fd0dc';
    c.beginPath();
    c.moveTo(x + 8, 84); c.lineTo(x + 40, 32); c.lineTo(x + 54, 32); c.lineTo(x + 22, 84);
    c.fill();
  }
  rect(c, 10, 108, 236, 34, sign);
  c.fillStyle = '#fffdf5';
  for (const [x, w] of [[34, 60], [104, 36], [150, 70]] as const) c.fillRect(x, 120, w, 10);
  rect(c, 24, 152, 92, 104, door);
  c.lineWidth = 4;
  for (let y = 166; y < 250; y += 13) { c.beginPath(); c.moveTo(26, y); c.lineTo(114, y); c.stroke(); }
  rect(c, 132, 152, 100, 104, '#4b3a55');
  rect(c, 140, 196, 84, 18, '#c98a5e', 4);
  for (const [x, k] of [[150, '#e4312b'], [172, '#ffcf33'], [196, '#3aa655']] as const) { c.fillStyle = k; c.fillRect(x, 178, 14, 18); }
};

/** Rumah satu lantai: pintu, jendela, dan teras. */
const house = (wall: string, door: string) => (c: C): void => {
  rect(c, 0, 0, 256, 256, wall, 10);
  rect(c, 100, 92, 56, 164, door);
  for (const x of [22, 176]) {
    rect(c, x, 100, 58, 70, '#8fd0dc');
    c.beginPath();
    c.moveTo(x + 29, 100); c.lineTo(x + 29, 170); c.moveTo(x, 135); c.lineTo(x + 58, 135);
    c.stroke();
  }
  rect(c, 0, 0, 256, 44, '#a8523a', 8);
  for (let x = 0; x < 256; x += 32) rect(c, x, 0, 32, 44, x % 64 ? '#c96650' : '#a8523a', 4);
};

const tower = (wall: string, win: string) => (c: C): void => {
  rect(c, 0, 0, 256, 256, wall, 8);
  let seed = 7;
  for (let y = 18; y < 246; y += 30) for (let x = 18; x < 236; x += 38) {
    seed = (seed * 16807) % 2147483647;
    c.fillStyle = seed % 5 < 3 ? win : '#2f6377';
    c.fillRect(x, y, 25, 18);
  }
};

const stripes = (color: string) => (c: C): void => {
  for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#fffdf5' : color; c.fillRect(i * 32, 0, 32, 256); }
  c.strokeStyle = INK;
  c.lineWidth = 16;
  c.strokeRect(0, 0, 256, 256);
};

export const faces: GameMap['faces'] = {
  shopA: shop('#f2a65a', '#d92323', '#8fb7c4'),
  shopB: shop('#f4f0e6', '#1746a2', '#d9a05b'),
  shopC: shop('#e8836b', '#12833f', '#c9c4d4'),
  shopD: shop('#9cc9a3', '#7b3fa0', '#e8d7a8'),
  towerA: tower('#3c8291', '#ffe09a'),
  towerB: tower('#5aa3a8', '#d6f2ea'),
  tentR: stripes('#d92323'),
  tentB: stripes('#1746a2'),
  tentG: stripes('#12833f'),
  tentY: stripes('#f2a30f'),
  houseA: house('#f7cf6b', '#12833f'),
  houseB: house('#9cd3c9', '#a8324a'),
  houseC: house('#f4f0e6', '#1746a2'),
  // Khas pinggir rel. Gambarnya di assets/sprites/faceRel*.webp.
  petak: house('#c9a27a', '#5f8fa8'),
  warungRel: shop('#4f8fd0', '#d9a05b', '#8fb7c4'),
  kontrakan: house('#b5654a', '#7fae88'),
  tembokRel: (c) => { rect(c, 0, 0, 256, 256, '#a59d98', 10); for (let y = 50; y < 256; y += 52) rect(c, 0, y, 256, 2, '#6b6470', 2); },
  bengkel: shop('#c9c4d4', '#6b6480', '#8fb7c4'),
  warkop: shop('#d9a05b', '#a8523a', '#e8d7a8'),
  towerC: tower('#e8dcc0', '#8fd0dc'),
  rukoKuning: shop('#f2c230', '#fffdf5', '#1746a2'),
  // Tampak depan dari gambar (assets/sprites/face*.webp). Kalau gambarnya belum ada, pakai ruko biasa.
  indoApril: shop('#d92323', '#1746a2', '#ffcf33'),
  pecelLele: stripes('#d92323'),
  sepatu: shop('#f4f0e6', '#7b3fa0', '#d9a05b'),
  gangMasjid: house('#f4f0e6', '#12833f'),
  parkir: shop('#c9c4d4', '#f2a30f', '#8fb7c4'),
  ruko: shop('#d9d2c0', '#6b6480', '#8fb7c4'),
  kelontong: shop('#9cc9a3', '#d92323', '#e8d7a8'),
  gate: (c) => {
    rect(c, 0, 0, 256, 256, '#d92323', 14);
    rect(c, 22, 40, 212, 176, '#fffdf5', 10);
    c.fillStyle = '#12833f';
    c.font = '92px "Lilita One", sans-serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.setTransform(0.72, 0, 0, 1.5, 128, 132);
    c.fillText('PASAR', 0, 0);
    c.resetTransform();
  },
};

/** Tiang beton dengan trafo, cadangan kalau gambarnya belum ada. */
export const tiang = svg(60, 240, `<rect x="24" y="6" width="12" height="232" fill="#c9c4d4" stroke="${INK}" stroke-width="4"/><rect x="4" y="22" width="52" height="8" fill="#6b6480" stroke="${INK}" stroke-width="3"/><rect x="14" y="60" width="32" height="40" rx="4" fill="#8f87a3" stroke="${INK}" stroke-width="4"/>`);

/** Cadangan sederhana untuk hiasan yang punya gambar sendiri. */
const palm = svg(140, 180, `<path d="M58 178 Q60 110 78 60" stroke="${INK}" stroke-width="16" fill="none"/><path d="M58 178 Q60 110 78 60" stroke="#b98a52" stroke-width="9" fill="none"/><path d="M78 60 Q40 20 8 50 Q44 44 78 60Z M78 60 Q90 8 132 34 Q100 36 78 60Z M78 60 Q30 60 22 100 Q50 72 78 60Z M78 60 Q124 66 130 104 Q104 74 78 60Z" fill="#4fb548" stroke="${INK}" stroke-width="5"/>`);
const rooster = svg(80, 80, `<path d="M14 44 Q0 14 30 26 Q44 40 54 18 Q66 20 62 40 Q58 62 38 62 Q22 62 14 44Z" fill="#c2571a" stroke="${INK}" stroke-width="5"/><path d="M36 62 V76 M46 60 V76" stroke="${INK}" stroke-width="5"/>`);
const parked = svg(150, 100, `<circle cx="32" cy="74" r="20" fill="#4a4458" stroke="${INK}" stroke-width="6"/><circle cx="116" cy="74" r="20" fill="#4a4458" stroke="${INK}" stroke-width="6"/><path d="M30 60 L70 40 L100 62 L112 30" stroke="#e4312b" stroke-width="14" fill="none"/>`);
const arch = svg(200, 150, `<path d="M30 148 V50 L100 14 L170 50 V148" stroke="#c98a5e" stroke-width="16" fill="none"/><path d="M36 54 H164 V70 H36Z" fill="#e4312b" stroke="${INK}" stroke-width="4"/>`);

export const tree = svg(120, 180, `<path d="M54 178 Q60 120 52 84 M60 178 Q66 120 62 80" stroke="${INK}" stroke-width="20"/><path d="M57 176 Q63 120 57 82" stroke="#8a5a3a" stroke-width="13" fill="none"/>
  <path d="M20 88 Q-4 70 12 48 Q10 20 40 20 Q58 -6 84 16 Q114 20 108 50 Q124 74 98 90 Q80 108 60 96 Q36 110 20 88Z" fill="#3aa655" stroke="${INK}" stroke-width="6"/><path d="M30 60 Q34 38 54 40 M66 34 Q88 32 92 54 M40 80 Q56 86 70 76" stroke="#7ed957" stroke-width="6" fill="none"/>`);
export const cart = svg(150, 150, `<path d="M18 46 L132 46 L124 18 L26 18Z" fill="#d92323" stroke="${INK}" stroke-width="5"/><path d="M46 18 L42 46 M74 18 V46 M102 18 L108 46" stroke="#fffdf5" stroke-width="12"/>
  <path d="M28 46 V82 M122 46 V82" stroke="${INK}" stroke-width="6"/><rect x="20" y="80" width="110" height="42" fill="#2d9cb0" stroke="${INK}" stroke-width="5"/><rect x="34" y="56" width="50" height="24" fill="#bfe9f2" stroke="${INK}" stroke-width="4"/>
  <path d="M90 80 q0 -18 14 -18 q14 0 14 18z" fill="#c9c4d4" stroke="${INK}" stroke-width="4"/><circle cx="46" cy="128" r="17" fill="${INK}"/><circle cx="46" cy="128" r="8" fill="#c9c4d4"/><circle cx="106" cy="128" r="17" fill="${INK}"/><circle cx="106" cy="128" r="8" fill="#c9c4d4"/>`);

const pick = <T>(list: readonly T[], i: number): T => list[i % list.length]!;

/**
 * Tiang listrik rapat, kabelnya kusut berlapis (khas jalan di Indonesia). Tiang dekat
 * tiap 1,6 satuan, sebagian pakai gambar tiang beton dengan trafo.
 */
export function poleRow(out: Prop[], f: Frame, front: number): void {
  const poles: number[] = [];
  for (let x = f.left - 1; x <= f.right + 1; x += 1.6) if (x < f.crossL - 0.3 || x > f.crossR + 0.3) poles.push(x);
  poles.forEach((x, k) => {
    if (k % 3 === 1) out.push({ kind: 'sprite', name: 'tiangListrik', svg: tiang, x, z: front + 0.45, h: 3.8 });
    else out.push({ kind: 'pole', x, z: front + 0.45, h: 3.5 });
  });
  for (let k = 0; k < poles.length - 1; k++) {
    if (poles[k + 1]! - poles[k]! > 2) continue;
    // Dua sampai tiga lapis kabel, tingginya beda-beda biar kusut.
    for (let n = 0; n < 2 + (k % 2); n++) out.push({ kind: 'cable', x1: poles[k]!, x2: poles[k + 1]!, z: front + 0.45 + n * 0.02, y: 3.4 - n * 0.22 });
  }
}

/** Perempatan kota: ruko rapat, gedung tinggi, dan jalan simpang ke belakang. */
export function cityProps(f: Frame): Prop[] {
  const out: Prop[] = [];
  // Deretan khas kota kecil: minimarket, ruko, pecel lele, kelontong, parkiran, lapak sepatu, gang ke masjid.
  const shops = ['indoApril', 'ruko', 'pecelLele', 'rukoKuning', 'kelontong', 'gangMasjid', 'parkir', 'sepatu', 'rukoKuning', 'warkop', 'bengkel'];
  const walls = [0xd98a42, 0xd9d2c0, 0xc96650, 0x7fae88];
  const tents = ['tentB', 'tentR', 'tentG'];
  const front = f.far - 1.5;

  // Dua sisi jalan: deretan ruko, warung tenda, pohon, dan gerobak.
  let i = 0;
  for (const side of [-1, 1] as const) {
    const start = side < 0 ? f.crossL - 0.35 : f.crossR + 0.35;
    const end = side < 0 ? f.left - 4 : f.right + 4;
    for (let x = start; (end - x) * side > 0; i++) {
      const w = 2.2 + (i % 3) * 0.35;
      const cx = x + (side * w) / 2;
      out.push({ kind: 'building', x: cx, z: front, w, h: 2.5 + ((i * 7) % 5) * 0.22, d: 2.4, color: pick(walls, i), face: pick(shops, i) });
      // Tenda garis-garis lama cuma dipasang di toko yang belum punya gambar muka (gambarnya sudah ada kanopinya).
      if (i % 2 === 0 && !hasFacade(pick(shops, i))) out.push({ kind: 'tent', x: cx, z: front + 0.05, w: w * 0.86, face: pick(tents, i / 2) });
      if (i % 3 === 1) out.push({ kind: 'sprite', name: 'tree', svg: tree, x: cx + side * 0.9, z: front + 0.75, h: 2.1 });
      if (i % 4 === 2) out.push({ kind: 'sprite', name: 'cart', svg: cart, x: cx, z: front + 0.8, h: 1.15 });
      if (i % 5 === 3) out.push({ kind: 'sprite', name: 'kucing', svg: parked, x: cx - side * 0.4, z: front + 0.85, h: 0.95 });
      x += side * (w + 0.06);
    }
    // Jalan simpang terus ke belakang, diapit ruko.
    for (let k = 0; k < 4; k++) {
      out.push({ kind: 'building', x: start + side * 1.2, z: front - 2.6 - k * 2.7, w: 2.4, h: 3 + (k % 2) * 0.8, d: 2.5, color: pick(walls, k + (side > 0 ? 1 : 3)), face: pick(shops, k) });
    }
  }
  // Gapura tujuhbelasan di mulut jalan simpang.
  const span = f.crossR - f.crossL;
  out.push({ kind: 'sprite', name: 'gapura', svg: arch, x: (f.crossL + f.crossR) / 2, z: front - 0.4, h: span * 1.15 });
  // Gedung tinggi di kejauhan.
  for (let k = 0, x = f.left - 5; x < f.right + 5; k++) {
    const w = 1.9 + (k % 4) * 0.5;
    const overStreet = x + w > f.crossL - 0.4 && x < f.crossR + 0.4;
    const z = front - (overStreet ? 15 : 4.6 + (k % 3) * 2.3);
    out.push({ kind: 'building', x: x + w / 2, z, w, h: 6 + ((k * 5) % 7) * 0.9, d: 2, color: k % 2 ? 0x3c8291 : 0x5aa3a8, face: pick(['towerB', 'towerA', 'towerC'], k) });
    x += w + 0.25;
  }
  poleRow(out, f, front);
  return out;
}

const hut = svg(150, 170, `<path d="M10 62 L75 14 L140 62Z" fill="#a8523a" stroke="${INK}" stroke-width="6"/><rect x="24" y="62" width="102" height="104" fill="#fffdf5" stroke="${INK}" stroke-width="6"/><rect x="36" y="76" width="46" height="36" fill="#8fd0dc" stroke="${INK}" stroke-width="5"/><rect x="92" y="78" width="26" height="88" fill="#1746a2" stroke="${INK}" stroke-width="5"/><path d="M24 128 H92" stroke="#e4312b" stroke-width="12"/><circle cx="58" cy="98" r="10" fill="#d99a6c" stroke="${INK}" stroke-width="3"/><path d="M46 94 h24 l-3 -9 h-18z" fill="#1746a2"/>`);
const crates = svg(170, 110, `<rect x="6" y="54" width="72" height="50" fill="#c98a5e" stroke="${INK}" stroke-width="5"/><rect x="86" y="54" width="76" height="50" fill="#c98a5e" stroke="${INK}" stroke-width="5"/><path d="M6 72 H78 M6 88 H78 M86 72 H162 M86 88 H162" stroke="${INK}" stroke-width="3"/>
  <g stroke="${INK}" stroke-width="4"><circle cx="20" cy="46" r="13" fill="#e4312b"/><circle cx="42" cy="42" r="14" fill="#e4312b"/><circle cx="64" cy="47" r="12" fill="#e4312b"/><circle cx="102" cy="45" r="14" fill="#3aa655"/><circle cx="126" cy="40" r="16" fill="#7ed957"/><circle cx="148" cy="46" r="12" fill="#3aa655"/></g>`);
const umbrella = (a: string, b: string): string => svg(170, 190, `<path d="M85 40 V184" stroke="${INK}" stroke-width="8"/><path d="M6 70 Q14 8 85 8 Q156 8 164 70 Q146 58 130 70 Q108 56 85 70 Q62 56 40 70 Q24 58 6 70Z" fill="${a}" stroke="${INK}" stroke-width="6"/><path d="M40 70 Q44 22 85 8 Q62 30 62 63 Q50 60 40 70Z M130 70 Q126 22 85 8 Q108 30 108 63 Q120 60 130 70Z" fill="${b}"/>
  <path d="M30 130 H140 V184 H30Z" fill="#a8683f" stroke="${INK}" stroke-width="6"/><circle cx="52" cy="122" r="12" fill="#ffcf33" stroke="${INK}" stroke-width="4"/><circle cx="76" cy="120" r="13" fill="#ff7a3d" stroke="${INK}" stroke-width="4"/><circle cx="102" cy="122" r="12" fill="#e4312b" stroke="${INK}" stroke-width="4"/><circle cx="122" cy="123" r="10" fill="#7ed957" stroke="${INK}" stroke-width="4"/>`);
const red = umbrella('#e4312b', '#fffdf5');
const blue = umbrella('#1746a2', '#ffcf33');

const laundry = svg(260, 110, `<path d="M14 108 V10 M246 108 V10" stroke="#b98a52" stroke-width="9"/><path d="M14 18 Q130 34 246 18" stroke="${INK}" stroke-width="3" fill="none"/><g stroke="${INK}" stroke-width="4"><rect x="34" y="22" width="44" height="58" fill="#e4312b"/><rect x="88" y="26" width="34" height="40" fill="#fffdf5"/><rect x="132" y="27" width="50" height="62" fill="#2d9cb0"/><rect x="192" y="23" width="36" height="46" fill="#ffcf33"/></g>`);
const goats = svg(180, 90, `<path d="M4 88 Q40 64 90 78 Q140 62 176 88Z" fill="#5f9a3f" stroke="${INK}" stroke-width="4"/><path d="M40 72 V48 Q40 36 60 36 H92 Q104 36 104 48 V72 M104 44 L122 30 L128 42Z" fill="#fffdf5" stroke="${INK}" stroke-width="6"/>`);
const cross = svg(120, 260, `<path d="M60 256 V40" stroke="${INK}" stroke-width="12"/><path d="M60 256 V40" stroke="#fffdf5" stroke-width="6"/><path d="M12 14 L108 78 M108 14 L12 78" stroke="${INK}" stroke-width="22"/><path d="M12 14 L108 78 M108 14 L12 78" stroke="#fffdf5" stroke-width="14"/><circle cx="34" cy="112" r="15" fill="#e4312b" stroke="${INK}" stroke-width="5"/><circle cx="86" cy="112" r="15" fill="#e4312b" stroke="${INK}" stroke-width="5"/><rect x="26" y="138" width="68" height="40" fill="#ffcf33" stroke="${INK}" stroke-width="5"/>`);
const guard = svg(70, 150, `<circle cx="34" cy="24" r="16" fill="#d99a6c" stroke="${INK}" stroke-width="5"/><path d="M18 18 h32 l-4 -12 h-24z" fill="#1746a2" stroke="${INK}" stroke-width="4"/><path d="M16 44 H52 V98 H16Z" fill="#ff7a3d" stroke="${INK}" stroke-width="5"/><path d="M22 98 V146 M46 98 V146" stroke="#1746a2" stroke-width="13"/>`);

/** Pinggir rel: rumah petak rapat, warung terpal, jemuran, kambing, pos jaga, dan listrik atas. */
export function railProps(f: Frame): Prop[] {
  const out: Prop[] = [];
  const front = f.far - 1.7;
  const faces = ['petak', 'warungRel', 'kontrakan', 'houseA', 'petak', 'bengkel', 'warungRel'];
  const walls = [0x9a7b5c, 0x5f8fa8, 0xa8604a, 0xb9a98c];
  const sprite = (name: string, art: string, x: number, z: number, h: number, flip = false): number => out.push({ kind: 'sprite', name, svg: art, x, z, h, flip });
  // Pos jaga dan penjaganya di kiri rel, rambu silang di kanan.
  sprite('hut', hut, f.crossL - 0.85, f.far - 0.95, 1.7);
  // Di HP berdiri trotoarnya sempit: tempat penjaga dipakai untuk anomali.
  if (f.right - f.left > 12) sprite('penjagaPalang', guard, f.crossL - 1.55, f.far - 0.6, 0.9);
  sprite('rambuKA', cross, f.crossR + 0.42, f.far - 0.85, 2.15);
  let i = 0;
  for (const side of [-1, 1] as const) {
    const edge = side < 0 ? f.crossL : f.crossR;
    const end = side < 0 ? f.left - 4 : f.right + 4;
    for (let x = edge + side * 1.7; (end - x) * side > 0; i++) {
      const face = pick(faces, i);
      const w = 2.3 + (i % 3) * 0.2;
      const cx = x + (side * w) / 2;
      out.push({ kind: 'building', x: cx, z: front - (i % 2) * 0.25, w, h: face === 'kontrakan' ? 2.5 : 1.6 + (i % 3) * 0.15, d: 2, color: pick(walls, i), face });
      if (i % 3 === 1) sprite('jemuran', laundry, cx + side * w * 0.55, front + 0.42, 1.05);
      else if (i % 3 === 2) sprite(i % 2 ? 'tree' : 'kelapa', i % 2 ? tree : palm, cx + side * (w / 2 + 0.15), front + 0.3, i % 2 ? 2.4 : 3);
      if (i % 4 === 3) sprite('ayam', rooster, cx + side * 0.4, f.far - 0.45, 0.42);
      x += side * (w + 0.14);
    }
    // Rumah petak mepet rel sampai jauh, diselingi tembok pembatas dan jemuran.
    for (let k = 0; k < 7; k++) {
      const z = front - 2.5 - k * 2.3;
      const w = 1.7;
      out.push({ kind: 'building', x: edge + side * (0.95 + w / 2), z, w, h: 1.5 + ((k * 3 + (side > 0 ? 1 : 0)) % 4) * 0.3, d: 2.1, color: pick(walls, k + (side > 0 ? 2 : 0)), face: pick(['petak', 'kontrakan', 'tembokRel', 'warungRel'], k + (side > 0 ? 1 : 0)) });
      if (k % 2 === (side > 0 ? 0 : 1)) sprite('jemuran', laundry, edge + side * 0.98, z + 0.3, 0.85);
    }
  }
  sprite('kambing', goats, f.crossR + 0.75, front - 1.1, 0.62);
  // Tiang listrik atas berbaris di sepanjang rel.
  const mid = (f.crossL + f.crossR) / 2;
  for (let k = 0; k < 6; k++) out.push({ kind: 'gantry', x1: f.crossL - 0.5, x2: f.crossR + 0.5, z: front - 0.6 - k * 3.4, h: 3.3 });
  out.push({ kind: 'wire', x: mid, z1: front - 0.6, z2: front - 18, y: 2.8 }, { kind: 'wire', x: mid, z1: front - 0.6, z2: front - 18, y: 3.05 });
  for (let k = 0, x = f.left - 5; x < f.right + 5; k++) {
    const w = 1.6 + (k % 4) * 0.5;
    const open = x + w < f.crossL - 2.6 || x > f.crossR + 2.6;
    if (open) out.push({ kind: 'building', x: x + w / 2, z: front - 9 - (k % 3) * 2.5, w, h: 4 + ((k * 5) % 7) * 0.7, d: 2, color: k % 2 ? 0x3c8291 : 0x5aa3a8, face: pick(['towerB', 'towerA', 'towerC'], k) });
    x += w + 0.9;
  }
  poleRow(out, f, f.far - 1.5);
  return out;
}

/** Pasar: tenda rapat, payung dagangan, peti sayur, dan gapura di tengah. */
export function marketProps(f: Frame): Prop[] {
  const out: Prop[] = [];
  const front = f.far - 1.5;
  const shops = ['pecelLele', 'sepatu', 'kelontong', 'warkop', 'indoApril', 'rukoKuning', 'bengkel', 'parkir', 'gangMasjid'];
  const walls = [0xc96650, 0xd98a42, 0x7fae88, 0xd9d2c0];
  const tents = ['tentB', 'tentY', 'tentR', 'tentG'];
  let i = 0;
  for (const side of [-1, 1] as const) {
    const start = side < 0 ? f.crossL - 0.3 : f.crossR + 0.3;
    const end = side < 0 ? f.left - 4 : f.right + 4;
    for (let x = start; (end - x) * side > 0; i++) {
      const w = 1.9 + (i % 3) * 0.25;
      const cx = x + (side * w) / 2;
      out.push({ kind: 'building', x: cx, z: front, w, h: 2.2 + (i % 3) * 0.3, d: 2.4, color: pick(walls, i), face: pick(shops, i) });
      if (!hasFacade(pick(shops, i))) out.push({ kind: 'tent', x: cx, z: front + 0.05, w: w * 0.96, face: pick(tents, i) });
      const name = i % 3 === 0 ? 'crates' : i % 3 === 1 ? 'umbrellaRed' : 'umbrellaBlue';
      out.push({ kind: 'sprite', name, svg: name === 'crates' ? crates : name === 'umbrellaRed' ? red : blue, x: cx + side * 0.3, z: front + 1.05, h: name === 'crates' ? 0.75 : 1.45 });
      if (i % 4 === 1) out.push({ kind: 'sprite', name: 'cart', svg: cart, x: cx - side * 0.75, z: front + 0.95, h: 1.05 });
      else if (i % 4 === 3) out.push({ kind: 'sprite', name: 'kucing', svg: parked, x: cx - side * 0.75, z: front + 0.95, h: 0.95 });
      if (i % 3 === 2) out.push({ kind: 'sprite', name: 'ayam', svg: rooster, x: cx + side * 0.9, z: front + 1.2, h: 0.42 });
      x += side * (w + 0.05);
    }
    // Lorong pasar ke belakang.
    for (let k = 0; k < 5; k++) {
      out.push({ kind: 'building', x: start + side * 1.1, z: front - 2.6 - k * 2.5, w: 2.2, h: 2.4, d: 2.4, color: pick(walls, k + 1), face: pick(shops, k + 1) });
      out.push({ kind: 'sprite', name: k % 2 ? 'umbrellaRed' : 'umbrellaBlue', svg: k % 2 ? red : blue, x: start - side * 0.25, z: front - 1.2 - k * 2.4, h: 1.3 });
    }
    // Di sisi dekat cukup peti rendah, biar jalannya tidak ketutupan.
    for (const at of [0.42, 0.8]) out.push({ kind: 'sprite', name: 'crates', svg: crates, x: (side < 0 ? f.left : f.right) * at, z: f.near + 1, h: 0.6 });
  }
  const mid = (f.crossL + f.crossR) / 2;
  const span = f.crossR - f.crossL;
  for (const s of [-1, 1]) out.push({ kind: 'pole', x: mid + s * span * 0.56, z: front + 0.5, h: 3 });
  out.push({ kind: 'building', x: mid, z: front + 0.6, w: span * 1.3, h: 0.95, d: 0.16, color: 0xa81f1f, face: 'gate', y: 2.5 });
  for (let k = 0, x = f.left - 5; x < f.right + 5; k++) {
    const w = 2 + (k % 4) * 0.5;
    out.push({ kind: 'building', x: x + w / 2, z: front - (x + w > f.crossL && x < f.crossR ? 14 : 4.5 + (k % 3) * 2), w, h: 3.8 + ((k * 5) % 7) * 0.6, d: 2, color: k % 2 ? 0x3c8291 : 0x5aa3a8, face: pick(['towerB', 'towerA', 'towerC'], k) });
    x += w + 0.3;
  }
  poleRow(out, f, front);
  return out;
}
