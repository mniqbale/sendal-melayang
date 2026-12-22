# Mengganti gambar tokoh

Kendaraan dan orang di jalan awalnya digambar lewat kode (SVG). Sekarang sebagian besar
sudah diganti gambar dari Gemini dan Google Flow. Yang belum punya gambar tetap memakai
gambar dari kode, jadi game tidak pernah kosong.

## Aturan gambar

- **Tampak samping murni 90 derajat**, menghadap **kanan**. Bukan 3/4. Game membaliknya
  sendiri untuk lajur yang ke kiri.
- **Latar magenta polos #FF00FF**, tanpa bayangan lantai, supaya gampang dibuang.
- **4 tokoh per lembar**, 2 baris x 2 kolom, masing-masing besar dan berjarak lega.
- Tanpa teks, logo, merek, pelat nomor, atau lambang instansi asli.
- Gaya: kartun cel-shaded, garis hitam tebal, warna datar, proporsi chunky, ekspresi lebay.

Contoh perintah:

> Lembar aset game kartun 2D, rasio 16:9. Gaya kartun cel-shaded, garis luar hitam tebal,
> warna datar cerah, proporsi chunky, ekspresi lebay komedi. 4 tokoh disusun 2 baris x 2
> kolom, besar, tampak samping murni 90 derajat menghadap kanan: (kiri atas) ..., (kanan
> atas) ..., (kiri bawah) ..., (kanan bawah) .... Latar polos magenta #FF00FF, tanpa
> bayangan lantai, tanpa teks, logo, merek, atau pelat nomor.

## Memasang

1. Simpan lembarnya di satu folder.
2. Daftarkan di `scripts/olah-sprite.py`: nama file lembar → nama 4 tokohnya, dan lebarnya.
3. Jalankan `python3 scripts/olah-sprite.py "<folder lembar>"`. Hasilnya WebP di `assets/sprites/`.
4. Sambungkan nama gambar ke tekstur game di `PHOTO_FOR` (`src/art/photos.ts`). Kuncinya
   sama dengan id pelanggar atau pengecoh, atau jenis kendaraan (`motor`, `mobil`, ...).

## Ukuran yang sebanding

Setiap foto punya tinggi asli dalam meter di `METERS` (`src/art/photos.ts`), dihitung dari aspal sampai titik tertinggi gambar. Game memakai angka itu untuk menggambar semua tokoh dengan skala yang sama: sedan 1,5 m, angkot 1,95 m, pengendara motor 1,7 m, truk tahu 2,6 m. Gambar baru tanpa tinggi tidak lolos tes.

## Rupa anomali yang acak

`PHOTO_FOR` boleh berisi beberapa gambar untuk satu anomali; tiap kemunculan memilih salah satu. Anomali dengan `kinds` (mis. parkir liar) kadang muncul sebagai kendaraan lain dan memakai gambar `<id>.<jenis>`, misalnya `illegalParking.angkot`. Jangan masukkan pedagang atau pekerja ke daftar pelanggar.

## Baju Pak Soleh dari lapak

Foto Pak Soleh cuma punya satu setelan. Barang dari lapak dipakaikan ke fotonya oleh `src/art/outfit.ts`:

- Warna sarung, baju, dan sandal yang dipegang diganti lewat masker per pose (`assets/sprites/mask-<pose>.webp`: merah = sarung, hijau = baju, biru = sandal). Terang-gelap foto aslinya tetap, jadi lipatan kainnya masih kelihatan.
- Peci, blangkon, dan kumis (`accPeci`, `accBlangkon`, `accLele`, `accBaplang`) ditempel di titik kepala dan kumis tiap pose. Titiknya ada di `ANCHORS`.

Kalau foto pose Pak Soleh diganti, jalankan `python3 scripts/olah-masker.py` lalu cek titik `ANCHORS` pose itu. Pose Mode Murka dan setelan kombo punya baju sendiri, jadi tidak ikut diganti.
