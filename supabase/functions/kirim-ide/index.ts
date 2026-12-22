// Menerima ide dari halaman Kontribusi. Kunci rahasianya cuma ada di server ini, tidak pernah dikirim ke game.
const ORIGINS = [/^https:\/\/mniqbale\.github\.io$/, /^https:\/\/([a-z0-9-]+\.)?itch\.(io|zone)$/, /^http:\/\/localhost:\d+$/];
const MAX_BYTES = 8192;

const allowed = (origin: string | null): origin is string => !!origin && ORIGINS.some((o) => o.test(origin));
const reply = (status: number, hasil: string, origin: string | null): Response =>
  new Response(JSON.stringify({ hasil }), {
    status,
    headers: {
      'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', Vary: 'Origin',
      ...(allowed(origin) ? { 'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Methods': 'POST', 'Access-Control-Allow-Headers': 'content-type' } : {}),
    },
  });

/** Teks polos: tanpa karakter kontrol atau pembalik arah tulisan, dan tidak lewat batas panjangnya. */
const clean = (v: unknown, max: number, lines = false): string | null => {
  if (v === undefined) return '';
  if (typeof v !== 'string') return null;
  const t = v.replace(/\r\n?/g, '\n')
    .replace(lines ? /[\u0000-\u0009\u000b-\u001f\u007f-\u009f]/g : /[\u0000-\u001f\u007f-\u009f]/g, ' ')
    .replace(/[\u200b-\u200f\u202a-\u202e\u2060-\u206f\ufeff]/g, '').trim();
  return [...t].length <= max ? t : null;
};

/** Tulisan yang diawali = + - bisa dianggap rumus kalau tabelnya diunduh lalu dibuka di Excel. */
const noFormula = (t: string): string => t.replace(/^[=+\-\s]+/, '');

const hex = (b: ArrayBuffer): string => [...new Uint8Array(b)].map((n) => n.toString(16).padStart(2, '0')).join('');
/** Kode pengirim yang berganti tiap hari. Alamat aslinya tidak disimpan. */
async function sender(req: Request, secret: string): Promise<string> {
  const ip = req.headers.get('cf-connecting-ip') ?? req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'tanpa-alamat';
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return hex(await crypto.subtle.sign('HMAC', key, enc.encode(`${new Date().toISOString().slice(0, 10)}|${ip}`))).slice(0, 32);
}

Deno.serve(async (req) => {
  const origin = req.headers.get('origin');
  if (!allowed(origin)) return reply(403, 'ditolak', origin);
  if (req.method === 'OPTIONS') return reply(200, 'ok', origin);
  if (req.method !== 'POST') return reply(405, 'ditolak', origin);
  if (!req.headers.get('content-type')?.startsWith('application/json')) return reply(415, 'ditolak', origin);
  const size = Number(req.headers.get('content-length'));
  if (!size || size > MAX_BYTES) return reply(413, 'kepanjangan', origin);

  let data: Record<string, unknown>;
  try {
    data = await req.json();
    if (!data || typeof data !== 'object' || Array.isArray(data)) throw new Error('bukan objek');
  } catch {
    return reply(400, 'tidak lengkap', origin);
  }
  // Kolom jebakan: tidak terlihat oleh orang, tapi sering diisi bot. Bot-nya dikira berhasil.
  if (data.situs) return reply(200, 'ok', origin);

  const judul = clean(data.judul, 120);
  const kategori = clean(data.kategori, 40);
  const cerita = clean(data.cerita, 1000, true);
  const akun = clean(data.akun, 60);
  const versi = clean(data.versi, 20);
  if (judul === null || kategori === null || cerita === null || akun === null || versi === null) return reply(400, 'tidak lengkap', origin);
  const isi = { judul: noFormula(judul), kategori: noFormula(kategori), cerita: noFormula(cerita), akun: noFormula(akun).replace(/[()=|!<>"'`;]/g, '') };
  if ([...isi.judul].length < 3 || [...isi.kategori].length < 2) return reply(400, 'tidak lengkap', origin);

  const secret = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
  try {
    const res = await fetch(`${Deno.env.get('SUPABASE_URL')}/rest/v1/rpc/terima_ide`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', apikey: secret, Authorization: `Bearer ${secret}` },
      body: JSON.stringify({ p_pengirim: await sender(req, secret), p_judul: isi.judul, p_kategori: isi.kategori, p_cerita: isi.cerita, p_akun: isi.akun, p_versi: versi }),
    });
    if (!res.ok) throw new Error(`basis data ${res.status}`);
    const hasil = await res.json();
    return reply(hasil === 'ok' ? 200 : 429, hasil, origin);
  } catch (e) {
    console.error('Gagal menyimpan ide:', e instanceof Error ? e.message : 'tidak diketahui');
    return reply(502, 'gagal', origin);
  }
});
