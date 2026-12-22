/** Ukuran dunia game. Sisi terpendek layar selalu 720 unit. */
export const BASE = 720;

export interface Lane { y: number; dir: 1 | -1 }
export interface Layout {
  w: number;
  h: number;
  /** Jalan di luar layar, kiri dan kanan. Lajur jauh terlihat lebih lebar karena perspektif. */
  margin: number;
  /** Skala kendaraan. */
  s: number;
  roadTop: number;
  roadBottom: number;
  laneH: number;
  lanes: readonly Lane[];
  zebraW: number;
  /** HP direbahkan: layarnya pendek, jadi tombolnya memenuhi trotoar dekat. */
  tight: boolean;
  /** Tepi kiri zebra cross kiri dan kanan. */
  zebraL: number;
  zebraR: number;
  crossL: number;
  crossR: number;
}

export function makeLayout(viewW: number, viewH: number): Layout {
  const k = BASE / Math.max(1, Math.min(viewW, viewH));
  const w = Math.min(1800, Math.max(BASE, viewW * k));
  const h = Math.min(1800, Math.max(BASE, viewH * k));
  const portrait = h > w * 1.1;
  const laneH = portrait ? Math.min(160, Math.max(112, h * 0.1)) : 104;
  const roadH = laneH * 4;
  const roadBottom = portrait ? h - Math.max(190, h * 0.18) : h - 108;
  const roadTop = roadBottom - roadH;
  const zebraW = portrait ? 62 : 78;
  const crossW = portrait ? 110 : 190;
  const crossL = w / 2 - crossW / 2;
  const crossR = w / 2 + crossW / 2;
  // Indonesia jalan di kiri: lajur atas ke kanan, lajur bawah ke kiri.
  const lanes = [0, 1, 2, 3].map((i) => ({
    y: roadTop + laneH * (i + 0.5),
    dir: (i < 2 ? 1 : -1) as 1 | -1,
  }));
  return {
    w, h, tight: !portrait && viewH < 560, margin: w * 0.26, s: Math.min(1.25, laneH / 108), roadTop, roadBottom, laneH, lanes, zebraW,
    crossL, crossR, zebraL: crossL - zebraW - 6, zebraR: crossR + 6,
  };
}

/** Tempat Pak Soleh berdiri. Di perlintasan rel dia di samping, biar tidak ketabrak kereta. */
export function heroX(l: Layout, aside: boolean): number {
  return aside ? l.crossR + 175 * l.s : l.w / 2;
}
/** Tempat warga nongkrong di trotoar seberang, dekat tepi layar. Di HP berdiri cukup satu. */
export function hangouts(l: Layout): readonly number[] {
  return l.h > l.w * 1.1 ? [l.w * 1.03] : [l.w * -0.06, l.w * 1.06];
}

/** Posisi garis berhenti untuk arah tertentu. */
export function stopLine(l: Layout, dir: 1 | -1): number {
  return dir === 1 ? l.zebraL - 14 : l.zebraR + l.zebraW + 14;
}
