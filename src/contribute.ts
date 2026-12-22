/** Isi halaman Kontribusi: daftar orang yang idenya sudah jadi, kontak, dan alamat kotak ide. */

/**
 * Papan Jasa. Kalau ide atau karya seseorang sudah masuk game, tambahkan barisnya di sini (yang terbaru paling atas).
 * account: nama akun persis seperti yang dia tulis. url: boleh kosong. did: apa yang dia sumbangkan. since: versi pertama kali muncul.
 */
export interface Contributor { account: string; url?: string; did: string; since: string }
export const CONTRIBUTORS: readonly Contributor[] = [
  { account: '@mniqbale', url: 'https://www.instagram.com/mniqbale', did: 'Ide awal, cerita, dan rekaman suara', since: '0.1' },
];

export const CONTRIBUTE = {
  intro: 'Nggak harus bisa ngoding. Cukup lempar idemu. Kalau jadi masuk game, nama akunmu dipajang di sini.',
  /** Kosong = formulirnya cuma bisa disalin atau dikirim lewat email. */
  inbox: 'https://bhljdicmvtrzlggkhsfo.supabase.co/functions/v1/kirim-ide' as string,
  repo: 'https://github.com/mniqbale/sendal-melayang',
  email: 'mniqbale@gmail.com',
  instagram: { label: '@mniqbale', url: 'https://www.instagram.com/mniqbale' },
  collab: {
    title: 'Kolaborasi brand',
    text: 'Punya brand, acara, komunitas, atau kampanye tertib lalu lintas? Bisa muncul di game sebagai map, barang di lapak, atau kejadian viral khusus.',
    rules: 'Setiap kerja sama ditandai jelas di game. Rokok, judi, dan pinjol nggak dulu.',
  },
  code: {
    title: 'Bisa ngoding, gambar, atau isi suara?',
    text: 'Kode game ini terbuka. Panduannya ada di GitHub, dan karyamu juga masuk Papan Jasa.',
  },
} as const;
