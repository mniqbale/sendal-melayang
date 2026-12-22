# Keamanan

## Melaporkan celah

Jangan lewat issue publik. Pakai tab **Security → Report a vulnerability** di repo ini.

## Yang sudah dijaga

- Game berjalan sepenuhnya di browser. Tidak ada akun, server, pelacak, atau data pribadi.
- Versi rilis memakai Content Security Policy ketat: hanya kode sendiri yang boleh jalan, dan koneksi ke luar diblokir.
- `localStorage` hanya berisi rekor, pilihan suara, dan daftar egg yang pernah dilihat, dan selalu divalidasi saat dibaca.
- Skrip instalasi paket npm dimatikan lewat `.npmrc`, dan versi paket dikunci.
- GitHub Actions dikunci ke hash commit dengan izin sekecil mungkin.

## Batasannya

Rekor tersimpan di perangkat pemain, jadi bisa dioprek sendiri. Kalau nanti ada leaderboard online, skor wajib diperiksa di server.
