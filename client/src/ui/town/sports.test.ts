import { expect, it } from 'vitest';
import { playAt } from './sports';
it('passes, receives, reaches the rim or goal, and brings one ball back to the entrance', () => {
  for (const football of [true, false]) {
    expect(playAt(2.2, football).bx).toBeCloseTo(236);
    expect(playAt(2.8, football).bx).toBeCloseTo(158);
    expect(playAt(4, football).bx).toBeCloseTo(football ? 212 : 192);
    expect(playAt(4, football).by).toBeCloseTo(football ? 25 : 29);
    expect(playAt(6, football)).toEqual(playAt(0, football));
    for (let f = 1; f <= 144; f++) {
      const a = playAt((f - 1) / 24, football),
        b = playAt(f / 24, football);
      expect(Math.hypot(a.bx - b.bx, a.by - b.by)).toBeLessThan(14);
    }
  }
});
