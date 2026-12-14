import { expect, it } from 'vitest';
import { eastLots, eastThreshold } from './eastLots';
import { entryLight } from './lamplight';
import { lots } from './harbor';

it('keeps the light at each eastern entrance, even on a deep or off-centre lot', () => {
  for (const id of Object.keys(eastLots)) {
    const [x, y] = lots[id];
    const [dx, dy] = eastThreshold(id);
    const light = entryLight(id, lots[id]);
    expect(light.x, id).toBeCloseTo(x + dx);
    expect(light.y, id).toBeCloseTo(y + dy - 5);
    expect(light.radius, id).toBeLessThanOrEqual(42);
  }
});

it('does not light the trailer park from the runway across the street', () => {
  const { y, radius } = entryLight('airport', lots.airport);
  const [, gate, , height] = lots.trailers;
  expect(y + radius).toBeLessThan(gate - height);
});
