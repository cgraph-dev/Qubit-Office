// Plan units. Ferry-sized traffic stays offshore. Small craft pass below
// the four spans in a common fairway south of the berths and tea garden.
export const marinaSpans = [
  { left:2468, right:2552, walks:[2480,2540] },
  { left:2790, right:2826, walks:[2816] },
  { left:3272, right:3296, walks:[3284] },
  { left:3702, right:3738, walks:[3728] },
] as const;
export const docks = [
  { club:2620, piers:[2620,2716], end:232 },
  { club:2912, piers:[2896,2992,3088,3184], end:248 },
  { club:3800, piers:[3808,3912], end:240 },
] as const;
export const pierCenters = docks.flatMap(({piers}) => [...piers]);
export const dockWalks = docks.flatMap(({piers,end}) => piers.map(x =>
  [x-4,164,x-4,end,x+4,end,x+4,164]));
export const fairway = [260,288] as const;
export const islandSeat = [3476,232] as const;

// Continue the western coastline into the inlet and back out again.
// The sea, map silhouette and paving clip all use this same contour.
export const inlet =
  'V298 Q2456 294 2476 294 H2560 C2620 294 2644 306 2704 306 ' +
  'H3060 Q3150 306 3240 300 T3440 302 Q3520 308 3630 303 ' +
  'T3900 300 Q3992 300 3992 238 Q3992 184 3920 184 H3800 ' +
  'C3732 184 3692 193 3632 193 Q3500 183 3380 194 ' +
  'Q3300 184 3170 184 H2910 C2820 184 2820 204 2730 192 ' +
  'Q2560 166 2560 232 H2476 Q2456 232 2456 226 ';

// Constant speed along the straights, with half-circle turns in the
// wider pools at the head and mouth. The bow follows the tangent.
const west = 2440, east = 3928, radius = 8;
const straight = east - west, turn = Math.PI * radius;
export const launchPeriod = 2 * (straight + turn) / 40;
export function marinaLaunch(t: number) {
  const d = (t % launchPeriod) * 40;
  const half = straight + turn;
  const outbound = d >= half;
  const along = outbound ? d - half : d;
  const sign = outbound ? -1 : 1;
  const angle = Math.max(0,along-straight)/radius;
  const mid = (fairway[0]+fairway[1])/2;
  return {
    x:(outbound ? east : west) + sign*(Math.min(straight,along)+radius*Math.sin(angle)),
    y:mid-sign*radius*Math.cos(angle),
    heading:angle+(outbound ? Math.PI : 0),
  };
}
