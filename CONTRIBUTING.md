# Ikut mengembangkan

Semua bantuan diterima: kode, gambar, suara, ide pelanggar, terjemahan, atau laporan bug.

## Cuma punya ide?

Nggak perlu akun GitHub. Buka halaman **Kontribusi** di dalam game, tulis idenya, kirim. Kalau jadi masuk game, nama akunmu dipajang di Papan Jasa.

Untuk yang mengirim pull request: tambahkan namamu sendiri di `src/contribute.ts`, di daftar `CONTRIBUTORS`.

## Langkahnya

1. Fork repo ini dan buat branch baru.
2. Jalankan `npm ci`, lalu `npm run dev`.
3. Ubah sesuatu, lalu mainkan sampai level 5 di ukuran HP **dan** laptop.
4. Jalankan `npm run check` sampai lolos.
5. Kirim pull request. Kalau mengubah tampilan, sertakan tangkapan layar.

Untuk perubahan besar, buka issue dulu supaya kerjamu nggak sia-sia.

## Isi yang boleh dan tidak

Game ini menyindir **kelakuan di jalan**, bukan orangnya.

- Tidak ada wajah, nama, atau pelat nomor orang asli.
- Tidak ada logo instansi, partai, atau merek.
- Tidak menertawakan suku, agama, gender, atau kondisi fisik.
- Tidak ada pembelian uang asli atau undian berhadiah.
- Anak-anak, pedagang kecil, dan korban kecelakaan bukan sasaran tampol.
- Kekerasannya kartun: mental, berputar, hilang. Tidak ada darah atau luka.

## Aturan kode

- Aturan main masuk ke `src/core/` dan harus punya tes. `core/` tidak boleh mengimpor Phaser.
- Angka umum masuk ke `src/core/config.ts`, angka per level ke `levels.ts` di folder map. Kalau mengubahnya, tes pemain tiruan harus tetap lolos.
- Teks ditampilkan lewat `textContent`, jangan `innerHTML`.
- Jangan menambah pelacak, iklan, atau permintaan ke server lain. Satu-satunya pengecualian adalah kotak ide di halaman Kontribusi, dan itu pun baru jalan setelah pemain menekan tombol kirim.
- Bahas dulu di issue sebelum menambah dependensi.
- Gambar dan suara harus buatan sendiri atau berlisensi bebas untuk dipakai komersial. Sebutkan sumbernya di PR, dan baca dulu [lisensi asetnya](LICENSE-ASSETS.md).
- Hormati `prefers-reduced-motion`: gerakan kamera, freeze, guncangan, dan putaran harus mati di mode itu.
- Kilatan satu layar penuh hanya lewat `Director.impactFrame()`, yang membatasi jaraknya demi pemain yang sensitif cahaya.

## Gaya gambar

- Karakter: SVG datar bergaris tepi tebal, berdiri di dunia 3D.
- Tokoh dan jurus harus rancangan asli. Terinspirasi gaya game aksi anime boleh, meniru karakter atau nama jurusnya tidak.

## Ide yang bisa dikerjakan

- Pelanggar baru: naik trotoar, main klakson, buang sampah dari mobil
- [Map baru](docs/MENAMBAH-MAP.md) dan [egg baru](docs/MENAMBAH-EGG.md)
- Musik latar yang disintesis dari kode
- Terjemahan bahasa Inggris dan bahasa daerah
- [Barang dan kombo baru](docs/MENAMBAH-BARANG.md) di lapak Pak Soleh
- Leaderboard online (butuh server yang mengecek skor, karena skor dari browser gampang dipalsukan)
