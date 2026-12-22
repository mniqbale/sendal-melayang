# Mengisi suara

Suara di game ada tiga macam:

- **Kalimat orang**: yang diucapkan pelanggar waktu ditampol. Tulisan di layar dan suaranya harus sama persis.
- **Efek**: tampolan, ayunan sandal, sirene, kereta, dan lain-lain.
- **Lagu dan suasana**: lagu tema di menu, suara jalan raya waktu main.

Yang belum punya rekaman tetap bunyi, pakai suara buatan dari kode (`src/game/synth.ts`).

## Merekam kalimat

1. Buka [DIALOG.md](DIALOG.md) dan cari pelanggarnya.
2. Rekam semua kalimatnya **berurutan sesuai daftar**, satu file per pelanggar. Kasih jeda sekitar satu detik di antara kalimat, biar gampang dipotong.
3. Simpan sebagai WAV dengan nama pelanggarnya, misalnya `Parkir liar.WAV`, di folder `Anomali` atau `Anomali jalanan rame`.

Boleh juga satu file per kalimat, seperti folder `Angkot ngetem`: nama filenya kalimatnya.

## Mengolah dan memasang

```bash
python3 scripts/olah-audio.py "/jalan/ke/Audio Assets"
```

Skrip ini menyamakan kerasnya, membatasi puncak biar nggak pecah, lalu menyimpan MP3 kecil ke `assets/audio/`. Butuh ffmpeg dan numpy.

Detik tiap kalimat ada di `src/audio/voices.ts`:

```ts
parkir: { file: 'illegalParking', lines: {
  'Cuma beli cabe!': [0.31, 1.62],
  ...
} },
```

Kalau suaranya meleset, cukup ubah angkanya. Kelompok yang ditandai `cek: true` belum dipakai di game sampai potongannya dipastikan benar.

`npm test` mengecek bahwa tiap kalimat di `voices.ts` memang ada di game, detiknya masuk akal, dan filenya ada.
