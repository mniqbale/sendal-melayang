/** Kalimat umum di jalan. Kutipan tiap pelanggar dan pengecoh ada di file masing-masing. */
export const LINES = {
  innocent: ['Salah saya apa?!', 'Saya tertib, Bang!', 'Lho kok saya?', 'Saya cuma lewat!', 'Pak, saya bayar pajak!', 'Aduh, salah orang!'],
  convoy: ['TOING!', 'Kebal!', 'Tau siapa saya?!', 'Minggir! Buru-buru!'],
  /** Ketua rombongan moge masih dijaga. */
  guarded: ['Anak buah dulu, dong!', 'Saya dikawal!'],
  /** Jawaban orang selama sound horeg lewat. */
  deaf: ['Hah? Apa?!', 'Nggak kedengeran!', 'Ngomong apa, Bang?!'],
  /** Balasan Pak Soleh sesudah menampol (kadang-kadang), biar obrolannya dua arah. */
  retort: [
    'Aturan bukan hiasan!', 'Nggak ada tapi-tapian!', 'Pulang, belajar lagi!', 'Itu jalan, bukan sirkuit!',
    'Mau alasan apa lagi?!', 'Sandal ini saksinya!', 'Tertib dikit kenapa!', 'Ingat anak istri!',
    'Sekali lagi, dua kali!', 'Saya hafal mukamu!', 'Malu sama kucing!', 'Besok jangan diulang!',
    'Helm itu dipakai, bukan dipeluk!', 'Ini kota, bukan hutan!', 'Lampu merah itu berhenti!', 'Sabar itu ada batasnya!',
  ],
  needEmak: 'Butuh emak-emak!',
  escaped: 'Lolos!',
  leaving: 'Jalan juga akhirnya...',
  trainStuck: ['Waduh, keretanya!', 'Ngacir, ngacir!', 'Maaf, Pak Masinis!'],
  forgiven: 'Dimaafin, deh!',
  scared: ['Ampun, kumisnya!', 'Minggir, minggir!', 'Iya, iya, saya tertib!'],
  gold: 'KENA EMASNYA!',
  escort: 'Emak jemput!',
  /** Nama jurus tiap kelipatan 5 tampolan beruntun. */
  moves: ['TAMPAR ANGIN!', 'SANDAL KEMBAR!', 'TAPAK JEPIT!', 'SEPULUH PENJURU!', 'SANDAL PAMUNGKAS!'],
  emakCutIn: 'THE POWER OF EMAK-EMAK!',
  /** Judul potret dan tulisan tombol tiap jenis emak-emak dari lapak. */
  emakKinds: {
    sendiri: { cut: 'THE POWER OF EMAK-EMAK!', button: 'PANGGIL EMAK-EMAK!', banner: 'Sein kiri, belok kanan!' },
    panci: { cut: 'PANCI ARISAN MELAYANG!', button: 'PANGGIL EMAK BAWA PANCI!', banner: 'TONG! TONG! Pancinya hadiah arisan!' },
    arisan: { cut: 'SATU RT TURUN SEMUA!', button: 'PANGGIL EMAK SATU RT!', banner: 'Dipanggil satu, datang sekampung!' },
  },
  /** Bunyi panci tiap kali emak bawa panci menyapu pelanggar. */
  panci: ['TONG!', 'TENG!', 'DONG!', 'KLONTANG!'],
  extraCutIn: 'KEMARAHAN EKSTRA!',
  murkaCutIn: 'MODE MURKA!',
  convoyDown: 'KONVOI BUBAR!',
  bossDown: 'BOS TUMBANG!',
  /** Waktu bos ngoceh, tampolan dua kali lebih sakit. */
  bossWeak: 'LENGAH! x2',
  crowd: 'Ada ribut-ribut!',
  banner: {
    murka: 'Emosi 100%: MODE MURKA! Poin x2, sandal nggak pakai jeda!',
    jurusReady: 'Kombo siap! Pakai bareng ulti emak-emak buat Kemarahan Ekstra!',
    extra: 'KEMARAHAN EKSTRA! Bonus poin dan Mode Murka lebih lama!',
    jamu: 'Jamunya manjur! Kota selamat, sekali ini aja.',
    bossEscaped: 'Bosnya kabur! Kota makin kacau!',
    missionDone: 'Misi beres: ',
    missionFailed: 'Misi gagal: ',
    emak: 'Sein kiri, belok kanan!',
    convoyStart: 'Tot-tot-wiu-wiu! Konvoi lewat!',
    gang: 'Breeem! Rombongan moge lewat!',
    gold: 'Anomali EMAS! Cepat tampol!',
    goldGone: 'Yah, emasnya kabur!',
    convoyEscaped: 'Yah, konvoinya lolos. Kota makin kacau!',
    ambulance: 'Ambulans! Jangan ditampol!',
    gateClosing: 'Ting-tong! Palang turun!',
    trainHalted: 'Keretanya ngerem! Kota makin kacau!',
    confiscated: 'Sandalmu disita sebentar!',
  },
} as const;
