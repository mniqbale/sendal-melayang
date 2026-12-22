# Menambah pelanggar atau pengecoh

Satu pelanggar = satu file di `src/violations/`. Contoh: pengendara yang naik trotoar.

## 1. Buat filenya

`src/violations/sidewalk.ts`:

```ts
import { motor } from '../art/sprites';
import type { Violation } from '../core/types';

export const sidewalk: Violation = {
  id: 'sidewalk',
  name: 'Naik trotoar',
  hint: 'Motornya di jalur pejalan kaki.',
  points: 140,
  behavior: 'straight',
  weight: 2,
  punishment: 'launch',
  sprites: [motor({ body: '#e4312b', shirt: '#2a2233', helmet: '#ffcf33' })],
  quips: ['Jalannya macet, Bang!', 'Trotoarnya kosong, kok!'],
};
```

Opsi `extra` di `motor()` bisa diisi SVG tambahan. Lihat `phone.ts` untuk contohnya.

Pilihan `behavior`:

| Nilai | Artinya |
| --- | --- |
| `straight` | Jalan biasa, sudah melanggar sejak masuk layar |
| `againstFlow` | Melawan arah |
| `stopOnZebra` | Berhenti di zebra cross saat lampu merah |
| `turnLeft` | Belok kiri saat lampu merah |
| `laneSplit` | Nyelip di antara lajur dan tidak peduli lampu |
| `weave` | Zig-zag di dua lajur |
| `block` | Berhenti di tengah lajur. Atur lamanya dengan `stopSeconds`, dan `drip` untuk Kota Kacau per detik |
| `uTurn` | Berhenti di lajur tengah, lalu muter ke arah sebaliknya begitu ada celah |
| `runRed` | Menerobos garis berhenti |
| `stopOnTrack` | Berhenti di atas rel |

Pilihan `punishment`: `launch` (terbang), `foam` (disemprot), `turnBack` (diputar balik), `scram` (ngacir), dan `escort` (ditegur lalu dijemput emak-emak, **wajib untuk anak-anak**).

Pelengkap:

- `kind`, `speed`, `smoke`, dan `wheelie` mengatur ukuran dan gaya jalannya. `drip` menaikkan Kota Kacau tiap detik, dan `escapeChaos` mengatur hukuman kalau dia lolos.
- `gang` untuk rombongan. Ketuanya (`boss`) kebal sampai anak buahnya habis. Pasang di `gang` pada `levels.ts`, bukan di `violations`.
- `loud` untuk yang dentumannya bikin orang lain susah mendengar.
- `scene` untuk anak-anak yang berdiri di jalan bersama kendaraan. Lihat `hitchhike.ts`.

Kendaraan besar (mobil bak, derek, truk, motor besar) ada di `src/art/trucks.ts`.

## 2. Daftarkan

Tambahkan satu baris di `src/violations/index.ts`, lalu masukkan ke salah satu `levels.ts` di folder map. Isi `intro` supaya pemain mendapat kartu penjelasan.

Tambahkan juga beberapa celetukan dengan `id` yang sama di `src/core/chatter.ts`, paling panjang 34 huruf. Itu yang diucapkan sambil lewat, sebelum ditampol.

## 3. Jalankan `npm run dialog`, lalu `npm run check`

Yang pertama memperbarui [daftar dialog](DIALOG.md). Pelanggarmu otomatis masuk Buku Anomali.

Tes otomatis memastikan pelanggarmu benar-benar muncul dan tingkat kesulitannya tetap wajar.

## Pengecoh

Pengecoh adalah orang tertib yang sekilas mirip pelanggar. Caranya sama, di `src/decoys/`. Pelanggar yang bagus biasanya punya pasangan: perokok dan pengemut lolipop, pengendara main HP dan penumpang yang buka peta.

Pedagang dan pekerja jalanan ada di `src/decoys/vendors.ts`. Masukkan ke `vendors` di `levels.ts`, dan mereka ikut lewat dua jenis lebih banyak tiap level. Beri `speed` di bawah 0.8 untuk yang jalan pelan, supaya jumlahnya dibatasi otomatis.

## Aturan gambar

- Bedanya harus kelihatan dalam setengah detik di layar HP.
- Jangan bikin ciri yang tidak sengaja membocorkan jawaban. Semua pengendara memakai helm, supaya pemain tidak cukup mencari yang tidak berhelm.
- `caught` hanya boleh `true` saat pelanggarannya sudah terlihat di layar.
- Anak-anak, pedagang kecil, dan korban kecelakaan bukan sasaran tampol.
- Jangan pakai sebutan yang merendahkan orangnya. Sindir kelakuannya.

## Anomali di luar jalan raya

Isi `place` supaya anomalinya muncul di luar badan jalan. Contohnya ada di `src/violations/trotoar.ts`.

- `place: 'trotoar'`: di trotoar dekat Pak Soleh, misalnya ojol ngetem atau orang buang sampah.
- `place: 'depanToko'`: di trotoar seberang, di depan toko, misalnya parkir di trotoar atau corat-coret tembok.

Anomali ini tidak berjalan masuk. Dia muncul tiba-tiba di balik kepulan asap ("pof"), diam di tempat, lalu berkedip makin cepat dan memudar sebelum hilang. Lama tampilnya `stopSeconds` (bawaannya `CONFIG.spot.stay`, 7 detik); kapan mulai berkedip dan memudar diatur di `CONFIG.spot`. Kalau hilang sebelum ditampol, dia dihitung lolos.

Anomali seperti ini otomatis ikut di semua map mulai level 2. Untuk orang yang berjalan kaki, pakai `kind: 'sepeda'` sebagai kotak sasarannya. Daftarkan gambarnya di `PHOTO_FOR` dan tinggi aslinya di `METERS` (`src/art/photos.ts`).

## Mode Murka

Tiap 5 tampolan beruntun tanpa salah (`CONFIG.murka`), Pak Soleh mengamuk selama 5 detik. Selama itu poinnya x2, sandal tanpa jeda, satu tampolan ikut mengenai 3 pelanggar di dekatnya, dan jalanan melambat. Angkanya bisa diatur di `src/core/config.ts`.

## Menambah bos

Bos ada di `src/bosses/index.ts`. Bentuknya sama seperti pelanggar, ditambah `boss`:

| Isi | Artinya |
| --- | --- |
| `hp` | Nyawa di pertemuan pertama. Bertambah tiap 5 level (`CONFIG.boss.hpUp`) |
| `every`, `talk` | Jeda antar ocehan, dan lama ngocehnya. Selama ngoceh, tampolan dua kali lebih sakit |
| `summon` | Jumlah anak buah tiap kali memanggil (setiap ocehan kedua) |
| `arrive`, `call`, `flee` | Kalimat waktu datang, memanggil anak buah, dan kabur |
| `news` | Judul berita kalau dia yang terakhir tumbang |

Giliran bos tiap map diatur lewat `bosses` di `levels.ts` map itu. Gambarnya didaftarkan di `src/art/photos.ts` dengan nama id bosnya, dan potretnya dengan nama `cut:<id>`.

Misi tiap level disusun otomatis di `src/core/missions.ts`, jadi pelanggar baru bisa langsung ikut jadi sasaran misi.

## Obrolan warga

Warga yang nongkrong di pinggir jalan ngobrol dari `src/core/gossip.ts`. Satu obrolan berisi satu sampai tiga kalimat, paling panjang 46 huruf per kalimat, dan dibalas bergantian. `GOSSIP` untuk obrolan biasa, `EVENT_GOSSIP` untuk kejadian viral yang pernah ditonton pemain, dan `MOMENTS` untuk yang sedang terjadi di jalan. Beritanya harus karangan: jangan memakai nama orang, merek, atau kejadian nyata.
