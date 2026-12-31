import { expect, it } from 'vitest';
import { gullFlight } from './sky';

it('staggered dives touch down once per cycle and recover without reversing', () => {
  for (const width of [2320, 4648]) {
    for (let i = 0; i < 8; i++) {
      const t = 6 + i * .48;
      const at = (delta: number) => gullFlight(t + delta, i, width);
      expect(at(0).height).toBeCloseTo(0);
      expect(at(-2).height).toBeGreaterThan(25);
      expect(at(2).height).toBeGreaterThan(25);
      expect(at(13).height).toBeCloseTo(0);
      expect(at(.1).x).toBeGreaterThan(at(-.1).x);
    }
  }
});

import { coastalFlight } from './seaLife';

it('shore birds turn continuously and face their direction of travel', () => {
  for (let i = 0; i < 7; i++) {
    for (let t = 0; t < 75; t += .5) {
      const pose = coastalFlight(t, i);
      const dx = coastalFlight(t + .01, i).x - coastalFlight(t - .01, i).x;
      expect(Math.sign(dx)).toBe(pose.direction);
      expect(Math.abs(dx)).toBeLessThan(.36);
      expect(pose.height).toBeGreaterThanOrEqual(12);
    }
  }
});

import { sparrowPose } from './courtyards';

it('bench sparrows loop smoothly and stay on opposite sides of the crumbs', () => {
  for (const side of [-1, 1]) {
    const time = 10 + side * .55;
    const before = sparrowPose(time - .00001, side);
    const after = sparrowPose(time + .00001, side);
    expect(before.x).toBeCloseTo(after.x);
    expect(before.y).toBeCloseTo(after.y);
    expect(before.wing).toBeCloseTo(after.wing);
    for (let i = 0; i < 100; i++) {
      const pose = sparrowPose(i / 10, side);
      expect(pose.x * side).toBeGreaterThanOrEqual(6);
      expect(pose.y).toBeLessThanOrEqual(6);
    }
  }
});

it('keeps western shore birds and their shadows between the sailboat circuit and orchard',()=>{
  for(let i=0;i<7;i++)for(let tick=0;tick<720;tick++){
    const p=coastalFlight(tick/10,i);
    if(p.ground-p.height-9<=1103 || p.ground+5>=1170 || p.x<12 || p.x>250)
      throw Error('Outside west cove '+i+' at '+tick/10);
  }
});
