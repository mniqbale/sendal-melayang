// Papan Skor: memberi tiket di awal permainan, menerima skor, dan menampilkan peringkat.
// Kunci rahasianya cuma ada di server ini, tidak pernah dikirim ke game.
import { MAPS, plausible, safeCountry, safeName, validStart } from './aturan.ts';

const ORIGINS = [/^https:\/\/mniqbale\.github\.io$/, /^https:\/\/([a-z0-9-]+\.)?itch\.(io|zone)$/, /^http:\/\/localhost:\d+$/];
const MAX_BYTES = 2048;
const TICKET_MS = 6 * 3600_000;
const SECRET = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const enc = new TextEncoder();

const allowed = (origin: string | null): origin is string => !!origin && ORIGINS.some((o) => o.test(origin));
const reply = (status: number, body: Record<string, unknown>, origin: string | null, cache = 'no-store'): Response =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json', 'Cache-Control': cache, 'X-Content-Type-Options': 'nosniff', Vary: 'Origin',
      ...(allowed(origin) ? { 'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Methods': 'GET, POST', 'Access-Control-Allow-Headers': 'content-type', 'Access-Control-Max-Age': '86400' } : {}),
    },
  });

const key = crypto.subtle.importKey('raw', enc.encode(SECRET), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);
const hex = (b: ArrayBuffer): string => [...new Uint8Array(b)].map((n) => n.toString(16).padStart(2, '0')).join('');
const code = async (use: string, text: string): Promise<string> => hex(await crypto.subtle.sign('HMAC', await key, enc.encode(`${use}|${text}`)));

async function rpc<T>(name: string, args: Record<string, unknown>): Promise<T> {
  const res = await fetch(`${Deno.env.get('SUPABASE_URL')}/rest/v1/rpc/${name}`, {
    method: 'POST', headers: { 'Content-Type': 'application/json', apikey: SECRET, Authorization: `Bearer ${SECRET}` }, body: JSON.stringify(args),
  });
  if (!res.ok) throw new Error(`${name} ${res.status}`);
  return await res.json();
}

/** Tiket: map, level awal, jam mulai, dan kode acak, ditandatangani server. Tidak bisa dibuat atau diubah pemain. */
async function newTicket(map: string, from: number): Promise<string> {
  const body = [map, from, Date.now(), crypto.randomUUID()].join('.');
  return `${body}.${await code('tiket', body)}`;
}
async function readTicket(raw: unknown): Promise<{ map: string; from: number; seconds: number; id: string } | null> {
  if (typeof raw !== 'string' || raw.length > 200) return null;
  const cut = raw.lastIndexOf('.');
  const body = raw.slice(0, cut);
  const sign = raw.slice(cut + 1);
  if (!/^[0-9a-f]{64}$/.test(sign)) return null;
  const bytes = Uint8Array.from(sign.match(/../g)!, (h) => parseInt(h, 16));
  if (!(await crypto.subtle.verify('HMAC', await key, bytes, enc.encode(`tiket|${body}`)))) return null;
  const [map, from, at, id] = body.split('.');
  const age = Date.now() - Number(at);
  return age >= 0 && age <= TICKET_MS ? { map: map!, from: Number(from), seconds: age / 1000, id: id! } : null;
}

const shelf = new Map<string, { at: number; rows: unknown }>();
async function board(map: string, all: boolean): Promise<unknown> {
  const k = `${map}|${all}`;
  const old = shelf.get(k);
  if (old && Date.now() - old.at < 15_000) return old.rows;
  const rows = await rpc('ambil_papan_v2', { p_map: map, p_semua: all });
  shelf.set(k, { at: Date.now(), rows });
  return rows;
}

Deno.serve(async (req) => {
  const origin = req.headers.get('origin');
  if (!allowed(origin)) return reply(403, { hasil: 'ditolak' }, origin);
  if (req.method === 'OPTIONS') return reply(200, { hasil: 'ok' }, origin);
  try {
    if (req.method === 'GET') {
      const q = new URL(req.url).searchParams;
      const map = q.get('map') ?? '';
      if (!(MAPS as readonly string[]).includes(map)) return reply(400, { hasil: 'tidak lengkap' }, origin);
      return reply(200, { hasil: 'ok', baris: await board(map, q.get('waktu') === 'semua') }, origin, 'private, max-age=10');
    }
    if (req.method !== 'POST') return reply(405, { hasil: 'ditolak' }, origin);
    if (!req.headers.get('content-type')?.startsWith('application/json')) return reply(415, { hasil: 'ditolak' }, origin);
    const size = Number(req.headers.get('content-length'));
    if (!size || size > MAX_BYTES) return reply(413, { hasil: 'kepanjangan' }, origin);
    const data = await req.json().catch(() => null) as Record<string, unknown> | null;
    if (!data || typeof data !== 'object' || Array.isArray(data)) return reply(400, { hasil: 'tidak lengkap' }, origin);

    if (data.aksi === 'mulai') {
      if (!(MAPS as readonly unknown[]).includes(data.map) || !validStart(data.dari)) return reply(400, { hasil: 'tidak lengkap' }, origin);
      return reply(200, { hasil: 'ok', tiket: await newTicket(data.map as string, data.dari) }, origin);
    }

    /** Kode pengirim yang berganti tiap hari. Alamat aslinya tidak disimpan. */
    const ip = req.headers.get('cf-connecting-ip') ?? req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'tanpa-alamat';
    const sender = (await code('pengirim', `${new Date().toISOString().slice(0, 10)}|${ip}`)).slice(0, 32);

    if (data.aksi === 'lapor') {
      if (!Number.isSafeInteger(data.id) || (data.id as number) < 1) return reply(400, { hasil: 'tidak lengkap' }, origin);
      const hasil = await rpc<string>('lapor_nama', { p_pelapor: sender, p_id: data.id });
      shelf.clear();
      return reply(hasil === 'ok' ? 200 : 429, { hasil }, origin);
    }

    // Kode acak perangkat. Yang disimpan cuma samarannya.
    if (typeof data.pemain !== 'string' || !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(data.pemain)) return reply(400, { hasil: 'tidak lengkap' }, origin);
    const player = (await code('pemain', data.pemain)).slice(0, 40);

    if (data.aksi === 'posisi') {
      if (!(MAPS as readonly unknown[]).includes(data.map)) return reply(400, { hasil: 'tidak lengkap' }, origin);
      return reply(200, { hasil: 'ok', saya: await rpc('posisi_saya', { p_pemain: player, p_map: data.map, p_semua: data.waktu === 'semua' }) }, origin);
    }
    if (data.aksi === 'hapus') {
      await rpc('hapus_skor', { p_pemain: player });
      shelf.clear();
      return reply(200, { hasil: 'ok' }, origin);
    }
    if (data.aksi !== 'kirim') return reply(400, { hasil: 'tidak lengkap' }, origin);

    const name = safeName(data.nama);
    if (!name) return reply(422, { hasil: 'nama' }, origin);
    const ticket = await readTicket(data.tiket);
    if (!ticket) return reply(422, { hasil: 'tiket' }, origin);
    const score = data.skor as number;
    const level = data.level as number;
    if (!plausible({ from: ticket.from, level, score, seconds: ticket.seconds })) return reply(422, { hasil: 'tidak wajar' }, origin);

    const out = await rpc<{ hasil: string }>('terima_skor', {
      p_pengirim: sender,
      p_tiket: ticket.id, p_pemain: player, p_map: ticket.map, p_skor: score, p_level: level, p_nama: name,
      p_negara: safeCountry(data.negara),
      p_versi: typeof data.versi === 'string' && /^[\w.-]{1,20}$/.test(data.versi) ? data.versi : '',
    });
    if (out.hasil === 'ok') shelf.clear();
    return reply(out.hasil === 'ok' ? 200 : 429, out, origin);
  } catch (e) {
    console.error('Papan skor gagal:', e instanceof Error ? e.message : 'tidak diketahui');
    return reply(502, { hasil: 'gagal' }, origin);
  }
});
