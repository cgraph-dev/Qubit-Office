import { expect, it } from 'vitest';
import { repertoire } from './repertoire';
import { exchangeAt, transferFor, transfers } from './handoff';

it('routes each handoff to a real venue cue, leaving other routines alone', () => {
  const routed = repertoire().filter(transferFor);
  expect(routed.map(([id, , , , act]) => id + '/' + act).sort()).toEqual(Object.keys(transfers).sort());
});
it('keeps the object in a hand through contact, retreat and reset', () => {
  for (let i = 0; i <= 120; i++) {
    const step = exchangeAt(i / 120);
    expect(step.right - step.left).toBeGreaterThanOrEqual(24);
    expect(step.x).toBe(step.passed ? step.right - 12 : step.left + 12);
    if (i > 0) expect(Math.abs(step.x - exchangeAt((i - 1) / 120).x)).toBeLessThan(1);
  }
  expect(exchangeAt(0.48)).toMatchObject({ left: 180, right: 204, x: 192 });
  for (const p of [0, 1]) expect(exchangeAt(p)).toMatchObject({ left: 168, right: 216, lift: 0 });
});
