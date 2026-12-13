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
it('aligns the ball with street-scale hands without moving the basket', () => {
  const size = 304 / 128;
  const pitch = 0.86;
  expect(playAt(2.2, false, size, pitch)).toMatchObject({
    bx: 244 - 8 * size,
    by: 166 - (14 * size) / pitch,
  });
  expect(playAt(4, false, size, pitch)).toMatchObject({ bx: 192, by: 29 });
  for (let i = 0; i < 360; i++) {
    const { by } = playAt(i / 60, false, size, pitch);
    expect(by).toBeGreaterThan(7);
  }
});
