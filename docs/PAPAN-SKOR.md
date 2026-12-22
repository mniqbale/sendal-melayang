# Papan Skor

Sepuluh besar tiap map, ditambah posisi pemain sendiri di bawahnya. Skor langsung tampil begitu dikirim. Ada papan mingguan (mulai lagi tiap Senin, waktu Jakarta) dan papan sepanjang masa. Tanpa akun.

## Cara kerjanya

1. Waktu mulai main, game mengambil **tiket** dari Edge Function `papan-skor`. Isinya map, level awal, dan jam mulai, ditandatangani server.
2. Setelah selesai, pemain boleh mengirim skornya dengan nama bebas. Kalau kosong, dipakai nama samaran seperti "Peci Basah 47".
3. Server memeriksa tiketnya, menyaring namanya, dan menolak skor yang tidak cocok dengan level dan lama mainnya.

Batas wajarnya ada di `supabase/functions/papan-skor/aturan.ts`. File itu ikut diuji di `tests/board.test.ts`. **Kalau poin atau level game diubah, jalankan tesnya**, lalu deploy ulang fungsinya kalau batasnya perlu dinaikkan.

## Nama yang tidak pantas

Nama diisi pemain sendiri, dan itu ditulis jelas di layar pembuka. Lapisannya:

1. Server menolak kata kasar, promosi judi, link, dan nama yang menyamar jadi pengurus. Daftarnya di `aturan.ts`.
2. Tiap baris punya tombol lapor. Kalau ada 3 pelapor berbeda, namanya jadi "Disembunyikan". Skornya tetap tampil, supaya tombol ini tidak bisa dipakai menjatuhkan saingan.
3. Kolom `laporan` di tabel `skor` menunjukkan mana yang perlu dicek. Urutkan dari yang terbesar. Kalau namanya ternyata wajar, ganti `nama_aman` jadi `true`.

## Mengurus papan

Buka proyek Supabase `sendal-melayang`, lalu **Table Editor > skor**. Untuk menyembunyikan nama atau skor yang mengganggu, ganti `tampil` jadi `false`. Skor berikutnya dari perangkat yang sama ikut tersembunyi.

## Yang disimpan

Nama, dua huruf negara dari zona waktu perangkat (kalau pemain mau), skor, level, dan kode acak perangkat yang disamarkan. Alamat IP tidak disimpan, cuma kode harian untuk membatasi kiriman. Pemain bisa menghapus skornya sendiri dari halaman Papan Skor.

## Yang tidak bisa dicegah

Skor dihitung di perangkat pemain dan kodenya terbuka. Orang yang niat tetap bisa mengirim skor palsu selama angkanya masih wajar dan dia mau menunggu selama permainan sungguhan. Jangan pasang hadiah berharga di papan ini.
