import { districtStyle, finishes } from '../../world/layout/roomStyle';
import { embroider } from '../../world/render/venueCrests';
import { pavingStone } from './exteriorPlans';
import { bed } from './horticulture';

// Depth in harbor units. The two vehicle bays and bespoke plots have their
// own drives. The public gate stays on the sidewalk when the facade moves.
const depths: Record<string, number> = {
  tower: 16,
  market: 12,
  hall: 14,
  hotel: 14,
  police: 12,
  hospital: 12,
  theatre: 10,
  station: 10,
  cafe: 12,
  school: 11,
  cinema: 18,
  cabaret: 18,
  arcade: 12,
  alley: 18,
  exchange: 11,
  brokerage: 11,
  bank: 12,
  tech: 14,
  studio: 18,
  restaurant: 6,
  suburb: 12,
  homes: 10,
  prison: 12,
};
export function setback(id: string) {
  return depths[id] ?? 0;
}
export function forecourt(c: CanvasRenderingContext2D, id: string, x: number, y: number, w: number) {
  const d = setback(id);
  if (!d) return;
  c.save();
  c.translate(x, y);
  const half = Math.floor(w * 0.46);
  const tile = (u: number, v: number, width: number, h: number, col: string) => {
    c.fillStyle = col;
    c.fillRect(u, v, width, h);
  };
  const style = districtStyle(id);
  const [ink, enamel, brass, light] = finishes[style];
  const stone = pavingStone[style];
  c.beginPath();
  c.rect(-half, -d, half * 2, d + 2);
  c.clip();
  tile(-half, -d, half * 2, d + 2, ink);
  const pitch = style === 'hearth' ? 12 : style === 'theatre' ? 4 : 6;
  for (let i = 0; i < d + 2; i += 4) {
    for (let j = -half; j < half; j += pitch) {
      tile(j, i - d, pitch - .25, 3.75, stone[((j + half) / pitch + i / 4) & 1]);
      tile(j, i - d, pitch - .25, .45, '#fff8dd99');
    }
  }
  // The door steps cover the first five units. Keep the centre passable.
  tile(-11, -d, 22, d + 2, enamel);
  for (const sign of [-1, 1]) {
    tile(sign * 10 - .5, -d, 1, d + 2, brass);
    tile(sign * 9 - .25, -d, .5, d + 2, ink);
    const x = sign * (half - 6);
    if (style === 'studio' || style === 'transit') {
      // Paired recessed guide lights and protective bollards.
      for (const u of [x - 3, x + 3]) {
        tile(u - 2, -6, 4, 5, ink);
        tile(u - 1, -6, 2, 4, enamel);
        tile(u - 2, -6, 4, 1, light);
        tile(u - 2, -4, 4, .75, brass);
      }
    } else {
      c.save();
      c.translate(x, 0);
      c.scale(.5, Math.min(.5, d / 18));
      bed(c, -11, 0, 22, { civic: 3, theatre: 2, hearth: 1, grove: 0, coast: 3, crystal: 2 }[style]);
      c.restore();
    }
  }
  if (d >= 10) {
    c.translate(0, -5);
    c.scale(.48, .6);
    embroider(c, id, 0, 0, brass, light);
  }
  c.restore();
}
