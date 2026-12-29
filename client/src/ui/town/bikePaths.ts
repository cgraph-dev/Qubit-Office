import { FREE, type WalkGrid } from '../../world/path/grid';
import { cycleSections } from './cycleways';
import { farmSections } from './reservePlan';

// Index directed axes separately. Adjacent path cells on either side
// of a zebra, seat or turning bay must never imply a rideable crossing.
export function bikePaths(grid: WalkGrid, northRows: number) {
  const edges = new Map<number, number>();
  for (const {left, right, y} of cycleSections()) {
    // A centred lane has one exact grid row. A half-cell lane straddles two.
    const offsets = y % 4 === 0 ? [0,-4,4] : [-2,2,-6,6];
    for (let x = Math.ceil(left / 4); (x + 1) * 4 <= right; x++) {
      let found = false;
      for (const dy of offsets) {
        if (found && Math.abs(dy) >= 4) break;
        const row = northRows + (y + dy) / 4;
        if (grid.get(x, row) !== FREE || grid.get(x + 1, row) !== FREE) continue;
        edges.set(row * grid.w + x, y * 2);
        // Keep the centre rows available, with outer rows only as a fallback.
        found = true;
      }
    }
  }
  const vertical=new Map<number,number>();
  for(const {x,top,bottom} of farmSections){
    const col=x/4;
    for(let row=top/4+northRows;row<bottom/4+northRows;row++){
      if(grid.get(col,row)===FREE && grid.get(col,row+1)===FREE)
        vertical.set(row*grid.w+col,x*2);
    }
  }
  function centre(from: number, to: number) {
    if (Math.abs(from-to)===grid.w)return vertical.get(Math.min(from,to));
    if (Math.abs(from - to) === 1) return edges.get(Math.min(from, to));
  }
  return {
    // All edge weights remain >= 1 so the HQ Manhattan heuristic still applies.
    penalty: (from: number, to: number) => centre(from, to) === undefined ? 0.6 : 0,
    lane(x: number, y: number, nextX: number, nextY: number) {
      if ((x!==nextX && y!==nextY) || Math.abs(nextX-x)+Math.abs(nextY-y)>8)return;
      const end = (nextY / 8 + northRows) * grid.w + nextX / 8;
      return centre(end + Math.sign(x - nextX) + grid.w*Math.sign(y-nextY), end);
    },
  };
}
