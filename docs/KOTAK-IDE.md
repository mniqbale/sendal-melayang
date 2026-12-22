# Kotak ide

Ide dari halaman Kontribusi dikirim ke Edge Function `kirim-ide` di Supabase, lalu disimpan di tabel `ide`.

## Membaca dan menandai ide

Buka proyek `sendal-melayang` di dashboard Supabase, lalu **Table Editor > ide**. Kolom `status` bisa diganti: `baru`, `dilirik`, `dikerjakan`, `jadi`, `lewat`.

Kalau sebuah ide sudah jadi, tambahkan nama akunnya ke `CONTRIBUTORS` di `src/contribute.ts`.

Isi kolomnya tulisan orang asing. Jangan membuka link di dalamnya tanpa dicek dulu.

## Pengamanannya

- Browser tidak punya akses ke tabelnya, baik membaca maupun menulis. RLS menyala tanpa policy, dan hak `anon` serta `authenticated` dicabut. Peringatan "RLS Enabled No Policy" di dashboard memang disengaja.
- Game tidak menyimpan kunci apa pun. Kunci rahasianya cuma ada di server.
- Server memeriksa ulang asal halaman, ukuran, dan panjang tiap kolom, lalu membuang karakter tersembunyi.
- Tiap pengirim dibatasi 5 ide sehari dengan jeda 15 detik, dan seluruh kotak dibatasi 300 ide sehari.
- Alamat IP tidak disimpan. Yang dicatat cuma kode acak harian. Catatan yang lewat sehari dihapus saat ada kiriman berikutnya.
- Ada kolom jebakan untuk bot.

Asal halaman yang diizinkan ada di `ORIGINS` (`supabase/functions/kirim-ide/index.ts`). Kalau game pindah alamat, tambahkan di sana lalu deploy ulang.
