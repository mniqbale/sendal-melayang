import type { Layout } from './layout';

export type Kind = 'motor' | 'mobil' | 'angkot' | 'patwal' | 'pejabat' | 'ambulans' | 'gerobak'
  | 'bak' | 'derek' | 'stut' | 'moge' | 'horeg' | 'sepeda' | 'bos';

/** Tempat di luar jalan raya. Lihat Violation.place. */
export type Place = 'trotoar' | 'depanToko';

/** Cara bergerak. Empat yang terakhir baru terjadi saat lampu merah atau palang turun. */
export type Behavior =
  | 'straight'
  | 'againstFlow'
  /** Nyelip di antara dua lajur dan tidak peduli lampu. */
  | 'laneSplit'
  /** Zig-zag di dua lajur. */
  | 'weave'
  /** Berhenti di tengah lajur. Yang di belakangnya ikut macet. */
  | 'block'
  /** Berhenti di lajur tengah, lalu muter ke arah sebaliknya begitu ada celah. */
  | 'uTurn'
  | 'stopOnZebra'
  | 'turnLeft'
  /** Menerobos garis berhenti. */
  | 'runRed'
  /** Berhenti di atas rel. */
  | 'stopOnTrack';

/** Bagaimana pelanggar dihukum di layar. */
export type Punishment =
  | 'foam' | 'launch' | 'turnBack'
  /** Ngacir tancap gas. */
  | 'scram'
  /** Tidak ditampol: ditegur pakai peluit, lalu digiring pulang emak-emak. */
  | 'escort';

interface Actor {
  id: string;
  name: string;
  /** Ciri yang bisa dilihat pemain dalam setengah detik. */
  hint: string;
  /** SVG, menghadap kanan. Kosongkan kalau memakai kendaraan biasa. */
  sprites: readonly string[];
  /** Gambar untuk kartu penjelasan, kalau tidak memakai sprites[0]. */
  card?: string;
  quips: readonly string[];
  /** Pengali kecepatan. */
  speed?: number;
  smoke?: 'rokok' | 'knalpot' | 'sate';
}

export interface Violation extends Actor {
  points: number;
  behavior: Behavior;
  /** Bobot kemunculan dibanding pelanggar lain. */
  weight: number;
  punishment: Punishment;
  /** Bawaannya motor. */
  kind?: Kind;
  /** Kadang muncul sebagai kendaraan lain, supaya rupanya tidak selalu sama. */
  kinds?: readonly Kind[];
  /** Baru bisa muncul setelah egg ini pernah ditonton. */
  unlockedBy?: string;
  /**
   * Anomali di luar jalan raya. trotoar: lewat di trotoar dekat Pak Soleh.
   * depanToko: berhenti di trotoar seberang, di depan toko, selama stopSeconds, lalu pergi.
   */
  place?: Place;
  /** Untuk "block": detik sebelum jalan lagi. Kosong berarti tidak pergi-pergi. */
  stopSeconds?: number;
  /** Kota Kacau naik segini tiap detik selama dia menghalangi jalan. */
  drip?: number;
  /** Kota Kacau naik segini kalau dia lolos. Bawaannya CONFIG.chaos.escaped. */
  escapeChaos?: number;
  /** Anggota rombongan. "boss" kebal selama anak buahnya masih ada. */
  gang?: 'member' | 'boss';
  /** Dentumannya bikin kota kacau selama terlihat, dan orang susah mendengar. */
  loud?: boolean;
  /** Anak-anak di jalan bersama kendaraan: gambar selagi jalan, setelah ditinggal, dan anak-anaknya. */
  scene?: { free: string; kids: string };
  /** Jalan dengan satu roda. */
  wheelie?: boolean;
  /** Bos: butuh banyak tampolan, mondar-mandir di tengah jalan, dan memanggil pelanggar lain. */
  boss?: BossTraits;
}

export interface BossTraits {
  /** Nyawa di pertemuan pertama. Bertambah tiap kali ketemu bos lagi (CONFIG.boss.hpUp). */
  hp: number;
  /** Detik di antara dua ocehan, dan lama ngocehnya. Selama ngoceh dia berhenti dan lengah. */
  every: number;
  talk: number;
  /** Jumlah pelanggar yang datang tiap dia memanggil anak buah. */
  summon: number;
  /** Kalimat waktu datang, memanggil anak buah, dan kabur. */
  arrive: string;
  call: string;
  flee: string;
  /** Judul berita koran kalau dia tumbang. */
  news: string;
}

/** Orang tertib yang sekilas mirip pelanggar. */
export interface Decoy extends Actor {
  kind: Kind;
  weight: number;
  /** Kota Kacau naik segini kalau ditampol. Bawaannya CONFIG.chaos.wrong. */
  chaos?: number;
  /** Lewat di tengah jalan dengan sirene, bukan di lajur. */
  siren?: boolean;
}

export type MissionKind =
  /** Dikejar sampai jumlahnya tercapai. */
  | 'slap' | 'kind' | 'combo' | 'murka' | 'emak' | 'convoy' | 'gang' | 'boss'
  /** Dijaga jangan sampai lewat batas; baru pasti di akhir level. */
  | 'wrong' | 'escaped' | 'calm';

export type Mood = 'pagi' | 'siang' | 'sore' | 'malam' | 'hujan';

export interface Mission {
  kind: MissionKind;
  need: number;
  /** Untuk "kind": id pelanggarnya. */
  of?: string;
  text: string;
}

export interface Level {
  number: number;
  title: string;
  /** Hal baru yang dijelaskan sebelum level mulai. */
  intro: readonly (Violation | Decoy)[];
  note?: string;
  seconds: number;
  /** Pengali kecepatan kendaraan. */
  speed: number;
  /** Jeda antar kendaraan, detik. */
  spawnEvery: number;
  violatorChance: number;
  decoyChance: number;
  violations: readonly Violation[];
  decoys: readonly Decoy[];
  /** Lewat sekali di tengah level. */
  siren?: Decoy;
  /** Rombongan motor yang lewat sekali di awal level. */
  gang?: { member: Violation; boss: Violation; count: number };
  /** Jumlah orang di trotoar. Cuma suasana, tidak bisa ditampol. */
  crowd: number;
  convoy: boolean;
  /** Level bos: bosnya, dan pertemuan ke berapa (mulai dari 1). */
  boss?: Violation;
  tier: number;
  /** Pelanggar yang lebih sering lewat di level ini (id), dipakai misi dan level bertema. */
  focus?: string;
  /** Waktu dan cuaca. Cuma suasana, tidak mengubah aturan. */
  mood: Mood;
  /** Tantangan level ini. Bertahan sampai waktunya habis selalu dapat bintang pertama. */
  missions: readonly Mission[];
}

/**
 * Batas-batas lokasi dalam satuan 3D (1 = 100 unit Layout).
 * x ke kanan, z makin besar makin dekat ke pemain. Lantai ada di y = 0.
 */
export interface Frame {
  left: number;
  right: number;
  /** Tepi jalan yang jauh dan yang dekat. */
  far: number;
  near: number;
  crossL: number;
  crossR: number;
}

export type Prop =
  /** z adalah sisi depannya. face digambar sekali lalu dipakai ulang lewat namanya. */
  | { kind: 'building'; x: number; z: number; w: number; h: number; d: number; color: number; face: string; y?: number }
  | { kind: 'tent'; x: number; z: number; w: number; face: string }
  | { kind: 'pole'; x: number; z: number; h: number }
  | { kind: 'cable'; x1: number; x2: number; z: number; y: number }
  | { kind: 'sprite'; x: number; z: number; h: number; svg: string; name: string; flip?: boolean }
  /** Gawang tiang listrik atas di sepanjang rel, dari x1 ke x2. */
  | { kind: 'gantry'; x1: number; x2: number; z: number; h: number }
  /** Kabel lurus ke belakang, di atas rel. */
  | { kind: 'wire'; x: number; z1: number; z2: number; y: number };

export interface LightTimes { green: number; yellow: number; red: number }

/** Kereta lewat tiap kali palang turun. Detik dihitung sejak palang tertutup. */
export interface TrainTimes { checkAt: number; arriveAt: number }

export interface GameMap {
  id: string;
  name: string;
  /** Kosongkan kalau lokasinya tidak punya lampu merah. */
  light?: LightTimes;
  /** Hanya untuk perlintasan rel; butuh light sebagai palangnya. */
  train?: TrainTimes;
  /** Ada pejalan kaki menyeberang saat lampu merah. */
  pedestrians?: boolean;
  /** Pendekar berdiri di tengah, atau di samping supaya tidak di atas rel. */
  heroAt?: 'side';
  /** Satu kalimat di layar pilih map. */
  blurb: string;
  /** Level ke-n, mulai dari 1 dan tidak ada ujungnya. */
  level: (n: number) => Level;
  /** Aspal, marka, dan trotoar dilihat dari atas, memakai koordinat Layout. wet: habis hujan, ada genangan. */
  paintGround: (c: CanvasRenderingContext2D, l: Layout, wet?: boolean) => void;
  /** Benda berdiri di sekitar jalan: gedung, tiang, pohon. */
  props: (f: Frame) => Prop[];
  /** Latar datar untuk adegan egg. */
  drawBackdrop: (c: CanvasRenderingContext2D, l: Layout) => void;
  /** Gambar muka gedung dan tenda: nama → pelukis di kanvas 256 x 256. */
  faces: Record<string, (c: CanvasRenderingContext2D) => void>;
  /** Egg yang bisa muncul di map ini. */
  eggs: readonly string[];
}

export const isViolation = (a: Violation | Decoy): a is Violation => 'points' in a;
