/**
 * Tutorial untuk pemain baru: permainan berhenti sebentar, satu penjelasan muncul,
 * dan yang dibicarakan ditandai lingkaran. Hanya tampilan; kapan tiap langkah muncul diatur main.ts.
 */

import { STEPS, type CoachStep } from './steps';

export type { CoachStep };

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
