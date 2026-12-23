import { FREE, type WalkGrid } from '../../world/path/grid';
import { cycleSections } from './cycleways';

// Index horizontal edges, not points. Adjacent path cells on either side
// of a zebra, seat or turning bay must never imply a rideable crossing.
export function bikePaths(grid: WalkGrid, northRows: number) {
  const edges = new Map<number, number>();
  for (const {left, right, y} of cycleSections()) {
    for (let x = Math.ceil(left / 4); (x + 1) * 4 <= right; x++) {
      let found = false;
      for (const dy of [-2, 2, -6, 6]) {
        if (found && Math.abs(dy) === 6) break;
        const row = northRows + (y + dy) / 4;
        if (grid.get(x, row) !== FREE || grid.get(x + 1, row) !== FREE) continue;
        edges.set(row * grid.w + x, y * 2);
        // Keep both centre rows available, with outer rows only as a fallback.
        found = true;
      }
    }
  }
  function centre(from: number, to: number) {
    if (Math.abs(from - to) === 1) return edges.get(Math.min(from, to));
  }
  return {
    // All edge weights remain >= 1 so the HQ Manhattan heuristic still applies.
    penalty: (from: number, to: number) => centre(from, to) === undefined ? 0.6 : 0,
    lane(x: number, y: number, nextX: number, nextY: number) {
      if (y !== nextY || x === nextX || Math.abs(nextX - x) > 8) return;
      const end = (nextY / 8 + northRows) * grid.w + nextX / 8;
      return centre(end + Math.sign(x - nextX), end);
    },
  };
}
