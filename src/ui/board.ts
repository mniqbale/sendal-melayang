/** Papan Skor: kirim skor barusan, dan peringkat tiap map. */
import { LANG, LOCALE, tr } from '../i18n';
import { MAPS } from '../maps';
import type { Saved } from '../core/storage';
import { countryOf } from '../core/zones';
import { alias, eraseScores, flagOf, loadBoard, loadSpot, rankText, reportName, sendScore, type Row, type Spot } from '../online';

export interface Result { map: string; score: number; level: number; ticket: Promise<string | null> }
export interface BoardHooks { saved: Saved; save: () => void; test: boolean }

const make = <K extends keyof HTMLElementTagNameMap>(tag: K, text = '', cls = ''): HTMLElementTagNameMap[K] => {
  const node = document.createElement(tag);
  node.textContent = text;
  if (cls) node.className = cls;
  return node;
};
const num = new Intl.NumberFormat(LOCALE);
const places = new Intl.DisplayNames([LANG], { type: 'region', fallback: 'code' });
const $ = (id: string): HTMLElement => document.getElementById(id)!;

const WHY: Readonly<Record<string, string>> = {
  nama: 'Nama itu nggak bisa dipasang. Pakai 2 sampai 30 huruf atau angka, dan yang sopan.',
  tiket: 'Permainan ini terlalu lama buat dikirim. Main lagi, ya.',
  sudah: 'Skor permainan ini sudah terkirim.',
  pelan: 'Hari ini sudah terlalu banyak kiriman dari jaringanmu. Coba lagi besok.',
  penuh: 'Papannya lagi penuh banget. Coba lagi besok.',
  'tidak wajar': 'Skornya nggak cocok sama lama mainnya, jadi nggak bisa dipasang.',
};
const LATER = 'Belum bisa terhubung. Cek koneksimu, lalu coba lagi.';

/** Isi contoh untuk versi uji, karena halaman uji tidak bisa terhubung ke server. */
const SAMPLE: readonly Row[] = [
  { id: null, name: 'Emak Matic', country: 'ID', score: 184_300, level: 14 }, { id: null, name: 'Peci Terbang 21', country: 'MY', score: 151_250, level: 12 },
  { id: null, name: 'Kerupuk Basah 77', country: null, score: 98_400, level: 10 }, { id: null, name: null, country: 'NL', score: 61_900, level: 7 },
  { id: null, name: 'Helm Miring 45', country: 'ID', score: 42_150, level: 6 }, { id: null, name: 'Bakwan Jagung Buatan Ibu Kantin', country: 'JP', score: 40_700, level: 6 },
  { id: null, name: 'Sarung Goyang 30', country: 'ID', score: 38_900, level: 5 }, { id: null, name: 'Cendol Nyasar 12', country: 'SG', score: 35_250, level: 5 },
  { id: null, name: 'Pak RT Pensiun', country: 'ID', score: 31_800, level: 5 }, { id: null, name: 'Bubur Miring 88', country: null, score: 28_400, level: 4 },
];
const SAMPLE_SPOT: Spot = { row: { id: null, name: 'Kamu', country: 'ID', score: 9_350, level: 2 }, rank: 237, of: 1240 };

let map = MAPS[0]!.id;
let all = false;
let turn = 0;
/** Skor yang dikirim di mode uji, supaya tampilannya tetap bisa dilihat. */
let trial: { map: string; name: string; score: number; level: number } | null = null;

/** Negara dari zona waktu perangkat. */
const here = countryOf(Intl.DateTimeFormat().resolvedOptions().timeZone ?? '');
function flagIcon(country: string | null): HTMLElement {
  const flag = make('i', country ? flagOf(country) : '', 'flag');
  if (!country) return flag;
  let place = country;
  try { place = places.of(country) ?? place; } catch { /* kode yang tidak dikenal tetap tampil apa adanya */ }
  flag.title = place;
  flag.setAttribute('role', 'img');
  flag.setAttribute('aria-label', place);
  return flag;
}

/** Yang sudah dilaporkan dari perangkat ini, selama game terbuka. */
const reported = new Set<number>();
/** Tombol lapor, ditekan dua kali supaya tidak kepencet. */
function reportButton(id: number, name: string): HTMLButtonElement {
  const b = Object.assign(make('button', '!', 'report'), { type: 'button', title: 'Laporkan nama ini' });
  b.setAttribute('aria-label', tr`Laporkan nama ${name}`);
  const done = (text: string): void => {
    b.textContent = text;
    b.disabled = true;
  };
  if (reported.has(id)) done('✓');
  b.addEventListener('click', () => {
    if (!b.classList.contains('sure')) {
      b.classList.add('sure');
      b.textContent = 'Lapor?';
      window.setTimeout(() => {
        if (b.disabled || !b.classList.contains('sure')) return;
        b.classList.remove('sure');
        b.textContent = '!';
      }, 4000);
      return;
    }
    b.classList.remove('sure');
    done('…');
    void reportName(id).then((out) => {
      const say = $('board-said');
      if (out === 'ok') {
        reported.add(id);
        done('✓');
        say.textContent = 'Makasih, laporanmu sudah masuk.';
        return;
      }
      b.disabled = false;
      b.textContent = '!';
      say.textContent = out === 'pelan' ? 'Laporanmu hari ini sudah banyak. Lanjut besok, ya.' : LATER;
    });
  });
  return b;
}

function rowOf(r: Row, i: number, own: boolean): HTMLLIElement {
  const li = make('li', '', [i < 3 && `top${i + 1}`, own && 'me'].filter(Boolean).join(' '));
  const who = make('div');
  const name = make('b', r.name ?? 'Disembunyikan', r.name ? '' : 'masked');
  if (r.name) name.translate = false;
  if (r.name) name.title = r.name;
  who.append(name, make('span', `Level ${r.level}`));
  li.append(make('em', String(i + 1)), flagIcon(r.country), who, make('strong', num.format(r.score)));
  li.append(r.id && r.id > 0 && r.name && !own ? reportButton(r.id, r.name) : make('i', '', 'report'));
  return li;
}

/** Kartu di bawah papan: posisi pemain ini di antara semua yang pernah memasang skor. */
function spotCard(spot: Spot | null): void {
  const card = $('board-spot');
  card.hidden = false;
  if (!spot) {
    card.replaceChildren(make('p', `Skormu belum ada di papan ini. Main, lalu pasang skormu!`));
    return;
  }
  const { row, rank, of } = spot;
  const where = make('div');
  where.append(make('b', rankText(rank)), make('span', `dari ${num.format(of)} pemain`));
  const score = make('div', '', 'sum');
  score.append(make('strong', num.format(row.score)), make('span', `Level ${row.level}`));
  card.replaceChildren(make('em', 'Kamu'), flagIcon(row.country), where, score);
}

async function fill(h: BoardHooks): Promise<void> {
  const { saved, test } = h;
  const now = ++turn;
  for (const b of $('board-maps').children) b.setAttribute('aria-selected', String((b as HTMLElement).dataset.id === map));
  for (const b of $('board-time').children) b.setAttribute('aria-pressed', String(((b as HTMLElement).dataset.all === '1') === all));
  const list = $('board-list');
  const note = $('board-note');
  list.replaceChildren();
  $('board-spot').hidden = true;
  $('board-said').textContent = '';
  note.textContent = 'Lagi ngintip papan…';
  let [rows, spot] = await Promise.all([loadBoard(map, all), saved.player.id ? loadSpot(saved.player.id, map, all) : null]);
  if (now !== turn) return;
  if (!rows && test) {
    note.textContent = 'Isi contoh (mode uji). Papan aslinya muncul di game yang sudah rilis.';
    const own: Row | null = trial?.map === map ? { id: -1, name: trial.name, country: here, score: trial.score, level: trial.level } : null;
    const sorted = [...SAMPLE, ...(own ? [own] : [])].sort((a, b) => b.score - a.score);
    const at = own ? sorted.indexOf(own) + 1 : 0;
    rows = sorted.slice(0, 10);
    spot = own ? { row: own, rank: at > 10 ? SAMPLE_SPOT.rank : at, of: SAMPLE_SPOT.of } : SAMPLE_SPOT;
  } else note.textContent = rows ? (rows.length ? '' : all ? 'Belum ada yang masuk. Jadi yang pertama!' : 'Minggu ini masih kosong. Jadi yang pertama!') : LATER;
  if (!rows) {
    const again = Object.assign(make('button', 'Coba lagi', 'second'), { type: 'button' });
    again.addEventListener('click', () => void fill(h));
    const li = make('li', '', 'retry');
    li.append(again);
    list.append(li);
    return;
  }
  list.append(...rows.map((r, i) => rowOf(r, i, r.id !== null && r.id === spot?.row.id)));
  if (rows.length) spotCard(spot);
}

function entry(result: Result, h: BoardHooks, done: () => void): HTMLElement {
  const { saved } = h;
  const form = make('form', '', 'entry');
  form.noValidate = true;
  const spare = saved.player.name || alias();
  const head = make('p', '', 'mine');
  head.append(make('span', `Skormu, level ${result.level}`), make('strong', num.format(result.score)));
  const name = Object.assign(make('input', '', 'field'), { type: 'text', maxLength: 30, value: saved.player.name, placeholder: spare, autocomplete: 'off', spellcheck: false });
  const label = make('label', 'Nama di papan (boleh kosong)', 'ask');
  label.append(name);
  const flag = Object.assign(make('input'), { type: 'checkbox', checked: saved.player.flag });
  const flagLabel = make('label', '', 'tick');
  flagLabel.append(flag, make('span', 'Pasang bendera negaraku'), flagIcon(here));
  flagLabel.hidden = !here;
  const rule = make('p', 'Namamu bakal dilihat semua pemain. Nama yang kasar, menghina, atau menyebut orang lain bisa dihapus. Yang disimpan: nama, bendera, skor, level, dan kode acak perangkat.', 'fine');
  const status = make('p', '', 'warn');
  status.setAttribute('role', 'status');
  const go = Object.assign(make('button', 'Pasang skorku!', 'go'), { type: 'submit' });
  form.append(head, label, flagLabel, rule, status, go);
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const shown = name.value.trim().replace(/\s+/g, ' ') || spare;
    go.disabled = true;
    go.textContent = 'Lagi dipasang…';
    status.textContent = '';
    void (async () => {
      const ticket = await result.ticket;
      saved.player.flag = flag.checked;
      saved.player.id ||= crypto.randomUUID();
      const out = ticket ? await sendScore({ ticket, player: saved.player.id, name: shown, country: flag.checked ? here : null, score: result.score, level: result.level })
        : h.test ? { ok: true as const, rank: 0, best: result.score }
          : { ok: false as const, why: 'tanpa tiket' };
      go.disabled = false;
      go.textContent = 'Pasang skorku!';
      if (!out.ok) {
        h.save();
        status.textContent = out.why === 'tanpa tiket' ? 'Tadi mainnya nggak terhubung internet dari awal, jadi skornya nggak bisa dipasang.' : WHY[out.why] ?? LATER;
        if (out.why === 'nama') name.focus();
        return;
      }
      saved.player.name = shown;
      h.save();
      trial = h.test ? { map: result.map, name: shown, score: result.score, level: result.level } : null;
      const good = make('p', out.rank ? tr`${rankText(out.rank)} minggu ini!` : 'Mode uji: skornya nggak benar-benar dikirim.', 'placed');
      good.setAttribute('role', 'status');
      form.replaceWith(good);
      all = false;
      map = result.map;
      done();
      void fill(h);
    })();
  });
  return form;
}

/** result: skor yang baru selesai dimainkan, kalau dibuka dari layar hasil. sent: dipanggil sesudah skornya masuk. */
export function showBoard(h: BoardHooks, start: string, result?: Result, sent: () => void = () => undefined): void {
  map = result?.map ?? start;
  all = false;
  if (!$('board-maps').childElementCount) {
    $('board-maps').append(...MAPS.map((m) => {
      const b = Object.assign(make('button', m.name), { type: 'button' });
      b.dataset.id = m.id;
      b.setAttribute('role', 'tab');
      b.addEventListener('click', () => { map = m.id; void fill(h); });
      return b;
    }));
    for (const b of $('board-time').children) b.addEventListener('click', () => { all = (b as HTMLElement).dataset.all === '1'; void fill(h); });
    $('board-erase').addEventListener('click', () => {
      const b = $('board-erase');
      if (b.dataset.sure !== '1') {
        b.dataset.sure = '1';
        b.textContent = 'Yakin? Tekan sekali lagi';
        return;
      }
      void eraseScores(h.saved.player.id).then((ok) => {
        b.dataset.sure = '';
        b.textContent = ok ? 'Skormu sudah dihapus' : 'Belum bisa dihapus, coba lagi';
        if (!ok) return;
        h.saved.player = { id: '', name: '', flag: h.saved.player.flag };
        trial = null;
        h.save();
        void fill(h);
      });
    });
  }
  const erase = $('board-erase');
  erase.hidden = !h.saved.player.id;
  erase.dataset.sure = '';
  erase.textContent = 'Hapus semua skorku';
  $('board-entry').replaceChildren(...(result ? [entry(result, h, () => { erase.hidden = false; sent(); })] : []));
  ($('board') as HTMLDialogElement).showModal();
  document.querySelector('#board .page')!.scrollTop = 0;
  void fill(h);
}
