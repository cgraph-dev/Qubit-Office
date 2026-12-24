import { cityScale } from '../../art/town/cityScale';
import { groundPitch } from '../../art/town/projection';
import { expanded } from './expansion';
// The artist works on a local canvas. Walkers use twice the street coordinates.
// Keep the painted opening and the last step of a visit on the same threshold.
type Plot = {
  lot: [number, number, number, number];
  art: [number, number];
  door: [number, number, number, number];
};
// Convert HQ dimensions to local artwork once, including ground pitch.
function entrance(lot: Plot['lot'], art: Plot['art'], x:number, y:number, width=cityScale.doorWidth):Plot {
  return {lot,art,door:[x,y,
    width * art[0] / (2 * lot[2] * cityScale.plan),
    cityScale.doorHeight * art[1] / (lot[3] * cityScale.plan * groundPitch),
  ]};
}
export const camp = { doors:[42,107], sill:68, walk:81, patio:99 } as const;
export const guardLane = { sill:95, crossing:123 };
export const eastLots: Record<string, Plot> = {
  vice: { lot: [1664, 732, 162, 112], art: [136, 94], door: [68, 88 * 0.8, 10, 16] },
  island: { lot: [2016, 944, 288, 150], art: [224, 108], door: [112, 67, 10, 22] },
  airport: entrance(expanded.airport,[544,132],272,126),
  base: entrance([1904,340,158,138],[148,140],74,guardLane.sill),
  trailers: entrance([1712,332,156,142],[148,128],camp.doors[1],camp.sill,cityScale.homeOpening),
  borough: { lot: [1712, 552, 156, 164], art: [148, 150], door: [74, 144, 10, 22] },
  redstreet: { lot: [1904, 552, 154, 164], art: [148, 150], door: [74, 144, 10, 22] },
};
export function eastThreshold(site:string) {
  const [x,y]=eastLots[site].door;
  return yardPoint(site,x,y);
}

export function yardPoint(site:string,x:number,y:number):[number,number] {
  const {
    lot: [, , w, h],
    art: [width, height],
  } = eastLots[site];
  return [(x / width - 0.5) * w * 2, (y / height - 1) * h * 2];
}

// Keep the full 20-unit baggage cart to the right of the training yard path.
export function yardCart(t: number) {
  return 111 + 7 * Math.cos(t * 1.1);
}

// In terminal artwork coordinates. The bus stays below the runway lights,
// above the hangar eaves and clear of the observation deck on the right.
export function apronShuttle(t: number) {
  return Math.round(88 + 17 * Math.sin(t * .55));
}

export function terminalEntry() {
  const [centre, sill, half, rise] = eastLots.airport.door;
  const canopy = sill - rise - 4;
  const sidelight = 11 - half - 1;
  return { canopy, sidelight, jambs: [centre - 11, centre + half + 1] };
}
