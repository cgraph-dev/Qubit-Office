import { districtStyle, finishes } from '../../world/layout/roomStyle';
import { motif } from '../../world/render/districtArt';
import { tools } from '../../world/render/drawingTools';
import { pavingStone } from './exteriorPlans';
import { bed } from './horticulture';
import type { WalkGrid } from '../../world/path/grid';
import type { Lot } from '../../world/town/catalog';

type C = CanvasRenderingContext2D;

// Laid before the walkway mask. Runners and borders are flush with the ground.
// Raised elements occupy only the side pockets outside the public grid.
export function lotCourts(c: C, doors: Record<string, Lot>, grid: WalkGrid) {
  const { box, oval } = tools(c);
  function open(x: number, y: number, radius = 3) {
    return !grid.nearestWalkable(Math.round(x / 4), Math.round(y / 4), radius);
  }
  for (const [id, depth, extra] of [
    ['borough', 29, 8], ['redstreet', 29, 8], ['studio', 37, 5], ['cinema', 37, 7],
    ['alley', 46, 9], ['cabaret', 46, 6], ['trailers', 17, 4], ['base', 14, 4],
    ['tech', 20, 2], ['arcade', 19, 3], ['hospital', 17, 2], ['hotel', 17, 2],
    ['exchange', 12, 1], ['brokerage', 12, 1], ['bank', 15, 2], ['cafe', 14, 2],
    ['school', 14, 3], ['theatre', 16, 1], ['hall', 14, 2], ['market', 16, 1],
  ] as const) {
    const [x, y, w, h] = doors[id];
    const style = districtStyle(id);
    const [ink, enamel, brass, light] = finishes[style];
    const stone = pavingStone[style];
    const half = w / 2 + extra;
    const deep = id === 'borough' || id === 'redstreet';
    c.save();
    c.translate(x, y);
    const top = deep ? -h : -6;
    c.beginPath();
    c.roundRect(-half, top, half * 2, depth - top, deep ? 10 : 4);
    c.clip();
    box(-half, top, half * 2, depth - top, ink);
    for (let v = top + 1; v < depth; v += 5) {
      for (let u = -half - (v % 2 ? 5 : 0); u < half; u += 10) {
        box(u, v, 9.75, 4.75, stone[Math.abs(Math.floor((u + v) / 10)) % 2]);
        box(u, v, 9.75, .4, '#fff3d4a0');
      }
    }
    for (const d of [-1, 1]) {
      const rail = d * (half - 3);
      box(rail - 1.5, top, 3, depth - top, enamel);
      box(rail - .45, top, .9, depth - top, brass);
      if (deep) {
        for (let v = top + 12; v < 0; v += 18) {
          const u = d * (half - 8);
          if (!open(x + u, y + v)) continue;
          oval(u, v, 4, 8, ink);
          oval(u, v - 1, 3.4, 7, '#276155');
          for (let k = -1; k <= 1; k++) {
            oval(u, v + k * 4 - 1, 2.8, 2.5, '#689e61');
            oval(u - 1, v + k * 4 - 2, 1, 1, k ? light : brass);
          }
        }
      }
      // Inlaid corner rosettes leave the middle open for foot traffic.
      const u = d * (half - 12);
      if (depth >= 25 && open(x + u, y + 10)) {
        oval(u, 10, 7, 7, ink);
        oval(u, 10, 6, 6, brass);
        oval(u, 10, 5.2, 5.2, enamel);
        motif(c, style, u - 3.5, 6.5, light);
      }
      if (depth >= 20 && open(x + d * 32, y + 8, 4)) {
        c.save();
        c.translate(d * 32, 12);
        c.scale(.75, .65);
        bed(c, -14, 0, 28, deep ? 2 : 3);
        c.restore();
      }
    }
    c.restore();
  }
}
