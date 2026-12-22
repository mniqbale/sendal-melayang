/**
 * Obrolan warga yang nongkrong di pinggir jalan: iseng, sok tahu, dan selalu nyambung ke yang lagi viral.
 * Satu obrolan berisi satu sampai tiga kalimat yang dibalas bergantian. Beritanya karangan semua:
 * jangan memakai nama orang, merek, atau kejadian nyata.
 * Paling panjang GOSSIP_MAX huruf per kalimat.
 */
export const GOSSIP_MAX = 46;
export type Talk = readonly string[];
export type Gang = 'ibu' | 'bapak' | 'remaja' | 'ojek' | 'relIbu' | 'relAnak' | 'relBapak' | 'relAsongan';

/** Yang nongkrong di semua lokasi, dan yang cuma ada di pinggir rel. */
export const GANGS: readonly Gang[] = ['ibu', 'bapak', 'remaja', 'ojek'];
export const RAIL_GANGS: readonly Gang[] = ['relIbu', 'relAnak', 'relBapak', 'relAsongan'];

/** Obrolan sehari-hari tiap kelompok. */
export const GOSSIP: Readonly<Record<Gang, readonly Talk[]>> = {
  ibu: [
    ['Bu, udah lihat video yang viral itu?', 'Yang mana? Grup saya ada 47, Bu.'],
    ['Katanya sih settingan, Bu.', 'Kata siapa?', 'Kata kolom komentar.'],
    ['Eh, jangan bilang siapa-siapa, ya...', 'Tenang, saya cuma cerita ke grup RT.'],
    ['Anak Bu RT masuk FYP, lho!', 'Joget apa?', 'Ketiduran pas upacara.'],
    ['Rebusan sendal katanya obat asam urat.', 'Sumbernya?', 'Diteruskan berkali-kali.'],
    ['Cabai naik lagi, Bu.', 'Yang turun cuma sinyal.'],
    ['Itu yang viral tetangga sepupu saya.', 'Kemarin katanya sepupu tetangga?'],
    ['Saya nggak suka gosip, ya, Bu.', 'Sama. Terus, terus?'],
  ],
  bapak: [
    ['Menurut analisis saya, ini pengalihan isu.', 'Isu apa, Pak?', 'Nah, itu yang dialihkan.'],
    ['Harusnya saya yang jadi menteri.', 'Bayar kopi dulu, Pak Menteri.'],
    ['Zaman saya dulu, viral itu penyakit.', 'Sekarang juga, Pak.'],
    ['Saya sudah komentar panjang di berita itu.', 'Beritanya dibaca?', 'Judulnya saja cukup.'],
    ['Skak!', 'Pak, itu tutup botol.'],
    ['Ini jalan baru diaspal sudah bolong.', 'Itu bukan bolong, itu proyek berikutnya.'],
    ['Kata video tadi, minggu depan kiamat.', 'Cicilan tetap jalan, Pak?'],
    ['Pokoknya share dulu, benar salah belakangan.', 'Pantas grup ronda sepi.'],
  ],
  remaja: [
    ['Bestie, ini udah 3 juta views!', 'Isinya apa?', 'Orang nunggu lampu merah.'],
    ['Komennya lebih lucu dari videonya, sumpah.', 'Aku ke situ emang buat baca komen.'],
    ['Viral dulu, klarifikasi kemudian.', 'Minta maafnya pakai meterai, dong.'],
    ['Part dua mana? PART DUA!', 'Follow dulu katanya.'],
    ['Aku mau bikin konten bangun pagi.', 'Bangunnya jam berapa?', 'Jam sebelas.'],
    ['Eh, kita masuk frame nggak, sih?', 'Masuk. Yang di belakang, buram.'],
    ['Katanya wifi warung sebelah kencang.', 'Passwordnya "beli dulu".'],
    ['Aku di-tag, tapi fotonya jelek.', 'Hapus. HAPUS SEKARANG.'],
  ],
  ojek: [
    ['Lihat, nih. Ada yang pesan ojek buat kucing.', 'Bintang berapa?', 'Lima. Kucingnya sopan.'],
    ['Titiknya di sini, orangnya di sana.', 'Hatinya di mana?', 'Di mantannya.'],
    ['Video orderan fiktif itu viral lagi.', 'Yang pesan seblak ke kuburan?', 'Dibayar, Bang. Tunai.'],
    ['Hari ini baru dapat dua.', 'Orderan?', 'Gorengan.'],
    ['Katanya nanti ojek bisa terbang.', 'Helmnya dua lapis, dong.'],
    ['Pelanggan bilang "sesuai aplikasi, ya".', 'Terus?', 'Aplikasinya nyuruh masuk sungai.'],
  ],
  relIbu: [
    ['Aaa... keretanya mau lewat, aaa...', 'Nah, ditelan. Pintar.'],
    ['Nggak mau makan kalau nggak ada kereta.', 'Sehari tiga kali, ikut jadwal.'],
    ['Video anak saya nonton kereta viral, lho.', 'Yang nonton bapaknya semua.'],
  ],
  relAnak: [
    ['Om masinis! Telolet dong, Om!', 'Itu bus, Jo.'],
    ['Aku hitung gerbongnya!', 'Satu, dua, lima, sepuluh!'],
    ['Kalau besar aku mau jadi palang kereta!', 'Kok palang?', 'Semua orang nurut.'],
  ],
  relBapak: [
    ['Rumah saya bebas alarm.', 'Jam empat, kereta pertama.'],
    ['Getar sedikit, kopi teraduk sendiri.', 'Praktis.'],
    ['Kemarin viral, ada yang parkir di rel.', 'Katanya cuma sebentar.', 'Keretanya juga sebentar.'],
  ],
  relAsongan: [
    ['Tahu, tahu! Mumpung palang turun!'],
    ['Cang-cimen, cang-cimen, yang haus yang haus!'],
    ['Palang turun, rezeki naik!'],
    ['Minum, Bang? Daripada nerobos!'],
  ],
};

/** Obrolan yang nyambung ke kejadian yang baru saja atau pernah ditonton pemain (id kejadian viral). */
export const EVENT_GOSSIP: Readonly<Record<string, readonly Talk[]>> = {
  'cekcok-matic': [
    ['Udah nonton ibu-ibu yang ribut tadi?', 'Yang disuruh naik anjing itu?', 'Sekarang harga anjing naik, Bu.'],
    ['Sein kiri belok kanan, siapa yang salah?', 'Yang salah yang di belakangnya.'],
  ],
  'debat-bubur': [
    ['Jadi bubur itu diaduk apa enggak?', 'Jangan mulai. Keluarga saya pecah soal itu.'],
    ['Tukang buburnya sekarang jual soto.', 'Trauma, Pak.'],
  ],
  'rapat-daring': [
    ['Itu lho, yang rapat sambil naik motor.', 'Bosnya di belakang, kan?', 'Itu film horor, Bu.'],
    ['Aku kalau rapat kameranya rusak terus.', 'Rusaknya jam sembilan sampai lima.'],
  ],
  'sendal-ketuker': [
    ['Bapak yang sendalnya ketuker viral.', 'Ketemu?', 'Kiri semua.'],
    ['Habis Jumatan sekarang saya foto sendal dulu.', 'Buat bukti di pengadilan.'],
  ],
  'odong-odong': [
    ['Om yang naik odong-odong itu suami siapa?', 'Ssst. Orangnya di sebelah.'],
    ['Odong-odongnya sekarang ada batas umur.', 'Batas jiwa, Pak.'],
  ],
  'paket-cod': [
    ['Suaminya ketahuan beli burung lagi.', 'Paketnya ditulis "alat dapur".', 'Suami saya juga, Bu. Dapur mana?'],
    ['Kurir sekarang harus belajar psikologi.', 'Dan ilmu bela diri.'],
  ],
  'konten-dadakan': [
    ['Yang bikin konten di tengah jalan itu, lho.', 'Subscribernya nambah?', 'Yang nambah benjolnya.'],
  ],
  'sidang-palang': [
    ['Yang nerobos palang tadi alasannya apa?', 'Katanya rumahnya di seberang.', 'Kita semua juga, Pak.'],
  ],
  'angkat-ban': [
    ['Motornya diangkat gara-gara di trotoar.', 'Akhirnya motornya naik pangkat.'],
  ],
};

/** Yang lagi terjadi di jalan. Diambil lebih dulu daripada obrolan biasa. */
export type Moment = 'tampol' | 'salah' | 'murka' | 'ulti' | 'kombo' | 'bos' | 'konvoi' | 'kereta' | 'mogok' | 'hujan' | 'malam' | 'kacau' | 'lolos';
export const MOMENTS: Readonly<Record<Moment, readonly Talk[]>> = {
  tampol: [
    ['Kerekam! Kerekam!', 'Malah kerekam jempolku.'],
    ['Caption-nya apa, nih?', '"Plak." Titik.'],
    ['Itu bapak yang viral, bukan?', 'Bukan. Eh, iya!'],
    ['Pelan-pelan, Pak! Kameranya belum siap!'],
    ['Bunyinya enak. Jadikan nada dering.'],
  ],
  salah: [
    ['Wah, ini bakal ramai di kolom komentar.', 'Saya duluan yang komentar.'],
    ['Pak Soleh salah orang!', 'Siap-siap video klarifikasi.'],
    ['Netizen nggak akan lupa, Pak.'],
  ],
  murka: [['Mukanya merah, tuh.', 'Mundur, Bu. Bawa cabainya.'], ['Kopinya jangan ditambah, Pak!']],
  ulti: [['Emak-emak datang!', 'Saya pura-pura nyapu, ah.'], ['Kalau itu yang turun, polisi juga minggir.']],
  kombo: [['Itu jurus apa?', 'Nggak tahu, rekam aja dulu!'], ['Editannya halus, ya.', 'Bu, ini langsung.']],
  bos: [['Itu yang sering masuk berita, kan?', 'Berita kehilangan. Hilang malunya.'], ['Wah, orang penting.', 'Penting buat dihindari.']],
  konvoi: [['Siapa, sih, yang lewat?', 'Yang bayar pajaknya kita.'], ['Wiu wiu terus. Yang sakit siapa?', 'Telinga saya.']],
  kereta: [['Kereta apa, tuh?', 'Kereta lewat.'], ['Dadah, keretaaa!'], ['Tepat waktu, ya.', 'Telat dua puluh menit, Pak.']],
  mogok: [['Keretanya sampai ngerem!', 'Masuk berita nasional ini.'], ['Kan sudah dibilang jangan di rel!', 'Kapan bilangnya?', 'Tadi, dalam hati.']],
  hujan: [['Jemuran! JEMURAN!'], ['Kata prakiraan cuaca cerah, lho.', 'Cerah di kantornya.']],
  malam: [['Malam-malam masih rame aja.', 'Yang tidur cuma trotoarnya.'], ['Pulang, Bu. Nanti viral.']],
  kacau: [['Aduh, kacau amat jalanan.', 'Ini belum tanggal muda.'], ['Saya live dulu, ya!', 'Yang nonton siapa?', 'Mama.']],
  lolos: [['Yah, kabur dia!', 'Tenang, komentar netizen lebih cepat.']],
};
