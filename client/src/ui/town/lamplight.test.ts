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

it('keeps the airport glow off the shuttle lane and adjacent properties', () => {
  const { x,y,radius } = entryLight('airport', lots.airport);
  // The terminal moved east. The trailers are no longer directly south.
  expect(y+radius).toBeLessThan(2*(358-10));
  for (const id of ['trailers','zoo','school','football']) {
    const [cx,gate,w,h]=lots[id];
    const dx=Math.max(0,Math.abs(cx-x)-w/2);
    const dy=Math.max(0,gate-h-y,y-gate);
    expect(Math.hypot(dx,dy),id).toBeGreaterThan(radius);
  }
});
