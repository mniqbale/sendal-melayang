/**
 * Gambar tokoh dari lembar Gemini/Flow (assets/sprites, hasil scripts/olah-sprite.py).
 * Gambar ini menggantikan gambar buatan kode dengan nama tekstur yang sama. Yang belum
 * punya gambar tetap memakai gambar buatan kode.
 */
const found = import.meta.glob('../../assets/sprites/*.webp', { query: '?url', import: 'default', eager: true }) as Record<string, string>;

export const PHOTOS: Readonly<Record<string, string>> = Object.fromEntries(
  Object.entries(found).map(([path, url]) => [path.slice(path.lastIndexOf('/') + 1, -'.webp'.length), url]),
);

/** Nama tekstur (tanpa nomor varian) → gambar penggantinya. Varian ke-n memakai gambar ke n % jumlah. */
export const PHOTO_FOR: Readonly<Record<string, readonly string[]>> = {
  // Pelanggar
  bigThree: ['bigThree'], loudPipe: ['loudPipe'], wheelie: ['wheelie'], smoking: ['smoking', 'smokeBonceng', 'smokePemuda', 'smokeOjol'], phone: ['phone'],
  wrongWay: ['wrongWay'], footPush: ['footPush'], students: ['students'], parkedAngkot: ['parkedAngkot'],
  wildAngkot: ['wildAngkot'], soundHoreg: ['soundHoreg'], wildTow: ['wildTow'],
  moge: ['moge1', 'moge2'], mogeBoss: ['mogeBoss'], uTurn: ['uTurn1', 'uTurn2'],
  hitchhike: ['hitchhike'], 'hitchhike:free': ['hitchhikeFree'], 'hitchhike:kids': ['hitchhikeKids'],
  // Orang tertib dan pedagang
  ambulance: ['ambulance'], lollipop: ['lollipop'], cargo: ['cargo'], couple: ['couple'], passenger: ['passenger'],
  pushBike: ['pushBike'], tofuTruck: ['tofuTruck'], goodsTruck: ['goodsTruck'], dawetCart: ['dawetCart'],
  sateCart: ['sateCart'], coffeeBike: ['coffeeBike'], pullCart: ['pullCart'], sweeper: ['sweeper'],
  vegCart: ['vegCart'], safeTow: ['safeTow'],
  // Pejalan kaki di trotoar
  ped0: ['ped0'], ped1: ['ped1'], ped2: ['ped2'], ped3: ['ped3'], ped4: ['ped4'], ped5: ['ped5'], ped6: ['ped6'],
  // Emak-emak yang dipanggil.
  emak: ['emakBike'],
  // Kendaraan biasa dan konvoi
  // Kendaraan biasa (juga dipakai anomali yang tidak punya gambar sendiri, mis. penerobos palang):
  // siapa saja bisa jadi pelanggar, jadi rupanya dibuat beragam.
  angkot: ['parkedAngkot', 'wildAngkot'], motor: ['motor', 'uTurnMotor', 'couple', 'passenger', 'cargo', 'smokePemuda', 'wrongWay'], mobil: ['sedan', 'sedanMerah', 'sedanBiru'], patwal: ['patwal'], pejabat: ['pejabat'],
  // Pak Soleh. Di jalan selalu pakai gambar ini; baju dari lapak cuma terlihat di halaman Lapak.
  'hero:idle': ['heroIdle'], 'hero:dash': ['heroDash'], 'hero:slap': ['heroSlap'], 'hero:spin': ['heroSpin'],
  'hero:oops': ['heroOops'], 'hero:whistle': ['heroWhistle'], 'cut:hero': ['heroCutin'],
  // Kerumunan kejadian viral, dan pemeran kejadian "Cekcok Emak Matic".
  'crowd:0': ['crowdPhone'], 'crowd:1': ['crowdKids'], 'crowd:2': ['crowdEs'], 'crowd:3': ['crowdSelfie'],
  // Semua pemeran kejadian viral tampak samping menghadap kanan; game membalik yang berdiri di kanan.
  'egg:cekcok-matic:pink': ['ibuPinkSide'], 'egg:cekcok-matic:ungu': ['ibuUnguSide'], 'egg:cekcok-matic:polisi': ['polisiSide'],
  'egg:cekcok-matic:motor': ['crashBikes'], 'crash:0': ['crashBikes'], 'crash:1': ['ibuPinkSide'], 'crash:2': ['ibuUnguSide'],
  'egg:konten-dadakan:kreator': ['eggKreator'], 'egg:konten-dadakan:petugas': ['eggPetugas'], 'egg:konten-dadakan:pemotor': ['eggPemotorUngu'],
  'egg:sidang-palang:penjaga': ['eggPenjaga'], 'egg:sidang-palang:ibu': ['eggIbuAntre'], 'egg:sidang-palang:penerobos': ['eggPenerobos'],
  'egg:angkat-ban:petugas': ['eggPetugas'], 'egg:angkat-ban:pedagang': ['eggPedagang'], 'egg:angkat-ban:pemotor': ['eggPemotorMerah'],
  // Emak dari lapak: bawa panci, dan rombongan satu RT.
  'emak:panci': ['emakPanci'], 'emak:arisan': ['emakArisan'], 'cut:emak-panci': ['cutEmakPanci'], 'cut:emak-arisan': ['cutEmakArisan'],
  // Kepulan asap saat anomali trotoar muncul.
  'fx:pof': ['pof'],
  'emosi:marah': ['emoUrat'], 'emosi:ngeles': ['emoKeringat'], 'emosi:kaget': ['emoKaget'],
  // Karakter langka dari kejadian viral, dan pemeran kejadiannya.
  naikTroli: ['anehTroli'], naikKeretaKardus: ['anehKereta'], naikBan: ['anehBan'], naikBubur: ['anehBubur'],
  naikKursi: ['anehKursi'], naikSendal: ['anehSendal'], naikOdong: ['anehOdong'], naikKardus: ['anehKardus'],
  'egg:debat-bubur:takaduk': ['eggTakAduk'], 'egg:debat-bubur:tukang': ['eggTukangBubur'], 'egg:debat-bubur:aduk': ['eggAduk'],
  'egg:rapat-daring:polisi': ['polisiSide'], 'egg:rapat-daring:bos': ['eggBos'], 'egg:rapat-daring:karyawan': ['eggKaryawan'],
  'egg:sendal-ketuker:bapak': ['eggBapakPeci'], 'egg:sendal-ketuker:marbot': ['eggMarbot'], 'egg:sendal-ketuker:pemuda': ['eggPemudaSendal'],
  'egg:odong-odong:abang': ['eggAbangOdong'], 'egg:odong-odong:ibu': ['eggIbuDaster'], 'egg:odong-odong:om': ['anehOdong'],
  'egg:paket-cod:kurir': ['eggKurir'], 'egg:paket-cod:ibu': ['eggIbuDaster'], 'egg:paket-cod:bapak': ['eggBapakCod'],
  // Bos tiap 5 level, dan potretnya.
  juraganKnalpot: ['bosKnalpot'], nyonyaParkir: ['bosParkir'], sultanHoreg: ['bosHoreg'], rajaKlakson: ['bosKlakson'],
  'cut:juraganKnalpot': ['cutBosKnalpot'], 'cut:nyonyaParkir': ['cutBosParkir'], 'cut:sultanHoreg': ['cutBosHoreg'], 'cut:rajaKlakson': ['cutBosKlakson'],
  // Properti trotoar (ukurannya ikut tinggi di peta).
  tree: ['propPohon'], cart: ['propGerobak'], crates: ['propPeti'], umbrellaRed: ['propPayung'], umbrellaBlue: ['propPayung'],
  hut: ['relPos'], rambuKA: ['relRambu'], jemuran: ['relJemuran'], kambing: ['relKambing'], penjagaPalang: ['eggPenjaga'],
  'kereta:loko': ['keretaLoko'], 'kereta:komuter': ['keretaKomuter'], 'kereta:lokoSisi': ['keretaGerbong'], 'kereta:komuterSisi': ['keretaKrl'],
  // Warga nongkrong: biasa dan heboh. Di pinggir rel ada penontonnya sendiri.
  'warga:ibu': ['wargaIbu'], 'warga:bapak': ['wargaBapak'], 'warga:remaja': ['wargaRemaja'], 'warga:ojek': ['wargaOjek'],
  'warga:ibu:heboh': ['wargaIbuHeboh'], 'warga:bapak:heboh': ['wargaBapakHeboh'], 'warga:remaja:heboh': ['wargaRemajaHeboh'], 'warga:ojek:heboh': ['wargaOjekHeboh'],
  'warga:relIbu': ['relIbu'], 'warga:relAnak': ['relAnak'], 'warga:relBapak': ['relBapak'], 'warga:relAsongan': ['relAsongan'],
  kelapa: ['propKelapa'], kucing: ['propKucing'], ayam: ['propAyam'], gapura: ['propGapura'],
  // Gambar dari Codex (Picture Assets/v10).
  'cut:rage': ['cutMurka'],
  'cut:hero-teriak': ['cutTeriak'],
  'cut:hero-dingin': ['cutDingin'],
  'cut:hero-haru': ['cutHaru'],
  'cut:emak0': ['cutEmak0'],
  'cut:emak1': ['cutEmak1'],
  'cut:emak2': ['cutEmak2'],
  'cut:emak3': ['cutEmak3'],
  'hero:rage-idle': ['heroRageIdle'],
  'hero:rage-dash': ['heroRageDash'],
  'hero:rage-slap': ['heroRageSlap'],
  'emak:murka': ['emakMurka'],
  'ulti:gajah-tidur': ['ultiGajahTidur'],
  'ulti:gajah': ['ultiGajah'],
  'ulti:soang': ['ultiSoang'],
  'ulti:soang-galak': ['ultiSoangGalak'],
  'ulti:bapak0': ['ultiBapak0'],
  'ulti:bapak1': ['ultiBapak1'],
  'ulti:bapak2': ['ultiBapak2'],
  'ulti:kentongan': ['ultiKentongan'],
  'ulti:baliho': ['ultiBaliho'],
  'ulti:tangan': ['ultiTangan'],
  tiangListrik: ['poleListrik'],
  buangSampah: ['spotSampah'],
  coretTembok: ['spotCoret'],
  petasan: ['spotPetasan'],
  ojolNgetem: ['spotOjol'],
  // dogEmak dan dogKids tidak dipakai: penunggang atau anjingnya menghadap ke belakang.
  naikAnjing: ['dogOjol', 'dogIbu', 'dogKantor', 'dogKids2', 'dogBapak', 'dogKurir'],
  /*
   * Rupa anomali dibuat acak: siapa saja bisa parkir liar, berhenti mendadak, atau putar balik.
   * Nama "<id>.<jenis>" dipakai kalau anomali itu muncul sebagai jenis kendaraan lain.
   * Pedagang dan pekerja tidak pernah masuk daftar pelanggar.
   */
  illegalParking: ['illegalParking', 'sedan', 'sedanMerah', 'sedanBiru'],
  'illegalParking.angkot': ['parkedAngkot'], 'illegalParking.bak': ['pickup'], 'illegalParking.motor': ['wrongWay', 'motor'],
  snackStop: ['motor', 'wrongWay', 'couple', 'passenger'],
  'snackStop.mobil': ['sedan', 'sedanMerah', 'sedanBiru'], 'snackStop.angkot': ['parkedAngkot'],
  // Kartu Buku Anomali untuk pelanggar yang memakai kendaraan biasa.
  leftTurn: ['motor', 'couple', 'sedanMerah'], gateRunner: ['wrongWay', 'motor', 'bigThree'], trackStopper: ['sedan', 'parkedAngkot', 'motor'],
  zebra: ['motor', 'phone', 'sedanBiru'],
  // Anomali di luar jalan raya.
  motorTrotoar: ['motor', 'wrongWay', 'uTurnMotor', 'smokePemuda'],
  parkirTrotoar: ['sedan', 'sedanMerah', 'sedanBiru'], 'parkirTrotoar.bak': ['pickup'], 'parkirTrotoar.angkot': ['parkedAngkot'],
  'uTurn.angkot': ['parkedAngkot'], 'uTurn.bak': ['pickup'], 'uTurn.motor': ['uTurnMotor', 'motor', 'wrongWay', 'couple'],
};

/**
 * Tinggi asli tiap gambar dalam meter (dari aspal sampai titik tertinggi gambar).
 * Semua tokoh digambar dengan skala yang sama, jadi motor, mobil, dan orang sebanding.
 */
/** Pak Soleh sedikit lebih besar (sekitar 15%): dia tokoh utama dan berdiri paling dekat kamera. */
const METERS: Readonly<Record<string, number>> = {
  bigThree: 1.75, loudPipe: 1.7, wheelie: 2.0, smoking: 1.75, phone: 1.7, wrongWay: 1.7, footPush: 1.7, students: 1.7,
  parkedAngkot: 1.95, wildAngkot: 1.95, illegalParking: 1.5, soundHoreg: 3.2, wildTow: 2.6, moge1: 1.65, moge2: 1.65,
  mogeBoss: 1.7, uTurn1: 2.0, uTurn2: 2.0, hitchhike: 1.9, hitchhikeFree: 1.9, hitchhikeKids: 1.25, pickup: 1.9,
  ambulance: 2.3, lollipop: 1.75, cargo: 1.8, couple: 1.75, passenger: 1.75, pushBike: 1.7, tofuTruck: 2.6, goodsTruck: 2.4,
  dawetCart: 1.8, sateCart: 1.9, coffeeBike: 1.9, pullCart: 1.8, sweeper: 1.7, vegCart: 1.9, safeTow: 2.6,
  ped0: 1.7, ped1: 1.6, ped2: 1.68, ped3: 1.6, ped4: 1.7, ped5: 1.68, ped6: 1.6,
  emakBike: 1.7, emakStand: 1.75, motor: 1.7, sedan: 1.5, sedanMerah: 1.5, sedanBiru: 1.5, patwal: 1.75, pejabat: 1.6,
  heroIdle: 2.0, heroDash: 1.95, heroSlap: 1.85, heroSpin: 1.85, heroOops: 2.0, heroWhistle: 1.95,
  crowdPhone: 2.0, crowdKids: 1.65, crowdEs: 1.75, crowdSelfie: 1.9,
  dogOjol: 1.6, dogEmak: 1.75, dogKantor: 1.6, dogKids: 1.5, crashBikes: 1.3, heroRageIdle: 2.1, heroRageDash: 2.0, heroRageSlap: 1.95, heroRapi: 2.0, heroCaleg: 2.0, heroRonda: 2.0, heroSultan: 2.0, heroPijat: 2.0, emakMurka: 1.8, spotSampah: 1.65, spotCoret: 1.6, spotPetasan: 1.3, spotOjol: 1.7, smokeBonceng: 1.75, smokePemuda: 1.7, smokeOjol: 1.7, uTurnMotor: 1.7, ibuPink: 1.65, ibuUngu: 1.75, polisi: 1.75,
  eggKreator: 1.7, eggPetugas: 1.75, eggPemotorUngu: 1.75, eggPenjaga: 1.75, eggIbuAntre: 1.6, eggPenerobos: 1.75, eggPedagang: 1.7,
  eggPemotorMerah: 1.75, ibuPinkSide: 1.6, ibuUnguSide: 1.65, dogIbu: 1.45, polisiSide: 1.75, emakPanci: 1.8, emakArisan: 1.8, dogKids2: 1.35, dogBapak: 1.55, dogKurir: 1.4,
  anehTroli: 1.6, anehKereta: 1.55, anehBan: 2.0, anehBubur: 1.55, anehKursi: 1.35, anehSendal: 1.62, anehOdong: 1.45, anehKardus: 1.25, eggAduk: 1.75, eggTakAduk: 1.72, eggTukangBubur: 1.7, eggKaryawan: 1.75, eggBos: 1.78, eggBapakPeci: 1.72, eggPemudaSendal: 1.7, eggMarbot: 1.65, eggAbangOdong: 1.72, eggIbuDaster: 1.65, eggKurir: 1.75, eggBapakCod: 1.7,
  wargaIbu: 1.36, wargaBapak: 1.06, wargaRemaja: 1.06, wargaOjek: 1.12, wargaIbuHeboh: 1.4, wargaBapakHeboh: 1.17, wargaRemajaHeboh: 1.11, wargaOjekHeboh: 1.2,
  relIbu: 1.38, relAnak: 0.76, relBapak: 0.98, relAsongan: 1.42,
  bosKnalpot: 2.2, bosParkir: 2.05, bosHoreg: 2.75, bosKlakson: 2.45,
};
/** Satuan dunia per meter (dikali skala layar). Kira-kira setinggi mobil di jalan. */
export const METER = 0.62;
/** Pengali ukuran yang dipakai saat tekstur itu ditaruh di dunia (lihat pemanggil stage.sprite). */
function drawnAt(key: string): number {
  if (key.startsWith('hero:')) return 0.004;
  if (/^ped\d/.test(key)) return 0.0055;
  if (key === 'emak') return 0.0052;
  return 0.005;
}
/** Tinggi gambar dalam meter, kalau gambarnya punya ukuran asli. */
export function metersOf(name: string): number | undefined {
  return METERS[name];
}
/** Nama gambar untuk tekstur ini (tanpa alamatnya). */
export function photoName(key: string): string | null {
  const exact = PHOTO_FOR[key];
  if (exact?.length) return exact[0]!;
  const m = /^(.+):(\d+)$/.exec(key);
  const list = m ? PHOTO_FOR[m[1]!] : undefined;
  return m && list?.length ? list[Number(m[2]) % list.length]! : null;
}

/**
 * Aturan arah: SEMUA gambar menghadap kanan (termasuk emak-emak). Yang aslinya menghadap
 * kiri sudah dibalik waktu dipotong (scripts/olah-sprite.py, FACE_LEFT). Game cuma
 * membalik gambar kalau tokohnya bergerak atau menghadap ke kiri.
 */
const MIRROR = new Set<string>();
/** Gambar emak sesuai emak yang dipakai di lapak. */
export const EMAK_PHOTO: Readonly<Record<string, string>> = { motor: 'emakBike', panci: 'emakPanci', arisan: 'emakArisan' };

/** Gambar untuk kartu (menu, kartu level, Buku Anomali), kalau ada. */
export function cardPhoto(id: string, sampleCar = false): string | undefined {
  const name = PHOTO_FOR[id]?.[0] ?? (sampleCar ? 'sedan' : undefined);
  return name ? PHOTOS[name] : undefined;
}

/** Gambar disimpan dua kali lebih tajam dari ukurannya di game. */
export const SHARP = 2;
/** Tinggi gambar boleh melebihi kotak lamanya sebanyak ini (kepala pengendara, asap). */
const TALLER = 1.4;

const sharp = new Set<string>();
/** Berapa kali lebih tajam tekstur ini disimpan (1 untuk gambar buatan kode). */
export function sharpness(key: string): number {
  return sharp.has(key.replace(/^emas:/, '')) ? SHARP : 1;
}

/** Gambar pengganti untuk tekstur ini, kalau ada. */
export function photoFor(key: string): string | null {
  // Bagian adegan (mis. hitchhike:kids) dan tekstur tanpa nomor (ped0) dicari apa adanya.
  const name = photoName(key);
  return name ? PHOTOS[name] ?? null : null;
}

/**
 * Menggambar foto di kanvas, kaki di bawah tengah. Kalau tinggi aslinya diketahui, ukurannya
 * mengikuti tinggi itu, jadi semua tokoh sebanding. Kalau tidak, muat di kotak gambar lamanya.
 * headroom: ruang kosong tambahan di atasnya (untuk topi), sebagai bagian dari tinggi gambar.
 */
export async function paintPhoto(key: string, url: string, w0: number, h0: number, headroom = 0): Promise<HTMLCanvasElement> {
  const img = await load(url);
  const meters = METERS[photoName(key) ?? ''];
  const k = meters
    ? (meters * METER * SHARP) / drawnAt(key) / img.naturalHeight
    : Math.min((w0 * SHARP) / img.naturalWidth, (h0 * SHARP * TALLER) / img.naturalHeight);
  const c = document.createElement('canvas');
  c.width = Math.max(2, Math.round(meters ? img.naturalWidth * k : w0 * SHARP));
  c.height = Math.round(img.naturalHeight * k * (1 + headroom));
  drawInto(c, img, MIRROR.has(key));
  sharp.add(key);
  return c;
}

/** Ganti isi kanvas tekstur dengan foto lain (dipakai saat ganti baju), kaki tetap di bawah tengah. */
export async function repaintPhoto(canvas: HTMLCanvasElement, key: string, url: string): Promise<void> {
  const img = await load(url);
  canvas.getContext('2d')!.clearRect(0, 0, canvas.width, canvas.height);
  drawInto(canvas, img, MIRROR.has(key));
}

/** Seperti repaintPhoto, tapi dari gambar yang sudah jadi (mis. Pak Soleh yang sudah ganti baju). */
export function repaintWith(canvas: HTMLCanvasElement, key: string, img: HTMLCanvasElement): void {
  canvas.getContext('2d')!.clearRect(0, 0, canvas.width, canvas.height);
  drawInto(canvas, img, MIRROR.has(key));
}

async function load(url: string): Promise<HTMLImageElement> {
  const img = new Image();
  img.src = url;
  await img.decode();
  return img;
}
function drawInto(c: HTMLCanvasElement, img: HTMLImageElement | HTMLCanvasElement, mirror: boolean): void {
  const iw = img instanceof HTMLImageElement ? img.naturalWidth : img.width;
  const ih = img instanceof HTMLImageElement ? img.naturalHeight : img.height;
  const k = Math.min(c.width / iw, c.height / ih);
  const w = iw * k;
  const h = ih * k;
  const g = c.getContext('2d')!;
  g.save();
  if (mirror) {
    g.translate(c.width, 0);
    g.scale(-1, 1);
  }
  g.drawImage(img, (c.width - w) / 2, c.height - h, w, h);
  g.restore();
}

/** Tampak depan bangunan dari gambar: nama muka (src/maps/shared/scenery.ts) → nama gambar. */
const FACE_PHOTO: Readonly<Record<string, string>> = {
  indoApril: 'faceIndoApril', pecelLele: 'facePecelLele', sepatu: 'faceSepatu', gangMasjid: 'faceGangMasjid',
  parkir: 'faceParkir', ruko: 'faceRuko', kelontong: 'faceKelontong',
  petak: 'faceRelPetak', warungRel: 'faceRelWarung', kontrakan: 'faceRelKontrakan', tembokRel: 'faceRelTembok',
  houseA: 'faceRumah', houseB: 'faceWarkop', houseC: 'facePosRonda', bengkel: 'faceBengkel', warkop: 'faceWarkop',
  towerA: 'faceKantor', towerB: 'faceApartemen', towerC: 'faceHotel', rukoKuning: 'faceRukoKuning',
};
const facades = new Map<string, HTMLImageElement>();
/** Muat gambar tampak depan yang dipilih, sebelum jalanannya digambar. */
export async function loadFacades(wanted: (face: string) => boolean): Promise<void> {
  await Promise.all(Object.entries(FACE_PHOTO).filter(([face]) => wanted(face)).map(async ([face, name]) => {
    const url = PHOTOS[name];
    if (!url) return;
    try {
      facades.set(face, await load(url));
    } catch {
      // Gagal dimuat: tetap pakai gambar buatan kode.
    }
  }));
}
/** Gambar tampak depan untuk muka bangunan ini, kalau sudah dimuat. */
export function facadeOf(face: string): HTMLImageElement | undefined {
  return facades.get(face);
}
/** Toko ini punya gambar tampak depan (yang sudah lengkap dengan kanopinya). */
export function hasFacade(face: string): boolean {
  const name = (FACE_PHOTO as Record<string, string>)[face];
  return !!name && !!PHOTOS[name];
}
