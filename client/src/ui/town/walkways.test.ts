import { it, expect } from 'vitest';
import { closest, pavementFor, plans, reach, stride } from './walkways';

it.each(Object.keys(plans))('connects each strip to the entrance in %s', (site) => {
  const tiles = pavementFor(site);
  const entry = closest(tiles, 192, site === 'desks' || site === 'deck' ? 326 : 214);
  expect(tiles.has(entry)).toBe(true);
  const reachable = reach(tiles, entry);
  expect([...tiles].filter((n) => !reachable.has(n))).toEqual([]);
  for (const n of tiles) {
    expect(n % stride).toBeGreaterThan(0);
    expect(n).toBeLessThan(stride * (site === 'desks' || site === 'deck' ? 84 : 56));
  }
});

import { deskAt, deskApproach, workroom } from './routes';
import { repertoire } from './repertoire';

it.each([...new Set(repertoire().map(cue => cue[0]))])('keeps %s workstations clear of visitor routes', site => {
  const row = workroom(site);
  for (const [desk, seat] of row.entries()) {
    expect(deskAt(row, seat.x, seat.y)).toBe(desk);
    const [origin, turn] = deskApproach(desk, [7,0], row);
    expect([origin[0]*16+8,origin[1]*16+175]).toEqual([seat.x,seat.y]);
    expect(deskAt(row,turn[0]*16+8,seat.y)).toBe(-1);
  }
  for (const key of ['office','desks']) {
    const tiles = pavementFor(key,row);
    const from = reach(tiles, closest(tiles,192,320));
    expect(from.size).toBe(tiles.size);
    for (const cell of tiles) {
      if (deskAt(row,(cell%stride)*4,Math.floor(cell/stride)*4)!==-1) throw Error('desk covers aisle at '+cell);
    }
    for (const seat of row.slice(1)) {
      expect([...tiles].some(n => n%stride*4 < seat.x && n%stride*4 > seat.x-80 && n/stride < 24)).toBe(true);
    }
  }
});
