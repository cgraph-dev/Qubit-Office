import { benchGeometry } from './soundPlan';
import { lighthouseSeat } from './geography';
import { FREE, SEAT, type WalkGrid } from '../../world/path/grid';
import { shelters, stopBounds } from './transit';

// Coordinates are doubled for actors. Reserve ground contact, never a roof
// or canopy. HQ's seat cost keeps a boarding or seating target accessible.
export function reserveStreetFeet(grid: WalkGrid, northRows: number,
  benches: readonly (readonly [number, number])[], pots: readonly {x:number; y:number}[]) {
  function reserve(left:number, right:number, y:number) {
    const row = Math.round(y / 8) + northRows;
    for (let x = Math.ceil((left - 3) / 8); x <= Math.floor((right + 3) / 8); x++) {
      if (grid.get(x, row) === FREE) grid.set(x, row, SEAT);
    }
  }
  for (const bench of benches) {
    const [x,y]=bench;
    // The lighthouse bench faces down the single-file jetty. Reserve just
    // the end seat so a visit never detours around it over the water.
    const reach = x === lighthouseSeat[0]*2 && y === lighthouseSeat[1]*2 ? 0 : benchGeometry(bench).half;
    reserve(x - reach, x + reach, y);
  }
  for (const {x, y} of pots) reserve(x - 7, x + 7, y);
  for (const [x, y] of shelters) {
    const [left, , width] = stopBounds(x, y);
    reserve(x * 2 + left, x * 2 + left + width, y * 2);
  }
}
