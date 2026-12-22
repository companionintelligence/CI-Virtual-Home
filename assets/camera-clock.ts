// Live playback only. Keep seeks and offline frame sampling independent of
// frame history. An isolated long render pays back over several frames, and
// time spent in a suspended tab never advances the camera.
export function cameraClock() {
  let interval = 0, balance = 0;
  function reset() { interval = balance = 0; }
  function step(dt: number) {
    if (!(dt > 0) || dt >= 2) { reset(); return 0; }
    const elapsed = Math.min(.1, dt);
    if (!interval) interval = Math.min(elapsed, 1/30);
    balance = Math.min(.15, balance + elapsed);
    interval += .25 * (elapsed - interval);
    const advance = Math.min(balance, interval*1.3, .1, interval + .15*(balance-interval));
    balance -= advance;
    return advance;
  }
  return { step, reset };
}
