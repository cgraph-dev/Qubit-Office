import { it, expect } from 'vitest';
import { floor, route, journey, routines, type Routine, type Point } from './routes';
it('routes every desk through doors around solid furniture and back', () => {
  for (const x of [5, 12, 19])
    for (const beats of Object.values(routines)) {
      let last: Point = [x, 0];
      for (const next of [...beats.map((b) => b.at), [x, 0] as Point]) {
        for (const at of route(last, next)) {
          expect(floor.walkable(...at)).toBe(true);
          expect(Math.abs(last[0] - at[0]) + Math.abs(last[1] - at[1])).toBe(1);
          last = at;
        }
        expect(last).toEqual(next);
      }
    }
});
it('closes the stall before washing hands and always finishes', () => {
  for (const key of Object.keys(routines) as Routine[]) {
    const play = journey([5, 0], key);
    const poses = new Set<string>();
    for (let t = 0; t < 30000; t += 50) {
      const s = play(t);
      if (s) poses.add(s.pose);
    }
    if (key === 'wash') expect([...poses]).toEqual(['walk', 'private', 'use']);
    expect(play(30000)).toBeNull();
  }
});
it('reaches every clickable floor tile and returns from a seated break', () => {
  for (let y = 0; y < floor.h; y++)
    for (let x = 0; x < floor.w; x++) {
      if (floor.walkable(x, y)) expect(journey([5, 0], [x, y])(60000)).toBeNull();
    }
  const play = journey([5, 0], 'sit');
  expect(play(route([5, 0], [2, 6]).length * 170)).toMatchObject({ pose: 'sit', dir: 'right' });
  expect(floor.walkable(2, 7)).toBe(false);
});

import { serviceCue } from './serviceBay';
import { repertoire } from './repertoire';
it('uses a local activity at each service counter and returns to the selected desk', () => {
  for (const [site, cue] of Object.entries({
    school: 'teach',
    market: 'stock',
    studio: 'cast',
    airport: 'meet',
    hospital: 'check',
  }))
    expect(serviceCue(site, repertoire())?.[4]).toBe(cue);
  expect(serviceCue('hotel', repertoire())).toBeUndefined();
  for (const x of [5, 12, 19]) {
    const play = journey([x, 0], 'service');
    const arrival = route([x, 0], [12, 5]).length * 170;
    expect(play(arrival)).toMatchObject({ pose: 'use', x: 12, y: 5, phase: 0 });
    expect(play(arrival + 3999)?.pose).toBe('use');
    expect(play(arrival + 4000)?.pose).toBe('walk');
    expect(play(arrival * 2 + 4000)).toBeNull();
  }
});

it('carries the cup from the coffee machine and puts it down at the sink', () => {
  const play = journey([5, 0], 'coffee');
  const steps = Array.from({length: 600}, (_, i) => play(i * 50)).filter(s => s !== null);
  expect(steps.some(s => s.pose === 'walk' && s.cup)).toBe(true);
  expect(steps.find(s => s.pose === 'drink')?.cup).toBe(true);
  const sink = steps.filter(s => s.pose === 'use' && s.at[0] === 2);
  expect(sink[0]?.cup).toBe(true);
  expect(sink.at(-1)?.cup).toBe(false);
  expect(steps.at(-1)?.cup).toBe(false);
});
