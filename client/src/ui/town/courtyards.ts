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

// Keep the wings, hops and approach continuous at the ten-second loop.
export function sparrowPose(elapsed: number, side: number) {
  const t = ((elapsed - side * .55) % 10 + 10) % 10;
  const phase = t * Math.PI / 5;
  const lift = Math.max(0, 1 - Math.min(t, 10 - t) / 1.8);
  const flight = lift * lift * (3 - 2 * lift);
  const hop = Math.max(0, Math.sin(phase * 8)) * (1 - flight);
  const x = side * (10 + flight * 26 + Math.sin(phase * 3) * 4);
  const y = 6 - flight * 24 - hop * 2;
  const peck = Math.max(0, -Math.sin(phase * 8)) ** 3 * (1 - flight);
  return { x, y, flight, peck, wing: Math.sin(phase * 34) * flight };
}

// Birds approach the first seated visitor, hop between crumbs, then leave.
export function sparrows(c: CanvasRenderingContext2D, elapsed: number, x: number, y: number) {
  for (const side of [-1, 1]) {
    const pose = sparrowPose(elapsed, side);
    c.save();
    c.translate(Math.round(x + pose.x), Math.round(y + pose.y));
    c.scale(side, 1);
    const box = (u: number, v: number, w: number, h: number, color: string) => {
      c.fillStyle = color;
      c.fillRect(u, v, w, h);
    };
    const shadow = Math.round(6 - pose.y);
    box(-3, shadow, 7, 2, pose.flight > .4 ? '#26263526' : '#26263550');
    if (pose.flight < .05) {
      box(-2, -1, 1, 2, '#95502f');
      box(1, -1, 1, 2, '#95502f');
    }
    box(2, -4, 4, 2, '#46303b');
    box(5, -5, 2, 1, '#835544');
    box(-3, -5, 7, 4, '#583b39');
    box(-3, -3, 5, 2, '#db9457');
    box(-2, -2, 4, 2, '#ffe2a6');
    const head = -7 + Math.round(4 * pose.peck);
    box(-5, head + 1, 5, 3, '#765047');
    box(-4, head, 4, 1, '#ac7041');
    box(-5, head + 1, 3, 1, '#ffe3b7');
    box(-4, head + 2, 1, 1, '#241a30');
    box(-7, head + 3, 2, 1, '#eca633');
    const tip = Math.round(5 * pose.wing);
    box(0, -5 + Math.round(tip / 2), 4, 3, '#46303b');
    box(1, -5 + tip, 4, 2, '#986343');
    box(2, -5 + tip, 2, 1, '#ecb370');
    c.restore();
  }
}
