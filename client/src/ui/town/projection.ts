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
  for (const [otherX, otherY] of Object.values(lots)) {
    if (otherY >= y || Math.abs(otherX - x) >= w / 2 + 10) continue;
    h = Math.min(h, Math.floor((y - d - otherY - 10) * groundPitch));
  }
  return h;
}
