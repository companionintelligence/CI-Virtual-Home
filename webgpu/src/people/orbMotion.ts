import type { Habits } from './character';

/** What a companion is doing, as its light shows it. */
export type OrbState = 'resting' | 'listening' | 'thinking' | 'speaking' | 'leading' | 'pleased' | 'quiet';
export interface OrbInput {
  state: OrbState;
  /** 0 to 1: nothing happens any more, and it comes to rest so that the picture can as well. */ settled: boolean;
  /** The visitor asked for less motion: no floating, no rings and a slower pattern. */ still: boolean;
}
export interface OrbRing { /** 0 when it leaves the ball, 1 when it is gone. */ age: number; strength: number }
export interface OrbFrame {
  /** Size of the ball, 1 at rest. */ scale: number;
  glow: number;
  /** How bright the threads inside are. */ churn: number;
  /** 0 to 1: whitens the middle. */ voice: number;
  /** Phases of the threads and of the sparks. Shaders go by these and not by the time, so a change of pace never jumps. */ flow: number; orbit: number;
  /** Metres it floats off its place: sideways and up. */ drift: number; lift: number;
  rings: readonly OrbRing[];
  /** Whether anything of this has moved. */ moving: boolean;
}

interface Mood { glow: number; swirl: number; churn: number; spin: number; breaths: number; depth: number }
/** The first four are those of the company's avatar app. The others are as calm as it, or calmer: this light lives in someone's home. */
export const MOODS: Readonly<Record<OrbState, Mood>> = {
  resting: { glow: 0.88, swirl: 0.35, churn: 0.35, spin: 0.35, breaths: 0.2, depth: 0.025 },
  listening: { glow: 0.95, swirl: 0.7, churn: 0.8, spin: 0.3, breaths: 0.45, depth: 0.035 },
  thinking: { glow: 0.85, swirl: 1.9, churn: 0.7, spin: 1.8, breaths: 0.4, depth: 0.015 },
  speaking: { glow: 1, swirl: 0.9, churn: 0.6, spin: 0.8, breaths: 0.33, depth: 0.01 },
  leading: { glow: 1, swirl: 1.1, churn: 0.7, spin: 1, breaths: 0.33, depth: 0.02 },
  pleased: { glow: 1.25, swirl: 1.2, churn: 0.95, spin: 1.5, breaths: 0.5, depth: 0.05 },
  quiet: { glow: 0.45, swirl: 0.15, churn: 0.15, spin: 0.15, breaths: 0.14, depth: 0.015 },
};
export const MOST_RINGS = 4;
/** Seconds: how long a mood takes to change, a ring lives, lies between two rings, and how long it takes to come to rest or to stir again. */
const MOOD = 0.35, RING = 1.1, GAP = 0.45, REST = 0.9;
/** Rates at which the light follows a syllable and falls back after it. */
const ATTACK = 30, RELEASE = 7;
/** Seconds of one bob, and how much of the bob goes sideways. */
const BOB = 3.6, SWAY = 0.35;
const TAU = Math.PI * 2;

/** The rhythm of speech, for words that are read and not heard: about three and a half syllables a second in phrases. */
export const syllables = (seconds: number): number => 0.3 + 0.45 * Math.abs(Math.sin(seconds * 7.3)) * (0.6 + 0.4 * Math.abs(Math.sin(seconds * 2.1 + 1)));

/** How a companion's light moves. It follows the orb of the company's avatar app, and can come to rest. */
export class OrbMotion {
  private readonly mood: Mood = { ...MOODS.resting };
  private readonly rings: OrbRing[] = [];
  private voice = 0;
  private breath = 0;
  private float = 0;
  private told = 0;
  private since = Infinity;
  private flash = 0;
  /** 1 while it moves, 0 at rest. */
  private life = 0;
  private readonly frame: OrbFrame;

  constructor(private readonly habits: Pick<Habits, 'tempo' | 'bob' | 'seed'>) {
    this.breath = habits.seed % TAU;
    this.float = habits.seed * 2.3 % (2 * TAU);
    this.frame = { scale: 1, glow: this.mood.glow, churn: this.mood.churn, voice: 0, flow: habits.seed, orbit: habits.seed, drift: 0, lift: 0, rings: this.rings, moving: false };
  }

  /** The frame is reused: read it before the next step. */
  step({ state, settled, still }: OrbInput, seconds: number): OrbFrame {
    const dt = Math.min(0.1, Math.max(0, seconds)), { mood, frame, rings, habits } = this, target = MOODS[state], ease = 1 - Math.exp(-dt / MOOD), before = this.life;
    let shift = 0;
    for (const key of Object.keys(mood) as (keyof Mood)[]) { const by = (target[key] - mood[key]) * ease; mood[key] += by; shift = Math.max(shift, Math.abs(target[key] - mood[key])); }
    // It slows down like a swing that nobody pushes.
    const wanted = settled && shift < 0.02 ? 0 : 1;
    this.life += Math.sign(wanted - this.life) * Math.min(Math.abs(wanted - this.life), dt / REST);
    const life = this.life * this.life * (3 - 2 * this.life), pace = dt * habits.tempo * life * (still ? 0.4 : 1);

    if (state === 'speaking') this.told += dt; else this.told = 0;
    const energy = state === 'speaking' ? syllables(this.told) : 0;
    this.voice += (energy - this.voice) * (1 - Math.exp(-(energy > this.voice ? ATTACK : RELEASE) * dt));
    if (this.voice < 0.001) this.voice = 0;
    this.breath = (this.breath + pace * TAU * mood.breaths) % TAU;
    this.float = (this.float + pace * TAU / BOB) % (2 * TAU);
    frame.flow = (frame.flow + pace * (mood.swirl + 0.6 * this.voice)) % 4096;
    frame.orbit = (frame.orbit + pace * (mood.spin + 0.8 * this.voice)) % 4096;
    this.flash = Math.max(0, this.flash - dt * 1.5);
    this.since += dt;
    for (let i = rings.length - 1; i >= 0; i--) if ((rings[i]!.age += dt / RING) >= 1) rings.splice(i, 1);
    if (!still && state === 'speaking' && this.voice > 0.42 && this.since > GAP) this.ring(0.3 + 0.5 * this.voice);

    const breathing = Math.sin(this.breath);
    frame.scale = still ? 1 + 0.04 * this.voice : 1 + breathing * mood.depth + 0.16 * this.voice;
    frame.glow = mood.glow * (1 + 0.1 * breathing) + 0.35 * this.voice + this.flash;
    frame.churn = mood.churn + 0.6 * this.voice;
    frame.voice = this.voice;
    frame.lift = still ? 0 : habits.bob * Math.sin(this.float);
    frame.drift = still ? 0 : habits.bob * SWAY * Math.sin(this.float * 0.5 + 1);
    frame.moving = this.life > 0 || before > 0 || rings.length > 0 || this.flash > 0 || this.voice > 0;
    return frame;
  }

  /** A flash and a ring: somebody touched it, or something went well. */
  poke(still = false): void { this.flash = 0.6; if (!still) this.ring(0.8); }

  private ring(strength: number): void {
    if (this.rings.length >= MOST_RINGS) this.rings.shift();
    this.rings.push({ age: 0, strength });
    this.since = 0;
  }
}
