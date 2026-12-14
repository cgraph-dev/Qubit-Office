import { expect, it } from 'vitest';
import { outingRules } from './outings';

it('retains individual HQ choices across a general pause and isolates demo outings', () => {
  const live = outingRules();
  const demo = outingRules();
  live.pin('a');
  expect(live.stay('a')).toBe(true);
  expect(live.stay('b')).toBe(false);
  live.toggle();
  expect(live.stay('b')).toBe(true);
  expect(demo.stay('a')).toBe(false);
  live.toggle();
  expect(live.stay('a')).toBe(true);
  expect(live.stay('b')).toBe(false);
  live.pin('a');
  expect(live.stay('a')).toBe(false);
});
