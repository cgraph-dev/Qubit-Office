import { it, expect } from 'vitest';
import { fairgroundAt, carouselAt, tossAt } from '../../art/town/rides';

it('keeps six distinct local visitors on one continuous loop', () => {
  for (let t = 0; t < 48; t += 0.125) {
    const { cabins, swings, walkers } = fairgroundAt(t);
    const seeds = [...cabins, ...swings, ...walkers].map(v => v.seed).filter(s => s !== undefined);
    expect(seeds).toHaveLength(6);
    expect(new Set(seeds).size).toBe(6);
  }
  expect(fairgroundAt(48)).toEqual(fairgroundAt(0));
});

it('boards a stopped cabin, circles, exits, swings and walks back to the same loading point', () => {
  const seed = fairgroundAt(0).cabins[0].seed;
  expect(seed).toBeDefined();
  const walker = (t: number) => fairgroundAt(t).walkers.find(v => v.seed === seed);
  expect(fairgroundAt(0).cabins[0].y).toBe(32);
  expect(fairgroundAt(8).cabins[0]).toMatchObject({ y: -32, seed });
  expect(fairgroundAt(14.9).cabins[0]).toMatchObject({ y: 32, seed });
  expect(walker(15)).toMatchObject({ x: 281, y: -36 });
  expect(walker(23)).toMatchObject({ x: 365, dir: 'up' });
  expect(fairgroundAt(24).swings[0]).toMatchObject({ seed, angle: 0 });
  expect(Math.abs(fairgroundAt(26).swings[0].angle)).toBeGreaterThan(0.6);
  expect(fairgroundAt(37.99).swings[0].angle).toBeCloseTo(0);
  expect(walker(38)).toMatchObject({ x: 365, y: -41 });
  expect(walker(47.999)?.x).toBeCloseTo(281, 1);
  expect(walker(47.999)?.y).toBeCloseTo(-36, 1);
});

it('holds the carousel at the platform and keeps the riders in depth order', () => {
  expect(carouselAt(10)).toEqual(carouselAt(11.9));
  for (let t=0;t<24;t+=.25) {
    const horses = carouselAt(t);
    expect(horses.filter(h=>h.seed)).toHaveLength(3);
    expect(horses.every((h,i)=>!i || horses[i-1].z<=h.z)).toBe(true);
  }
});
it('alternates throwers and lands on all three pegs', () => {
  expect([2,5,8].map(t=>tossAt(t).x)).toEqual([0,10,-10]);
  expect(tossAt(0).player).not.toBe(tossAt(3).player);
  expect(tossAt(.6).y).toBeLessThan(-5);
});
