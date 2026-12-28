import { LOCALE, t, tr } from '../i18n';
import { dressable, outfitted } from '../art/outfit';
import { heroArt, itemIcon } from '../art/hero';
import { dataUri } from '../art/sprites';
import { PHOTOS } from '../art/photos';
import { COMBOS, ITEMS, SKILLS, SLOTS, SNACKS, activeCombos, buy, lookOf, matches, nextPrice, skillPrice, skillTier, starter, tierOf, train, worn, type Closet, type Combo, type Item, type Slot } from '../gear';

const $ = (id: string): HTMLElement => document.getElementById(id)!;
const num = new Intl.NumberFormat(LOCALE);
const make = <K extends keyof HTMLElementTagNameMap>(tag: K, text = '', cls = ''): HTMLElementTagNameMap[K] => {
  const node = document.createElement(tag);
  node.textContent = text;
  if (cls) node.className = cls;
  return node;
};
type Tab = Slot | 'kombo' | 'latihan' | 'warung';
const TABS: Record<Tab, string> = { sandal: 'Sandal', sarung: 'Sarung', kaos: 'Baju', kepala: 'Kepala', kumis: 'Kumis', bala: 'Ulti', kombo: 'Kombo', latihan: 'Latihan', warung: 'Warung' };

/** Yang perlu diketahui lapak soal simpanan pemain. */
export interface ShopState extends Closet { coins: number; combos: string[]; ultis: string[]; skills: Record<string, number>; snacks: string[] }
export interface ShopHooks {
  /** Dipanggil setelah barang dibeli atau diganti. */
  changed: (bought: boolean) => void;
  /** Hanya di mode uji: tombol koin gratis. */
  gift?: () => void;
  /** Hanya di mode uji: pakai setelannya dan langsung tonton ultinya. */
  preview?: (c: Combo) => void;
}

let tab: Tab = 'sandal';
let news = '';

const coin = (n: number): HTMLElement => make('span', num.format(n), 'coin');

/** Kombo yang sedang aktif dan belum pernah ditemukan. */
function discover(s: ShopState): void {
  for (const c of activeCombos(s)) {
    if (s.combos.includes(c.id)) continue;
    s.combos.push(c.id);
    news = tr`Kombo rahasia: ${c.name}! ${c.text}, plus tombol Kombo dengan kekuatan baru.`;
    return;
  }
  // Tinggal satu barang lagi: kasih tahu, biar penasarannya terarah.
  const close = COMBOS.find((c) => !s.combos.includes(c.id) && matches(s, c) === c.needs.length - 1);
  if (close) news = t(news) + tr` Hmm, ${close.needs.length - 1} barang yang dipakai cocok. Kurang satu lagi buat kombo!`;
}

function row(s: ShopState, i: Item, hooks: ShopHooks): HTMLLIElement {
  const li = make('li');
  const tier = tierOf(s, i);
  const on = worn(s, i.slot) === i;
  li.classList.toggle('on', on);
  const img = new Image();
  img.alt = '';
  // Ikon dari gambar kalau ada (assets/sprites/icon_<id>.webp), kalau belum pakai gambar buatan kode.
  const photo = PHOTOS[ICON_PHOTO[i.id] ?? `icon_${i.id}`];
  img.src = photo ?? dataUri(itemIcon(i.slot, lookOf({ gear: { [i.id]: 1 }, wear: { [i.slot]: i.id } })));
  if (photo) img.classList.add('photo');
  const text = make('div');
  text.append(make('h3', i.name), make('p', i.blurb));
  if (i.price) {
    const stars = make('p', '', 'tier');
    stars.setAttribute('aria-label', tier ? `Tingkat ${tier} dari 3` : 'Belum punya');
    for (let n = 1; n <= 3; n++) stars.append(make('i', '', n <= tier ? 'full' : ''));
    text.append(stars, make('p', i.text[Math.max(0, tier - 1)], 'perk'));
    const next = tier > 0 ? (i.text as readonly string[])[tier] : undefined;
    if (next) text.append(make('p', tr`Naik tingkat: ${next}`, 'next'));
  }
  const act = make('div', '', 'act');
  const button = (label: string, run: () => void, price?: number): void => {
    const b = make('button', label);
    b.type = 'button';
    if (price !== undefined) {
      b.append(' ', coin(price));
      if (s.coins < price) {
        b.disabled = true;
        b.title = `Kurang ${num.format(price - s.coins)} koin`;
      }
    }
    b.addEventListener('click', run);
    act.append(b);
  };
  const price = nextPrice(s, i);
  if (tier && !on) button('Pakai', () => {
    s.wear[i.slot] = i.id;
    news = tr`${i.name} dipakai.`;
    discover(s);
    hooks.changed(false);
    showShop(s, hooks);
  });
  if (on) act.append(make('b', 'Dipakai'));
  if (price !== null) button(tier ? 'Naikkan' : 'Beli', () => {
    const left = buy(s, i, s.coins);
    if (left === null) return;
    s.coins = left;
    news = tier ? tr`${i.name} naik ke tingkat ${tier + 1}.` : tr`${i.name} langsung dipakai!`;
    discover(s);
    hooks.changed(true);
    showShop(s, hooks);
  }, price);
  li.append(img, text, act);
  return li;
}

function comboRows(s: ShopState, hooks: ShopHooks): HTMLLIElement[] {
  const active = activeCombos(s);
  const how = make('li', 'Pakai 3 barang yang cocok sekaligus. Kamu dapat bonus, dan tombol Kombo menyala dengan kekuatan Pak Soleh yang baru!', 'how');
  return [how, ...COMBOS.map((c) => {
    const li = make('li', '', 'combo');
    const known = s.combos.includes(c.id);
    li.classList.toggle('on', active.includes(c));
    // Poster setelannya, begitu komponya ditemukan.
    const poster = known ? PHOTOS[COMBO_PHOTO[c.ulti.id] ?? ''] : undefined;
    if (poster) li.append(Object.assign(new Image(), { src: poster, alt: '', className: 'poster' }));
    li.append(make('h3', known ? c.name : '???'), make('p', known ? c.text : c.clue, known ? 'perk' : ''));
    if (known) li.append(make('p', c.needs.map((id) => t(ITEMS.find((i) => i.id === id)!.name)).join(' + ')));
    const seen = s.ultis.includes(c.ulti.id);
    if (known || seen) li.append(make('p', seen ? tr`Kekuatan kombo: ${c.ulti.name} ${c.ulti.text}` : 'Kekuatan kombo: ??? Pakai setelannya, nampol beruntun sampai tombol Kombo penuh, lalu tekan.', 'next'));
    const n = matches(s, c);
    const dots = make('p', '', 'match');
    for (let i = 0; i < c.needs.length; i++) dots.append(make('i', '', i < n ? 'full' : ''));
    dots.append(active.includes(c) ? 'Lagi aktif!' : `${n} dari ${c.needs.length} barang yang dipakai cocok`);
    li.append(dots);
    if (hooks.preview) {
      const b = make('button', 'Tonton kekuatan kombonya (mode uji)');
      b.type = 'button';
      b.addEventListener('click', () => hooks.preview!(c));
      const act = make('div', '', 'act');
      act.append(b);
      li.append(act);
    }
    return li;
  })];
}

/** Kartu dengan gambar, keterangan, dan satu tombol beli. */
function offer(s: ShopState, o: { name: string; blurb: string; perk: string; next?: string; pic?: string; dots?: [number, number]; button?: string; price: number | null; done?: string }, buyIt: () => void): HTMLLIElement {
  const li = make('li');
  const img = new Image();
  img.alt = '';
  if (o.pic && PHOTOS[o.pic]) img.src = PHOTOS[o.pic]!;
  const text = make('div');
  text.append(make('h3', o.name), make('p', o.blurb));
  if (o.dots) {
    const dots = make('p', '', 'tier');
    dots.setAttribute('aria-label', `Tingkat ${o.dots[0]} dari ${o.dots[1]}`);
    for (let n = 1; n <= o.dots[1]; n++) dots.append(make('i', '', n <= o.dots[0] ? 'full' : ''));
    text.append(dots);
  }
  text.append(make('p', o.perk, 'perk'));
  if (o.next) text.append(make('p', o.next, 'next'));
  const act = make('div', '', 'act');
  if (o.price === null) act.append(make('b', o.done ?? 'Mentok'));
  else {
    const b = make('button', o.button ?? 'Beli');
    b.type = 'button';
    b.append(' ', coin(o.price));
    if (s.coins < o.price) {
      b.disabled = true;
      act.append(make('small', `Kurang ${num.format(o.price - s.coins)} koin`));
    }
    b.addEventListener('click', buyIt);
    act.append(b);
  }
  li.append(img, text, act);
  return li;
}
function skillRows(s: ShopState, hooks: ShopHooks): HTMLLIElement[] {
  return SKILLS.map((k) => {
    const n = skillTier(s, k);
    const price = skillPrice(s, k);
    return offer(s, {
      name: k.name, blurb: k.blurb, pic: k.icon, dots: [n, 5], perk: k.text(Math.max(1, n)), price, button: n ? 'Tingkatkan' : 'Mulai latihan', done: 'Sudah mentok',
      ...(n && price !== null ? { next: tr`Berikutnya: ${k.text(n + 1)}` } : {}),
    }, () => {
      const left = train(s, k, s.coins);
      if (left === null) return;
      s.coins = left;
      news = tr`${k.name} naik ke tingkat ${n + 1}.`;
      hooks.changed(true);
      showShop(s, hooks);
    });
  });
}
function snackRows(s: ShopState, hooks: ShopHooks): HTMLLIElement[] {
  const how = make('li', 'Bekal sekali pakai. Yang dibeli otomatis dibawa ke permainan berikutnya.', 'how');
  return [how, ...SNACKS.map((k) => {
    const packed = s.snacks.includes(k.id);
    const li = offer(s, { name: k.name, blurb: k.blurb, pic: k.pic, perk: k.text, price: packed ? null : k.price, done: 'Sudah dibungkus' }, () => {
      if (s.coins < k.price || s.snacks.includes(k.id)) return;
      s.coins -= k.price;
      s.snacks.push(k.id);
      news = tr`${k.name} dibungkus buat permainan berikutnya.`;
      hooks.changed(true);
      showShop(s, hooks);
    });
    li.classList.toggle('on', packed);
    return li;
  })];
}

/** Barang yang gambarnya tidak bernama icon_<id>. */
const ICON_PHOTO: Readonly<Record<string, string>> = { emak: 'icon_emak', arisan: 'emakRT' };
/** Pak Soleh dengan setelan tiap kombo, berdasarkan ultinya. */
export const COMBO_PHOTO: Readonly<Record<string, string>> = { gajah: 'heroRapi', baliho: 'heroCaleg', ronda: 'heroRonda', soang: 'heroSultan', pijat: 'heroPijat' };

let modelTurn = 0;
export function showShop(s: ShopState, hooks: ShopHooks): void {
  const dialog = $('shop') as HTMLDialogElement;
  $('wallet').textContent = num.format(s.coins);
  const model = $('model') as HTMLImageElement;
  if (dressable('heroIdle')) {
    // Satu badan penuh dengan barang yang sedang dipakai, biar kelihatan bedanya.
    const look = lookOf(s);
    const turn = ++modelTurn;
    void outfitted('heroIdle', look).then((c) => { if (turn === modelTurn) model.src = c.toDataURL('image/webp'); });
  } else model.src = PHOTOS.heroPortrait ?? dataUri(heroArt(lookOf(s)).idle);
  $('shop-news').textContent = news || 'Pilih setelannya. Ada campuran barang yang punya bonus rahasia.';
  $('shop-tabs').replaceChildren(...([...SLOTS, 'kombo', 'latihan', 'warung'] as const).map((t) => {
    const b = make('button', t === 'kombo' ? `Kombo ${s.combos.length}/${COMBOS.length}` : TABS[t]);
    b.type = 'button';
    b.setAttribute('role', 'tab');
    b.setAttribute('aria-selected', String(t === tab));
    b.addEventListener('click', () => {
      tab = t;
      news = '';
      showShop(s, hooks);
      $('goods').scrollTop = 0;
    });
    return b;
  }));
  const slot = tab;
  const goods = slot === 'kombo' ? comboRows(s, hooks) : slot === 'latihan' ? skillRows(s, hooks) : slot === 'warung' ? snackRows(s, hooks) : ITEMS.filter((i) => i.slot === slot).sort((a, b) => Number(b === starter(slot)) - Number(a === starter(slot))).map((i) => row(s, i, hooks));
  const focused = document.activeElement?.closest('#goods, #shop-tabs')?.id;
  $('goods').replaceChildren(...goods);
  $('gift').hidden = !hooks.gift;
  if (!dialog.open) dialog.showModal();
  else if (focused === 'goods') (document.querySelector<HTMLElement>('#goods .on button, #goods .on') ?? $('shop-close')).focus();
}
export const clearNews = (): void => { news = ''; };
