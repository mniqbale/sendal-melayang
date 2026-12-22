# Menambah barang di lapak Pak Soleh

Semua barang ada di `src/gear/items.ts`, dan setelan rahasia di `src/gear/combos.ts`.

```ts
{
  id: 'ronda', slot: 'sandal', name: 'Sendal ronda', blurb: 'Bunyinya bikin maling bangun.', price: 250,
  effects: [{ rage: 1.1 }, { rage: 1.2 }, { rage: 1.3 }],
  text: ['Emosi 10% lebih cepat penuh', 'Emosi 20% lebih cepat penuh', 'Emosi 30% lebih cepat penuh'],
  look: { slipper: { edge: '#2a2233', sole: '#ffcf33', strap: '#e4312b' } },
},
```

- `slot`: `sandal`, `sarung`, `kaos`, `kepala`, `kumis`, atau `bala` (ulti).
- `effects`: tiga tingkat. Daftar efek yang tersedia ada di `PLAIN` pada `src/gear/types.ts`. Yang bawaannya 1 dikalikan, yang bawaannya 0 ditambahkan.
- `text`: apa yang dibaca pemain. Tulis efek buruknya juga.
- `look`: perubahan gambarnya. Bentuk baru ditambahkan di `src/art/hero.ts`.

## Kombo dan ulti rahasia

Tiap kombo membawa satu ulti dari `src/gear/ultis.ts`: angka, dialog, dan waktunya. Gambarnya ada di `src/art/ulti.ts`, dan adegannya di `src/game/UltiShow.ts`. Adegan yang bagus punya tiga bagian: pembuka yang tenang, kejadian yang berlebihan, dan penutup yang datar.

## Aturan

- Barang baru harus **beda**, bukan cuma lebih kuat. Yang kuat punya kekurangan.
- Koin hanya didapat dari main. Tidak ada uang asli, peti undian, atau iklan.
- Nama merek, partai, dan klub harus karangan.
- Barang yang dekat dengan ibadah boleh lucu karena kejadiannya (sandal ketuker), bukan menertawakan ibadahnya.

Jalankan `npm run dialog`, lalu `npm run check`. Tes otomatis memastikan setelan terbaik tidak bikin pemain abadi.

## Latihan, warung, dan tugas

- Latihan (naik permanen, 5 tingkat) dan bekal warung (sekali pakai) ada di `src/gear/skills.ts`.
- Tugas harian dan pencapaian ada di `src/core/tasks.ts`.
- Motif baju dan sarung dilukis di `src/art/outfit.ts` (`weave`). Pastikan warnanya sama dengan ikonnya, supaya yang dibeli sama dengan yang dipakai.
