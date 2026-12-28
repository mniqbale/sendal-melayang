# 🩴 Sendal Melayang

Game browser buat semua orang yang pernah kena abu rokok dari motor depan.
Kamu punya sandal jepit, tiga lokasi rawan, dan kota yang makin kacau.

**[Main sekarang](https://mniqbale.github.io/sendal-melayang/)**, gratis dan tanpa pasang aplikasi.

*A browser arcade game about slapping Indonesian traffic violators with a flip-flop. Issues and pull requests in English are welcome.*

## Cara main

- **Tap pelanggar** buat menampolnya sebelum dia lolos.
- Pelanggar lolos atau salah tampol bikin **Kota Kacau** naik. Penuh berarti kalah.
- Awas **pengecoh**: lolipop bukan rokok, dan ambulans bukan konvoi. Pedagang dan petugas kebersihan juga jangan ditampol.
- **Rombongan moge**: tampol anak buahnya dulu, baru ketuanya.
- Tampol terus sampai **emosi penuh**, lalu **panggil emak-emak**. Cuma mereka yang mempan lawan **konvoi tot-tot-wiu-wiu**.
- **Anomali emas** langsung bikin emosi penuh dan menjatuhkan koin.
- Koinnya dibelanjakan di **Lapak Pak Soleh**. Beberapa setelan punya bonus rahasia.
- Pemain baru mulai dari **latihan** singkat. Map berikutnya terbuka dengan **bintang** dari tiap level.
- Kalau ada kerumunan di pinggir jalan, cepat klik. Itu kejadian langka buat **Buku Anomali**.

Keyboard: `1`–`4` tampol per lajur, `E` panggil emak-emak, `V` lihat keributan, `P` jeda.

**Papan Skor** dijelaskan di [docs/PAPAN-SKOR.md](docs/PAPAN-SKOR.md). Halaman **Kontribusi** (Papan Jasa, kontak, dan alamat kotak ide) diisi lewat `src/contribute.ts`, dan servernya ada di [`supabase/`](docs/KOTAK-IDE.md). Halaman **Pembuat** diisi lewat `src/creator.ts`, dan halaman **Petunjuk** lewat `src/guide.ts`.

## Menjalankan di komputer sendiri

Butuh [Node.js](https://nodejs.org) 22.12 ke atas.

```bash
npm ci
npm run dev
```

| Perintah | Gunanya |
| --- | --- |
| `npm run dev` | Main sambil ngoding, langsung berubah saat file disimpan |
| `npm test` | Tes aturan main |
| `npm run check` | Cek tipe, tes, dan build sekaligus. Jalankan sebelum kirim PR |
| `npm run dialog` | Perbarui daftar dialog setelah mengubah kalimat |
| `npm run build:uji` | Satu file HTML di `dist-single/` dengan tombol uji egg dan pilihan level |
| `npm run build:halaman` | Versi berpaket di `dist-page/` (untuk halaman artifact), gambar dan suara dipisah |

## Isi proyek

```
src/
  core/        Aturan umum: skor, Kota Kacau, lalu lintas
  mechanics/   Mekanik yang bisa dipakai banyak map, misalnya lampu merah
  violations/  Satu file per pelanggar
  decoys/      Satu file per pengecoh
  maps/        Satu folder per map: level dan latarnya
  gear/        Isi lapak: barang, efek, dan kombo rahasia
  eggs/        Satu file per kejadian langka
  art/         Gambar kendaraan, orang, pendekar, dan efek (dibuat dari kode)
  game/        Phaser: dunia 3D (Stage), efek sinematik (Director), tokoh (Hero), suara
  ui/          Menu, skor, dan hasil (HTML dan CSS biasa)
  audio/       Daftar file suara dan detik tiap kalimat yang diucapkan
assets/audio/  Rekaman suara, efek, dan lagu tema (MP3 kecil, hasil scripts/olah-audio.py)
assets/sprites/ Gambar kendaraan dan orang di jalan (WebP, hasil scripts/olah-sprite.py)
tests/         Tes aturan, plus pemain tiruan untuk mengukur kesulitan
```

Yang di luar `game/` dan `ui/` tidak tahu apa-apa soal Phaser. Jadi aturan main bisa diubah dan dites tanpa membuka browser.

Dibuat dengan TypeScript, [Phaser 4](https://phaser.io), dan Vite. QR traktiran digambar dengan [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator) (MIT).

## Mau ikut bantu?

Mulai dari [CONTRIBUTING.md](CONTRIBUTING.md). Yang bisa langsung dikerjakan:

- [Menambah pelanggar atau pengecoh](docs/MENAMBAH-PELANGGAR.md)
- [Menulis egg dari kejadian di kotamu](docs/MENAMBAH-EGG.md)
- [Menambah barang di lapak](docs/MENAMBAH-BARANG.md)
- [Mengusulkan dialog yang lebih lucu](docs/DIALOG.md)
- [Mengisi suara](docs/MENAMBAH-SUARA.md)
- [Mengganti gambar tokoh](docs/MENAMBAH-GAMBAR.md)
- [Membuat map](docs/MENAMBAH-MAP.md)
- [Menerjemahkan ke bahasa Inggris](docs/MENERJEMAHKAN.md)

## Menerbitkan

`npm run build` menghasilkan folder `dist/`, versi publik tanpa tombol uji. Isinya bisa langsung dipakai di:

- **GitHub Pages:** aktifkan Settings > Pages > Source: GitHub Actions, lalu jalankan "Terbitkan" dari tab Actions.
- **itch.io:** zip isi `dist/`, unggah sebagai proyek HTML, lalu centang "This file will be played in the browser".

Gambar untuk level awal dimuat dulu, sisanya menyusul sambil pemain di menu. Di situs sendiri, game-nya bisa dipasang di layar utama HP dan dibuka tanpa koneksi (`public/sw.js`).

## Lisensi

Kode: [MIT](LICENSE). Nama, logo, tokoh, gambar, dan suara: [hak cipta pembuatnya](LICENSE-ASSETS.md), bukan MIT.

Gambarnya dibuat dengan bantuan Gemini, Google Flow, dan ChatGPT dari arahan pembuat game; sisanya digambar dari kode di repo ini. Rekaman suara, efek, dan lagu tema disiapkan Anak Soleh (@mniqbale) untuk game ini. Font Lilita One dan Nunito memakai SIL Open Font License.
