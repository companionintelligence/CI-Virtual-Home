import type { RuntimeBeat } from './runtime.js';

export type DemoContext = {
  api: any;
  body: HTMLElement;
  root: HTMLElement;
  beat: RuntimeBeat;
  house: any;
  reduced: boolean;
  draw: () => void;
  signal: AbortSignal;
  status: (message: string) => void;
};

export type Demo = {
  dispose: () => void;
  pause?: () => void;
  tick?: (dt: number) => void;
};
