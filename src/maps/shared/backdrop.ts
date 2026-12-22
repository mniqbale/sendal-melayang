import type { Layout } from '../../core/layout';

const INK = '#2a2233';

/** Menggambar kota dan jalan ke kanvas. Dipanggil ulang tiap ukuran layar berubah. */
export function drawBackdrop(c: CanvasRenderingContext2D, l: Layout): void {
  const { w, h, roadTop, roadBottom, laneH } = l;
  // Pengacak tetap, jadi kotanya tidak berubah bentuk tiap digambar.
  let seed = 11;
  const rnd = (): number => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const box = (x: number, y: number, bw: number, bh: number, col: string): void => {
    c.fillStyle = col;
    c.fillRect(x, y, bw, bh);
  };

  const ground = roadTop - 46;
  const sky = c.createLinearGradient(0, 0, 0, ground);
  sky.addColorStop(0, '#1f8fa6');
  sky.addColorStop(0.55, '#8fd0c4');
  sky.addColorStop(1, '#ffd98f');
  box(0, 0, w, h, '#4a4458');
  c.fillStyle = sky;
  c.fillRect(0, 0, w, ground);
  c.fillStyle = '#fff1c4';
  c.beginPath();
  c.arc(w * 0.78, ground * 0.5, 46, 0, 7);
  c.fill();

  const skyline = (col: string, win: string, min: number, max: number): void => {
    for (let x = -20; x < w; ) {
      const bw = 50 + rnd() * 60;
      const bh = ground * (min + rnd() * (max - min));
      box(x, ground - bh, bw, bh, col);
      for (let yy = ground - bh + 14; yy < ground - 60; yy += 22)
        for (let xx = x + 10; xx < x + bw - 12; xx += 18) if (rnd() > 0.4) box(xx, yy, 8, 11, win);
      x += bw + rnd() * 14;
    }
  };
  skyline('#5fb0b3', '#86cac4', 0.45, 0.78);
  skyline('#3c8291', '#ffe09a', 0.28, 0.55);

  // Deretan ruko dan warung tenda.
  const colors = ['#f2a65a', '#f4f0e6', '#e8836b', '#9cc9a3', '#f7cf6b'];
  for (let x = -30, i = 0; x < w; i++) {
    const bw = 130 + rnd() * 50;
    const gap = x + bw > l.crossL - 8 && x < l.crossR + 8;
    if (gap) {
      x = l.crossR + 10;
      seed += 5;
      if (x >= w) break;
      continue;
    }
    const bh = 96 + rnd() * 34;
    const y = ground - bh;
    box(x, y, bw, bh, colors[i % colors.length]!);
    box(x - 4, y - 8, bw + 8, 10, '#8a4b3a');
    box(x + 14, y + 14, 26, 24, '#3f6d80');
    box(x + bw - 42, y + 14, 26, 24, '#3f6d80');
    const ty = ground - 58;
    const stripes = 8;
    const alt = i % 3 === 0 ? '#1746a2' : i % 3 === 1 ? '#d92323' : '#12833f';
    for (let s = 0; s < stripes; s++) {
      c.fillStyle = s % 2 ? '#fffdf5' : alt;
      const sw = (bw - 10) / stripes;
      c.beginPath();
      c.moveTo(x + 5 + s * sw + 4, ty);
      c.lineTo(x + 5 + (s + 1) * sw + (s === stripes - 1 ? -4 : 4), ty);
      c.lineTo(x + 5 + (s + 1) * sw, ty + 20);
      c.arc(x + 5 + (s + 0.5) * sw, ty + 20, sw / 2, 0, Math.PI);
      c.fill();
    }
    box(x + 14, ty + 30, bw - 28, 28, '#5b3b4a');
    box(x + 20, ty + 42, bw - 40, 16, '#c98a5e');
    x += bw + 4;
  }

  // Jalan simpang (ke atas dan bawah).
  box(l.crossL, ground - 150, l.crossR - l.crossL, 150 + 60, '#4a4458');
  const fade = c.createLinearGradient(0, ground - 150, 0, ground - 60);
  fade.addColorStop(0, '#3c8291');
  fade.addColorStop(1, 'rgba(60,130,145,0)');
  c.fillStyle = fade;
  c.fillRect(l.crossL, ground - 150, l.crossR - l.crossL, 92);

  // Trotoar dengan ubin pemandu kuning.
  const walk = (y: number, hh: number, guide: number): void => {
    for (const [a, b] of [[0, l.crossL], [l.crossR, w]] as const) {
      box(a, y, b - a, hh, '#cbbfae');
      c.strokeStyle = '#b5a894';
      c.lineWidth = 2;
      for (let x = a; x < b; x += 34) {
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(x, y + hh);
        c.stroke();
      }
      box(a, guide, b - a, 9, '#f2c230');
    }
  };
  walk(ground, 36, ground + 14);
  walk(roadBottom + 10, h - roadBottom, roadBottom + 34);
  for (const y of [roadTop - 10, roadBottom])
    for (let x = 0; x < w; x += 30) if (x + 30 < l.crossL || x > l.crossR) box(x, y, 30, 10, (x / 30) % 2 ? '#fffdf5' : INK);

  // Aspal dan marka.
  box(0, roadTop, w, roadBottom - roadTop, '#4a4458');
  box(l.crossL, roadBottom, l.crossR - l.crossL, h - roadBottom, '#4a4458');
  for (let i = 0; i < 500; i++) box(rnd() * w, roadTop + rnd() * laneH * 4, 3, 2, rnd() > 0.5 ? '#544d63' : '#423c4f');
  const mid = roadTop + laneH * 2;
  for (const [a, b] of [[0, l.zebraL - 14], [l.zebraR + l.zebraW + 14, w]] as const) {
    box(a, mid - 6, b - a, 4, '#f7f2e4');
    box(a, mid + 2, b - a, 4, '#f7f2e4');
    for (const y of [roadTop + laneH, roadTop + laneH * 3])
      for (let x = a + 8; x < b - 20; x += 64) box(x, y - 2, 34, 4, '#cfc8da');
  }
  for (const zx of [l.zebraL, l.zebraR])
    for (let y = roadTop + 8; y < roadBottom - 10; y += 29) box(zx, y, l.zebraW, 17, '#f7f2e4');
  box(l.zebraL - 14, roadTop + 4, 7, laneH * 2 - 12, '#f7f2e4');
  box(l.zebraR + l.zebraW + 7, mid + 8, 7, laneH * 2 - 12, '#f7f2e4');

  // Panah arah di tiap lajur.
  c.fillStyle = '#f7f2e4';
  for (const lane of l.lanes) {
    for (const x of w > 1000 ? [w * 0.1, w * 0.27, w * 0.73, w * 0.9] : [w * 0.12, w * 0.88]) {
      c.save();
      c.translate(x, lane.y);
      c.scale(lane.dir, 1);
      c.globalAlpha = 0.7;
      c.beginPath();
      for (const [px, py] of [[-34, -4], [8, -4], [8, -15], [36, 0], [8, 15], [8, 4], [-34, 4]] as const) c.lineTo(px, py);
      c.fill();
      c.restore();
    }
  }

  // Tiang dan kabel kusut khas kota kita.
  c.strokeStyle = INK;
  const poles = [w * 0.06, l.crossL - 24, l.crossR + 24, w * 0.95];
  const top = ground - 190;
  c.lineWidth = 8;
  for (const x of poles) {
    c.beginPath();
    c.moveTo(x, ground + 8);
    c.lineTo(x, top);
    c.moveTo(x - 22, top + 12);
    c.lineTo(x + 22, top + 12);
    c.stroke();
  }
  c.lineWidth = 2;
  for (let i = 0; i < poles.length - 1; i++)
    for (let k = 0; k < 6; k++) {
      const a = poles[i]!;
      const b = poles[i + 1]!;
      c.beginPath();
      c.moveTo(a, top + 8 + k * 4);
      c.quadraticCurveTo((a + b) / 2, top + 24 + k * 9 + rnd() * 16, b, top + 8 + k * 4);
      c.stroke();
    }
}
