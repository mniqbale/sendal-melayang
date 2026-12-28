import { LANG, missing, setLang, t, tr, watchPage, type Lang } from './i18n';
import Phaser from 'phaser';
import './ui/style.css';
import { UNLOCK, allStars, isOpen } from './core/unlocks';
import * as storage from './core/storage';
import type { Run } from './core/run';
import type { LevelReport } from './core/session';
import { CONFIG } from './core/config';
import type { Level } from './core/types';
import { findEgg } from './eggs';
import { EggScene } from './game/EggScene';
import { PlayScene } from './game/PlayScene';
import { Sound } from './game/sound';
import { dress, loadTextures } from './game/textures';
import { COUNTERS, countDaily, emptyTally, type Tally } from './core/tasks';
import { showTaskCount, showTasks } from './ui/tasks';
import { ITEMS, SNACKS, lookOf, perksOf, type Combo } from './gear';
import { MAPS } from './maps';
import type { GameMap } from './core/types';
import { EGGS } from './eggs';
import * as violations from './violations';
import { showStep, type CoachStep } from './ui/coach';
import { ALL_IDS, announce, el, showBook, showBookCount, showGoal, showIntro, showMaps, showMuted, showResult, sharePaper, setEmakKind, showWallet, updateHud } from './ui/ui';
import { showCreator, showGuide } from './ui/pages';
import { showContribute } from './ui/contribute';
import { showBoard, type Result } from './ui/board';
import { takeTicket } from './online';
import { PHOTOS } from './art/photos';
import { clearNews, showShop, type ShopHooks } from './ui/shop';

type State = 'menu' | 'playing' | 'paused' | 'intro' | 'egg' | 'result' | 'coach';

/** Mode uji membuka tombol untuk memunculkan egg. Tidak ada di versi rilis. */
const TEST_MODE = import.meta.env.DEV || import.meta.env.MODE === 'uji';

watchPage(document.body);
const saved = storage.load();
let map = MAPS.find((m) => m.id === saved.map && isOpen(saved, m.id)) ?? MAPS[0]!;
/** Mode uji: semua lokasi dibuka tanpa mengubah simpanan. */
let openAll = false;
const sound = new Sound();
let state: State = 'menu';
let nextLevel: Level | null = null;
/** Bekal warung yang sedang dipakai, dan hitungan untuk tugas harian. */
let packed: string[] = [];
let tally = emptyTally();
let counted = emptyTally();
/** Berapa hal baru yang masuk Buku Anomali di permainan ini. */
let found = 0;
/** Mulai dari level tengah di mode uji: rekornya tidak dihitung. */
let skipped = false;
/** Tiket Papan Skor untuk permainan ini, dan hasil terakhir yang bisa dikirim. */
let ticket: Promise<string | null> = Promise.resolve(null);
let lastResult: Result | undefined;
let eggWidth = 0;
let resizeAfterEgg = false;

const scene = new PlayScene(
  map,
  {
    ready: () => {
      applySettings();
      bootReady();
    },
    hud: updateHud,
    announce,
    levelDone: (next, run, report) => {
      keepStars(report);
      saved.dry++;
      tally.levels++;
      tally.stars += report.stars;
      bank(run);
      // Level pertama tutorial selesai: jelaskan dulu bahwa itu naik level.
      if (coaching) {
        coachShow('levelUp', null, () => {
          endTutorial();
          introduce(next, report);
        });
        return;
      }
      introduce(next, report);
    },
    coach: (what, at) => coachShow(what, at ? toScreen(at) : null),
    goal: showGoal,
    trained: () => coachShow('ready', null, () => endTraining(true)),
    openEgg,
    eggLog: () => ({ seen: saved.eggs, dry: saved.dry }),
    finished: (s) => {
      if (coaching) endTutorial();
      state = 'result';
      document.body.classList.remove('playing');
      const best = saved.best[map.id] ?? { score: 0, level: 0 };
      const record = !skipped && s.run.score > best.score;
      if (!skipped) saved.best[map.id] = { score: Math.max(best.score, s.run.score), level: Math.max(best.level, s.level.number) };
      bank(s.run);
      refreshMenu();
      sound.music('quiet');
      lastResult = skipped || s.run.score <= 0 ? undefined : { map: map.id, score: s.run.score, level: s.level.number, ticket };
      el.resultBoard.hidden = !lastResult;
      showResult(s, record, found, map.name);
    },
    met: (id) => {
      if (id in saved.book) return;
      saved.book[id] = 0;
      found++;
      storage.save(saved);
    },
    gear: (rnd) => {
      const kit = perksOf(saved, rnd);
      return packed.includes('gorengan') ? { ...kit, perks: { ...kit.perks, coins: kit.perks.coins * 1.25 } } : kit;
    },
    ultiSeen: (u) => {
      if (saved.ultis.includes(u.id)) return;
      saved.ultis.push(u.id);
      storage.save(saved);
    },
    slapped: (id) => { saved.book[id] = (saved.book[id] ?? 0) + 1; },
    seenEggs: () => saved.eggs,
  },
  sound,
);

const eggScene = new EggScene(
  {
    say: (name, text) => announce(`${t(name)}: ${t(text)}`),
    done: (egg, result, watched) => {
      if (state !== 'egg') return;
      // Dilewati berarti belum diikuti: karakternya tetap terkunci dan kejadiannya bisa muncul lagi.
      const fresh = watched && !saved.eggs.includes(egg.id);
      if (watched) {
        tally.events++;
        saved.dry = 0;
      }
      if (fresh) {
        scene.run?.earn(CONFIG.egg.firstCoins);
        saved.eggs.push(egg.id);
        found++;
        storage.save(saved);
      }
      eggScene.scene.stop();
      document.body.classList.remove('egg');
      el.skip.hidden = true;
      state = 'playing';
      scene.scene.resume();
      scene.scene.setVisible(true);
      const opened = Object.values(violations).filter((v) => v.unlockedBy === egg.id);
      announce(fresh && opened.length ? tr`Karakter langka terbuka: ${opened.map((v) => t(v.name)).join(', ')}!` : watched ? tr`${egg.title}, bubar!` : 'Dilewati. Ikuti sampai habis buat membuka karakternya.');
      sound.music('play');
      scene.eggDone(result, watched);
      if (resizeAfterEgg) {
        resizeAfterEgg = false;
        scene.resize();
      }
    },
  },
  sound,
);

const game = new Phaser.Game({
  type: Phaser.WEBGL,
  parent: 'game',
  backgroundColor: '#4a4458',
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH, width: 720, height: 720 },
  audio: { noAudio: true },
  banner: false,
  input: { keyboard: false, gamepad: false },
});

/** Sisa gambar dimuat sambil pemain di menu. null: semuanya sudah siap. */
let rest: Promise<void> | null = null;
let waiting = false;
/** Menjalankan `then` setelah semua gambar ada. Biasanya langsung; kalau koneksinya pelan, tampil bilah tunggu. */
function whenAll(then: () => void): void {
  if (!rest && scene.complete) return then();
  if (waiting || !rest) return;
  waiting = true;
  el.wait.showPopover();
  void rest.then(() => {
    waiting = false;
    el.wait.hidePopover();
    then();
  });
}
/** Pemain baru di level 1 cukup gambar tahap pertama. Yang lain butuh semuanya. */
function play(): void {
  el.result.close();
  if (!saved.tutored && Number(el.from.value || 1) === 1) {
    // Latihannya selalu di perempatan, yang gambarnya sudah ada sejak awal.
    if (map === MAPS[0]) startTraining();
    else whenAll(() => { mapNow(MAPS[0]!); startTraining(); });
    return;
  }
  const simple = Number(el.from.value || 1) === 1 && !saved.eggs.length && !Object.keys(saved.gear).length;
  if (simple) startPlay();
  else whenAll(startPlay);
}
function startPlay(): void {
  sound.unlock();
  sound.music('play');
  found = 0;
  el.menu.hidden = true;
  el.result.close();
  el.hud.hidden = false;
  document.body.classList.add('playing');
  state = 'playing';
  // Bekal dari warung dipakai sekarang juga, satu kali.
  packed = saved.snacks;
  saved.snacks = [];
  tally = emptyTally();
  counted = emptyTally();
  storage.save(saved);
  scene.startRun(packed);
  if (packed.length) announce(tr`Bekal: ${SNACKS.filter((x) => packed.includes(x.id)).map((x) => t(x.name)).join(', ')}`);
  const from = Number(el.from.value) || 1;
  // Lompat ke level yang belum terbuka cuma bisa di mode uji.
  skipped = from > 1 && from > (saved.best[map.id]?.level ?? 0);
  // Mode uji punya tombol curang, jadi skornya tidak pernah dikirim.
  ticket = skipped || TEST_MODE ? Promise.resolve(null) : takeTicket(map.id, from);
  if (from > 1) introduce(map.level(from));
  else if (!packed.length) announce(tr`Misi: ${map.level(1).missions[0]!.text}`);
  if (graduate) {
    // Baru lulus latihan: level 1 masih menjelaskan Mode Murka dan cara naik level.
    graduate = false;
    coaching = true;
    scene.keepCoaching();
  }
}

let graduate = false;
/** Pertama kali main: jalan latihan yang sudah disiapkan, baru setelah itu level 1. */
function startTraining(): void {
  sound.unlock();
  sound.music('play');
  el.menu.hidden = true;
  el.hud.hidden = false;
  document.body.classList.add('playing', 'training');
  state = 'playing';
  coaching = true;
  coachN = 0;
  scene.startTraining();
  window.setTimeout(() => coachShow('welcome', null), 500);
}
function endTraining(passed: boolean): void {
  document.body.classList.remove('training');
  coaching = false;
  coachQueue.length = 0;
  saved.tutored = true;
  storage.save(saved);
  graduate = passed;
  scene.stopRun();
  startPlay();
}

/** Bintang terbaik tiap level disimpan, dan tidak pernah turun. */
function keepStars({ level, stars }: LevelReport): void {
  if (skipped) return;
  const before = allStars(saved);
  const list = (saved.stars[map.id] ??= []);
  while (list.length < level.number) list.push(0);
  list[level.number - 1] = Math.max(list[level.number - 1]!, stars);
  // Level yang tercapai ikut disimpan, jadi tidak hilang kalau tab-nya ditutup di tengah permainan.
  const best = (saved.best[map.id] ??= { score: 0, level: 0 });
  best.level = Math.max(best.level, level.number + 1);
  // Bintangnya cukup buat lokasi baru: umumkan sekali, di kartu antarlevel.
  const now = allStars(saved);
  fresh = MAPS.find((m) => before < (UNLOCK[m.id] ?? 0) && now >= UNLOCK[m.id]! && !(m.id in saved.best)) ?? null;
}
let fresh: GameMap | null = null;

/** Setelah melewati bos, permainan berikutnya boleh mulai dari level sesudahnya. */
function refreshStarts(): void {
  const reached = saved.best[map.id]?.level ?? 0;
  const list = TEST_MODE ? Array.from({ length: 20 }, (_, i) => i + 1) : [1];
  if (!TEST_MODE) for (let n = CONFIG.boss.every + 1; n <= Math.min(reached, 96); n += CONFIG.boss.every) list.push(n);
  const now = Number(el.from.value) || 1;
  el.from.replaceChildren(...list.map((n) => new Option(String(n), String(n))));
  el.from.value = String(list.includes(now) ? now : 1);
  el.from.parentElement!.hidden = list.length < 2;
}

function introduce(level: Level, report?: LevelReport): void {
  nextLevel = level;
  state = 'intro';
  scene.scene.pause();
  showIntro(level, report, fresh?.name);
  if (fresh) sound.jackpot();
  fresh = null;
}

function openEgg(id: string): void {
  const egg = findEgg(id);
  if (!egg || state !== 'playing') return;
  state = 'egg';
  eggWidth = innerWidth;
  document.body.classList.add('egg');
  el.skip.hidden = false;
  scene.scene.pause();
  scene.scene.setVisible(false);
  scene.scene.launch('egg', { egg, density: scene.density });
  sound.music('quiet');
}

function pause(): void {
  if (state !== 'playing') return;
  state = 'paused';
  scene.scene.pause();
  sound.pause(true);
  el.paused.showModal();
}

function resume(): void {
  if (state !== 'paused') return;
  state = 'playing';
  el.paused.close();
  sound.pause(false);
  scene.scene.resume();
}

function startNext(): void { whenAll(nextNow); }
function nextNow(): void {
  if (state !== 'intro' || !nextLevel) return;
  el.intro.close();
  state = 'playing';
  scene.beginLevel(nextLevel);
  scene.scene.resume();
}

// ---------- Tutorial pemain baru ----------
let coaching = false;
let coachN = 0;

/** Titik di dalam game → titik di layar (piksel CSS). */
function toScreen(at: { x: number; y: number }): { x: number; y: number } {
  const r = game.canvas.getBoundingClientRect();
  return { x: r.left + (at.x * r.width) / game.scale.width, y: r.top + (at.y * r.height) / game.scale.height };
}

/** Momen yang datang selagi penjelasan lain masih terbuka, ditunda sampai yang itu ditutup. */
const coachQueue: (() => void)[] = [];
function coachShow(step: CoachStep, point: { x: number; y: number } | null, then?: () => void): void {
  if (!coaching) return;
  if (state === 'coach') {
    coachQueue.push(() => coachShow(step, point, then));
    return;
  }
  if (state !== 'playing') return;
  state = 'coach';
  scene.scene.pause();
  coachN++;
  showStep(step, coachN, point, () => {
    state = 'playing';
    scene.scene.resume();
    if (then) then();
    else coachQueue.shift()?.();
  }, () => {
    coachQueue.length = 0;
    state = 'playing';
    scene.scene.resume();
    if (document.body.classList.contains('training')) endTraining(false);
    else endTutorial();
  });
}

function endTutorial(): void {
  coaching = false;
  coachQueue.length = 0;
  scene.coaching = false;
  saved.tutored = true;
  storage.save(saved);
}

/** Koin langsung masuk dompet tiap selesai level, jadi tidak hilang kalau tab-nya tertutup. */
function bank(run: Run | null): void {
  if (run) {
    // Yang sudah dihitung ke tugas harian tidak dihitung dua kali.
    const now: Tally = {
      ...tally, slaps: [...run.hits.values()].reduce((a, b) => a + b, 0), bosses: run.bossesBeaten, convoys: run.convoysBeaten, golds: run.golds, emaks: run.emaks, murkas: run.murkas,
    };
    const add = emptyTally();
    for (const k of COUNTERS) add[k] = now[k] - counted[k];
    counted = now;
    if (!skipped) countDaily(saved, add);
  }
  saved.coins += run?.takeCoins() ?? 0;
  storage.save(saved);
}

function openShop(): void {
  clearNews();
  showShop(saved, shopHooks);
}
const shopHooks: ShopHooks = {
  changed: (bought) => {
    storage.save(saved);
    refreshMenu();
    sound.unlock();
    if (bought) sound.jackpot();
    void dress(game, lookOf(saved)).then(() => { scene.setBackup(lookOf(saved).emak); setEmakKind(lookOf(saved).emak); });
  },
  ...(TEST_MODE ? { gift: () => {
    saved.coins += 1000;
    storage.save(saved);
    refreshMenu();
    showShop(saved, shopHooks);
  },
  preview: (c: Combo) => {
    for (const id of c.needs) {
      const i = ITEMS.find((x) => x.id === id)!;
      saved.gear[id] = Math.max(1, saved.gear[id] ?? 0);
      saved.wear[i.slot] = id;
    }
    if (!saved.combos.includes(c.id)) saved.combos.push(c.id);
    shopHooks.changed(false);
    el.shop.close();
    el.from.value = '1';
    play();
    window.setTimeout(() => { if (state === 'playing') scene.forceKombo(); }, 3500);
  } } : {}),
};

function toMenu(): void {
  if (state === 'paused') bank(scene.run);
  sound.pause(false);
  el.paused.close();
  el.result.close();
  scene.scene.resume();
  scene.stopRun();
  document.body.classList.remove('training');
  coaching = false;
  coachQueue.length = 0;
  refreshMenu();
  sound.music('menu');
  state = 'menu';
  document.body.classList.remove('playing');
  el.hud.hidden = true;
  el.menu.hidden = false;
  el.play.focus({ preventScroll: true });
}

function toggleMute(): void {
  saved.muted = !saved.muted;
  sound.setMuted(saved.muted);
  showMuted(saved.muted);
  el.muteAll.checked = saved.muted;
  storage.save(saved);
}

function refreshMenu(): void {
  showMaps(saved, map, (m) => openAll || isOpen(saved, m.id), chooseMap);
  showBookCount(saved);
  showWallet(saved);
  showTaskCount(saved);
  refreshStarts();
}

function chooseMap(next: GameMap): void { if (next !== map) whenAll(() => mapNow(next)); }
function mapNow(next: GameMap): void {
  map = next;
  // Lokasi yang cuma dibuka di mode uji tidak ikut disimpan.
  if (isOpen(saved, next.id)) saved.map = next.id;
  storage.save(saved);
  scene.setMap(next);
  refreshMenu();
}

const VOL = { music: 'vol-music', street: 'vol-street', anomaly: 'vol-anomaly', sfx: 'vol-sfx' } as const;
/** Pengaturan tersimpan → suara, kilatan, dan isi halaman Pengaturan. */
function applySettings(): void {
  el.flash.checked = saved.flash;
  scene.flash = eggScene.flash = saved.flash;
  el.talk.checked = saved.talk;
  el.muteAll.checked = saved.muted;
  sound.setDialogue(saved.talk);
  for (const [bus, id] of Object.entries(VOL) as [keyof typeof VOL, string][]) {
    const input = document.getElementById(id) as HTMLInputElement;
    input.value = String(saved.volume[bus]);
    (input.nextElementSibling as HTMLOutputElement).value = `${saved.volume[bus]}%`;
    sound.setVolume(bus, saved.volume[bus] / 100);
  }
}
/** Pilihan bahasa di layar pembuka dan Pengaturan. Di tengah permainan disembunyikan, karena halamannya dimuat ulang. */
for (const b of document.querySelectorAll<HTMLButtonElement>('[data-lang]')) {
  b.setAttribute('aria-pressed', String(b.dataset.lang === LANG));
  b.addEventListener('click', () => setLang(b.dataset.lang as Lang));
}
function openSettings(): void {
  applySettings();
  document.getElementById('lang-row')!.hidden = state !== 'menu';
  el.settings.showModal();
}

/** Layar pembuka: memuat gambar, lalu pemberitahuan yang sekaligus jadi sentuhan pertama untuk suara. */
function bootReady(): void {
  document.getElementById('loading')!.hidden = true;
  document.getElementById('consent')!.hidden = false;
  el.agree.focus({ preventScroll: true });
}
function enter(): void {
  sound.unlock();
  sound.music('menu');
  if (!saved.agreed) {
    saved.agreed = true;
    storage.save(saved);
  }
  el.boot.classList.add('gone');
  window.setTimeout(() => { el.boot.hidden = true; }, 400);
  el.menu.hidden = false;
  el.play.focus({ preventScroll: true });
}
function bootProgress(done: number): void {
  const pct = Math.round(done * 100);
  document.getElementById('boot-fill')!.style.transform = `scaleX(${done})`;
  el.boot.querySelector('[role=progressbar]')!.setAttribute('aria-valuenow', String(pct));
  document.getElementById('boot-text')!.textContent = pct < 40 ? 'Nyari sandal sebelah…' : pct < 80 ? 'Ngumpulin pelanggar…' : 'Manasin emak-emak…';
}

function openBook(): void {
  showBook(saved, TEST_MODE ? testEgg : undefined);
}

function testEgg(id: string): void { whenAll(() => eggNow(id)); }
function eggNow(id: string): void {
  const home = MAPS.find((m) => m.eggs.includes(id));
  if (home) chooseMap(home);
  el.from.value = '1';
  el.album.close();
  play();
  window.setTimeout(() => { if (state === 'playing') scene.showEgg(id); }, 1500);
}

document.getElementById('version')!.textContent = `Versi ${__VERSION__}`;
if (TEST_MODE) {
  const all = document.getElementById('open-all')!;
  all.hidden = false;
  all.addEventListener('click', () => {
    openAll = !openAll;
    all.textContent = openAll ? 'Kunci lagi (mode uji)' : 'Buka semua map (mode uji)';
    if (!openAll && !isOpen(saved, map.id)) whenAll(() => mapNow(MAPS[0]!));
    refreshMenu();
  });
  // Mode uji: tombol E langsung memanggil emak-emak, buat mengecek adegannya.
  addEventListener('keydown', (e) => { if (e.key === 'e' && state === 'playing') scene.forceUlti(); });
  // Mode uji: tombol K langsung memakai kombo setelan rahasia yang sedang dipakai.
  addEventListener('keydown', (e) => { if (e.key === 'k' && state === 'playing') scene.forceKombo(); });
  // Tombol M: Mode Murka langsung mulai.
  addEventListener('keydown', (e) => { if (e.key === 'm' && state === 'playing') scene.forceMurka(); });
}
el.play.addEventListener('click', play);
el.again.addEventListener('click', play);
el.share.addEventListener('click', () => { void sharePaper(); });
el.next.addEventListener('click', startNext);
el.pause.addEventListener('click', pause);
el.flash.addEventListener('change', () => {
  saved.flash = el.flash.checked;
  applySettings();
  storage.save(saved);
});
el.talk.addEventListener('change', () => {
  saved.talk = el.talk.checked;
  applySettings();
  storage.save(saved);
});
el.muteAll.addEventListener('change', () => { if (el.muteAll.checked !== saved.muted) toggleMute(); });
for (const [bus, id] of Object.entries(VOL) as [keyof typeof VOL, string][]) {
  const input = document.getElementById(id) as HTMLInputElement;
  input.addEventListener('input', () => {
    saved.volume[bus] = Math.max(0, Math.min(100, Number(input.value) || 0));
    applySettings();
  });
  // Contoh bunyinya, biar kerasnya bisa dikira-kira.
  input.addEventListener('change', () => {
    storage.save(saved);
    sound.unlock();
    if (bus === 'anomaly') sound.brong();
    else if (bus === 'sfx') sound.slap();
  });
}
el.settingsBtn.addEventListener('click', openSettings);
el.pauseSettings.addEventListener('click', openSettings);
el.settingsClose.addEventListener('click', () => el.settings.close());
el.agree.addEventListener('click', enter);
el.resume.addEventListener('click', resume);
el.quit.addEventListener('click', toMenu);
el.menuBtn.addEventListener('click', toMenu);
el.mute.addEventListener('click', toggleMute);
el.skip.addEventListener('click', () => eggScene.finish(true));
el.emak.addEventListener('click', () => scene.callEmak());
el.jurus.addEventListener('click', () => scene.callJurus());
document.getElementById('retutor')!.addEventListener('click', (e) => {
  saved.tutored = false;
  storage.save(saved);
  (e.currentTarget as HTMLButtonElement).textContent = 'Siap, tutorial muncul lagi di permainan berikutnya';
});
el.guideBtn.addEventListener('click', showGuide);
el.creatorBtn.addEventListener('click', () => showCreator(TEST_MODE, showContribute));
const boardHooks = { saved, save: () => storage.save(saved), test: TEST_MODE };
el.boardBtn.addEventListener('click', () => showBoard(boardHooks, map.id));
el.resultBoard.addEventListener('click', () => showBoard(boardHooks, map.id, lastResult, () => { lastResult = undefined; el.resultBoard.hidden = true; }));
el.contributeBtn.addEventListener('click', showContribute);
for (const img of document.querySelectorAll<HTMLImageElement>('img[data-icon]')) img.src = PHOTOS[img.dataset.icon!] ?? '';
el.shopBtn.addEventListener('click', openShop);
el.resultShop.addEventListener('click', openShop);
el.shopClose.addEventListener('click', () => el.shop.close());
el.gift.addEventListener('click', () => shopHooks.gift?.());
el.albumBtn.addEventListener('click', () => openBook());
el.reveal.addEventListener('click', () => {
  // Cuma mengintip: simpanannya tidak berubah, jadi karakter langka tetap terkunci di permainan.
  showBook({ ...saved, book: Object.fromEntries(ALL_IDS.map((id) => [id, saved.book[id] ?? 0])), eggs: EGGS.map((e) => e.id) }, testEgg);
});
el.relock.addEventListener('click', () => {
  const rare = Object.values(violations).filter((v) => v.unlockedBy).map((v) => v.id);
  for (const id of rare) delete saved.book[id];
  saved.eggs = [];
  storage.save(saved);
  refreshMenu();
  openBook();
});
const tasksChanged = (): void => {
  storage.save(saved);
  refreshMenu();
  sound.unlock();
  sound.jackpot();
};
el.tasksBtn.addEventListener('click', () => showTasks(saved, tasksChanged));
el.tasksClose.addEventListener('click', () => el.tasks.close());
el.albumClose.addEventListener('click', () => el.album.close());
// Esc di dialog: jeda dan kartu level → lanjut, hasil → menu.
el.paused.addEventListener('cancel', (e) => { e.preventDefault(); resume(); });
el.intro.addEventListener('cancel', (e) => { e.preventDefault(); startNext(); });
el.result.addEventListener('cancel', (e) => { e.preventDefault(); toMenu(); });

addEventListener('keydown', (e) => {
  if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
  const n = Number(e.key) - 1;
  const key = e.key.toLowerCase();
  if (state === 'egg') {
    if (n >= 0 && n < 4) eggScene.slapNth(n);
    else if (key === 'escape') eggScene.finish(true);
  } else if (state === 'playing') {
    if (n >= 0 && n < 4) scene.slapLane(n);
    else if (key === 'e') scene.callEmak();
    else if (key === 'k') scene.callJurus();
    else if (key === 'v') scene.openEgg();
    else if (key === 'p' || key === 'escape') {
      e.preventDefault();
      pause();
    }
  }
});
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });

let resizeTimer = 0;
addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer = window.setTimeout(() => {
    if (state === 'egg') {
      // Bar alamat HP yang muncul-hilang cuma mengubah tinggi: tunggu adegannya selesai.
      // Kalau layarnya diputar, adegannya ditutup.
      resizeAfterEgg = true;
      if (innerWidth !== eggWidth) eggScene.finish(true);
      return;
    }
    scene.resize();
  }, 120);
});

refreshMenu();
sound.setMuted(saved.muted);
// Suara baru boleh bunyi setelah sentuhan pertama. Lagu menu mulai dari situ.
addEventListener('pointerdown', () => sound.unlock(), { once: true, capture: true });
addEventListener('keydown', () => sound.unlock(), { once: true, capture: true });
/** Bunyi klik di semua tombol, kecuali tombol yang punya suaranya sendiri. */
document.addEventListener('click', (e) => {
  const b = (e.target as Element | null)?.closest('button');
  if (!b || b === el.emak || b === el.jurus) return;
  sound.unlock();
  sound.click(b === el.play || b === el.again || b === el.next);
}, { capture: true });
showMuted(saved.muted);

game.events.once(Phaser.Core.Events.READY, () => {
  void Promise.all([loadTextures(game, MAPS, map, bootProgress).then(async (more) => {
    await dress(game, lookOf(saved));
    return more;
  }), document.fonts.load('40px "Lilita One"')]).then(([more]) => {
    game.scene.add('egg', eggScene);
    game.scene.add('play', scene, true);
    scene.setBackup(lookOf(saved).emak);
    setEmakKind(lookOf(saved).emak);
    rest = more((done) => { el.waitFill.style.transform = `scaleX(${done})`; }).then(async () => {
      await dress(game, lookOf(saved));
      scene.complete = true;
      rest = null;
    });
  });
});

// Bisa dipasang di layar utama HP dan dibuka tanpa koneksi. Tidak perlu di dalam bingkai situs lain (mis. itch.io).
if (import.meta.env.PROD && !TEST_MODE && 'serviceWorker' in navigator && window.top === window) {
  addEventListener('load', () => { navigator.serviceWorker.register(`./sw.js?v=${__VERSION__}`).catch(() => undefined); });
}

// Pegangan untuk uji otomatis. Tidak ikut ke versi rilis.
if (TEST_MODE) Object.assign(window, { __scene: scene, __egg: eggScene, __game: game, __openEgg: openEgg, __missing: missing });
