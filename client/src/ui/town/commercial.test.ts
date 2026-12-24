import { expect, it } from 'vitest';
import { CHAR_AX, CHAR_AY, CHAR_W, CHAR_H } from '../../art/character/render';
import { cityScale, commercialSites, entranceScale, facadeSignY } from '../../art/town/cityScale';
import { planBlocks } from '../../art/town/blocks';
import { facadeHeight } from '../../art/town/projection';
import { grid } from '../../art/town/worldStyle';
import type { Lot } from '../../world/town/catalog';
import { PathFinder } from '../../world/path/astar';
import { lots, network } from './harbor';

const doors: Record<string, Lot> = Object.fromEntries(
  Object.entries(lots).map(([id, [x, y, w, h]]) => [id, [x / 2, y / 2, w / 2, h / 2]]),
);
const blocks = planBlocks(doors);
const finder = new PathFinder(network);
function gate(id: string): [number, number] {
  const [x, y] = doors[id];
  return [x / grid.walkStep, y / grid.walkStep];
}
it('preserves Office feet and the native world tile', () => {
  expect([CHAR_W, CHAR_H, CHAR_AX, CHAR_AY, grid.tile * cityScale.plan]).toEqual([24, 34, 12, 31, 16]);
});
for (const id of commercialSites) {
  it(id + ' has a clear opening and two-way gate route to HQ', () => {
    const { span, approach } = blocks.find((b) => b.id === id)!;
    const h = facadeHeight(id, doors);
    const { sx, sy } = entranceScale(span, h, id);
    expect(sx * span * 0.4).toBeCloseTo(id === 'arcade' ? 32 : cityScale.doorWidth);
    expect(sy * h * 0.32).toBeCloseTo(38);
    expect(facadeSignY(span, h, 61, id) + 16).toBeLessThanOrEqual(97 - 17 * sy);
    expect(approach.right - approach.left).toBeGreaterThanOrEqual(2 * grid.tile);
    for (const [from, to] of [
      ['tower', id],
      [id, 'tower'],
    ]) {
      const path: number[] = [];
      expect(finder.find(...gate(from), ...gate(to), path)).toBe(true);
      expect(path.slice(-2)).toEqual(gate(to));
      for (let i = 0; i < path.length; i += 2) expect(network.walkable(path[i], path[i + 1])).toBe(true);
    }
  });
}
