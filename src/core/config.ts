/** Angka yang berlaku di semua map. Angka per level ada di folder map masing-masing. */
export const CONFIG = {
  chaos: {
    max: 100,
    /** Naik: */
    escaped: 11,
    wrong: 14,
    convoyEscaped: 45,
    /** Kereta terpaksa ngerem karena ada yang berhenti di rel. */
    trainHalted: 22,
    /** Turun: */
    hit: 0.5,
    emak: 25,
    levelClear: 20,
  },
  /**
   * Emosi Pak Soleh: terisi tiap tampolan yang kena. Penuh 100% = Mode Murka, lalu pelan-pelan reda.
   * tired: tiap habis mengamuk di level yang sama, emosinya makin susah naik. Penuh tenaga lagi di level berikutnya.
   */
  rage: { max: 100, perHit: 9, comboBonus: 2, wrong: 15, tired: 0.6 },
  /** Ulti (bantuan emak-emak): 1 tiap pelanggar yang ditampol, anomali emas langsung 4. Tidak berkurang.
   * more: tiap dipakai di level yang sama, isi berikutnya butuh sekian lagi (paling banyak most). */
  ulti: { need: 12, gold: 4, more: 6, most: 30 },
  score: { wrong: 100, convoy: 2000, levelClear: 500 },
  combo: { step: 5, maxMultiplier: 4 },
  /**
   * Mode Murka: tiap 5 tampolan beruntun tanpa salah, Pak Soleh mengamuk beberapa detik.
   * Poin x2, sandal tanpa jeda, satu tampolan ikut mengenai pelanggar di dekatnya, jalanan melambat.
   */
  /** Anomali di luar jalan: lama tampil (kalau anomalinya tidak mengatur sendiri), mulai berkedip, dan lama memudar (detik). */
  spot: { stay: 7, blink: 2.2, fade: 0.5 },
  /**
   * Kombo (kekuatan Pak Soleh dari setelan rahasia). Cuma terisi selama setelannya dipakai:
   * 1 tiap tampolan beruntun (mulai tampolan kedua tanpa putus), berkurang kalau salah tampol.
   */
  jurus: { need: 12, wrong: 3, more: 6, most: 30 },
  /** Jamu dari warung: sekali saja, kota yang sudah kacau turun jadi segini. */
  jamu: 55,
  /** Ulti dan kombo dipakai berdekatan: Kemarahan Ekstra. */
  extra: { window: 5, score: 400, coins: 8, murka: 8 },
  /**
   * Bos tiap 5 level. Tampolan biasa mengurangi 1 nyawa, 2 kalau dia lagi ngoceh (lengah).
   * Kekuatan besar mengurangi lebih banyak, tapi tidak pernah langsung menang.
   */
  boss: {
    every: 5, seconds: 50, enterAt: 46, hpUp: 14, weak: 2, emak: 9, ulti: 12, murka: 2, cooldown: 0.26,
    points: 40, down: 2500, coins: 40, calm: 25, escaped: 35, drip: 0.45, speed: 120,
    /** Sekali panggil, jeda antar anak buah yang datang (detik). */
    summonGap: 0.35,
  },
  /** Bonus koin tiap bintang dari misi. */
  star: { coins: 3 },
  murka: { seconds: 6, score: 2, splash: 3, cooldown: 0.25 },
  /** Jeda sandal (detik). Asal tampol jadi rugi waktu. */
  cooldown: { hit: 0.12, miss: 0.35 },
  convoy: { atSecondsLeft: 18, crossSeconds: 14 },
  /** Rombongan moge: lama melintas, dan kapan munculnya (bagian dari sisa waktu level). */
  gang: { crossSeconds: 8, atTimeLeft: 0.85 },
  traffic: {
    /** Paling banyak segini yang jalan pelan, biar jalannya tidak buntu. */
    maxSlow: 3,
    /** Pelanggar pilihan di level bertema muncul sekian kali lebih sering. */
    focus: 4,
    /** Lama badan mobil berputar saat putar balik (detik). */
    swingSeconds: 0.7,
  },
  emakSeconds: 1.7,
  /** Lama kereta tertahan (detik). */
  trainHaltSeconds: 2.2,
  /** Anomali emas: jarang, ngebut, dan tidak dihukum kalau lolos. */
  gold: { chance: 0.35, speed: 1.5, points: 3 },
  coins: { hit: 1, combo: 2, boss: 10, gold: 25, convoy: 20, egg: 10, levelClear: 4 },
  /** Jarak pelanggar lain yang ikut kena sendal refleksi. */
  reach: 260,
  egg: {
    /** Peluang muncul di tiap level. */
    chance: 0.05,
    /** Selama masih ada kejadian yang belum pernah dilihat di map ini, peluangnya naik segini tiap level tanpa kejadian. */
    luck: 0.05, most: 0.5,
    /** Lama kerumunan bisa diklik, dengan hitung mundur di layar (sepanjang suara kerumunannya). */
    pingSeconds: 10,
    points: 500,
    /** Koin untuk kejadian yang baru pertama kali diikuti sampai habis. */
    firstCoins: 60,
    /** Cuma menonton sampai selesai tetap dapat sedikit. */
    watchPoints: 150,
    /** Bonus kalau memotong alasan pelanggar. */
    interruptPoints: 1500,
    /** Lama sandal disita kalau kena petugas. */
    confiscatedSeconds: 3,
  },
} as const;
