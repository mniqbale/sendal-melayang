import type { LightTimes } from '../core/types';

export type Light = 'green' | 'yellow' | 'red';
const NEXT: Record<Light, Light> = { green: 'yellow', yellow: 'red', red: 'green' };

export class TrafficLight {
  state: Light = 'green';
  /** Detik sejak lampu ini menyala. */
  elapsed = 0;
  /** Menahan pergantian lampu, misalnya saat konvoi sedang menyeberang. */
  paused = false;
  private left: number;

  constructor(private readonly times: LightTimes) {
    this.left = times.green * 0.6;
  }

  /** Mengembalikan true tepat saat lampunya berganti. */
  update(dt: number): boolean {
    if (this.paused) return false;
    this.elapsed += dt;
    this.left -= dt;
    if (this.left > 0) return false;
    this.state = NEXT[this.state];
    this.elapsed = 0;
    this.left += this.times[this.state];
    return true;
  }
}
