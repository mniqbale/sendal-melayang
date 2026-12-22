import type { Layout } from '../../core/layout';

const INK = '#2a2233';
const ROAD = '#4d4856';
const PAINT = '#f7f2e4';

export interface GroundStyle {
  /** Yang memotong jalan utama: jalan lain, rel kereta, atau gang masuk pasar. */
  cross: 'street' | 'rail' | 'alley';
  zebra: boolean;
  /** Warna tanah di luar trotoar. */
  land: string;
}

/** Jalan dilihat dari atas. Digambar sekali, lalu jadi lantai 3D. */
export const groundPainter = (style: GroundStyle) => (c: CanvasRenderingContext2D, l: Layout, wet = false): void => {
  const { roadTop, roadBottom, laneH, crossL, crossR } = l;
  const a = -l.margin - 400;
  const b = l.w + l.margin + 400;
  let seed = 11;
  const rnd = (): number => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const box = (x: number, y: number, w: number, h: number, col: string): void => {
    c.fillStyle = col;
    c.fillRect(x, y, w, h);
  };

  box(a, roadTop - 2000, b - a, 4000, style.land);
  // Trotoar berubin, dengan jalur pemandu kuning.
  for (const [y, h, guide] of [[roadTop - 90, 90, roadTop - 46], [roadBottom, 400, roadBottom + 44]] as const) {
    box(a, y, b - a, h, '#d8ccba');
    c.strokeStyle = '#b5a894';
    c.lineWidth = 2;
    for (let x = a; x < b; x += 40) c.strokeRect(x, y, 40, h);
    for (let yy = y; yy < y + h; yy += 30) c.strokeRect(a, yy, b - a, 30);
    box(a, guide, b - a, 11, '#f2c230');
  }
  // Yang memotong, lalu jalan utama.
  const wide = crossR - crossL;
  if (style.cross === 'street') {
    box(crossL - 8, roadTop - 2000, wide + 16, 4000, INK);
    box(crossL, roadTop - 2000, wide, 4000, ROAD);
    for (let y = roadTop - 1990; y < roadBottom + 600; y += 70) if (y < roadTop - 60 || y > roadBottom + 20) box((crossL + crossR) / 2 - 3, y, 6, 38, PAINT);
  } else if (style.cross === 'alley') box(crossL, roadTop - 2000, wide, 2000, '#a89a86');
  for (const y of [roadTop - 12, roadBottom])
    for (let x = a, i = 0; x < b; x += 34, i++) if (style.cross === 'alley' || x + 34 < crossL || x > crossR) box(x, y, 34, 12, i % 2 ? '#fffdf5' : INK);
  box(a, roadTop, b - a, roadBottom - roadTop, ROAD);
  asphalt(c, a, b, roadTop, laneH, rnd, wet);

  if (style.cross === 'rail') rails(c, l, rnd);

  const mid = roadTop + laneH * 2;
  const gaps = style.cross === 'alley' ? [[a, b]] as const : [[a, l.zebraL - 14], [l.zebraR + l.zebraW + 14, b]] as const;
  for (const [p, q] of gaps) {
    box(p, mid - 8, q - p, 5, PAINT);
    box(p, mid + 3, q - p, 5, PAINT);
    for (const y of [roadTop + laneH, roadTop + laneH * 3]) for (let x = p + 8; x < q - 20; x += 70) box(x, y - 3, 38, 5, '#cfc8da');
  }
  if (style.zebra) for (const zx of [l.zebraL, l.zebraR]) for (let y = roadTop + 8; y < roadBottom - 10; y += 27) box(zx, y, l.zebraW, 15, PAINT);
  if (style.cross !== 'alley') {
    box(l.zebraL - 16, roadTop + 4, 9, laneH * 2 - 14, PAINT);
    box(l.zebraR + l.zebraW + 7, mid + 10, 9, laneH * 2 - 14, PAINT);
  }

  if (style.cross === 'rail') railMarks(c, l);
  // Cat jalan yang sudah mengelupas dimakan ban.
  for (let i = 0; i < 900; i++) box(a + rnd() * (b - a), roadTop + rnd() * laneH * 4, 3 + rnd() * 9, 2 + rnd() * 3, ROAD);
  if (wet) puddles(c, a, b, roadTop, laneH, rnd);

  c.fillStyle = PAINT;
  const spots = l.w > 1000 ? [-0.12, 0.08, 0.26, 0.74, 0.92, 1.12] : [-0.14, 0.12, 0.88, 1.14];
  for (const lane of l.lanes) for (const at of spots) {
    c.save();
    c.translate(l.w * at, lane.y);
    c.scale(lane.dir, 1);
    c.globalAlpha = 0.62;
    c.beginPath();
    for (const [px, py] of [[-40, -4], [10, -4], [10, -15], [42, 0], [10, 15], [10, 4], [-40, 4]] as const) c.lineTo(px, py);
    c.fill();
    c.restore();
  }
};

/** Rel khas Indonesia: batu kricak, bantalan beton, rumput liar di tepinya, dan panel beton di badan jalan. */
function rails(c: CanvasRenderingContext2D, l: Layout, rnd: () => number): void {
  const { crossL, crossR, roadTop, roadBottom } = l;
  const wide = crossR - crossL;
  const box = (x: number, y: number, w: number, h: number, col: string): void => { c.fillStyle = col; c.fillRect(x, y, w, h); };
  for (const [y, h] of [[roadTop - 2000, 2000], [roadBottom, 600]] as const) {
    // Tanah padat di kiri kanan rel, tempat orang lewat dan jemur kasur.
    box(crossL - 70, y, wide + 140, h, '#a98d6b');
    for (let i = 0; i < h / 3; i++) box(crossL - 70 + rnd() * (wide + 140), y + rnd() * h, 3 + rnd() * 8, 2 + rnd() * 3, rnd() > 0.5 ? '#98795a' : '#bba07c');
    // Gundukan kricak.
    box(crossL - 18, y, wide + 36, h, '#6f6874');
    for (let i = 0; i < h * 1.6; i++) {
      const s = 3 + rnd() * 5;
      box(crossL - 22 + rnd() * (wide + 44), y + rnd() * h, s, s * 0.7, ['#8d8594', '#a39ba8', '#5a5361', '#7d6a5f'][Math.floor(rnd() * 4)]!);
    }
    for (let yy = y; yy < y + h; yy += 25) {
      box(crossL + 5, yy + 2, wide - 10, 13, '#3d3744');
      box(crossL + 6, yy, wide - 12, 12, '#c2bab0');
      box(crossL + 6, yy + 9, wide - 12, 3, '#978f88');
    }
    // Rumput liar dan sampah kecil di pinggir rel.
    for (let i = 0; i < h / 9; i++) {
      const side = rnd() < 0.5 ? crossL - 24 - rnd() * 26 : crossR + 24 + rnd() * 26;
      const yy = y + rnd() * h;
      c.strokeStyle = rnd() > 0.4 ? '#5f9a3f' : '#7fb84f';
      c.lineWidth = 3;
      c.beginPath();
      for (const k of [-7, 0, 7]) { c.moveTo(side, yy); c.lineTo(side + k, yy - 13); }
      c.stroke();
      if (i % 7 === 0) box(side + 6, yy, 9, 6, ['#fffdf5', '#e4312b', '#8fd0dc', '#ffcf33'][i % 4]!);
    }
  }
  // Di badan jalan: panel beton bergaris kuning di tepi, celah roda di sisi dalam batang rel.
  box(crossL - 8, roadTop, wide + 16, roadBottom - roadTop, INK);
  box(crossL - 4, roadTop, wide + 8, roadBottom - roadTop, '#a59d98');
  for (let y = roadTop, i = 0; y < roadBottom; y += 52, i++) {
    box(crossL - 4, y, wide + 8, 3, '#6b6470');
    box(crossL + 8 + rnd() * (wide - 40), y + 12 + rnd() * 24, 14 + rnd() * 34, 5, i % 2 ? '#8b838a' : '#7c6a62');
    for (const x of [crossL - 4, crossR - 5]) box(x, y + 6, 9, 24, '#ffcf33');
  }
  for (const [x, inner] of [[crossL + wide * 0.2, 1], [crossR - wide * 0.2, -1]] as const) {
    box(x - 7 + inner * 7, roadTop, 14, roadBottom - roadTop, INK);
    box(x - 8, roadTop - 2000, 16, 4000, INK);
    box(x - 5, roadTop - 2000, 10, 4000, '#8a6a55');
    box(x - 3, roadTop - 2000, 5, 4000, '#e8e4ee');
  }
}

/** Marka khas perlintasan: silang dengan huruf KA, dan pita kejut sebelum garis berhenti. */
function railMarks(c: CanvasRenderingContext2D, l: Layout): void {
  const { roadTop, laneH, zebraL, zebraR, zebraW } = l;
  for (const dir of [1, -1] as const) {
    const y = roadTop + laneH * (dir === 1 ? 1 : 3);
    const stop = dir === 1 ? zebraL - 14 : zebraR + zebraW + 14;
    c.fillStyle = '#e8d9b0';
    for (let k = 0; k < 4; k++) c.fillRect(stop - dir * (34 + k * 15) - 4, y - laneH + 14, 8, laneH * 2 - 28);
    c.save();
    c.translate(stop - dir * Math.min(210, l.w * 0.19), y);
    c.rotate((dir * Math.PI) / 2);
    c.globalAlpha = 0.85;
    c.strokeStyle = PAINT;
    c.lineWidth = 9;
    const [hw, hh] = [laneH * 0.78, 74];
    c.beginPath();
    c.moveTo(-hw, -hh); c.lineTo(hw, hh); c.moveTo(hw, -hh); c.lineTo(-hw, hh);
    c.stroke();
    c.fillStyle = PAINT;
    c.font = `${Math.round(laneH * 0.62)}px "Lilita One", sans-serif`;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText('K', -hw * 0.62, 0);
    c.fillText('A', hw * 0.62, 0);
    c.restore();
  }
}

/** Bentuk tak beraturan di sekitar satu titik. */
function blob(c: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number, rnd: () => number): void {
  c.beginPath();
  const n = 11;
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI * 2;
    const k = i === n ? 1 : 0.75 + rnd() * 0.4;
    c.lineTo(x + Math.cos(a) * rx * k, y + Math.sin(a) * ry * k);
  }
  c.closePath();
}

/** Aspal yang sudah sering ditambal: butiran, jejak ban, tambalan kotak, retakan, lubang, dan tutup got. */
function asphalt(c: CanvasRenderingContext2D, a: number, b: number, top: number, laneH: number, rnd: () => number, wet: boolean): void {
  const w = b - a;
  const h = laneH * 4;
  const at = (): [number, number] => [a + rnd() * w, top + 14 + rnd() * (h - 28)];
  for (let i = 0; i < 2600; i++) {
    c.fillStyle = rnd() > 0.5 ? '#5a5463' : '#423d4b';
    c.fillRect(a + rnd() * w, top + rnd() * h, 2 + rnd() * 4, 2);
  }
  // Jejak ban: dua jalur lebih gelap di tiap lajur.
  c.fillStyle = 'rgb(48 43 56 / .3)';
  for (let lane = 0; lane < 4; lane++) for (const k of [0.3, 0.7]) c.fillRect(a, top + laneH * (lane + k) - 9, w, 18);
  // Tambalan galian pipa: kotak-kotak, warnanya beda sendiri.
  for (let i = 0; i < 9; i++) {
    const [x, y] = at();
    const [pw, ph] = [60 + rnd() * 150, 26 + rnd() * 46];
    c.fillStyle = i % 3 ? '#3f3a47' : '#5b5564';
    c.fillRect(x, y, pw, Math.min(ph, top + h - 8 - y));
    c.strokeStyle = 'rgb(36 32 43 / .8)';
    c.lineWidth = 3;
    c.strokeRect(x, y, pw, Math.min(ph, top + h - 8 - y));
  }
  // Retakan bercabang.
  c.strokeStyle = 'rgb(33 29 40 / .75)';
  c.lineJoin = 'round';
  for (let i = 0; i < 16; i++) {
    let [x, y] = at();
    c.lineWidth = 2 + rnd() * 1.5;
    c.beginPath();
    c.moveTo(x, y);
    for (let k = 0; k < 6; k++) {
      x += 14 + rnd() * 26;
      y += (rnd() - 0.5) * 26;
      if (y < top + 8 || y > top + h - 8) break;
      c.lineTo(x, y);
      if (k % 2) { c.lineTo(x + 10, y + (rnd() - 0.5) * 34); c.moveTo(x, y); }
    }
    c.stroke();
  }
  // Lubang: pinggirnya pecah, dalamnya gelap. Kalau hujan, isinya air.
  for (let i = 0; i < 7; i++) {
    const [x, y] = at();
    const [rx, ry] = [16 + rnd() * 16, 8 + rnd() * 7];
    c.fillStyle = '#6d6675';
    blob(c, x, y, rx + 5, ry + 4, rnd);
    c.fill();
    c.fillStyle = wet ? '#6f93ad' : '#29242f';
    blob(c, x + 1, y + 1, rx, ry, rnd);
    c.fill();
  }
  // Tutup got.
  for (let i = 0; i < 3; i++) {
    const [x, y] = at();
    c.fillStyle = '#6b6474';
    c.strokeStyle = INK;
    c.lineWidth = 3;
    c.beginPath();
    c.ellipse(x, y, 21, 14, 0, 0, 7);
    c.fill();
    c.stroke();
    c.beginPath();
    for (const k of [-6, 0, 6]) { c.moveTo(x - 13, y + k); c.lineTo(x + 13, y + k); }
    c.stroke();
  }
}

/** Genangan yang memantulkan langit. */
function puddles(c: CanvasRenderingContext2D, a: number, b: number, top: number, laneH: number, rnd: () => number): void {
  c.fillStyle = 'rgb(38 44 66 / .28)';
  c.fillRect(a, top, b - a, laneH * 4);
  for (let i = 0; i < 15; i++) {
    const [x, y] = [a + rnd() * (b - a), top + laneH * (0.2 + rnd() * 3.6)];
    const [rx, ry] = [40 + rnd() * 80, 11 + rnd() * 16];
    c.fillStyle = '#7fa3bd';
    blob(c, x, y, rx, ry, rnd);
    c.fill();
    c.fillStyle = 'rgb(226 242 250 / .7)';
    c.beginPath();
    c.ellipse(x - rx * 0.25, y - ry * 0.3, rx * 0.42, ry * 0.2, -0.05, 0, 7);
    c.fill();
  }
}
