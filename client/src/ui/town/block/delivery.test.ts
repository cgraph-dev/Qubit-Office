import { expect, it } from 'vitest';
import { delivery } from './delivery';
import { actor, door, step, walk } from './world';

it('yields to crossing pedestrians, unloads at HQ and leaves only after receipt and return', () => {
  const van = delivery();
  const walker = actor('street', 34, 20);
  for (let i = 0; i < 60; i++) van.advance(.05, [walker]);
  expect(van.x).toBe(608);
  walk(walker, 'street', { x: 34, y: 19 });
  const phases = new Set<string>();
  for (let i = 0; i < 400; i++) {
    van.advance(.05, [walker]);
    step(walker, .05, van.blocked);
    phases.add(van.phase);
    if (van.outside) expect(van.x).toBe(424);
    if (van.phase === 'receipt') expect(van.courier.at).toEqual(door.street);
    if (van.phase === 'leave') expect(van.courier.at).toEqual({ x: 28, y: 19 });
  }
  expect([...phases]).toEqual(['approach', 'unload', 'carry', 'receipt', 'return', 'leave']);
  expect(van.x).toBe(760);
});

it('holds new arrivals at the curb while the van crosses and releases them behind it', () => {
  const van = delivery();
  const walker = actor('street', 34, 19);
  for (let i = 0; i < 45; i++) van.advance(.05, [walker]);
  walk(walker, 'street', { x: 34, y: 24 });
  for (let i = 0; i < 10; i++) {
    step(walker, .05, van.blocked);
    van.advance(.05, [walker]);
  }
  expect(walker.at.y).toBe(19);
  for (let i = 0; i < 50; i++) {
    step(walker, .05, van.blocked);
    van.advance(.05, [walker]);
  }
  expect(walker.at.y).toBe(24);
});
