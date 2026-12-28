/** Halaman Petunjuk dan Pembuat. */
import { t, tr } from '../i18n';
import qrcode from 'qrcode-generator';
import { heroArt, DEFAULT_LOOK } from '../art/hero';
import { dataUri } from '../art/sprites';
import { PHOTOS } from '../art/photos';
import { AMOUNT, SAMPLE_QRIS, qrisName, qrisNmid, validAmount, withAmount } from '../core/qris';
import { CREATOR } from '../creator';
import { prepareSave, saveFile } from './save';
import { CHAPTERS, STORY, type Chapter } from '../guide';

const make = <K extends keyof HTMLElementTagNameMap>(tag: K, text = '', cls = ''): HTMLElementTagNameMap[K] => {
  const node = document.createElement(tag);
  node.textContent = text;
  if (cls) node.className = cls;
  return node;
};
const picture = (svg: string): HTMLImageElement => Object.assign(new Image(), { alt: '', src: dataUri(svg) });
const photo = (url: string): HTMLImageElement => Object.assign(new Image(), { alt: '', src: url, className: 'photo' });
const body = (id: string): HTMLElement => document.querySelector<HTMLElement>(`#${id} .page`)!;
const open = (id: string): void => {
  const d = document.getElementById(id) as HTMLDialogElement;
  d.showModal();
  body(id).scrollTop = 0;
};

const chapter = (c: Chapter, cls = ''): HTMLElement => {
  const s = make('section', '', cls);
  s.append(make('h3', c.title));
  // Foto dari Gemini/Flow dipakai kalau ada; sisanya gambar buatan kode.
  const shots = (c.photos ?? []).flatMap((n) => (PHOTOS[n] ? [photo(PHOTOS[n])] : []));
  // Foto menggantikan gambar lama kalau jumlahnya cukup; kalau kurang, gambar lama ikut tampil di sebelahnya.
  const old = c.pics ?? [];
  const pics = [...shots, ...(shots.length >= old.length ? [] : old.map(picture))];
  if (pics.length) {
    const row = make('div', '', 'pics');
    row.append(...pics);
    s.append(row);
  }
  s.append(...c.text.map((t) => make('p', t)));
  return s;
};

export function showGuide(): void {
  if (!body('guide').childElementCount) body('guide').append(chapter(STORY, 'story'), ...CHAPTERS.map((c) => chapter(c)));
  open('guide');
}

const rupiah = (n: number): string => `Rp${new Intl.NumberFormat('id-ID').format(n)}`;

const encode = (text: string): ReturnType<typeof qrcode> => {
  const qr = qrcode(0, 'M');
  qr.addData(text);
  qr.make();
  return qr;
};
/** Kotak-kotak QR jadi satu gambar SVG, dengan pinggiran putih supaya gampang terbaca. */
function qrImage(text: string): string {
  const qr = encode(text);
  const n = qr.getModuleCount();
  let d = '';
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (qr.isDark(y, x)) d += `M${x + 4} ${y + 4}h1v1h-1z`;
  const size = n + 8;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size * 8}" height="${size * 8}" viewBox="0 0 ${size} ${size}" shape-rendering="crispEdges"><rect width="${size}" height="${size}" fill="#fff"/><path d="${d}" fill="#000"/></svg>`;
}

const payee = (text: string, sample: boolean): string => (!sample && CREATOR.treat.payee) || qrisName(text);

/** Kartu QRIS siap bayar: nominal, kode, dan penerimanya dalam satu gambar PNG. */
async function qrisCard(text: string, amount: number, sample: boolean): Promise<Blob> {
  const [w, h, side] = [900, 1200, 760];
  const c = Object.assign(make('canvas'), { width: w, height: h });
  const g = c.getContext('2d')!;
  const line = (t: string, y: number, font: string, color = '#2a2233'): void => {
    g.font = font;
    g.fillStyle = color;
    g.fillText(t, w / 2, y, w - 80);
  };
  g.fillStyle = '#fff';
  g.fillRect(0, 0, w, h);
  g.textAlign = 'center';
  if (CREATOR.treat.logo) {
    const logo = Object.assign(new Image(), { src: CREATOR.treat.logo });
    await logo.decode();
    const k = Math.min(360 / logo.naturalWidth, 100 / logo.naturalHeight);
    g.drawImage(logo, (w - logo.naturalWidth * k) / 2, 36, logo.naturalWidth * k, logo.naturalHeight * k);
  } else line(t('Bayar pakai QRIS'), 100, '800 48px Nunito, sans-serif');
  line(rupiah(amount), 218, '400 84px "Lilita One", sans-serif', '#d92323');
  const qr = encode(text);
  const n = qr.getModuleCount();
  // Ukuran kotaknya bulat, supaya pinggirnya tajam dan gampang terbaca.
  const px = Math.floor(side / n);
  const x0 = Math.round((w - px * n) / 2);
  g.fillStyle = '#000';
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (qr.isDark(y, x)) g.fillRect(x0 + x * px, 262 + y * px, px, px);
  const y = 262 + px * n;
  line(payee(text, sample), y + 66, '900 42px Nunito, sans-serif');
  const nmid = qrisNmid(text);
  if (nmid) line(`NMID: ${nmid}`, y + 112, '700 30px Nunito, sans-serif');
  if (sample) line('QR CONTOH, belum bisa dibayar', y + 158, '900 34px Nunito, sans-serif', '#d92323');
  return new Promise((done, fail) => { c.toBlob((b) => (b ? done(b) : fail(new Error('PNG gagal dibuat'))), 'image/png'); });
}

const steps = ({ title, steps: list }: { title: string; steps: readonly string[] }): HTMLElement => {
  const box = make('div');
  const ol = make('ol');
  ol.append(...list.map((t) => make('li', t)));
  box.append(make('h4', title), ol);
  return box;
};

/** Pilihan nominal dan QRIS-nya. Uangnya tidak pernah lewat game ini. */
function treatBox(source: string, sample: boolean): HTMLElement {
  const { title, text, menu, fillAmount } = CREATOR.treat;
  const box = make('section');
  const list = make('div', '', 'menu');
  list.setAttribute('role', 'radiogroup');
  list.setAttribute('aria-label', 'Pilih nominal');

  const own = make('label', 'Atau isi sendiri', 'own');
  const input = Object.assign(make('input'), { type: 'text', inputMode: 'numeric', placeholder: 'misalnya 7.500', autocomplete: 'off', maxLength: 9 });
  own.append(input);

  const pay = make('div', '', 'pay');
  const sum = make('strong');
  const qr = make('img');
  const to = make('p', tr`Penerima: ${payee(source, sample)}`, 'to');
  const warn = make('p', '', 'warn');
  warn.setAttribute('role', 'status');
  const head = CREATOR.treat.logo ? Object.assign(make('img', '', 'logo'), { src: CREATOR.treat.logo, alt: 'QRIS' }) : make('p', 'Bayar pakai QRIS', 'to');
  const nmid = qrisNmid(source);
  const save = Object.assign(make('button', CREATOR.pay.download, 'second'), { type: 'button' });
  const saved = make('p', '', 'fine');
  saved.setAttribute('role', 'status');
  let amountNow = 0;
  save.addEventListener('click', () => {
    const amount = amountNow;
    save.disabled = true;
    void qrisCard(fillAmount ? withAmount(source, amount) : source, amount, sample)
      .then((png) => saveFile(`QRIS Sendal Melayang Rp${amount}.png`, png))
      .catch(() => false)
      .then((ok) => {
        save.disabled = false;
        saved.textContent = ok ? CREATOR.pay.saved : CREATOR.pay.failed;
      });
  });
  pay.append(head, sum, qr, to);
  if (nmid) pay.append(make('p', `NMID: ${nmid}`, 'fine'));
  if (!sample && CREATOR.treat.note) pay.append(make('p', CREATOR.treat.note, 'fine'));
  if (sample) pay.append(make('b', 'QR CONTOH, belum bisa dibayar (mode uji)', 'stamp'));
  pay.append(save, saved);

  const show = (amount: number, chosen: number): void => {
    [...list.children].forEach((b, i) => b.setAttribute('aria-checked', String(i === chosen)));
    const ok = validAmount(amount);
    pay.hidden = !ok;
    warn.textContent = ok ? '' : tr`Isi antara ${rupiah(AMOUNT.min)} dan ${rupiah(AMOUNT.max)}, ya.`;
    if (!ok) return;
    amountNow = amount;
    saved.textContent = '';
    sum.textContent = rupiah(amount);
    qr.src = dataUri(qrImage(fillAmount ? withAmount(source, amount) : source));
    qr.alt = tr`QRIS ${rupiah(amount)} untuk ${payee(source, sample)}`;
  };
  list.append(...menu.map((m, i) => {
    const b = make('button');
    b.type = 'button';
    b.setAttribute('role', 'radio');
    b.append(make('strong', rupiah(m.amount)), make('b', m.title), make('span', m.text));
    b.addEventListener('click', () => {
      input.value = '';
      show(m.amount, i);
      pay.scrollIntoView({ block: 'nearest' });
    });
    return b;
  }));
  input.addEventListener('input', () => {
    const digits = input.value.replace(/\D/g, '').slice(0, 7);
    input.value = digits ? new Intl.NumberFormat('id-ID').format(Number(digits)) : '';
    if (digits) show(Number(digits), -1);
    else show(menu[0].amount, 0);
  });
  show(menu[0].amount, 0);
  const guide = make('div', '', 'how-to');
  const { title: heading, phone, laptop } = CREATOR.pay;
  // Yang cocok dengan perangkatnya ditaruh duluan.
  const order = window.matchMedia('(pointer: coarse)').matches ? [phone, laptop] : [laptop, phone];
  guide.append(make('h3', heading), ...order.map(steps));
  box.append(make('h3', title), make('p', text), list, own, warn, pay, guide, make('p', CREATOR.promise, 'fine'), make('p', CREATOR.thanks, 'fine'));
  return box;
}

/** testMode: selama QRIS-nya belum diisi, yang tampil QR contoh. */
export function showCreator(testMode: boolean, contribute: () => void): void {
  prepareSave();
  const source = CREATOR.treat.qris || (testMode ? SAMPLE_QRIS : '');
  const head = make('section', '', 'story');
  head.append(PHOTOS.heroPortrait ? photo(PHOTOS.heroPortrait) : picture(heroArt(DEFAULT_LOOK).idle), make('h3', CREATOR.name), make('b', CREATOR.handle), make('p', CREATOR.bio));
  const join = make('section');
  const links = make('div', '', 'links');
  const go = Object.assign(make('button', CREATOR.join.label, 'second'), { type: 'button' });
  go.addEventListener('click', () => {
    (document.getElementById('creator') as HTMLDialogElement).close();
    contribute();
  });
  links.append(go);
  join.append(make('h3', CREATOR.join.title), make('p', CREATOR.join.text), links);
  body('creator').replaceChildren(head, ...(source ? [treatBox(source, !CREATOR.treat.qris)] : []), join);
  open('creator');
}
