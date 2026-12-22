/** Halaman "Pembuat". Isi nama, link, dan nominal traktiran di sini. */
export const CREATOR = {
  name: 'Anak Soleh',
  handle: '@mniqbale',
  bio: 'Yang kesabarannya setipis tisu.',
  join: {
    title: 'Ikut ngembangin, yuk!',
    text: 'Punya opini, saran, atau masukan? Ketemu anomali yang belum ada di sini? Cerita aja. Yang bisa ngoding, gambar, atau nulis dialog kocak juga boleh banget gabung.',
    label: 'Kasih saran atau gabung di GitHub',
    /** Isi dengan https://github.com/mniqbale/sendal-melayang setelah repo-nya ada. Kosong = tombolnya disembunyikan. */
    url: '' as string,
  },
  treat: {
    title: 'Traktir pembuatnya',
    text: 'Game ini gratis. Kalau kamu ketawa minimal sekali, boleh banget pilih satu:',
    /**
     * Isi teks dari QRIS statis milik pembuat (hasil scan, diawali 000201).
     * Kosong = bagian traktir tidak tampil di versi rilis.
     */
    qris: '00020101021126570011ID.DANA.WWW011893600915303826248002090382624800303UMI51440014ID.CO.QRIS.WWW0215ID10266710748820303UMI5204561153033605802ID5917MNIQBALE, Pakaian6015Kota Jakarta Ba6105116406304C6F3' as string,
    /** Nama penerima yang ditampilkan di halaman ini. Isi QR-nya tidak diubah. */
    payee: 'MNIQBALE' as string,
    /** Penjelasan di bawah nama penerima, kalau namanya bisa bikin ragu. */
    note: 'Di aplikasi, namanya muncul dengan embel-embel "Pakaian". Itu bawaan pendaftaran QRIS-nya, dan memang benar punya pembuat game ini.' as string,
    /**
     * Logo QRIS dari gambar resmi penerbit, sebagai data URI. Jangan digambar ulang.
     * Kosong = cukup tulisan.
     */
    logo: 'data:image/webp;base64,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' as string,
    /** false: tampilkan QRIS aslinya, dan nominal diketik sendiri di aplikasi pembayaran. */
    fillAmount: true as boolean,
    /** Yang pertama terpilih dari awal. */
    menu: [
      { amount: 5_000, title: 'Kopi sachet', text: 'Satu sachet kira-kira jadi satu anomali baru.' },
      { amount: 10_000, title: 'Popok anak', text: 'Habisnya lebih cepat dari kesabaran di lampu merah.' },
      { amount: 20_000, title: 'Patungan pulsa listrik', text: 'Biar meterannya berhenti tit-tit-tit.' },
      { amount: 30_000, title: 'Patungan gas', text: 'Gas melon, bukan gas di jalan.' },
      { amount: 50_000, title: 'Bantuin beli pulsa listrik', text: 'Laptopnya nyala, game-nya lanjut.' },
      { amount: 100_000, title: 'Jagain server', text: 'Buat papan skor nanti. Servernya dijaga, bukan ditampol.' },
    ],
  },
  pay: {
    title: 'Cara bayarnya',
    download: 'Unduh QRIS',
    saved: 'Sudah diunduh. Lanjut ke langkah 2, ya.',
    failed: 'Belum bisa diunduh di sini. Screenshot saja QR-nya, ya.',
    phone: {
      title: 'Lagi buka di HP',
      steps: [
        'Pilih nominalnya, lalu tekan Unduh QRIS.',
        'Buka aplikasi bank atau e-wallet, lalu pilih Scan atau Bayar QRIS.',
        'Tekan ikon galeri, lalu pilih gambar QRIS yang tadi.',
        'Cek nama penerima dan nominalnya. Kalau sudah cocok, baru bayar.',
      ],
    },
    laptop: {
      title: 'Lagi buka di laptop',
      steps: [
        'Pilih nominalnya.',
        'Scan QR di layar pakai aplikasi bank atau e-wallet di HP.',
        'Cek nama penerima dan nominalnya. Kalau sudah cocok, baru bayar.',
      ],
    },
  },
  promise: 'Traktiran nggak ngasih koin atau barang di game. Semua pemain tetap sama rata.',
  thanks: 'Nggak traktir juga nggak apa-apa. Main dan cerita ke teman sudah membantu banget.',
} as const;
