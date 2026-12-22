import { elevationTarget } from './cityScale';
import { setback } from './forecourt';
// North/south ground foreshortening. West/east distances and vertical art
// keep their native scale. Both hit tests and culling use the same camera.
export const groundPitch = 0.86;

// Surveyed rear limits include the uphill curb and space for pedestrians.
// Keep the original lot and entrance for navigation and hit testing.
const rearLimit: Record<string,number> = {
  tower:449, hall:166, hotel:166, police:211, cafe:357, bank:345,
  exchange:334, brokerage:334, tech:427, arcade:447, suburb:45, homes:192,
  depot:517, prison:630, fire:630,
  studio:197, cinema:197, cabaret:396, alley:396,
};

// A roof may rise above its own back wall, but leave the front steps and
// walk of the next address visible. All distances here are in harbor units.
export function facadeHeight(id: string, lots: Record<string, [number, number, number, number]>) {
  const [x, y, w, height] = lots[id];
  let h = height;
  if (!['cave', 'dungeon', 'hospital'].includes(id)) h += Math.min(8, Math.round(h * 0.1));
  // Reserve a walk between the kerb and the entrance. Keep the hospital
  // landing pad at the projected elevation used by rescueFlight.
  const d = setback(id);
  if (id === 'hospital') return height - (d * groundPitch) / 0.85;
  h -= Math.round(d * 0.53);
  // The airport promenade and the east-west roads run immediately
  // behind these plots, independently of the next northern doorway.
  h = elevationTarget(id) ?? h;
  // Measure from the projected door to the far sidewalk, including roof trim.
  const rear = rearLimit[id];
  if (rear !== undefined) h = Math.min(h, Math.floor((y-d-rear)*groundPitch));
  for (const [otherX, otherY] of Object.values(lots)) {
    if (otherY >= y || Math.abs(otherX - x) >= w / 2 + 10) continue;
    h = Math.min(h, Math.floor((y - d - otherY - 10) * groundPitch));
  }
  return h;
}

// Width available between the neighbouring approach lanes. Coordinates
// remain fixed so widening a shop never moves its gate or transit stop.
const spans: Record<string, number> = {
  tower: 108,
  market: 72,
  police: 110,
  station: 112,
  cafe: 66,
  cinema: 90,
  cabaret: 98,
  arcade: 70,
  alley: 90,
  exchange: 94,
  brokerage: 76,
  bank: 79,
  tech: 95,
  studio: 98,
  restaurant: 92,
  suburb: 112,
  homes: 94,
  school: 104,
  castle: 96,
};
// Some surveyed lots include service drives. Leave those outside the walls.
const wallLimit:Record<string,number>={
  depot:190, prison:80, fire:114, hospital:130, market:72, arcade:58,
  restaurant:92, hall:96, police:110,
};
export function frontageWidth(id: string, width: number) {
  return Math.min(wallLimit[id] ?? Infinity, Math.max(width, spans[id] ?? 0));
}
