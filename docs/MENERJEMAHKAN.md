# Menerjemahkan game

Semua teks di kode tetap ditulis dalam bahasa Indonesia. Versi Inggrisnya ada di `src/i18n/en/`:

| File | Isi |
| --- | --- |
| `ui.ts` | Menu, hasil, pengaturan, papan skor, kontribusi |
| `game.ts` | Pengumuman, tutorial, level, misi, koran |
| `people.ts` | Pelanggar, bos, dan orang tertib |
| `shop.ts` | Lapak, kombo, latihan, warung |
| `guide.ts` | Halaman Petunjuk dan Pembuat |

Tiap baris berisi kalimat Indonesia (persis sama dengan yang di kode) dan versi Inggrisnya. Angka ditulis `{0}`, `{1}`, dan seterusnya, jadi satu baris berlaku untuk semua angka.

## Aturan

- Leluconnya ditulis ulang supaya lucu, bukan diterjemahkan kata per kata.
- Nama khas (Pak Soleh, emak-emak, cendol, peci) tetap, dengan penjelasan singkat di keterangannya.
- Tulisan di papan toko dan rekaman suara tetap bahasa Indonesia.
- Kalau kalimat Indonesianya diubah, ubah juga kuncinya. `npm test` memberi tahu kalau ada yang tertinggal.

Kalimat yang belum ada terjemahannya tampil dalam bahasa Indonesia. Yang masih begitu: isi kejadian viral (`src/eggs`), celetukan (`src/core/chatter.ts`), dan obrolan warga (`src/core/gossip.ts`).

## Di kode

- Teks di halaman (HTML) diterjemahkan otomatis oleh `watchPage`.
- Teks di dalam gambar permainan (Phaser atau canvas) lewat `t('...')`.
- Kalimat yang memuat nama lewat `` tr`${nama} lengah!` ``.
- Di mode uji, `__missing` di konsol berisi kalimat yang belum diterjemahkan.

Perangkat dengan zona waktu Indonesia dapat versi Indonesia, sisanya mengikuti bahasa browser. Bahasanya bisa diganti di layar pembuka atau Pengaturan.
