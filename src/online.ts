/** Papan Skor online. Semua kegagalan jaringan dianggap biasa: game-nya tetap jalan tanpa ini. */
import { LOCALE, tr } from './i18n';

export const BOARD_URL = 'https://bhljdicmvtrzlggkhsfo.supabase.co/functions/v1/papan-skor' as string;

/** name null: disembunyikan karena dilaporkan. id null: baris contoh. */
export interface Row { id: number | null; name: string | null; country: string | null; score: number; level: number }
export type Sent = { ok: true; rank: number; best: number } | { ok: false; why: string };

async function ask(body: Record<string, unknown> | null, query = ''): Promise<Record<string, unknown> | null> {
  try {
    const res = await fetch(BOARD_URL + query, {
      credentials: 'omit', referrerPolicy: 'no-referrer', signal: AbortSignal.timeout(12_000),
      ...(body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {}),
    });
    const d: unknown = await res.json();
    return typeof d === 'object' && d !== null ? (d as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

/** Tiket diambil di awal permainan. Tanpa tiket, skornya tidak bisa masuk papan. */
export async function takeTicket(map: string, from: number): Promise<string | null> {
  const d = await ask({ aksi: 'mulai', map, dari: from });
  return typeof d?.tiket === 'string' ? d.tiket : null;
}

export async function sendScore(p: { ticket: string; player: string; name: string; country: string | null; score: number; level: number }): Promise<Sent> {
  const d = await ask({ aksi: 'kirim', tiket: p.ticket, pemain: p.player, nama: p.name, negara: p.country, skor: p.score, level: p.level, versi: __VERSION__ });
  if (d?.hasil === 'ok' && typeof d.peringkat === 'number' && typeof d.terbaik === 'number') return { ok: true, rank: d.peringkat, best: d.terbaik };
  return { ok: false, why: typeof d?.hasil === 'string' ? d.hasil : 'gagal' };
}

/** Melaporkan nama yang tidak pantas. */
export const reportName = async (id: number): Promise<string> => String((await ask({ aksi: 'lapor', id }))?.hasil ?? 'gagal');
export const eraseScores = async (player: string): Promise<boolean> => (await ask({ aksi: 'hapus', pemain: player }))?.hasil === 'ok';

/** Isi papan. Tetap diperiksa di sini, tidak dipercaya mentah-mentah. null: tidak bisa dimuat. */
export function parseRows(raw: unknown): Row[] | null {
  if (!Array.isArray(raw)) return null;
  return raw.slice(0, 10).flatMap((r: unknown) => {
    const { id, nama, negara, skor, level } = (typeof r === 'object' && r !== null ? r : {}) as Record<string, unknown>;
    if ((nama !== null && (typeof nama !== 'string' || !nama)) || !Number.isInteger(skor) || !Number.isInteger(level)) return [];
    return [{ id: Number.isSafeInteger(id) ? (id as number) : null, name: nama === null ? null : (nama as string).slice(0, 60), country: typeof negara === 'string' && /^[A-Z]{2}$/.test(negara) ? negara : null, score: skor as number, level: level as number }];
  });
}
export const loadBoard = async (map: string, all: boolean): Promise<Row[] | null> =>
  parseRows((await ask(null, `?map=${encodeURIComponent(map)}&waktu=${all ? 'semua' : 'minggu'}`))?.baris);

/** Tempat pemain ini di antara semua yang pernah memasang skor di papan itu. */
export interface Spot { row: Row; rank: number; of: number }
/** null: belum pernah memasang skor di papan itu, atau tidak bisa dimuat. */
export async function loadSpot(player: string, map: string, all: boolean): Promise<Spot | null> {
  return parseSpot((await ask({ aksi: 'posisi', pemain: player, map, waktu: all ? 'semua' : 'minggu' }))?.saya);
}
export function parseSpot(raw: unknown): Spot | null {
  const row = parseRows([raw])?.[0];
  const { posisi, jumlah } = (typeof raw === 'object' && raw !== null ? raw : {}) as Record<string, unknown>;
  return row && Number.isInteger(posisi) && Number.isInteger(jumlah) ? { row, rank: posisi as number, of: jumlah as number } : null;
}
/** Posisi 1 sampai 100 ditulis persis. Di bawah itu cukup kira-kira, dibulatkan ke 50 atau 100 terdekat. */
export function rankText(rank: number): string {
  if (rank <= 100) return tr`Posisi ${rank}`;
  const step = rank < 1000 ? 50 : 100;
  return tr`Sekitar posisi ${new Intl.NumberFormat(LOCALE).format(Math.max(100, Math.round(rank / step) * step))}`;
}

/** Dua huruf negara jadi emoji bendera (digambar oleh font Twemoji, karena Windows tidak punya). */
export const flagOf = (c: string): string => String.fromCodePoint(...[...c].map((x) => 0x1f1e6 + x.charCodeAt(0) - 65));

const FIRST = ['Sandal', 'Helm', 'Peci', 'Sarung', 'Cendol', 'Bubur', 'Knalpot', 'Kerupuk'];
const LAST = ['Nyasar', 'Miring', 'Terbang', 'Basah', 'Goyang'];
/** Nama samaran buat yang tidak mau mengisi nama. */
export const alias = (rnd: () => number = Math.random): string => {
  const pick = (list: readonly string[]): string => list[Math.floor(rnd() * list.length)]!;
  return `${pick(FIRST)} ${pick(LAST)} ${10 + Math.floor(rnd() * 90)}`;
};
