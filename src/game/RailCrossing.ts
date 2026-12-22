import type { TrafficLight } from '../mechanics/trafficLight';
import { stopLine, type Layout } from '../core/layout';
import type { TrainTimes } from '../core/types';
import type { Stage } from './Stage';

const SPEED = 10;
const CAR = 4.4;
const CARS = 5;

/** Palang, lampu kedip, dan kereta. Posisinya dihitung dari jam lampu, jadi selalu seirama dengan aturan. */
export class RailCrossing {
  private readonly arms: { pivot: Phaser.GameObjects.Mesh3D; side: number }[] = [];
  private readonly lamps: Phaser.GameObjects.Mesh3D[] = [];
  private readonly trains: Phaser.GameObjects.Mesh3D[];
  private turn = 0;
  private wasComing = false;
  private open = 1;
  private clock = 0;

  constructor(private readonly stage: Stage, l: Layout, private readonly times: TrainTimes, private readonly calm: boolean) {
    const w = stage.world;
    const f = stage.frame;
    const half = (f.near - f.far) / 2;
    for (const dir of [1, -1] as const) {
      // Palang tiap arah berengsel di trotoarnya sendiri, dan menutup dua lajur.
      const x = stage.x(stopLine(l, dir)) + dir * 0.1;
      // Yang dekat kamera dikecilkan, supaya tidak menutupi jalan.
      const big = dir === 1 ? 1 : 0.72;
      const z = dir === 1 ? f.far - 0.3 : f.near + 0.3;
      // Kotak mesin palang loreng kuning hitam.
      w.addBox(x, 0.5, z, 0.36, 1.0, 0.36).setTint(0xffcf33);
      for (const y of [0.2, 0.56]) w.addBox(x, y, z, 0.37, 0.14, 0.37).setTint(0x2a2233);
      w.addCylinder(x, 1.45, z - dir * 0.28, 0.05, 2.9, undefined, undefined, 8).setTint(0xfffdf5);
      // Rambu silang putih bertepi merah: tanda wajib di setiap perlintasan.
      for (const s of [-1, 1]) for (const [len, thick, tint, front] of [[big * 1.16, big * 0.2, 0xe4312b, 0], [big * 1.06, big * 0.12, 0xfffdf5, 0.03]] as const) {
        const plank = w.addBox(x, 2.88, z - dir * 0.28 + 0.05 + front + s * 0.004, len, thick, 0.04).setTint(tint).setLighting(false);
        plank.rotationZ = s * 0.62;
      }
      w.addBox(x, 2.35, z - dir * 0.28, 0.95, 0.4, 0.1).setTint(0x2a2233);
      for (const s of [-1, 1]) this.lamps.push(w.addSphere(x + s * 0.27, 2.35, z - dir * 0.28 + 0.06, 0.16, undefined, undefined, 10).setLighting(false).setTint(0x4a4458));
      const pivot = w.addContainer(x, 1.02, z);
      const length = half + 0.15;
      const n = 8;
      for (let i = 0; i < n; i++) {
        // Rumbai besi yang menggantung di palang.
        if (i > 1) pivot.add(w.addBox(0, -0.24, dir * ((i + 0.5) * (length / n)), 0.02, 0.36, 0.03).setTint(0xfffdf5).setLighting(false));
        const bar = w.addBox(0, 0, dir * ((i + 0.5) * (length / n)), 0.12, 0.15, length / n).setTint(i % 2 ? 0xfffdf5 : 0xe4312b).setLighting(false);
        pivot.add(bar);
      }
      this.arms.push({ pivot, side: dir });
    }
    this.trains = (['komuter', 'loko'] as const).map((kind) => this.buildTrain((f.crossL + f.crossR) / 2, (f.crossR - f.crossL) * 0.82, kind));
  }

  /** Satu rangkaian: kereta jarak jauh atau komuter. Atapnya digambar karena kamera melihat dari atas. */
  private buildTrain(x: number, width: number, kind: 'loko' | 'komuter'): Phaser.GameObjects.Mesh3D {
    const w = this.stage.world;
    const train = w.addContainer(x, 0, -60);
    const h = Math.max(1.5, width * 1.25);
    for (let i = 0; i < CARS; i++) {
      const z = -(i + 0.5) * CAR - i * 0.14;
      const engine = kind === 'loko' && i === 0;
      const roof = kind === 'loko' ? (engine ? 'kereta:lokoAtap' : 'kereta:lokoAtapG') : i % 2 ? 'kereta:komuterAtapP' : 'kereta:komuterAtap';
      train.add([
        w.addBox(0, h * 0.55, z, width * 0.96, h * 0.86, CAR).setTint(engine ? 0x1746a2 : 0xf4f0e6),
        w.addBox(0, h * 0.99, z, width * 0.9, 0.07, CAR * 0.985).setTint(0x2a2233),
        w.addPlane(0, h * 0.99 + 0.045, z, width * 0.95, CAR * 0.985, roof).setLighting(false),
        w.addBox(0, h * 0.07, z, width * 0.8, h * 0.14, CAR * 0.94).setTint(0x2a2233),
      ]);
      // Pantograf komuter di gerbong kedua.
      if (kind === 'komuter' && i % 2 === 1) for (const s of [-1, 1]) {
        const arm = w.addBox(0, h * 1.03 + 0.24, z + s * 0.14, 0.05, 0.05, 0.62).setTint(0x2a2233);
        arm.rotationX = s * 0.8;
        train.add([arm, w.addBox(0, h * 1.03 + 0.48, z, width * 0.6, 0.04, 0.09).setTint(0x2a2233)]);
      }
      for (const s of [-1, 1]) {
        const side = w.addQuad(s * width * 0.485, h * 0.5, z, CAR, h, engine ? 'kereta:lokoSisi' : `kereta:${kind}Sisi`).setLighting(false).setTransparent().setDoubleSided();
        side.rotationY = (s * Math.PI) / 2;
        train.add(side);
      }
    }
    train.add([
      w.addQuad(0, h * 0.53, 0.05, width * 1.08, h * 1.06, `kereta:${kind}`).setLighting(false).setTransparent(),
      // Penyapu rel di depan roda.
      w.addBox(0, h * 0.06, 0.04, width * 0.86, h * 0.1, 0.08).setTint(0xffcf33).setLighting(false),
    ]);
    return train.setVisible(false);
  }

  /** real dipakai untuk kedip lampu dan ayunan palang; jam kereta ikut jam permainan. */
  update(light: TrafficLight, dt: number): void {
    this.clock += dt;
    const closed = light.state !== 'green';
    this.open += ((closed ? 0 : 1) - this.open) * Math.min(1, dt * 3.2);
    const jiggle = closed && !this.calm ? Math.sin(this.clock * 16) * 0.02 * this.open : 0;
    for (const { pivot, side } of this.arms) pivot.rotationX = -side * (this.open * 1.42 + jiggle);
    const blink = Math.floor(this.clock * 2.4) % 2;
    this.lamps.forEach((m, i) => m.setTint(closed && i % 2 === blink ? 0xff3b30 : 0x4a4458));

    const coming = light.state === 'red';
    // Bergantian: komuter, lalu kereta jarak jauh.
    if (coming && !this.wasComing) this.turn++;
    this.wasComing = coming;
    this.trains.forEach((t, i) => t.setVisible(coming && i === this.turn % this.trains.length));
    if (!coming) return;
    const train = this.trains[this.turn % this.trains.length]!;
    train.z = this.stage.frame.far + (light.elapsed - this.times.arriveAt) * SPEED;
    if (!this.calm) train.y = Math.abs(Math.sin(this.clock * 19)) * 0.025;
  }

  /** Kereta sedang memotong jalan. */
  passing(light: TrafficLight): boolean {
    return light.state === 'red' && light.elapsed > this.times.arriveAt - 0.4 && light.elapsed < this.times.arriveAt + ((this.stage.frame.near - this.stage.frame.far) + CAR * CARS) / SPEED + 0.3;
  }
}
