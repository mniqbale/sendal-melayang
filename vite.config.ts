import { defineConfig, type Plugin } from 'vite';

/** Hanya kode milik game sendiri yang boleh jalan. Koneksi cuma ke situs sendiri dan ke kotak ide (halaman Kontribusi). */
const CSP = [
  "default-src 'none'", "script-src 'self'", "style-src 'self'", "font-src 'self'",
  "img-src 'self' data: blob:", "connect-src 'self' https://bhljdicmvtrzlggkhsfo.supabase.co", "manifest-src 'self'", "worker-src 'self'", "base-uri 'none'", "form-action 'none'",
].join('; ');

const csp = (): Plugin => ({
  name: 'csp',
  apply: 'build',
  transformIndexHtml: () => [{ tag: 'meta', attrs: { 'http-equiv': 'Content-Security-Policy', content: CSP }, injectTo: 'head-prepend' }],
});

export default defineConfig({
  base: './',
  plugins: [csp()],
  define: { __VERSION__: JSON.stringify(process.env.npm_package_version ?? 'dev') },
  build: { target: 'es2022', assetsInlineLimit: 0, chunkSizeWarningLimit: 2000 },
});
