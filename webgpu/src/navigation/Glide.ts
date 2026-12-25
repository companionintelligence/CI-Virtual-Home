/** Numbers that go to their goals together, from whatever speed they have: at once, softly at the end, and the same way at every frame rate. */
export class Glide<K extends string> {
  readonly goal: Record<K, number>;
  readonly speed: Record<K, number>;
  /** How hard they are pulled. They have come 99% of the way after 6.6 / pull seconds. */
  pull = 8;
  private readonly keys: readonly K[];

  constructor(readonly now: Record<K, number>) {
    this.keys = Object.keys(now) as K[];
    this.goal = { ...now };
    this.speed = Object.fromEntries(this.keys.map((k) => [k, 0])) as Record<K, number>;
  }

  /** Moves on by some seconds. Returns whether they are still on their way. */
  step(seconds: number): boolean {
    const { now, goal, speed, pull, keys } = this, fall = Math.exp(-pull * seconds);
    let moving = false;
    for (const k of keys) {
      const away = now[k] - goal[k], push = speed[k] + pull * away;
      if (Math.abs(away) < 1e-5 && Math.abs(speed[k]) < 1e-5) { now[k] = goal[k]; speed[k] = 0; continue; }
      now[k] = goal[k] + (away + push * seconds) * fall;
      speed[k] = (speed[k] - pull * push * seconds) * fall;
      moving = true;
    }
    return moving;
  }

  /** Lets go of the goals: they run out from the speed they have, under a pull, without turning back. */
  coast(pull = this.pull): void { this.pull = pull; for (const k of this.keys) this.goal[k] = this.now[k] + this.speed[k] / pull; }

  /** Whether everything is as good as there. */
  near(within: number): boolean { return this.keys.every((k) => Math.abs(this.now[k] - this.goal[k]) < within && Math.abs(this.speed[k]) < within * 4); }

  settle(): void { for (const k of this.keys) { this.now[k] = this.goal[k]; this.speed[k] = 0; } }

  /** Takes over the numbers, the goals and the speeds of another one. */
  follow({ now, goal, speed, pull }: Glide<K>): void { Object.assign(this.now, now); Object.assign(this.goal, goal); Object.assign(this.speed, speed); this.pull = pull; }
}
