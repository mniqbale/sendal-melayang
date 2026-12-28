import { LOCALE, t, tr } from '../i18n';
import { SAMPLE_CAR, dataUri } from '../art/sprites';
import { PHOTOS, cardPhoto, photoFor, photoName } from '../art/photos';
import logoUrl from '../../assets/logo.webp?url';
import cityUrl from '../../assets/peta-perempatan.webp?url';
import railUrl from '../../assets/peta-rel.webp?url';
import marketUrl from '../../assets/peta-pasar.webp?url';
import { SOON, UNLOCK, allStars } from '../core/unlocks';
import { LINES } from '../core/lines';
import { writeNews, type Names } from '../core/news';
import type { LevelReport, Session } from '../core/session';
import * as bosses from '../bosses';
import { drawPaper } from './koran';
import { prepareSave, saveFile } from './save';
import type { Saved } from '../core/storage';
import { isGuard } from '../core/missions';
import { isViolation, type Decoy, type GameMap, type Level, type Violation } from '../core/types';
import * as decoys from '../decoys';
import { EGGS } from '../eggs';
import { MAPS } from '../maps';
import * as violations from '../violations';

const $ = <T extends HTMLElement>(id: string): T => {
  const el = document.getElementById(id);
  if (!el) throw new Error(`Elemen #${id} tidak ada`);
  return el as T;
};
const num = new Intl.NumberFormat(LOCALE);

export const el = {
  hud: $('hud'), menu: $('menu'), emak: $<HTMLButtonElement>('emak'), jurus: $<HTMLButtonElement>('jurus'), emosi: $('emosi'), play: $<HTMLButtonElement>('play'), skip: $('skip'), wait: $('wait'), waitFill: $('wait-fill'),
  mute: $('mute'), pause: $('pause'), paused: $<HTMLDialogElement>('paused'), result: $<HTMLDialogElement>('result'),
  intro: $<HTMLDialogElement>('intro'), next: $('next'), album: $<HTMLDialogElement>('album'), albumBtn: $('album-btn'), albumClose: $('album-close'), reveal: $('reveal'),
  share: $<HTMLButtonElement>('share'), resume: $('resume'), quit: $('quit'), again: $('again'), from: $<HTMLSelectElement>('from'),
  guideBtn: $('guide-btn'), creatorBtn: $('creator-btn'), contributeBtn: $('contribute-btn'), boardBtn: $('board-btn'), resultBoard: $<HTMLButtonElement>('result-board'),
  settingsBtn: $('settings-btn'), settings: $<HTMLDialogElement>('settings'), settingsClose: $('settings-close'), pauseSettings: $('pause-settings'),
  talk: $<HTMLInputElement>('talk'), muteAll: $<HTMLInputElement>('mute-all'), boot: $('boot'), agree: $<HTMLButtonElement>('agree'),
  tasksBtn: $('tasks-btn'), tasks: $<HTMLDialogElement>('tasks'), tasksClose: $('tasks-close'), relock: $('relock'),
  shopBtn: $('shop-btn'), shop: $<HTMLDialogElement>('shop'), shopClose: $('shop-close'), gift: $('gift'), resultShop: $('result-shop'), flash: $<HTMLInputElement>('flash'), menuBtn: $('menu-btn'),
};
const MAP_PICTURE: Readonly<Record<string, string>> = { perempatan: cityUrl, rel: railUrl, pasar: marketUrl };
const V = Object.values(violations);
const B = Object.values(bosses);
const D = Object.values(decoys);
/** Jenis emak-emak yang sedang dipakai, untuk tulisan tombolnya. */
let emakKind: keyof typeof LINES.emakKinds = 'sendiri';
export function setEmakKind(kind: keyof typeof LINES.emakKinds): void { emakKind = kind; }
const jurusFill = $('jurus-fill'), jurusText = $('jurus-text'), emosiFill = $('emosi-fill'), emosiText = $('emosi-text');
const coins = $('coins'), score = $('score'), time = $('time'), levelText = $('level'), chaos = $('chaos'), fill = $('fill'), emakText = $('emak-text'), banner = $('banner');
const chaosFill = chaos.querySelector('i')!;
const city = chaos.parentElement!;

const setText = (node: HTMLElement, source: string): void => {
  const text = t(source);
  if (node.textContent !== text) node.textContent = text;
};
const make = <K extends keyof HTMLElementTagNameMap>(tag: K, text = ''): HTMLElementTagNameMap[K] => {
  const node = document.createElement(tag);
  node.textContent = text;
  return node;
};
const picture = (svg: string, photo?: string): HTMLImageElement => {
  const img = new Image();
  img.alt = '';
  img.src = photo ?? dataUri(svg);
  if (photo) img.classList.add('photo');
  return img;
};
/** Gambar kartu: foto tokohnya kalau sudah ada, kalau belum gambar buatan kode. */
const cardPicture = (a: Violation | Decoy): HTMLImageElement => picture(a.card ?? a.sprites[0]!, cardPhoto(a.id, a.card === SAMPLE_CAR));

function card(a: Violation | Decoy): HTMLLIElement {
  const li = make('li');
  const bad = isViolation(a);
  if (bad) li.dataset.rule = a.behavior;
  li.classList.toggle('no', !bad);
  li.append(cardPicture(a), make('b', a.name), t(a.hint), make('em', !bad ? 'Jangan ditampol!' : a.punishment === 'escort' ? `Ditegur! +${a.points}` : `Tampol! +${a.points}`));
  return li;
}

const starsOf = (s: Saved, id: string): number => (s.stars[id] ?? []).reduce((a, b) => a + b, 0);

/** Pilihan lokasi, dengan rekor masing-masing. */
const LOCK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3"/></svg>';
/** Kartu lokasi. Yang terkunci menunjukkan berapa bintang lagi yang dibutuhkan. */
export function showMaps(s: Saved, current: GameMap, open: (m: GameMap) => boolean, pick: (m: GameMap) => void): void {
  const say = (text: string): void => { $('map-note').textContent = text; };
  const cards = MAPS.map((m) => {
    const b = make('button');
    const ok = open(m);
    b.type = 'button';
    b.setAttribute('role', 'radio');
    b.setAttribute('aria-checked', String(m === current));
    const best = s.best[m.id];
    const stars = starsOf(s, m.id);
    b.append(Object.assign(make('img'), { src: MAP_PICTURE[m.id], alt: '' }), make('b', m.name));
    if (ok) {
      b.append(make('span', best?.level ? `Level ${best.level}, ${stars} ★` : 'Belum dimainkan'));
      if (best?.score) b.append(Object.assign(make('span', `Rekor ${num.format(best.score)}`), { className: 'record' }));
    }
    else {
      const need = UNLOCK[m.id]!;
      const have = allStars(s);
      const lock = make('i');
      lock.className = 'lock';
      lock.innerHTML = LOCK;
      const bar = make('i');
      bar.className = 'grow';
      const fill = make('i');
      fill.style.transform = `scaleX(${Math.min(1, have / need)})`;
      bar.append(fill);
      b.append(lock, make('span', `${have}/${need} ★ untuk membuka`), bar);
      b.setAttribute('aria-disabled', 'true');
    }
    b.addEventListener('click', () => {
      if (ok) return pick(m);
      b.classList.remove('shake');
      void b.offsetWidth;
      b.classList.add('shake');
      say(tr`Kumpulkan ${UNLOCK[m.id]! - allStars(s)} bintang lagi untuk membuka ${m.name}.`);
    });
    return b;
  });
  const soon = make('button');
  soon.type = 'button';
  soon.className = 'soon';
  soon.setAttribute('aria-disabled', 'true');
  soon.append(make('b', SOON.name), make('span', 'Segera hadir'));
  soon.addEventListener('click', () => say(SOON.text));
  const row = $('maps');
  row.replaceChildren(...cards, soon);
  // Di HP: kartu yang dipilih digeser ke tengah.
  const now = cards[MAPS.indexOf(current)]!;
  row.scrollLeft = now.offsetLeft - (row.clientWidth - now.offsetWidth) / 2;
  $('star-count').textContent = String(allStars(s));
  say(current.blurb);
}

/** Tugas yang sedang dikerjakan di latihan. */
export function showGoal(text: string): void {
  $('goal').textContent = text;
  $('goal').hidden = !text;
}

/** Satu baris misi. done kosong: belum dikerjakan. */
function missionRow(text: string, done?: boolean): HTMLLIElement {
  const li = make('li', text);
  if (done !== undefined) {
    li.className = done ? 'done' : 'failed';
    li.append(Object.assign(make('span', done ? ' (dapat)' : ' (belum dapat)'), { className: 'sr-only' }));
  }
  return li;
}

/** Kartu di antara dua level: hasil level barusan, hal baru, dan misi berikutnya. */
/** opened: nama lokasi yang baru saja terbuka. */
export function showIntro(level: Level, report?: LevelReport, opened?: string): void {
  $('intro-unlock').hidden = !opened;
  $('intro-unlock').textContent = opened ? tr`Map baru terbuka: ${opened}! Pilih di menu utama.` : '';
  $('intro-result').hidden = !report;
  if (report) {
    const row = $('intro-stars');
    row.replaceChildren(...[1, 2, 3].map((n) => Object.assign(make('i', '★'), { className: n <= report.stars ? 'on' : '' })));
    row.setAttribute('role', 'img');
    row.setAttribute('aria-label', `Level ${report.level.number} selesai, ${report.stars} dari 3 bintang`);
    $('intro-done').replaceChildren(
      missionRow(`Bertahan di level ${report.level.number}`, true), ...report.missions.map((m) => missionRow(m.text, m.done)),
      ...(report.coins ? [Object.assign(make('li', `Bonus bintang +${report.coins} koin`), { className: 'bonus' })] : []),
    );
  }
  $('intro-missions').replaceChildren(missionRow(level.boss ? tr`Bertahan sampai ${level.boss.name} pergi` : `Bertahan ${level.seconds} detik`), ...level.missions.map((m) => missionRow(m.text)));
  el.intro.classList.toggle('boss', !!level.boss);
  $('intro-level').textContent = `Level ${level.number}`;
  $('intro-title').textContent = level.title;
  $('intro-cards').replaceChildren(...level.intro.map(card));
  $('intro-cards').hidden = !level.intro.length;
  $('intro-note').textContent = level.note ?? '';
  $('intro-note').hidden = !level.note;
  el.intro.showModal();
  el.intro.scrollTop = 0;
}

const missionList = $('missions');
let missionLevel: Level | null = null;
function updateMissions(s: Session): void {
  if (missionLevel !== s.level) {
    missionLevel = s.level;
    missionList.replaceChildren(...s.level.missions.map(() => {
      const li = make('li');
      li.append(make('span'), make('b'));
      return li;
    }));
  }
  s.level.missions.forEach((_, i) => {
    const li = missionList.children[i] as HTMLElement;
    const m = s.goals.state(i, s.run);
    const guard = isGuard(s.level.missions[i]!);
    setText(li.firstChild as HTMLElement, m.text);
    setText(li.lastChild as HTMLElement, m.count);
    const look = m.failed ? 'failed' : m.done && !guard ? 'done' : guard && !m.done ? 'risk' : '';
    if (li.className !== look) li.className = look;
  });
}

const bossBox = $('boss'), bossName = $('boss-name'), bossBar = $('boss-bar');
function updateBoss(s: Session): void {
  const v = s.boss === 'here' ? s.traffic.boss : null;
  if (bossBox.hidden !== !v) bossBox.hidden = !v;
  if (!v?.boss) return;
  const weak = v.boss.mode === 'talk';
  setText(bossName, weak ? tr`${v.violation!.name} lengah, sikat!` : v.violation!.name);
  bossBox.classList.toggle('weak', weak);
  const pct = Math.ceil((v.boss.hp / v.boss.max) * 100);
  (bossBar.firstElementChild as HTMLElement).style.transform = `scaleX(${pct / 100})`;
  bossBar.setAttribute('aria-valuenow', String(pct));
}

let lastChaos = 0;
export function updateHud(s: Session): void {
  const r = s.run;
  setText(score, num.format(r.score));
  const purse = num.format(r.coins);
  if (coins.textContent !== purse) {
    coins.textContent = purse;
    coins.classList.remove('bump');
    void coins.offsetWidth;
    coins.classList.add('bump');
  }
  setText(levelText, s.practice ? 'Latihan' : `Level ${s.level.number}`);
  setText(time, s.practice ? '∞' : String(Math.ceil(s.timeLeft)));
  updateMissions(s);
  updateBoss(s);
  const c = Math.round(r.chaos);
  if (c !== lastChaos) {
    chaosFill.style.transform = `scaleX(${c / 100})`;
    chaos.setAttribute('aria-valuenow', String(c));
    city.classList.toggle('danger', c >= 65);
    $('danger').classList.toggle('on', c >= 65);
    if (c > lastChaos + 5) {
      city.classList.remove('bump');
      void city.offsetWidth;
      city.classList.add('bump');
    }
    lastChaos = c;
  }
  // Emosi Pak Soleh: penuh = Mode Murka (selama mengamuk meterannya reda).
  const pct = Math.floor(r.rage);
  emosiFill.style.transform = `scaleX(${pct / 100})`;
  el.emosi.setAttribute('aria-valuenow', String(pct));
  setText(emosiText, r.murka > 0 ? `MODE MURKA! ${Math.ceil(r.murka)} detik` : `Emosi Pak Soleh ${pct}%`);
  // Ulti: bantuan emak-emak.
  const need = r.ultiNeed;
  fill.style.transform = `scaleX(${r.ulti / need})`;
  if (el.emak.disabled === r.ultiReady) el.emak.disabled = !r.ultiReady;
  el.emak.classList.toggle('ready', r.ultiReady);
  setText(emakText, r.ultiReady ? LINES.emakKinds[emakKind].button : `Ulti emak ${r.ulti}/${need}`);
  // Kombo: kekuatan Pak Soleh dari setelan rahasia. Tanpa setelan, tombolnya tetap ada tapi menjelaskan caranya.
  const kombo = r.jurusNeed;
  jurusFill.style.transform = `scaleX(${s.secret ? r.jurus / kombo : 0})`;
  if (el.jurus.disabled === r.jurusReady) el.jurus.disabled = !r.jurusReady;
  el.jurus.classList.toggle('ready', r.jurusReady);
  setText(jurusText, !s.secret ? 'Kombo: pakai setelan rahasia' : r.jurusReady ? s.secret.name : `Kombo ${r.jurus}/${kombo}`);
}

let bannerTimer = 0;
export function announce(text: string): void {
  banner.textContent = text;
  banner.classList.add('show');
  clearTimeout(bannerTimer);
  bannerTimer = window.setTimeout(() => banner.classList.remove('show'), 2200);
}

export function showMuted(m: boolean): void {
  el.mute.classList.toggle('muted', m);
  el.mute.setAttribute('aria-label', m ? 'Nyalakan suara' : 'Matikan suara');
}

const paper = $<HTMLImageElement>('paper');
let paperBlob: Blob | null = null;
let paperTurn = 0;
const PAPER_FILE = 'kabar-sendal.png';

/** Koran digambar sekali, dipakai di layar dan untuk dibagikan. */
async function showPaper(s: Session, isRecord: boolean, place: string): Promise<void> {
  const turn = ++paperTurn;
  const r = s.run;
  const names: Names = Object.fromEntries([...V, ...B].map((v) => [v.id, { name: v.name, gentle: v.punishment === 'escort' }]));
  const news = writeNews(s, names, isRecord);
  paperBlob = null;
  paper.removeAttribute('src');
  el.share.disabled = true;
  $('share-note').textContent = '';
  const score = num.format(r.score);
  paper.alt = tr`Koran Kabar Sendal. ${news.headline}. ${news.lead} Skor ${score}, level ${s.level.number}.`;
  const canvas = await drawPaper({
    ...news, place, bossPhoto: s.level.boss && PHOTOS[photoName(`cut:${s.level.boss.id}`) ?? ''],
    stats: [[t(isRecord ? 'Rekor baru!' : 'Skor'), score], ['Level', String(s.level.number)], [t('Ditindak'), String([...r.hits.values()].reduce((a, b) => a + b, 0))], [t('Beruntun'), String(r.bestCombo)]],
  });
  const blob = await new Promise<Blob | null>((done) => { canvas.toBlob(done, 'image/png'); });
  // Pemain sudah main lagi sebelum korannya selesai dicetak.
  if (turn !== paperTurn || !blob) return;
  URL.revokeObjectURL(paper.src);
  paperBlob = blob;
  paper.src = URL.createObjectURL(blob);
  el.share.disabled = false;
}
/** Menu bagikan bawaan HP kalau ada, kalau tidak gambarnya diunduh. */
export async function sharePaper(): Promise<void> {
  if (!paperBlob) return;
  const file = new File([paperBlob], PAPER_FILE, { type: 'image/png' });
  try {
    if (navigator.canShare?.({ files: [file] })) return await navigator.share({ files: [file], title: 'Sendal Melayang' });
  } catch (e) {
    // Dibatalkan pemain: selesai. Dilarang halaman yang memuat game: unduh saja.
    if ((e as Error).name === 'AbortError') return;
  }
  const ok = await saveFile(PAPER_FILE, paperBlob);
  $('share-note').textContent = ok ? 'Korannya sudah diunduh, tinggal dikirim ke grup.' : 'Belum bisa diunduh di sini. Tahan gambarnya untuk menyimpan.';
}

export function showResult(s: Session, isRecord: boolean, found: number, place: string): void {
  prepareSave();
  const r = s.run;
  const names = new Map<string, string>([...V, ...B].map((v) => [v.id, v.name]));
  void showPaper(s, isRecord, place);
  const rows: [string, string][] = [
    ...[...r.hits].map(([id, n]): [string, string] => [names.get(id) ?? id, String(n)]),
    ['Pelanggar lolos', String(r.escaped)],
    ['Orang tertib kena tampol', String(r.wrong)],
    ['Tampolan beruntun terbaik', String(r.bestCombo)],
  ];
  if (r.golds) rows.push(['Anomali emas', String(r.golds)]);
  rows.push(['Koin didapat', `+${num.format(r.coins)}`]);
  if (r.convoysBeaten) rows.push(['Konvoi dibubarkan', String(r.convoysBeaten)]);
  if (r.bossesBeaten) rows.push(['Bos ditumbangkan', String(r.bossesBeaten)]);
  if (found) rows.push(['Buku Anomali', `+${found} baru`]);
  $('summary').replaceChildren(
    ...rows.map(([k, v]) => {
      const li = make('li', k);
      li.append(make('b', v));
      return li;
    }),
  );
  el.result.showModal();
  el.result.scrollTop = 0;
}

// ---------- Buku Anomali ----------

const TABS = ['Anomali', 'Bos', 'Jangan ditampol', 'Kejadian viral'] as const;
let tab = 0;

const gangOf = (m: GameMap): Violation[] => Array.from({ length: 12 }, (_, i) => m.level(i + 1).gang).flatMap((g) => (g ? [g.member, g.boss] : []));

/** Map tempat seorang pelanggar atau pengecoh bisa muncul. */
function placesOf(id: string): string {
  return MAPS.filter((m) => {
    const l = m.level(9);
    return [...l.violations, ...l.decoys, ...(l.siren ? [l.siren] : []), ...gangOf(m)].some((x) => x.id === id);
  }).map((m) => t(m.name)).join(', ');
}

const found = (s: Saved, list: readonly { id: string }[]): number => list.filter((x) => x.id in s.book).length;

export function showWallet(s: Saved): void {
  $('shop-coins').textContent = $('result-coins').textContent = num.format(s.coins);
}

export function showBookCount(s: Saved): void {
  $('book-count').textContent = `${found(s, V) + found(s, B) + found(s, D) + s.eggs.length}/${V.length + B.length + D.length + EGGS.length}`;
}

function actorRow(s: Saved, a: Violation | Decoy): HTMLLIElement {
  const li = make('li');
  const known = a.id in s.book;
  const bad = isViolation(a);
  li.classList.toggle('locked', !known);
  li.classList.toggle('no', !bad);
  const text = make('div');
  text.append(make('h3', known ? a.name : '???'));
  if (known) {
    const n = s.book[a.id]!;
    const did = bad && a.punishment === 'escort' ? 'Ditegur' : 'Ditampol';
    text.append(
      make('span', a.hint), document.createElement('br'),
      Object.assign(make('span', bad ? (n ? tr`${did} ${num.format(n)} kali` : 'Pernah lewat, belum ditindak') : 'Tertib. Jangan ditampol!'), { className: 'tag' }),
      document.createElement('br'), ...a.quips.map((q) => make('q', q)),
    );
  }
  const rare = isViolation(a) && a.unlockedBy ? EGGS.find((e) => e.id === a.unlockedBy) : undefined;
  const where = isViolation(a) && a.place ? tr`Di luar jalan raya (${a.place === 'trotoar' ? 'trotoar' : 'depan toko'}), semua map mulai level 2.` : isViolation(a) && a.boss ? tr`Pertama ketemu: ${MAPS.map((m) => tr`${m.name} level ${[5, 10, 15, 20].find((n) => m.level(n).boss?.id === a.id) ?? 5}`).join(', ')}.` : undefined;
  text.append(make('small', where ?? (rare ? s.eggs.includes(rare.id) ? tr`Langka. Muncul di semua map, terbuka dari kejadian viral "${rare.title}".` : tr`Karakter rahasia. Ikuti kejadian viral di map ${MAPS.filter((m) => m.eggs.includes(rare.id)).map((m) => t(m.name)).join(t(' atau '))} sampai habis untuk membukanya.` : tr`Muncul di: ${placesOf(a.id)}`)));
  // Karakter langka yang belum terbuka dirahasiakan sepenuhnya: tanpa nama, tanpa siluet.
  li.append(rare && !known ? Object.assign(make('span', '?'), { className: 'secret' }) : cardPicture(a), text);
  return li;
}

/** onTest hanya diisi di mode uji: tombol untuk memunculkan egg tanpa menunggu hoki. */
export function showBook(s: Saved, onTest?: (id: string) => void): void {
  const counts = [`${found(s, V)}/${V.length}`, `${found(s, B)}/${B.length}`, `${found(s, D)}/${D.length}`, `${s.eggs.length}/${EGGS.length}`];
  $('tabs').replaceChildren(...TABS.map((name, i) => {
    const b = make('button', `${name} ${counts[i]}`);
    b.type = 'button';
    b.setAttribute('role', 'tab');
    b.setAttribute('aria-selected', String(i === tab));
    b.addEventListener('click', () => {
      tab = i;
      showBook(s, onTest);
    });
    return b;
  }));
  $('book-note').textContent = [
    'Terbuka begitu kamu melihatnya melanggar di jalan.',
    'Muncul tiap 5 level. Tampol waktu dia ngoceh, sakitnya dua kali.',
    'Orang tertib yang sekilas mirip pelanggar.',
    'Kejadian langka. Kalau ada kerumunan di pinggir jalan, cepat klik!',
  ][tab]!;
  const rows = tab === 0 ? V.map((v) => actorRow(s, v)) : tab === 1 ? B.map((b) => actorRow(s, b)) : tab === 2 ? D.map((d) => actorRow(s, d)) : EGGS.map((egg) => {
    const li = make('li');
    const known = s.eggs.includes(egg.id);
    li.classList.toggle('locked', !known);
    const text = make('div');
    text.append(make('h3', known ? egg.title : '???'), known ? egg.basis : 'Belum ketemu.', make('small', tr`Muncul di: ${MAPS.filter((m) => m.eggs.includes(egg.id)).map((m) => t(m.name)).join(', ')}`));
    const [who, first] = Object.entries(egg.cast).find(([w]) => photoFor(`egg:${egg.id}:${w}`)) ?? Object.entries(egg.cast)[0]!;
    li.append(known ? picture(first.sprite, photoFor(`egg:${egg.id}:${who}`) ?? undefined) : Object.assign(make('span', '?'), { className: 'secret' }), text);
    if (onTest) {
      const b = make('button', 'Munculkan sekarang (mode uji)');
      b.type = 'button';
      b.addEventListener('click', () => onTest(egg.id));
      li.append(b);
    }
    return li;
  });
  $('book').replaceChildren(...rows);
  $('book').scrollTop = 0;
  el.reveal.hidden = el.relock.hidden = !onTest;
  if (!el.album.open) el.album.showModal();
}

/** Semua id untuk tombol "Buka semua" di mode uji. */
export const ALL_IDS = [...V, ...B, ...D].map((x) => x.id);

/** Logo di menu dan layar pembuka: tampil setelah gambarnya siap, kalau gagal judul teks tetap terlihat. */
for (const id of ['logo', 'boot-logo']) {
  const logo = document.getElementById(id) as HTMLImageElement | null;
  if (!logo) continue;
  logo.onload = () => {
    logo.hidden = false;
    logo.parentElement?.classList.add('has-logo');
  };
  logo.src = logoUrl;
}
