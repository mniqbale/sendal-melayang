/**
 * Tutorial untuk pemain baru: permainan berhenti sebentar, satu penjelasan muncul,
 * dan yang dibicarakan ditandai lingkaran. Hanya tampilan; kapan tiap langkah muncul diatur main.ts.
 */

export type CoachStep = 'welcome' | 'time' | 'chaos' | 'violator' | 'hit' | 'decoy' | 'oops' | 'murka' | 'ulti' | 'kombo' | 'ready' | 'levelUp';

/** Isi tiap langkah. `at`: elemen yang ditandai (selector), kalau bukan titik di dalam game. */
export const STEPS: Readonly<Record<CoachStep, { title: string; text: string; at?: string }>> = {
  welcome: {
    title: 'Halo, Pak Soleh!',
    text: 'Tugasmu: tampol pelanggar lalu lintas pakai sandal. Ini jalan latihan. Sepi, nggak ada hitungan waktu, dan kamu nggak bisa kalah.',
  },
  time: {
    title: 'Cara naik level',
    text: 'Ini sisa waktu levelnya. Bertahan sampai angkanya habis, kamu NAIK LEVEL. Makin tinggi levelnya, makin ramai dan makin aneh pelanggarnya.',
    at: '#time',
  },
  chaos: {
    title: 'Jaga Kota Kacau',
    text: 'Meteran ini naik kalau pelanggar lolos atau kamu salah tampol, dan turun tiap tampolan yang benar. Kalau penuh sebelum waktunya habis, kamu kalah.',
    at: '.city',
  },
  violator: {
    title: 'Itu pelanggar!',
    text: 'Orang ini ngerokok sambil naik motor. Tutup kartu ini, lalu tap atau klik dia sebelum keluar layar.',
  },
  hit: {
    title: 'Mantap!',
    text: 'Tiap tampolan mengisi Emosi Pak Soleh dan Ulti emak-emak di bawah. Tampol beruntun tanpa salah, poinnya berlipat sampai 4 kali.',
    at: '#powers',
  },
  decoy: {
    title: 'Eits, yang ini jangan!',
    text: 'Mirip perokok, padahal ngemut lolipop. Pedagang, pekerja, dan orang tertib nggak salah apa-apa. Biarkan dia lewat.',
  },
  oops: {
    title: 'Yah, salah orang!',
    text: 'Nggak apa-apa, ini latihan. Di jalan beneran, salah tampol bikin Kota Kacau naik. Lihat dulu, baru tampol.',
  },
  murka: {
    title: 'Emosi 100%: MODE MURKA!',
    text: 'Emosi Pak Soleh penuh, jadi dia mengamuk beberapa detik: poin x2, sandal tanpa jeda, dan satu tampolan ikut kena pelanggar di dekatnya. Emosinya reda pelan-pelan, lalu bisa diisi lagi.',
    at: '#emosi',
  },
  ulti: {
    title: 'Ulti siap: panggil emak-emak!',
    text: 'Kalau meteran ini penuh, tekan tombolnya. Emak-emak datang menyapu semua pelanggar sekaligus. Coba sekarang!',
    at: '#emak',
  },
  kombo: {
    title: 'Kombo siap!',
    text: 'Ini kekuatan Pak Soleh dari setelan rahasia. Terisi dari tampolan beruntun, berkurang kalau salah tampol. Pakai kombo dan ulti berdekatan buat KEMARAHAN EKSTRA.',
    at: '#jurus',
  },
  ready: {
    title: 'Lulus, Pak Soleh!',
    text: 'Kamu sudah siap turun ke jalan beneran. Bertahan sampai waktunya habis. Gas!',
  },
  levelUp: {
    title: 'NAIK LEVEL!',
    text: 'Waktunya habis dan kota masih aman. Begitu caranya! Koin yang kamu kumpulkan bisa dipakai belanja di Lapak Pak Soleh. Selamat nampol!',
  },
};

const $ = (id: string): HTMLElement => document.getElementById(id)!;

let done: (() => void) | null = null;
let skipAll: (() => void) | null = null;

/**
 * Tampilkan satu langkah. `point` adalah titik di layar (piksel CSS) kalau yang ditandai ada di dalam game.
 * `onDone` dipanggil saat pemain menekan Oke; `onSkip` saat pemain melewati seluruh tutorial.
 */
export function showStep(step: CoachStep, n: number, point: { x: number; y: number } | null, onDone: () => void, onSkip: () => void): void {
  const s = STEPS[step];
  $('coach-step').textContent = `Latihan, langkah ${n}`;
  $('coach-title').textContent = s.title;
  $('coach-text').textContent = s.text;
  const ring = $('coach-ring');
  const card = $('coach-card');
  // Elemen layar ditandai kotak membulat seukuran elemennya; titik di dalam game ditandai lingkaran.
  let target: { x: number; y: number; w: number; h: number; round: string } | null = null;
  const el = s.at ? document.querySelector<HTMLElement>(s.at) : null;
  if (el && el.offsetParent !== null) {
    const r = el.getBoundingClientRect();
    target = { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width + 22, h: r.height + 22, round: '18px' };
  } else if (point) target = { ...point, w: 140, h: 140, round: '50%' };
  ring.hidden = !target;
  if (target) {
    Object.assign(ring.style, {
      left: `${target.x - target.w / 2}px`, top: `${target.y - target.h / 2}px`, width: `${target.w}px`, height: `${target.h}px`, borderRadius: target.round,
    });
  }
  // Kartu penjelasan di bagian layar yang tidak tertutup penandanya.
  const low = !target || target.y < innerHeight * 0.5;
  Object.assign(card.style, low ? { top: '', bottom: `max(90px, ${Math.round(innerHeight * 0.14)}px)` } : { bottom: '', top: '84px' });
  done = onDone;
  skipAll = onSkip;
  $('coach').hidden = false;
  ($('coach-ok') as HTMLButtonElement).focus();
}

function close(): void {
  $('coach').hidden = true;
}

$('coach-ok').addEventListener('click', () => {
  close();
  const d = done;
  done = null;
  d?.();
});
$('coach-skip').addEventListener('click', () => {
  close();
  done = null;
  skipAll?.();
});
