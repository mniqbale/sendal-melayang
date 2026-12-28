/**
 * Dua bahasa. Teks di seluruh kode tetap ditulis dalam bahasa Indonesia; terjemahannya ada di en/.
 * Kalimat yang belum diterjemahkan tampil apa adanya, jadi menambah isi game tidak wajib bisa bahasa Inggris.
 * Rekaman suara selalu dicari dari kalimat Indonesianya.
 */
import { EN } from './en';

export type Lang = 'id' | 'en';
const KEY = 'sendal-melayang:lang';

const HOME = ['Asia/Jakarta', 'Asia/Pontianak', 'Asia/Makassar', 'Asia/Ujung_Pandang', 'Asia/Jayapura'];
/**
 * Pilihan pemain dulu, lalu tempatnya, lalu bahasa browsernya. Banyak orang Indonesia memakai HP dan browser
 * berbahasa Inggris, jadi zona waktu Indonesia selalu dapat versi Indonesia.
 */
export function detect(stored: string | null, wanted: readonly string[], zone = ''): Lang {
  if (stored === 'id' || stored === 'en') return stored;
  if (HOME.includes(zone)) return 'id';
  return !wanted.length || wanted.some((l) => /^(id|ms|jv|su)\b/i.test(l)) ? 'id' : 'en';
}
const stored = (): string | null => {
  try { return localStorage.getItem(KEY); } catch { return null; }
};
export const LANG: Lang = typeof document === 'undefined' ? 'id' : detect(stored(), navigator.languages ?? [], Intl.DateTimeFormat().resolvedOptions().timeZone);
export const LOCALE = LANG === 'en' ? 'en-US' : 'id-ID';

/** Teks sudah tersebar di mana-mana waktu bahasanya diganti, jadi halamannya dimuat ulang. */
export function setLang(lang: Lang): void {
  if (lang === LANG) return;
  try { localStorage.setItem(KEY, lang); } catch { return; }
  location.reload();
}

const NUMBER = /\d(?:[\d.,]*\d)?/g;
/** 1.240 jadi 1,240 dan 3,0 jadi 3.0. Yang lain tidak disentuh. */
const number = (n: string): string => (/^\d{1,3}(\.\d{3})+$/.test(n) ? n.replaceAll('.', ',') : /^\d+,\d$/.test(n) ? n.replace(',', '.') : n);
const fill = (text: string, values: readonly string[]): string => text.replace(/\{(\d)\}/g, (_, i: string) => values[Number(i)] ?? '');

/** Terjemahan satu kalimat, atau null kalau belum ada. Angka di dalamnya boleh apa saja: kuncinya memakai {0}, {1}, ... */
export function find(text: string): string | null {
  const whole = EN[text];
  if (whole !== undefined) return whole;
  const numbers: string[] = [];
  const key = text.replace(NUMBER, (n) => `{${numbers.push(number(n)) - 1}}`);
  const pattern = numbers.length ? EN[key] : undefined;
  return pattern === undefined ? null : fill(pattern, numbers);
}
/** Yang belum diterjemahkan, untuk dicek di mode uji. */
export const missing = new Set<string>();
const done = new Set<string>();
const inEnglish = (text: string): string => {
  const out = find(text);
  if (out !== null) done.add(out);
  else if (/[a-z]{3}/i.test(text) && !done.has(text)) missing.add(text);
  return out ?? text;
};

export const t = (text: string): string => (LANG === 'id' || !text ? text : inEnglish(text));
/** Untuk kalimat yang memuat nama: tr`${bos.name} lengah!`. Namanya ikut diterjemahkan. */
export function tr(parts: TemplateStringsArray, ...values: readonly (string | number)[]): string {
  if (LANG === 'id') return String.raw({ raw: parts }, ...values);
  const shown = values.map((v) => (typeof v === 'string' ? find(v) ?? v : String(v)));
  const key = parts.reduce((a, p, i) => `${a}{${i - 1}}${p}`);
  const pattern = EN[key];
  if (pattern === undefined) missing.add(key);
  const out = fill(pattern ?? key, shown);
  done.add(out);
  return out;
}

const ATTRIBUTES = ['aria-label', 'title', 'placeholder', 'alt'] as const;
/** Menerjemahkan isi halaman, termasuk yang ditambahkan belakangan. Isian pemain ditandai translate="no". */
export function watchPage(root: HTMLElement): void {
  document.documentElement.lang = LANG;
  if (LANG === 'id') return;
  const skip = (n: Node): boolean => !!(n instanceof Element ? n : n.parentElement)?.closest('[translate=no], script, style');
  const words = (n: Text): void => {
    const [, before, text, after] = /^(\s*)([\s\S]*?)(\s*)$/.exec(n.data)!;
    if (!text || skip(n)) return;
    const out = t(text.replace(/\s+/g, ' '));
    if (out !== text) n.data = before + out + after;
  };
  const labels = (e: Element): void => {
    if (skip(e)) return;
    for (const a of ATTRIBUTES) {
      const v = e.getAttribute(a);
      const out = v && t(v);
      if (out && out !== v) e.setAttribute(a, out);
    }
  };
  const all = (n: Node): void => {
    if (n instanceof Text) return words(n);
    if (!(n instanceof Element)) return;
    labels(n);
    n.childNodes.forEach(all);
  };
  all(root);
  new MutationObserver((list) => {
    for (const m of list) {
      if (m.type === 'attributes') labels(m.target as Element);
      else if (m.type === 'characterData') words(m.target as Text);
      else m.addedNodes.forEach(all);
    }
  }).observe(root, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: [...ATTRIBUTES] });
}
