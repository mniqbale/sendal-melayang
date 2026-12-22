import { DEFAULT_LOOK, heroArt, itemIcon } from './art/hero';
import { EMAK } from './art/sprites';
import { lollipop, vegCart } from './decoys';
import { smoking, wrongWay } from './violations';

/** pics: gambar buatan kode. photos: nama gambar di assets/sprites, dipakai kalau ada. */
export interface Chapter { title: string; text: readonly string[]; pics?: readonly string[]; photos?: readonly string[] }

/** Cerita di balik game, tampil paling atas di halaman Petunjuk. */
export const STORY: Chapter = {
  title: 'Ini game tentang apa?',
  pics: [heroArt(DEFAULT_LOOK).slap], photos: ['heroSlap'],
  text: [
    'Pernah kena abu rokok dari motor depan? Kaget ada yang lawan arah? Nunggu angkot ngetem sambil jam masuk kerja terus jalan?',
    'Di jalan, kita cuma bisa istigfar, klakson pelan, lalu bawa kesalnya sampai rumah.',
    'Game ini tempat buat meluapkannya. Kamu jadi Pak Soleh, warga biasa yang sabarnya sudah habis, dan satu-satunya senjatanya sandal jepit.',
    'Yang disindir kelakuannya, bukan orangnya. Makanya pedagang, petugas, dan anak-anak nggak pernah jadi sasaran tampol.',
    'Di jalan beneran, sandalnya tetap di kaki, ya. Yang penting semua sampai rumah.',
  ],
};

export const CHAPTERS: readonly Chapter[] = [
  { title: 'Cara naik level', text: ['Tiap level punya waktu, angka merah di pojok kanan atas. Bertahan sampai angkanya habis dan kamu naik level.', 'Syaratnya cuma satu: meteran Kota Kacau jangan sampai penuh. Tampol pelanggar biar meterannya turun, dan jangan salah orang biar nggak naik.', 'Makin tinggi levelnya, makin ramai jalanannya dan makin aneh pelanggarnya.'] },
  { title: 'Misi dan bintang', text: ['Bertahan sampai waktunya habis dapat satu bintang. Dua bintang lagi dari misi di pojok kiri atas: satu dikejar (misalnya tampol sekian pelanggar), satu dijaga (misalnya jangan salah tampol).', 'Tiap misi yang berhasil juga dapat bonus koin. Bintang terbaikmu tersimpan, jadi level lama boleh diulang.'] },
  { title: 'Bos tiap 5 level', photos: ['bosKnalpot', 'bosParkir', 'bosHoreg', 'bosKlakson'], text: ['Di level 5, 10, 15, dan seterusnya ada bos di tengah jalan. Tampol berkali-kali sampai nyawanya habis, sebelum dia kabur.', 'Waktu dia ngoceh, dia lengah: tampolanmu dua kali lebih sakit. Mode Murka, emak-emak, dan kombo juga ampuh. Awas, dia suka memanggil anak buah.', 'Setelah melewati bos, permainan berikutnya boleh langsung mulai dari level sesudahnya.'] },
  { title: '1. Tampol pelanggarnya', pics: [smoking.sprites[0]!, wrongWay.sprites[0]!], photos: ['smoking', 'wrongWay'], text: ['Tap pelanggar sebelum dia keluar layar. Tampolan beruntun tanpa salah bikin poinnya berlipat, sampai 4 kali.'] },
  { title: '2. Jangan salah orang', pics: [lollipop.sprites[0]!, vegCart.sprites[0]!], photos: ['lollipop', 'vegCart', 'hitchhikeKids'], text: ['Permen lolipop bukan rokok, dan tukang sayur lagi cari nafkah. Lihat dulu, baru tampol.', 'Anak sekolah nggak ditampol. Tap untuk menegur, nanti emaknya yang jemput.'] },
  { title: '3. Jaga Kota Kacau', text: ['Meteran di atas naik kalau ada yang lolos, salah tampol, atau jalanan macet. Kalau penuh, permainan selesai.'] },
  { title: '4. Tiga kekuatan di bawah layar', pics: [EMAK], photos: ['emakBike', 'emakPanci', 'emakArisan'], text: ['Emosi Pak Soleh (meteran paling atas): naik tiap tampolan, lebih cepat kalau beruntun, turun kalau salah orang. Kalau 100%, Pak Soleh masuk MODE MURKA beberapa detik: poin x2, sandal tanpa jeda, dan tampolannya ikut kena pelanggar di dekatnya. Habis mengamuk dia capek, jadi di level yang sama emosinya makin lama penuhnya.', 'Ulti (tombol merah): bantuan emak-emak. Terisi 1 tiap pelanggar yang ditampol. Kalau penuh, tekan, emak-emak menyapu semua pelanggar. Cuma mereka yang mempan lawan konvoi tot-tot-wiu-wiu. Emak yang datang ikut pilihanmu di lapak (bawa panci atau satu RT). Tiap dipanggil lagi di level yang sama, isinya butuh lebih banyak, jadi simpan buat saat genting.', 'Kombo (tombol ungu): kekuatan Pak Soleh dari setelan rahasia. Tombolnya pucat sampai kamu memakai setelan rahasia dan meterannya penuh. Lihat bab 7.'] },
  { title: '5. Kejar yang emas', text: ['Anomali emas jarang muncul dan cepat kabur. Kalau kena, Emosi langsung penuh (Mode Murka!), ulti terisi 4, dan koinnya banyak.'] },
  { title: 'Cari koin', text: ['Koin didapat dari tampolan, bintang misi, konvoi, bos, anomali emas, dan kejadian viral.', 'Halaman Tugas memberi tiga tugas baru tiap hari, ditambah pencapaian dengan hadiah yang makin besar.'] },
  { title: 'Latihan dan warung', text: ['Latihan menguatkan Pak Soleh selamanya: Mode Murka lebih lama, ulti dan kombo lebih cepat penuh, tampolan ke bos lebih sakit.', 'Warung menjual bekal sekali pakai. Yang dibeli otomatis dibawa ke permainan berikutnya. Jamu pahit bisa menyelamatkan kota satu kali.'] },
  { title: '6. Belanja di lapak', photos: ['heroPortrait', 'icon_jepit', 'icon_blangkon', 'icon_batik', 'icon_emak'], pics: [itemIcon('sandal', DEFAULT_LOOK), itemIcon('kepala', { ...DEFAULT_LOOK, hat: 'blangkon' })], text: ['Koin dipakai buat beli dan menaikkan barang Pak Soleh. Tiap barang punya efek sendiri.'] },
  { title: '7. Cari kombo rahasia', text: ['Ada 5 setelan rahasia. Tiap setelan butuh 3 barang tertentu yang dipakai bareng.', 'Buka lapak, pilih Kombo, lalu baca petunjuknya. Di situ kelihatan berapa barang yang sudah cocok. Kalau ketiganya dipakai, kamu dapat bonus.', 'Setelan rahasia mengaktifkan tombol Kombo (ungu): kekuatan Pak Soleh sendiri, beda tiap setelan. Isinya dari tampolan beruntun, mulai tampolan kedua tanpa putus. Salah tampol mengurangi isinya.', 'Pakai Kombo dan Ulti berdekatan (kurang dari 5 detik) buat KEMARAHAN EKSTRA: bonus poin, koin, dan Mode Murka lebih lama.'] },
  { title: 'Kejadian langka', photos: ['crowdPhone', 'crashBikes'], text: ['Kalau ada kerumunan di pinggir jalan, cepat tap. Kamu bisa menonton debatnya, atau ikut nimpuk.', 'Ada 9 kejadian, dan masing-masing membuka satu karakter langka. Syaratnya, ikuti ceritanya sampai habis (jangan dilewati). Sebelum itu, karakternya nggak akan pernah lewat.'] },
];
