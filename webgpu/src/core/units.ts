/** Real-world metric scale: 1 unit = 1 metre. Every generated dimension is derived from or checked against these. */
export const METRIC = Object.freeze({
  /** Standing eye height for desktop and mobile. In XR the headset's tracked height is used instead. */
  eyeHeight: 1.65,
  doorHeight: 2.4,
  ceilingMin: 3.0,
  ceilingMax: 3.6,
  counterHeight: 0.9,
});

const EPSILON = 1e-4;

export interface MetricSubject {
  name: string;
  ceilingHeight: number;
  doorHeights: readonly number[];
  counterHeights: readonly number[];
}

/** Returns one message per dimension that breaks the metric rules; empty when the subject conforms. */
export function findMetricViolations(subject: MetricSubject): string[] {
  const out: string[] = [];
  const { ceilingHeight: ceiling } = subject;
  if (!(ceiling >= METRIC.ceilingMin - EPSILON && ceiling <= METRIC.ceilingMax + EPSILON)) {
    out.push(`${subject.name}: ceiling ${ceiling} m is outside ${METRIC.ceilingMin}-${METRIC.ceilingMax} m`);
  }
  for (const h of subject.doorHeights) {
    if (!(Math.abs(h - METRIC.doorHeight) <= EPSILON)) out.push(`${subject.name}: door opening ${h} m is not ${METRIC.doorHeight} m`);
  }
  for (const h of subject.counterHeights) {
    if (!(Math.abs(h - METRIC.counterHeight) <= EPSILON)) out.push(`${subject.name}: countertop ${h} m is not ${METRIC.counterHeight} m`);
  }
  return out;
}
