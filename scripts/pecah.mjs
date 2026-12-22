// Memecah hasil build jadi beberapa file untuk halaman artifact: dist-page/
// index.html (tampilan dan pemuat), game.js, paket gambar, dan paket suara (.json, satu isi per baris).
// Dipakai karena versi satu file sudah lewat batas ukuran satu halaman. Butuh server; tidak bisa dibuka dari file://.
import { mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';

const dir = 'dist/assets/';
const out = 'dist-page/';
const files = (await readdir(dir)).sort();
const data = async (f, mime) => `data:${mime};base64,${(await readFile(dir + f)).toString('base64')}`;
await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });

let css = await readFile(dir + files.find((f) => f.endsWith('.css')), 'utf8');
for (const f of files.filter((n) => n.endsWith('.woff2'))) {
  const uri = await data(f, 'font/woff2');
  css = css.replaceAll(new RegExp(`url\\(["']?[^)"']*${f.replaceAll('.', '\\.')}["']?\\)`, 'g'), () => `url(${uri})`);
}
let js = await readFile(dir + files.find((f) => f.endsWith('.js')), 'utf8');

const packs = [];
const pack = async (name, list, mime) => {
  const rows = await Promise.all(list.map(async (f) => JSON.stringify([f, await data(f, mime)])));
  const text = `[\n${rows.join(',\n')}\n]\n`;
  await writeFile(out + name, text);
  packs.push([name, text.length]);
};
const pictures = files.filter((f) => f.endsWith('.webp'));
const PER = 70;
for (let i = 0; i * PER < pictures.length; i++) await pack(`gambar-${i + 1}.json`, pictures.slice(i * PER, (i + 1) * PER), 'image/webp');
const art = [...packs];
await pack('suara.json', files.filter((f) => f.endsWith('.mp3')), 'audio/mpeg');

for (const f of files) {
  const ref = `new URL(\`${f}\`,import.meta.url).href`;
  if (f.endsWith('.webp')) js = js.replaceAll(ref, () => `self.__gambar[${JSON.stringify(f)}]`);
  if (f.endsWith('.mp3')) js = js.replaceAll(ref, () => JSON.stringify(`suara:${f}`));
}
if (/\.(mp3|webp)`,import\.meta\.url/.test(js)) throw new Error('Masih ada file suara atau gambar yang belum dipaketkan');
await writeFile(`${out}game.js`, js);

// Gambar ditunggu dulu dengan bilah kemajuan, suaranya menyusul di belakang.
const loader = `
const list = ${JSON.stringify(art)};
const total = list.reduce((n, [, size]) => n + size, 0);
const bar = document.querySelector('#boot [role=progressbar]');
let got = 0;
const read = async (name, tick) => {
  for (let again = 0; ; again++) {
    let mine = 0;
    try {
      const res = await fetch(name);
      if (!res.ok) throw new Error(name + ' ' + res.status);
      const parts = [];
      const reader = res.body.getReader();
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        parts.push(value);
        mine += value.length;
        tick(value.length);
      }
      return JSON.parse(await new Blob(parts).text());
    } catch (e) {
      tick(-mine);
      if (again === 2) throw e;
      await new Promise((r) => setTimeout(r, 700));
    }
  }
};
document.querySelector('#boot-text').textContent = 'Ngangkut gambar dari gudang…';
const show = (n) => {
  got += n;
  const pct = Math.min(100, Math.round((got / total) * 100));
  bar?.setAttribute('aria-valuenow', String(pct));
  bar?.firstElementChild?.style.setProperty('transform', 'scaleX(' + pct / 100 + ')');
};
try {
  self.__gambar = Object.fromEntries((await Promise.all(list.map(([name]) => read(name, show)))).flat());
  self.__suara = read('suara.json', () => {}).then((rows) => Object.fromEntries(rows));
  self.__suara.catch(() => {});
  await import('./game.js');
} catch (e) {
  console.error(e);
  const p = document.createElement('p');
  p.textContent = 'Gambarnya gagal dimuat. Cek koneksi, lalu muat ulang halaman ini.';
  document.querySelector('#boot').append(p);
}
`;
let html = await readFile('dist/index.html', 'utf8');
html = html
  .replace(/<!-- publik[^]*?<!-- \/publik -->\s*/, '')
  .replace(/<meta http-equiv="Content-Security-Policy"[^>]*>\s*/, '')
  .replace(/<link rel="stylesheet"[^>]*>/, () => `<style>${css}</style>`)
  .replace(/<script type="module"[^>]*><\/script>\s*/, '')
  .replace('</body>', () => `<script type="module">${loader}</script>\n</body>`)
  .replace('</title>', () => `</title>\n${SEARCH()}`);
function SEARCH() {
  return '<meta name="claude:search" content="Game aksi browser 2.5D bertema jalanan kota Indonesia. Pemain menampol pelanggar lalu lintas pakai sandal jepit sebelum meteran Kota Kacau penuh, menghindari pengendara tertib yang mirip pelanggar, dan memanggil emak-emak. Ada tiga lokasi (perempatan, perlintasan rel, pasar), bos, kejadian viral, dan Buku Anomali. Bergaya kartun cerah dengan kamera sinematik; cara mainnya mirip whack-a-mole.">';
}
await writeFile(`${out}index.html`, html);
for (const [name, size] of [['index.html', html.length], ['game.js', js.length], ...packs]) console.log(name, Math.round(size / 1024), 'KB');
