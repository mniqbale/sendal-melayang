/** Tekstur efek yang dilukis langsung ke kanvas. Semuanya putih, diwarnai saat dipakai. */
type Painter = (c: CanvasRenderingContext2D, size: number) => void;

/** Garis kecepatan yang memusat, dengan lubang di tengah. */
const radial: Painter = (c, n) => {
  c.translate(n / 2, n / 2);
  c.fillStyle = '#fff';
  for (let i = 0; i < 120; i++) {
    const a = (i / 120) * Math.PI * 2 + Math.random() * 0.04;
    const inner = n * (0.2 + Math.random() * 0.16);
    const w = 0.006 + Math.random() * 0.02;
    c.beginPath();
    c.moveTo(Math.cos(a) * inner, Math.sin(a) * inner);
    c.lineTo(Math.cos(a - w) * n, Math.sin(a - w) * n);
    c.lineTo(Math.cos(a + w) * n, Math.sin(a + w) * n);
    c.fill();
  }
};

/** Garis mendatar untuk latar cut-in. */
const streaks: Painter = (c, n) => {
  c.fillStyle = '#fff';
  for (let i = 0; i < 70; i++) {
    const y = Math.random() * n;
    const x = Math.random() * n;
    const w = n * (0.2 + Math.random() * 0.6);
    const h = 2 + Math.random() * 9;
    for (const dx of [0, -n]) {
      c.beginPath();
      c.moveTo(x + dx, y);
      c.lineTo(x + w + dx, y + h / 2);
      c.lineTo(x + dx, y + h);
      c.fill();
    }
  }
};

const ring: Painter = (c, n) => {
  c.strokeStyle = '#fff';
  c.lineWidth = n * 0.07;
  c.beginPath();
  c.arc(n / 2, n / 2, n * 0.42, 0, 7);
  c.stroke();
};

/** Percikan runcing di sekeliling titik benturan. */
const spark: Painter = (c, n) => {
  c.translate(n / 2, n / 2);
  c.fillStyle = '#fff';
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2 + (i % 2) * 0.1;
    const r = n * (i % 3 ? 0.34 : 0.49);
    c.beginPath();
    c.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    c.lineTo(Math.cos(a + 0.12) * n * 0.14, Math.sin(a + 0.12) * n * 0.14);
    c.lineTo(Math.cos(a - 0.12) * n * 0.14, Math.sin(a - 0.12) * n * 0.14);
    c.fill();
  }
};

/** Bintang kecil di langit saat pelanggar menghilang. */
const kling: Painter = (c, n) => {
  c.translate(n / 2, n / 2);
  c.fillStyle = '#fff';
  c.beginPath();
  for (let i = 0; i < 8; i++) {
    const r = i % 2 ? n * 0.06 : n * 0.48;
    c.lineTo(Math.cos((i * Math.PI) / 4) * r, Math.sin((i * Math.PI) / 4) * r);
  }
  c.fill();
};

/** Awan debu bergaris tebal. */
const cloud: Painter = (c, n) => {
  const blobs = [[0.34, 0.6, 0.24], [0.62, 0.6, 0.27], [0.48, 0.38, 0.25]] as const;
  for (const [fill, grow] of [['#2a2233', 0.045], ['#fffdf5', 0]] as const) {
    c.fillStyle = fill;
    for (const [x, y, r] of blobs) {
      c.beginPath();
      c.arc(x * n, y * n, (r + grow) * n, 0, 7);
      c.fill();
    }
  }
};

const cable: Painter = (c, n) => {
  c.strokeStyle = '#2a2233';
  c.lineWidth = 3;
  for (let i = 0; i < 7; i++) {
    c.beginPath();
    c.moveTo(0, 8 + i * 9);
    c.quadraticCurveTo(n / 2, 60 + i * 22 + Math.random() * 50, n, 8 + i * 9);
    c.stroke();
  }
};

const coin: Painter = (c, n) => {
  c.lineWidth = n * 0.08;
  c.strokeStyle = '#2a2233';
  c.fillStyle = '#ffc21a';
  c.beginPath();
  c.arc(n / 2, n / 2, n * 0.42, 0, Math.PI * 2);
  c.fill();
  c.stroke();
  c.lineWidth = n * 0.06;
  c.strokeStyle = '#fff3b0';
  c.beginPath();
  c.arc(n / 2, n / 2, n * 0.28, 2.6, 5.2);
  c.stroke();
};

/** Cahaya lampu yang memudar ke pinggir. */
const glow = (c: CanvasRenderingContext2D, s: number): void => {
  const g = c.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
  g.addColorStop(0, 'rgb(255 255 255 / .95)');
  g.addColorStop(0.3, 'rgb(255 255 255 / .4)');
  g.addColorStop(1, 'rgb(255 255 255 / 0)');
  c.fillStyle = g;
  c.fillRect(0, 0, s, s);
};
/** Garis hujan miring, bisa diulang tanpa sambungan. */
const rain = (c: CanvasRenderingContext2D, s: number): void => {
  let seed = 5;
  const rnd = (): number => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  c.lineCap = 'round';
  for (let i = 0; i < 26; i++) {
    const [x, y, l] = [rnd() * s, rnd() * s, 26 + rnd() * 34];
    c.strokeStyle = `rgb(235 245 255 / ${0.35 + rnd() * 0.4})`;
    c.lineWidth = 1.6 + rnd() * 1.6;
    c.beginPath();
    for (const dx of [-s, 0, s]) for (const dy of [-s, 0, s]) { c.moveTo(x + dx, y + dy); c.lineTo(x + dx - l * 0.22, y + dy + l); }
    c.stroke();
  }
};
/** Kabut pagi: tebal di kejauhan, tipis di dekat pemain. */
const mist = (c: CanvasRenderingContext2D, s: number): void => {
  const g = c.createLinearGradient(0, 0, 0, s);
  g.addColorStop(0, 'rgb(255 250 238 / .85)');
  g.addColorStop(0.45, 'rgb(255 250 238 / .5)');
  g.addColorStop(1, 'rgb(255 250 238 / 0)');
  c.fillStyle = g;
  c.fillRect(0, 0, s, s);
};

/** Genteng tanah liat dilihat dari atas. */
const roof = (c: CanvasRenderingContext2D, s: number): void => {
  c.fillStyle = '#b5563a';
  c.fillRect(0, 0, s, s);
  const [w, h] = [s / 8, s / 8];
  for (let y = 0; y < 8; y++) for (let x = -1; x < 9; x++) {
    c.fillStyle = ['#c96a48', '#bd5e3f', '#d17a55'][(x * 5 + y * 3 + 30) % 3]!;
    c.strokeStyle = 'rgb(74 30 24 / .75)';
    c.lineWidth = s / 90;
    c.beginPath();
    c.roundRect(x * w + (y % 2) * w * 0.5, y * h - h * 0.3, w * 0.96, h * 1.25, [0, 0, w * 0.45, w * 0.45]);
    c.fill();
    c.stroke();
  }
  c.fillStyle = '#8f3f2c';
  c.fillRect(0, s * 0.47, s, s * 0.06);
};
/** Dak beton dengan toren air. */
const slab = (c: CanvasRenderingContext2D, s: number): void => {
  c.fillStyle = '#9c96a6';
  c.fillRect(0, 0, s, s);
  c.fillStyle = '#b3adbc';
  c.fillRect(s * 0.06, s * 0.06, s * 0.88, s * 0.88);
  c.strokeStyle = '#2a2233';
  c.lineWidth = s / 40;
  c.fillStyle = '#ff8a2b';
  c.beginPath();
  c.arc(s * 0.3, s * 0.35, s * 0.13, 0, 7);
  c.fill();
  c.stroke();
  c.fillStyle = '#d8d3e2';
  c.fillRect(s * 0.56, s * 0.55, s * 0.28, s * 0.2);
  c.strokeRect(s * 0.56, s * 0.55, s * 0.28, s * 0.2);
};

export const FX: Record<string, [number, Painter]> = {
  radial: [1024, radial], streaks: [512, streaks], ring: [256, ring], spark: [256, spark], kling: [128, kling], cloud: [128, cloud], coin: [96, coin], cable: [512, cable], glow: [128, glow], rain: [256, rain], mist: [256, mist], roof: [256, roof], slab: [128, slab],
};

/** Langit panorama 2:1: senja tropis dengan matahari dan awan komik. */
export function paintSky(c: CanvasRenderingContext2D, w: number, h: number): void {
  const g = c.createLinearGradient(0, 0, 0, h * 0.55);
  for (const [at, col] of [[0, '#12708c'], [0.5, '#3fb0b8'], [0.8, '#ffd98f'], [1, '#ffb36b']] as const) g.addColorStop(at, col);
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
  for (let i = 0; i < 26; i++) {
    const x = ((i * 271) % 1000) / 1000 * w;
    const y = h * (0.2 + ((i * 137) % 100) / 380);
    c.fillStyle = i % 3 ? 'rgba(255,253,245,.9)' : 'rgba(255,220,170,.9)';
    for (let k = 0; k < 4; k++) {
      c.beginPath();
      c.arc(x + k * 17, y - (k % 2) * 8, 10 + (k % 3) * 5, 0, 7);
      c.fill();
    }
  }
}
