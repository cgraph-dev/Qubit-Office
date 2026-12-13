import { expect, it } from 'vitest';
import { couplers } from './rollingStock';

it('keeps carriage ends joined around a turn and under both portals', () => {
  const path = Array.from({ length: 110 }, (_, i) =>
    i < 50 ? { x: i, y: 0, angle: 0 } : { x: 50, y: 50 - i, angle: -Math.PI / 2 },
  );
  for (let i = 0; i < path.length; i++) {
    const [tail, head] = couplers(path, i);
    expect(tail).toEqual(couplers(path, i - 34)[1]);
    expect(head).toEqual(couplers(path, i + 34)[0]);
  }
});
