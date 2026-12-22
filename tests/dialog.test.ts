import { expect, it } from 'vitest';
import { BOOS, CHATTER, CHEERS } from '../src/core/chatter';
import { EVENT_GOSSIP, GOSSIP, MOMENTS } from '../src/core/gossip';
import { LINES } from '../src/core/lines';
import * as bosses from '../src/bosses';
import * as decoys from '../src/decoys';
import { EGGS } from '../src/eggs';
import { MAPS } from '../src/maps';
import { CREATOR } from '../src/creator';
import { CHAPTERS, STORY } from '../src/guide';
import { COMBOS, ITEMS, SKILLS, SNACKS } from '../src/gear';
import * as violations from '../src/violations';

const list = (x: readonly string[]): string => x.map((t) => `- ${t}`).join('\n');

/** Kalau dialognya berubah, perbarui daftarnya dengan: npm run dialog */
it('docs/DIALOG.md sama dengan isi game', async () => {
  const out = ['# Semua dialog di game', '', 'File ini dibuat otomatis dari kode. Ubah kalimatnya di file masing-masing, lalu jalankan `npm run dialog`.', '', '## Anomali'];
  for (const v of Object.values(violations)) out.push('', `### ${v.name}`, '', `Petunjuk: ${v.hint}`, '', list(v.quips));
  out.push('', '## Bos');
  for (const b of Object.values(bosses)) out.push('', `### ${b.name}`, '', `Petunjuk: ${b.hint}`, '', list([b.boss!.arrive, ...b.quips, b.boss!.call, b.boss!.flee]));
  out.push('', '## Orang tertib (kalau salah tampol)');
  for (const d of Object.values(decoys)) out.push('', `### ${d.name}`, '', `Petunjuk: ${d.hint}`, '', list(d.quips));
  out.push('', '### Pengendara biasa', '', list(LINES.innocent), '', '## Konvoi', '', list([...LINES.convoy, LINES.needEmak, LINES.convoyDown]), '', '## Ketua moge masih dikawal', '', list(LINES.guarded), '', '## Jawaban orang selama sound horeg lewat', '', list(LINES.deaf), '', '## Rel', '', list(LINES.trainStuck));
  out.push('', '## Jurus', '', list([...LINES.moves, LINES.emakCutIn]), '', '## Pengumuman', '', list([...Object.values(LINES.banner), LINES.crowd, LINES.escaped, LINES.leaving, LINES.escort, LINES.forgiven, LINES.gold]), '', '## Takut sama kumis baplang', '', list(LINES.scared));
  out.push('', '## Lapak Pak Soleh');
  for (const i of ITEMS) {
    out.push('', `### ${i.name}`, '', i.blurb);
    if (i.text.length) out.push('', list(i.text));
    if (i.swap) out.push('', list(i.swap(1).map((x) => x.note)));
  }
  out.push('', '### Kombo rahasia', '', list(COMBOS.map((c) => `${c.name}: ${c.needs.join(' + ')}. Petunjuk: "${c.clue}" Efek: ${c.text}.`)));
  out.push('', '## Latihan dan warung', '', list([...SKILLS.map((s) => `${s.name}: ${s.blurb} (tingkat 5: ${s.text(5)})`), ...SNACKS.map((s) => `${s.name}: ${s.blurb} (${s.text})`)]));
  out.push('', '## Ulti rahasia');
  for (const { name, ulti: u } of COMBOS) out.push('', `### ${u.name} (${name})`, '', u.text, '', list([u.opening, ...u.quips, u.ending]));
  out.push('', '## Halaman Petunjuk');
  for (const c of [STORY, ...CHAPTERS]) out.push('', `### ${c.title}`, '', c.text.join('\n\n'));
  out.push('', '## Halaman Pembuat', '', `${CREATOR.name} ${CREATOR.handle}`, '', CREATOR.bio, '', `${CREATOR.join.title} ${CREATOR.join.text}`, '', CREATOR.treat.text, '', list(CREATOR.treat.menu.map((w) => `${w.amount} ${w.title}: ${w.text}`)), '', `### ${CREATOR.pay.title}`, ...[CREATOR.pay.phone, CREATOR.pay.laptop].flatMap((g) => ['', g.title, '', list(g.steps)]), '', CREATOR.promise, '', CREATOR.thanks);
  out.push('', '## Judul level');
  for (const m of MAPS) {
    out.push('', `### ${m.name}`, '', `"${m.blurb}"`, '');
    for (let n = 1; n <= 20; n++) { const l = m.level(n); out.push(`${n}. ${l.title}${l.note ? `: ${l.note}` : ''} (misi: ${l.missions.map((x) => x.text).join('; ')})`); }
  }
  out.push('', '## Celetukan sambil lewat', '', list(Object.entries(CHATTER).map(([id, l]) => `${id}: ${l.join(' / ')}`)), '', '### Orang di trotoar', '', list([...CHEERS, ...BOOS]));
  const talk = (ts: readonly (readonly string[])[]): string => ts.map((t) => `- ${t.join(' / ')}`).join('\n');
  out.push('', '## Obrolan warga nongkrong', '', 'Garis miring memisahkan kalimat yang dibalas bergantian.');
  for (const [g, ts] of Object.entries(GOSSIP)) out.push('', `### Kelompok ${g}`, '', talk(ts));
  for (const [id, ts] of Object.entries(EVENT_GOSSIP)) out.push('', `### Sesudah menonton ${EGGS.find((e) => e.id === id)!.title}`, '', talk(ts));
  for (const [m, ts] of Object.entries(MOMENTS)) out.push('', `### Waktu ${m}`, '', talk(ts));
  out.push('', '## Kejadian viral');
  for (const e of EGGS) {
    const say = (ls: typeof e.lines): string => ls.map((l) => `- **${e.cast[l.who]!.name}:** ${l.text}${l.excuse ? ' *(alasan)*' : ''}`).join('\n');
    out.push('', `### ${e.title}`, '', `Dasar: ${e.basis}`, '', say(e.lines), '', `Kalau ditonton sampai habis:`, '', say(e.watched));
    for (const [who, ls] of Object.entries(e.slapped)) out.push('', `Kalau ${e.cast[who]!.name} yang kena${e.cast[who]!.role === 'pelanggar' ? ` ("${e.stamp}")` : ''}:`, '', say(ls));
  }
  await expect(`${out.join('\n')}\n`).toMatchFileSnapshot('../docs/DIALOG.md');
});
