# Menulis egg

Egg adalah adegan langka tentang keributan di jalan. Pemain bisa menonton, atau nimbrung pakai sandal. Kamu cukup menulis satu file data, tanpa menyentuh mesin game.

Salin `src/eggs/kontenDadakan.ts`, ganti isinya, lalu daftarkan di `src/eggs/index.ts` dan di `eggs` pada map-nya.

| Bagian | Isinya |
| --- | --- |
| `basis` | Kejadian nyata yang jadi inspirasi: apa, di mana, kapan. **Tanpa nama orang** |
| `cast` | Tokoh. `role`: `pelanggar`, `petugas`, atau `saksi` |
| `lines` | Debatnya. Tandai alasan pelanggar dengan `excuse: true`; memotongnya memberi bonus terbesar |
| `slapped` | Reaksi singkat (1 sampai 2 kalimat) untuk **setiap** tokoh kalau kena tampol. Cuma menyela: sesudahnya cerita lanjut, jadi jangan tulis sebagai akhir cerita |
| `watched` | Penutup (punchline). Selalu diputar, ditampol atau tidak |

Coba di `npm run dev`: buka **Buku Anomali**, tab **Kejadian viral**, lalu tekan **Munculkan sekarang (mode uji)**. Tombol ini tidak ada di versi rilis.

## Aturan

- Satu balon maksimal 42 huruf. Debatnya selesai dalam 8 sampai 20 detik.
- Ambil situasinya, bukan orangnya. Tanpa nama, wajah, pelat nomor, seragam asli, atau atribut perusahaan.
- Jangan pakai kejadian yang korbannya terluka. Kalau aslinya ada kekerasan, ambil bagian ngeyelnya saja.
- Anak-anak tidak boleh jadi tokoh yang bisa ditampol.

## Egg yang membuka anomali langka

Sebuah egg bisa membuka anomali baru. Contohnya `cekcok-matic` ("Naik Anjing Aja, Bu!") membuka `naikAnjing`.

1. Tulis egg seperti biasa, lalu daftarkan id-nya di `eggs` map yang cocok.
2. Buat pelanggar di `src/violations/` dengan `unlockedBy: '<id egg>'` dan `weight` kecil (mis. `0.5`) supaya jarang.
3. Selesai. Setelah egg itu diikuti sampai habis (dilewati tidak dihitung), pelanggarnya ikut diundi di semua map dan level, dan pemain melihat spanduk "Anomali langka terbuka".

Benda latar yang tidak bisa ditampol (mis. motor yang rebah) ditaruh di `props`. Gambar foto untuk tokoh egg didaftarkan di `PHOTO_FOR` (`src/art/photos.ts`) dengan nama `egg:<id egg>:<tokoh>`, berikut tinggi aslinya di `METERS`.

Setiap egg harus membuka tepat satu karakter langka, dan ini dijaga tes. Karakter langka ada di `src/violations/langka.ts`; selama terkunci, Buku Anomali cuma menampilkan tanda tanya.

## Ekspresi

Tiap tokoh punya tiga ekspresi: biasa, marah, dan kaget. Game memilihnya sendiri dari kalimatnya (`moodOf` di `src/eggs/types.ts`): kalimat berakhiran tanda seru jadi marah, "Aduh" atau "?!" jadi kaget, dan alasan (`excuse: true`) memakai wajah biasa dengan keringat ngeles. Kalau tebakannya kurang pas, isi `mood` di kalimat itu.

Gambarnya bernama seperti gambar biasa ditambah `Marah` atau `Kaget`, misalnya `eggKreatorMarah.webp`. Kalau tidak ada, tokohnya tetap memakai wajah biasa dan hanya simbol emosinya yang muncul.
