/**
 * Celetukan di jalan sebelum ada yang ditampol. Kuncinya id pelanggar, bos, atau orang tertib.
 * Fungsinya dua: jalanannya terasa hidup, dan pemain dapat petunjuk siapa yang salah.
 * Paling panjang CHAT_MAX huruf, karena balonnya cuma lewat sebentar.
 */
export const CHAT_MAX = 34;

export const CHATTER: Readonly<Record<string, readonly string[]>> = {
  // ---------- pelanggar ----------
  smoking: ['Enaknya ngerokok sambil jalan...', 'Abunya biar angin yang urus.', 'Mendung-mendung, ngebul dulu.'],
  zebra: ['Maju dikit, biar duluan.', 'Garis putih-putih ini apa, sih?', 'Pejalan kakinya juga nggak ada.'],
  wrongWay: ['Motong dikit, hemat lima menit.', 'Kok semua ngadep sini, ya?', 'Yang salah arah mereka, kan?'],
  bigThree: ['Geser, masih muat satu lagi!', 'Helmnya gantian, ya.', 'Pegangan yang belakang!'],
  loudPipe: ['Gimana suaranya? Merdu, kan?', 'Biar satu RT tahu aku lewat.', 'Geber dulu, baru sopan.'],
  phone: ['Bentar, bales chat dulu...', 'Belok mana, ya? Kok muter?', 'Hahaha, videonya lucu!'],
  wheelie: ['Lihat, nggak pakai tangan... eh.', 'Ban depan cuma hiasan!', 'Rekam, rekam! Buruan!'],
  leftTurn: ['Kiri mah bebas, kan?', 'Merah itu buat yang lurus.', 'Nyelonong dikit, ah.'],
  students: ['PR-nya nyontek siapa, nih?', 'Cepetan, nanti ketahuan guru!', 'Bekalku kegencet!'],
  hitchhike: ['Om, nebeng sampai depan!', 'Ada bak kosong! Lari!', 'Nanti bilangnya naik angkot, ya.'],
  parkedAngkot: ['Masih muat! Masih muat!', 'Lima menit lagi jalan, janji.', 'Yang pangku-pangkuan bisa!'],
  wildAngkot: ['Pegangan, Bu! Kejar setoran!', 'Rem? Nanti aja di terminal.', 'Kiri, kiri... kelewatan!'],
  uTurn: ['Muter di sini aja, deh.', 'Seinnya nanti habis belok.', 'Sepi kok... kayaknya.'],
  gateRunner: ['Palangnya belum rapat, gas!', 'Keretanya masih jauh... kan?', 'Kepala nunduk, lewat!'],
  trackStopper: ['Adem juga berhenti di sini.', 'Kok ada suara ting-tong?', 'Bentar, mesinnya ngambek.'],
  footPush: ['Dorong terus, dikit lagi!', 'Kakiku mulai panas, nih.', 'Bensinmu habis lagi?!'],
  wildTow: ['Talinya kuat, bekas jemuran.', 'Pelan-pelan... eh, putus?', 'Yang belakang jangan ngerem!'],
  soundHoreg: ['Cek, cek! Naikin basnya!', 'Genteng siapa itu yang jatuh?', 'Kurang kenceng, tambah satu!'],
  illegalParking: ['Cuma sebentar, sebulan.', 'Kasih lampu hazard, beres.', 'Jalan segini lebar, masa protes?'],
  snackStop: ['Wah, ada cilok! Berhenti!', 'Bang, bungkus lima ribu!', 'Yang belakang sabar, laper!'],
  moge: ['Jaga formasi, jaga gaya!', 'Kaca spion itu buat ngaca.', 'Habis ini ngopi di mana?'],
  mogeBoss: ['Semua minggir, ini touring!', 'Tolong jaket saya difoto.', 'Klakson dulu biar segan.'],
  motorTrotoar: ['Trotoar mulus, jalan bolong.', 'Permisi, jalur cepat!', 'Awas kakinya, Bu!'],
  parkirTrotoar: ['Pas banget lebarnya!', 'Pejalan kaki bisa loncat, kok.', 'Titip bentar, ya, Trotoar.'],
  buangSampah: ['Lempar, pura-pura nggak lihat.', 'Kan ada yang nyapu.', 'Ini daun, kok. Daun plastik.'],
  coretTembok: ['Namaku harus abadi di sini.', 'Catnya sisa, sayang dibuang.', 'Miring dikit, biar nyeni.'],
  petasan: ['Sumbunya pendek amat, ya?', 'Tiga... dua... eh, kok padam?', 'Tutup kuping, tutup kuping!'],
  ojolNgetem: ['Orderan, orderan, ayo bunyi...', 'Di sini sinyalnya paling bagus.', 'Teduh, enak buat rebahan.'],
  // ---------- karakter langka ----------
  naikAnjing: ['Ayo, Bro, dua gang lagi!', 'Jangan ngejar kucing dulu!', 'Irit, satu biskuit per kilo.'],
  naikTroli: ['Guys, ini rem apa hiasan?!', 'Yang nonton cuma ibuku.', 'Lanjut ke lorong sabun!'],
  naikKeretaKardus: ['Tut tut! Napasku habis!', 'Jangan hujan, ya Tuhan.', 'Gerbong dua mana?!'],
  naikBan: ['Seimbang... seimbang... waaa!', 'Turunnya gimana, ini?!', 'Motorku nunggu di kantor.'],
  naikBubur: ['Kuah kuning, tolong ngebut!', 'Sambalnya di setir kiri.', 'Kerupuk jangan loncat!'],
  naikKursi: ['Halo? Suara saya masuk?', 'Slide berikutnya... aspal.', 'Kamera mati, kan? Mati, kan?!'],
  naikSendal: ['Yuhuu! Ombak aspal!', 'Yang punya pasti raksasa.', 'Kanan-kiri, kanan-kiri!'],
  naikOdong: ['Tik tik tik bunyi koinku!', 'Kencengan dikit, Bang!', 'Masih lucu, kan, aku?'],
  naikKardus: ['Estimasi sampai: entahlah.', 'Tolong jangan ditumpuk!', 'Resiku berapa, ya?'],
  // ---------- orang tertib ----------
  lollipop: ['Rasa stroberi, enak.', 'Ini permen, Pak, permen.', 'Gigiku ngilu, tapi nagih.'],
  passenger: ['Kiri depan belok, Yang.', 'Aku yang lihat peta, kamu nyetir.', 'Dua ratus meter lagi!'],
  cargo: ['Galon, galon! Awas berat!', 'Pelan-pelan, isinya penuh.', 'Lantai empat lagi, ya ampun.'],
  couple: ['Helmmu bunyi klik, belum?', 'Pelan aja, yang penting sampai.', 'Lampu merah, kita ngobrol.'],
  ambulance: ['Permisi, tolong kasih jalan!'],
  vegCart: ['Sayur, sayuuur!', 'Kangkung dua ribu, Bu!', 'Cabainya lagi mahal, Bu.'],
  tofuTruck: ['Tahu panas! Awas lidah!', 'Baru diangkat dari wajan!'],
  goodsTruck: ['Kulkas orang, pelan-pelan.', 'Kiri kosong? Oke, makasih.'],
  dawetCart: ['Es cendol, seger, seger!', 'Santannya baru, Neng.'],
  sateCart: ['Teee... sateee!', 'Kipas terus, biar mateng.'],
  coffeeBike: ['Kopi susu, gula aren!', 'Esnya mau banyak apa dikit?'],
  pullCart: ['Permisi, gerobak lewat...', 'Pelan asal sampai.'],
  sweeper: ['Baru disapu, udah ada lagi.', 'Bersih itu enak dilihat, ya.'],
  pushBike: ['Dorong dikit lagi, bengkel!', 'Kita di pinggir aja, aman.'],
  safeTow: ['Hazard nyala, tali kuat, jalan.', 'Pelan-pelan, yang penting aman.'],
};

/** Komentar orang di trotoar setelah ada yang ditampol. */
export const CHEERS: readonly string[] = [
  'Nah, gitu dong!', 'Akhirnya ada yang berani!', 'Rekam, rekam!', 'Sekali lagi, Pak!', 'Mantap, Pak Soleh!',
  'Wah, bunyinya nyaring!', 'Kapok, tuh!', 'Sendalnya merek apa, Pak?', 'Dari dulu, kek!', 'Panggil lagi yang lain!',
];
/** Komentar mereka kalau yang kena orang tertib. */
export const BOOS: readonly string[] = ['Lho, kok dia?!', 'Salah orang, Pak!', 'Kasihan, dia tertib!', 'Pak, kacamatanya mana?', 'Waduh, minta maaf, Pak!'];
