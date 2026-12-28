import { LOCALE, tr } from '../i18n';
import type { Saved } from '../core/storage';
import { FEATS, claimFeat, claimTask, currentFeats, refreshDaily, rewardsReady, tasksOf } from '../core/tasks';

const $ = (id: string): HTMLElement => document.getElementById(id)!;
const num = new Intl.NumberFormat(LOCALE);
const make = <K extends keyof HTMLElementTagNameMap>(tag: K, text = '', cls = ''): HTMLElementTagNameMap[K] => {
  const node = document.createElement(tag);
  node.textContent = text;
  if (cls) node.className = cls;
  return node;
};

function row(text: string, have: number, need: number, coins: number, got: boolean, take: () => void): HTMLLIElement {
  const li = make('li', '', got ? 'got' : have >= need ? 'ready' : '');
  const info = make('div');
  const bar = make('div', '', 'meter');
  bar.append(make('i'));
  (bar.firstChild as HTMLElement).style.transform = `scaleX(${Math.min(1, have / need)})`;
  info.append(make('b', text), bar, make('small', got ? 'Hadiahnya sudah diambil' : `${num.format(Math.min(have, need))} dari ${num.format(need)}`));
  const b = make('button', got ? 'Beres' : have >= need ? 'Ambil ' : '');
  b.type = 'button';
  if (!got) b.append(make('span', num.format(coins), 'coin'));
  b.disabled = got || have < need;
  b.setAttribute('aria-label', got ? tr`${text}, beres` : tr`${have >= need ? 'Ambil' : 'Hadiah'} ${coins} koin: ${text}`);
  b.addEventListener('click', take);
  li.append(info, b);
  return li;
}

export function showTaskCount(s: Saved): void {
  refreshDaily(s);
  const n = rewardsReady(s);
  const badge = $('task-count');
  badge.textContent = n ? `${n} hadiah` : '';
  badge.classList.toggle('hot', n > 0);
}

/** changed: simpan, perbarui koin, dan bunyikan hadiahnya. */
export function showTasks(s: Saved, changed: () => void): void {
  refreshDaily(s);
  const again = (coins: number): void => {
    if (!coins) return;
    $('task-news').textContent = `+${num.format(coins)} koin masuk dompet!`;
    changed();
    showTasks(s, changed);
  };
  const dialog = $('tasks') as HTMLDialogElement;
  if (!dialog.open) $('task-news').textContent = 'Tugasnya ganti tiap hari.';
  $('daily').replaceChildren(...tasksOf(s.daily.day).map((t, i) => row(t.text, s.daily.at[i] ?? 0, t.need, t.coins, s.daily.got[i] === true, () => again(claimTask(s, i)))));
  $('feats').replaceChildren(...currentFeats(s).map((f, i) => {
    const last = FEATS[i]![FEATS[i]!.length - 1]!;
    return f ? row(f.text, f.have(s), f.need, f.coins, false, () => again(claimFeat(s, f.id))) : row(last.text, last.need, last.need, last.coins, true, () => {});
  }));
  if (!dialog.open) dialog.showModal();
}
