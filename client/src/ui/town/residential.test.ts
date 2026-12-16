import { expect, it } from 'vitest';
import { directions, lots, walking } from './harbor';
import { residences } from './residential';
import { groundPitch } from '../../art/town/projection';

for (const district of ['suburb', 'homes'] as const) {
  it('links every new ' + district + ' threshold without running paths under houses', () => {
    const group = residences.filter((h) => h.district === district);
    expect(group.length).toBeGreaterThanOrEqual(7);
    const [startX, startY] = lots[district];
    for (const { x, y, width, height } of group) {
      expect(directions(startX, startY, x * 2, y * 2).slice(-2), String([x, y])).toEqual([x * 2, y * 2]);
      for (let u = Math.ceil((x - width / 2) / 4); u <= (x + width / 2) / 4; u++) {
        for (let v = Math.ceil((y - height / groundPitch) / 4); v < y / 4; v++) {
          expect(walking.walkable(u, v), String([x, y, u * 4, v * 4])).toBe(false);
        }
      }
    }
  });
}
