import { it, expect } from 'vitest';
import { lots, network, directions } from './streets';
import { landmarks } from './map';
it('connects every entrance to the original office on walkable paths', () => {
  expect(
    landmarks()
      .map(([k]) => k)
      .sort(),
  ).toEqual(Object.keys(lots).sort());
  for (const [id, [x, y]] of Object.entries(lots)) {
    expect(network.walkable(x / 8, y / 8), id).toBe(true);
    if (id === 'tower') continue;
    const path = directions(x, y, 640, 528);
    expect(path.slice(-2), id).toEqual([640, 528]);
    for (let i = 0; i < path.length; i += 2)
      expect(network.walkable(path[i] / 8, path[i + 1] / 8)).toBe(true);
  }
});
