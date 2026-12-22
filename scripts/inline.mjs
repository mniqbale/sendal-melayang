// Menggabungkan hasil build jadi satu file: dist-single/index.html
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';

const dir = 'dist/assets/';
let html = await readFile('dist/index.html', 'utf8');
const files = await readdir(dir);
const read = (ext) => readFile(dir + files.find((f) => f.endsWith(ext)), 'utf8');

let css = await read('.css');
for (const f of files.filter((n) => n.endsWith('.woff2'))) {
  const uri = `data:font/woff2;base64,${(await readFile(dir + f)).toString('base64')}`;
  css = css.replaceAll(new RegExp(`url\\(["']?[^)"']*${f.replaceAll('.', '\\.')}["']?\\)`, 'g'), () => `url(${uri})`);
}
let js = (await read('.js')).replaceAll('</script', '<\\/script');
// Suara dan gambar ikut masuk sebagai data: URL, jadi file tunggal ini tetap jalan tanpa koneksi.
const MIME = { mp3: 'audio/mpeg', webp: 'image/webp' };
for (const f of files) {
  const mime = MIME[f.slice(f.lastIndexOf('.') + 1)];
  if (!mime) continue;
  const uri = `data:${mime};base64,${(await readFile(dir + f)).toString('base64')}`;
  js = js.replaceAll(`new URL(\`${f}\`,import.meta.url).href`, () => JSON.stringify(uri));
}
if (/\.(mp3|webp)`,import\.meta\.url/.test(js)) throw new Error('Masih ada file suara atau gambar yang belum dimasukkan');

html = html
  .replace(/<!-- publik[^]*?<!-- \/publik -->\s*/, '')
  .replace(/<meta http-equiv="Content-Security-Policy"[^>]*>\s*/, '') // isi inline tidak lolos CSP ketat
  .replace(/<link rel="stylesheet"[^>]*>/, () => `<style>${css}</style>`)
  .replace(/<script type="module"[^>]*><\/script>\s*/, '')
  .replace('</body>', () => `<script type="module">${js}</script>\n</body>`);

// Keterangan untuk pencarian artifact di claude.ai; tidak dipakai di tempat lain.
html = html.replace('</title>', `</title>\n<meta name="claude:search" content="Game aksi browser 2.5D bertema jalanan kota Indonesia. Pemain menampol pelanggar lalu lintas pakai sandal jepit sebelum meteran Kota Kacau penuh, menghindari pengendara tertib yang mirip pelanggar, dan memanggil emak-emak untuk membubarkan konvoi bersirene. Ada tiga lokasi (perempatan, perlintasan rel, pasar), level yang makin sulit, dan Buku Anomali untuk mengoleksi semua yang ditemui. Bergaya kartun cerah, dengan kamera sinematik, jurus, dan garis kecepatan ala game aksi anime; cara mainnya mirip whack-a-mole.">`);

await mkdir('dist-single', { recursive: true });
await writeFile('dist-single/index.html', html);
console.log('dist-single/index.html', Math.round(html.length / 1024), 'KB');
