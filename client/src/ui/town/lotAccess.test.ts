import { expect, it } from 'vitest';
import { beachPier, beachShore, boardwalks } from './geography';
import { directions, lots, network } from './harbor';
import { lines } from './journeys';
import { buoys } from './seaLife';

it('aligns the expanded sand, swimming water and both ends of the pier', () => {
  const [x, y, w, h] = lots.beach.map(v => v / 2);
  expect(h).toBeGreaterThan(136);
  expect(y - h).toBe(648);
  expect(y - h + h * 168 / 224).toBe(beachShore);
  expect(y).toBe(beachPier);
  for (const edge of [x - w / 2 - 8, x + w / 2 + 8]) {
    expect(boardwalks.some(([a,b,u,v]) => b === y && v === y && (a === edge || u === edge))).toBe(true);
    for (let i = Math.min(edge, x); i <= Math.max(edge, x); i += 4)
      expect(network.walkable(i / 4, y / 4)).toBe(true);
  }
  for (const [u,v] of buoys) if (Math.abs(u-x) < w/2) {
    expect(v).toBeGreaterThan(beachShore);
    expect(v).toBeLessThan(y - 8);
  }
});

it('links the terminal, shelter and parking without walking through the runway', () => {
  const [x, y, w] = lots.airport;
  expect(w / 2).toBeGreaterThan(632);
  expect((x + w / 2) / 2).toBeLessThan(2108);
  const [stop, curb] = lines[3].stops[0];
  expect(Math.abs(stop - x / 2)).toBeGreaterThan(12);
  for (const [u, v] of [[stop, curb], [2188, 28]]) {
    const route = directions(x, y, 2 * u, 2 * v);
    expect(route.slice(-2)).toEqual([2 * u, 2 * v]);
    for (let i = 0; i < route.length; i += 2)
      expect(route[i+1] >= y || Math.abs(route[i] - x) > w / 2).toBe(true);
  }
});
