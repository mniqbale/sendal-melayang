# Membuat map

Satu map = satu folder di `src/maps/`. Salin yang paling mirip dengan idemu:

- `perempatan/`: ada lampu merah dan zebra cross
- `rel/`: ada palang dan kereta
- `pasar/`: tanpa lampu, jalannya menyempit karena ada yang berhenti

| File | Isinya |
| --- | --- |
| `index.ts` | Nama, lampu (`light`), kereta (`train`), gaya jalan, dan egg-nya |
| `levels.ts` | Urutan level lewat `makeLevels()`: apa yang baru, pelanggar, pengecoh, pedagang (`vendors`), dan rombongan (`gang`) |

Gedung dan benda di pinggir jalan ada di `src/maps/shared/scenery.ts`, jalannya di `shared/ground.ts`. Kamu tidak perlu menyentuh kode 3D: `props()` cukup mengembalikan daftar benda dengan posisi x dan z. Satu satuan kira-kira selebar satu motor.

Daftarkan di `src/maps/index.ts`, lalu jalankan `npm run dialog` dan `npm run check`. Map-mu langsung muncul di menu, dan tes otomatis memeriksa lalu lintas serta tingkat kesulitannya.

## Batasan saat ini

Semua map masih memakai jalan mendatar empat lajur. Kalau idemu butuh bentuk jalan lain, misalnya pertigaan sungguhan atau bundaran, buka issue dulu.

## Map yang dicari

| Map | Pelanggar | Kejadian khas |
| --- | --- | --- |
| Pertigaan | Potong tikungan, putar balik tanpa sein | Lampu jalan mati |
| Jalan besar dekat kampung | Nyelonong dari gang | Hajatan |
| Jalan tol | Penyerobot bahu jalan, truk kelebihan muatan | Hujan deras |
| Kolong tol | Neduh menutup jalan, naik trotoar | Hujan dan genangan |
| Simpang Mampang | Penyerobot jalur bus | Got bolong |
| Simpang Lima Semarang, Malioboro, kotamu sendiri | Kamu yang paling tahu | |

Kalau memakai data atau kejadian nyata, sertakan link sumbernya di PR dan sebutkan kota serta tahunnya.

## Waktu dan cuaca

Suasana tiap level (`pagi`, `siang`, `sore`, `malam`, `hujan`) diatur di `MOODS` pada `src/core/levels.ts`, atau lewat `mood` di satu langkah. Tampilannya ada di `src/game/Weather.ts`. `paintGround` menerima `wet` untuk menggambar genangan.
