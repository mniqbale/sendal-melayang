/** Halaman Kontribusi: kotak ide, Papan Jasa, dan kolaborasi. */
import { tr } from '../i18n';
import { PHOTOS } from '../art/photos';
import { CONTRIBUTE, CONTRIBUTORS } from '../contribute';
import { asText, CATEGORIES, LIMIT, problem, tidy, type Idea, type IdeaField } from '../core/idea';

const make = <K extends keyof HTMLElementTagNameMap>(tag: K, text = '', cls = ''): HTMLElementTagNameMap[K] => {
  const node = document.createElement(tag);
  node.textContent = text;
  if (cls) node.className = cls;
  return node;
};
const icon = (name: string): HTMLImageElement => Object.assign(new Image(), { alt: '', src: PHOTOS[name] ?? '', className: 'badge' });
const outside = (label: string, url: string, cls = 'second'): HTMLAnchorElement =>
  Object.assign(make('a', label, cls), { href: url, target: '_blank', rel: 'noopener noreferrer' });
const mail = (label: string, subject: string, body = ''): HTMLAnchorElement =>
  Object.assign(make('a', label, 'second'), { href: `mailto:${CONTRIBUTE.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}` });
const heading = (title: string, picture: string): HTMLElement => {
  const h = make('h3', '', 'with-badge');
  h.append(icon(picture), make('span', title));
  return h;
};
const OWN = 'Tulis sendiri';

const ANSWER: Readonly<Record<string, string>> = {
  pelan: 'Antre dulu, ya. Tunggu sebentar baru kirim lagi. Sehari maksimal 5 ide.',
  penuh: 'Kotak idenya penuh hari ini. Coba lagi besok, atau kirim lewat email.',
};
async function send(idea: Idea, trap: string): Promise<string> {
  const { title, category, story, account } = tidy(idea);
  try {
    const res = await fetch(CONTRIBUTE.inbox, {
      method: 'POST', credentials: 'omit', referrerPolicy: 'no-referrer', signal: AbortSignal.timeout(12_000),
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ judul: title, kategori: category, cerita: story, akun: account, versi: __VERSION__, situs: trap }),
    });
    return String(((await res.json()) as { hasil?: unknown }).hasil ?? 'gagal');
  } catch {
    return 'gagal';
  }
}

function ideaForm(): HTMLElement {
  const box = make('section');
  const form = make('form', '', 'idea');
  form.noValidate = true;

  const line = make('label', '', 'wish');
  const title = Object.assign(make('input'), { type: 'text', maxLength: LIMIT.title, placeholder: 'pocong naik ojek', autocomplete: 'off', enterKeyHint: 'next' });
  title.setAttribute('aria-label', 'Kalau game-nya ditambahin apa?');
  line.append(make('span', 'Kalau game-nya ditambahin'), title, make('span', 'kayaknya oke deh.'));

  const kinds = make('fieldset', '', 'chips');
  kinds.append(make('legend', 'Kategorinya apa?'));
  const radios = [...CATEGORIES, OWN].map((name) => {
    const l = make('label');
    const r = Object.assign(make('input'), { type: 'radio', name: 'kategori', value: name });
    l.append(r, make('span', name));
    kinds.append(l);
    return r;
  });
  const own = Object.assign(make('input', '', 'field'), { type: 'text', maxLength: LIMIT.category, placeholder: 'Tulis kategorimu', autocomplete: 'off', hidden: true });
  own.setAttribute('aria-label', 'Kategori buatanmu');
  kinds.append(own);
  kinds.addEventListener('change', () => {
    const mine = radios.at(-1)!.checked;
    if (mine && own.hidden) window.setTimeout(() => own.focus());
    own.hidden = !mine;
  });

  const story = Object.assign(make('textarea', '', 'field'), { rows: 4, maxLength: LIMIT.story, placeholder: 'Kelakuannya gimana? Teriak apa waktu ditampol?' });
  const storyBox = make('label', 'Ceritain dikit (boleh kosong)', 'ask');
  storyBox.append(story);
  const account = Object.assign(make('input', '', 'field'), { type: 'text', maxLength: LIMIT.account, placeholder: '@akunmu di Instagram', autocomplete: 'off' });
  const accountBox = make('label', 'Nama akun buat dipajang (boleh kosong)', 'ask');
  accountBox.append(account);

  // Jebakan bot: tidak terlihat dan tidak bisa dipilih orang.
  const trap = Object.assign(make('input', '', 'trap'), { type: 'text', name: 'situs', tabIndex: -1, autocomplete: 'off' });
  trap.setAttribute('aria-hidden', 'true');

  const status = make('p', '', 'warn');
  status.setAttribute('role', 'status');
  const go = Object.assign(make('button', 'Kirim idenya!', 'go'), { type: 'submit' });
  const spare = make('div', '', 'links');
  spare.hidden = true;
  form.append(line, kinds, storyBox, accountBox, trap, status, go, spare,
    make('p', 'Jangan tulis nomor HP, alamat, atau nama orang lain. Yang terkirim cuma isi formulir ini dan versi game-nya.', 'fine'));

  const read = (): Idea => {
    const kind = radios.find((r) => r.checked)?.value ?? '';
    return { title: title.value, category: kind === OWN ? own.value : kind, story: story.value, account: account.value };
  };
  /** Kalau tidak bisa terkirim langsung, idenya jangan sampai hilang. */
  const offerSpare = (idea: Idea): void => {
    const copy = Object.assign(make('button', 'Salin idenya', 'second'), { type: 'button' });
    copy.addEventListener('click', () => {
      void navigator.clipboard.writeText(asText(idea)).then(() => { copy.textContent = 'Tersalin!'; }, () => { copy.textContent = 'Nggak bisa disalin di sini'; });
    });
    spare.replaceChildren(mail('Kirim lewat email', 'Ide untuk Sendal Melayang', asText(idea)), copy);
    spare.hidden = false;
  };

  const thanks = make('div', '', 'thanks');
  thanks.hidden = true;
  thanks.tabIndex = -1;
  const again = Object.assign(make('button', 'Kirim ide lain', 'second'), { type: 'button' });
  again.addEventListener('click', () => {
    form.reset();
    own.hidden = true;
    thanks.hidden = true;
    form.hidden = false;
    title.focus();
  });
  const echo = make('p');
  thanks.append(icon('menuPiala'), make('h4', 'Idemu sudah masuk!'), echo, again);

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const idea = read();
    const wrong = problem(idea);
    const fields: Record<IdeaField, HTMLElement> = { title, category: own.hidden ? radios[0]! : own, story, account };
    title.removeAttribute('aria-invalid');
    spare.hidden = true;
    status.textContent = wrong?.text ?? '';
    if (wrong) {
      if (wrong.field === 'title') title.setAttribute('aria-invalid', 'true');
      fields[wrong.field].focus();
      return;
    }
    go.disabled = true;
    go.textContent = 'Lagi dikirim…';
    void (CONTRIBUTE.inbox ? send(idea, trap.value) : Promise.resolve('gagal')).then((answer) => {
      go.disabled = false;
      go.textContent = 'Kirim idenya!';
      if (answer === 'ok') {
        echo.textContent = tr`"${tidy(idea).title}" bakal dibaca pembuatnya. Kalau jadi masuk game, namamu muncul di Papan Jasa.`;
        form.hidden = true;
        thanks.hidden = false;
        thanks.focus();
        return;
      }
      status.textContent = ANSWER[answer] ?? 'Belum bisa terkirim. Tulisanmu aman, kirim lewat email saja, ya.';
      if (answer !== 'pelan') offerSpare(idea);
      (spare.hidden ? status : spare).scrollIntoView({ block: 'nearest' });
    });
  });
  box.append(heading('Lempar idemu', 'menuIde'), form, thanks);
  return box;
}

function honours(): HTMLElement {
  const box = make('section');
  const list = make('ul', '', 'honours');
  list.append(...CONTRIBUTORS.map((c) => {
    const li = make('li');
    const about = make('div');
    about.append(c.url ? outside(c.account, c.url, '') : make('b', c.account), make('span', c.did));
    li.append(about, make('small', `v${c.since}`));
    return li;
  }));
  const next = make('li', '', 'next');
  const about = make('div');
  about.append(make('b', '@namamu?'), make('span', 'Tempat ini masih kosong'));
  next.append(about);
  list.append(next);
  box.append(heading('Papan Jasa', 'menuPiala'), make('p', 'Orang-orang yang ide atau karyanya sudah ada di dalam game.'), list);
  return box;
}

function contacts(): HTMLElement[] {
  const collab = make('section');
  const ways = make('div', '', 'links');
  ways.append(mail(CONTRIBUTE.email, 'Kolaborasi dengan Sendal Melayang'), outside(`Instagram ${CONTRIBUTE.instagram.label}`, CONTRIBUTE.instagram.url));
  collab.append(heading(CONTRIBUTE.collab.title, 'menuKolab'), make('p', CONTRIBUTE.collab.text), ways, make('p', CONTRIBUTE.collab.rules, 'fine'));
  const code = make('section');
  const repo = make('div', '', 'links');
  repo.append(outside('Buka di GitHub', CONTRIBUTE.repo));
  code.append(heading(CONTRIBUTE.code.title, 'menuKontribusi'), make('p', CONTRIBUTE.code.text), repo);
  return [collab, code];
}

/** Dibangun sekali saja, jadi tulisan yang belum dikirim tidak hilang waktu halamannya ditutup. */
export function showContribute(): void {
  const page = document.querySelector<HTMLElement>('#contribute .page')!;
  if (!page.childElementCount) page.append(make('p', CONTRIBUTE.intro, 'intro'), ideaForm(), honours(), ...contacts());
  (document.getElementById('contribute') as HTMLDialogElement).showModal();
  page.scrollTop = 0;
}
