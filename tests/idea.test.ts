import { expect, it } from 'vitest';
import server from '../supabase/functions/kirim-ide/index.ts?raw';
import vite from '../vite.config.ts?raw';
import config from '../src/contribute.ts?raw';
import { asText, LIMIT, problem, tidy } from '../src/core/idea';
import { CONTRIBUTE, CONTRIBUTORS } from '../src/contribute';

const idea = { title: '  pocong   naik ojek ', category: 'Kejadian viral', story: 'Loncat-loncat\nbaru jalan', account: '@budi' };

it('ide dirapikan dan bisa jadi teks utuh', () => {
  expect(problem(idea)).toBeNull();
  expect(tidy(idea).title).toBe('pocong naik ojek');
  expect(asText(idea)).toContain('ditambahin pocong naik ojek, kayaknya oke deh.');
  expect(asText({ ...idea, story: '', account: '' })).not.toContain('Nama akun');
});
it('yang belum lengkap ditunjuk satu per satu', () => {
  expect(problem({ ...idea, title: ' a ' })?.field).toBe('title');
  expect(problem({ ...idea, category: '' })?.field).toBe('category');
});
it('batas panjang di game dan di server sama', () => {
  for (const [name, max] of [['judul', LIMIT.title], ['kategori', LIMIT.category], ['cerita', LIMIT.story], ['akun', LIMIT.account]] as const) {
    expect(server).toMatch(new RegExp(`clean\\(data\\.${name}, ${max}\\b`));
  }
});
it('kotak ide diizinkan aturan keamanan halaman, dan tidak ada kunci rahasia di game', () => {
  expect(vite).toContain(new URL(CONTRIBUTE.inbox).origin);
  expect(config).not.toMatch(/service_role|sb_secret|eyJ/);
});
it('isi Papan Jasa lengkap', () => {
  for (const c of CONTRIBUTORS) {
    expect(c.account && c.did && c.since).toBeTruthy();
    if (c.url) expect(c.url).toMatch(/^https:\/\//);
  }
});
