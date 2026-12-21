import { setback } from './forecourt';
// North/south ground foreshortening. West/east distances and vertical art
// keep their native scale. Both hit tests and culling use the same camera.
export const groundPitch = 0.86;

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
  if (id === 'school') return 92;
  if (id === 'castle') return 98;
  if (['tower', 'police', 'station', 'tech', 'homes', 'prison'].includes(id)) h += 9;
  for (const [otherX, otherY] of Object.values(lots)) {
    if (otherY >= y || Math.abs(otherX - x) >= w / 2 + 10) continue;
    h = Math.min(h, Math.floor((y - d - otherY - 10) * groundPitch));
  }
  return h;
}

// Width available between the neighbouring approach lanes. Coordinates
// remain fixed so widening a shop never moves its gate or transit stop.
const spans: Record<string, number> = {
  tower: 142,
  market: 94,
  police: 126,
  station: 112,
  cafe: 71,
  cinema: 110,
  cabaret: 110,
  arcade: 70,
  alley: 110,
  exchange: 94,
  brokerage: 76,
  bank: 79,
  tech: 96,
  studio: 112,
  restaurant: 112,
  suburb: 112,
  homes: 118,
  school: 104,
  castle: 96,
};
export function frontageWidth(id: string, width: number) {
  return Math.max(width, spans[id] ?? 0);
}
