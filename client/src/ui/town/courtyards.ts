import { creekSeats } from './ridge';
// Service buildings have a short setback for visitors. The seat backs clear
// the front steps and their access spurs stop before the pedestrian throughway.
export const courtyards = [
  { site: 'police', seat: [1928, 592], walk: 304 },
  { site: 'police', seat: [2056, 592], walk: 304 },
  { site: 'hospital', seat: [1704, 560], walk: 284 },
  { site: 'market', seat: [1240, 1032], walk: 524 },
] as const;
export const birdSeats = courtyards.map((row) => row.seat);
export const birdWalks = [...birdSeats, ...creekSeats];
export function birdSeat(point: readonly number[]) {
  return birdWalks.some(([x, y]) => point[0] === x && point[1] === y);
}

// Birds approach the first seated visitor, hop between crumbs, then leave.
export function sparrows(c: CanvasRenderingContext2D, elapsed: number, x: number, y: number) {
  c.save();
  c.translate(x, y);
  const box = (x: number, y: number, w: number, h: number, color: string) => {
    c.fillStyle = color;
    c.fillRect(Math.round(x), Math.round(y), w, h);
  };
  for (const side of [-1, 1]) {
    const t = (elapsed + 10 - side * 0.55) % 10;
    const flight = Math.max(0, 1 - Math.min(t, 10 - t) / 1.8);
    const hop = Math.max(0, Math.sin(t * 5));
    const u = side * (8 + flight * 26 + Math.sin(t * 2) * 4);
    const v = 6 - flight * 24 - hop * 2;
    box(u - 4, 6, 8, 2, '#26263540');
    box(u - 3, v - 4, 6, 4, '#583b39');
    box(u - 2, v - 3, 4, 2, '#c58148');
    const head = v - 6 + (hop === 0 && !flight ? 3 : 0);
    box(u - side * 3 - 2, head, 4, 4, '#765047');
    box(u - side * 3, head + 1, 1, 1, '#faf1ce');
    box(u - side * 5 - 1, head + 2, 2, 1, '#eca633');
    box(u + side * 2 - 2, v - 4 - (flight ? Math.sin(t * 21) * 3 : 0), 4, 2, '#46303b');
  }
  c.restore();
}
