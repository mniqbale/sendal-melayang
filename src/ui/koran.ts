import { t, tr } from '../i18n';
import { PHOTOS } from '../art/photos';
import type { News } from '../core/news';

export interface Paper extends News { bossPhoto?: string; stats: readonly [string, string][]; place: string }

const W = 900;
const INK = '#2a2233';
const PAPER = '#f4ecd8';
const FACE = '"Lilita One", sans-serif';
const BODY = 'Nunito, system-ui, sans-serif';

function wrap(c: CanvasRenderingContext2D, text: string, width: number): string[] {
  const lines: string[] = [];
  let line = '';
  for (const word of text.split(' ')) {
    const next = line ? `${line} ${word}` : word;
    if (line && c.measureText(next).width > width) {
      lines.push(line);
      line = word;
    } else line = next;
  }
  return line ? [...lines, line] : lines;
}

async function load(url: string | undefined): Promise<HTMLImageElement | null> {
  if (!url) return null;
  const img = new Image();
  img.src = url;
  try {
    await img.decode();
    return img;
  } catch {
    return null;
  }
}

/** Foto hitam-putih di atas titik-titik cetakan. Wajah bos memenuhi bingkai, Pak Soleh berdiri di lantai. */
function photo(img: HTMLImageElement, w: number, h: number, close: boolean): HTMLCanvasElement {
  const box = document.createElement('canvas');
  box.width = w;
  box.height = h;
  const c = box.getContext('2d')!;
  c.fillStyle = '#cfc7b6';
  c.fillRect(0, 0, w, h);
  c.fillStyle = '#b3aa98';
  for (let y = 0; y < h; y += 14) for (let x = (y / 14) % 2 ? 7 : 0; x < w; x += 14) {
    c.beginPath();
    c.arc(x, y, 1.5 + (y / h) * 4, 0, 7);
    c.fill();
  }
  const k = close ? Math.max(w / img.naturalWidth, h / img.naturalHeight) : Math.min((w * 0.94) / img.naturalWidth, (h * 0.96) / img.naturalHeight);
  c.drawImage(img, (w - img.naturalWidth * k) / 2, h - img.naturalHeight * k, img.naturalWidth * k, img.naturalHeight * k);
  const px = c.getImageData(0, 0, w, h);
  for (let i = 0; i < px.data.length; i += 4) {
    const g = px.data[i]! * 0.3 + px.data[i + 1]! * 0.59 + px.data[i + 2]! * 0.11;
    [px.data[i], px.data[i + 1], px.data[i + 2]] = [g * 1.02, g * 0.98, g * 0.9];
  }
  c.putImageData(px, 0, 0);
  return box;
}

/** Halaman depan koran sebagai satu gambar: yang dilihat pemain sama dengan yang dibagikan. */
export async function drawPaper(raw: Paper): Promise<HTMLCanvasElement> {
  await Promise.all([document.fonts.load(`40px ${FACE}`), document.fonts.load(`700 40px ${BODY}`)]);
  const img = await load(raw.photo === 'boss' ? raw.bossPhoto : PHOTOS[{ malu: 'heroOops', marah: 'heroRageSlap', bangga: 'heroIdle' }[raw.photo]]);
  const c = document.createElement('canvas').getContext('2d')!;
  c.canvas.width = W;
  // Ukur dulu supaya tinggi kertas pas dengan isinya.
  const p: Paper = { ...raw, headline: t(raw.headline), lead: t(raw.lead), caption: t(raw.caption), ad: t(raw.ad) };
  const size = p.headline.length > 44 ? 74 : 86;
  c.font = `${size}px ${FACE}`;
  const head = wrap(c, p.headline, W - 80);
  c.font = `700 33px ${BODY}`;
  const lead = wrap(c, p.lead, W - 80);
  c.font = `800 27px ${BODY}`;
  const ad = wrap(c, p.ad, W - 130);
  const photoH = 400;
  const headY = 218;
  const photoY = headY + head.length * size * 0.98 + 18;
  const leadY = photoY + photoH + 58;
  const statY = leadY + lead.length * 43 + 16;
  const adY = statY + 142;
  c.canvas.height = Math.round(adY + ad.length * 35 + 116);

  c.fillStyle = PAPER;
  c.fillRect(0, 0, W, c.canvas.height);
  c.strokeStyle = c.fillStyle = INK;
  c.textBaseline = 'alphabetic';
  // Kepala koran
  c.textAlign = 'center';
  c.fillStyle = '#d92323';
  const masthead = t('KABAR SENDAL');
  c.font = `104px ${FACE}`;
  c.font = `${Math.floor(Math.min(104, (104 * (W - 80)) / c.measureText(masthead).width))}px ${FACE}`;
  c.fillText(masthead, W / 2, 118);
  c.fillStyle = INK;
  c.fillRect(40, 138, W - 80, 6);
  c.font = `800 25px ${BODY}`;
  c.textAlign = 'left';
  c.fillText(tr`Liputan ${p.place}`, 40, 178);
  c.textAlign = 'right';
  c.fillText(t('Terbit kalau ada yang ditampol'), W - 40, 178);
  c.fillRect(40, 192, W - 80, 2);
  // Judul
  c.textAlign = 'left';
  c.font = `${size}px ${FACE}`;
  head.forEach((t, i) => c.fillText(t, 40, headY + size * 0.82 + i * size * 0.98));
  // Foto dan keterangannya
  if (img) c.drawImage(photo(img, W - 80, photoH, p.photo === 'boss'), 40, photoY);
  c.lineWidth = 5;
  c.strokeRect(40, photoY, W - 80, photoH);
  c.font = `italic 700 25px ${BODY}`;
  c.fillText(p.caption, 40, photoY + photoH + 32);
  // Isi berita
  c.font = `700 33px ${BODY}`;
  lead.forEach((t, i) => c.fillText(t, 40, leadY + 34 + i * 43));
  // Angka-angka
  const cell = (W - 80) / p.stats.length;
  c.fillRect(40, statY + 8, W - 80, 4);
  c.textAlign = 'center';
  p.stats.forEach(([label, value], i) => {
    const x = 40 + cell * (i + 0.5);
    c.fillStyle = '#1746a2';
    c.font = `58px ${FACE}`;
    c.fillText(value, x, statY + 72, cell - 12);
    c.fillStyle = INK;
    c.font = `800 25px ${BODY}`;
    c.fillText(label, x, statY + 104, cell - 12);
  });
  // Iklan baris
  c.lineWidth = 3;
  c.setLineDash([10, 7]);
  c.strokeRect(40, adY, W - 80, ad.length * 35 + 32);
  c.setLineDash([]);
  c.font = `800 27px ${BODY}`;
  ad.forEach((t, i) => c.fillText(t, W / 2, adY + 42 + i * 35));
  c.font = `36px ${FACE}`;
  c.fillStyle = '#d92323';
  c.fillText(t('Main juga: Sendal Melayang'), W / 2, c.canvas.height - 34);
  return c.canvas;
}
