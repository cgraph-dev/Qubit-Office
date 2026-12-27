import { circulate, deflectThroughTraffic } from './precinctCircle';
function distanceToLink(x:number,y:number){return Math.max(0,Math.abs(x-534)-24,Math.abs(y-578)-42)}
// Cache the midpoint and bearing between two points on the offset lane.
// A single tangent at the vehicle centre swings the rear into oncoming traffic.
type Sample = { x: number; y: number; angle: number };

export function drivingLine(path: Sample[], route: number, reverse = false, divided = false): Sample[] {
  const open = route === 3;
  const lane = path.map(({ x, y, angle }) => {
    // The coastal bus and the eastern circuit meet on the S bend.
    // Open out both approaches gradually, keeping the same centre line.
    const relief = Math.max(0, Math.min(1, (x-875)/36, (1070-x)/30, (y-323)/28, (513-y)/36));
    const link = reverse ? 0 : 4.5 * Math.max(0, 1 - distanceToLink(x,y) / 32);
    const highwayWidth = 6 + 5.5*Math.max(0,Math.min(1,(y+216)/160));
    const offset = (divided ? 0 : open ? highwayWidth : 8 + 2.7 * relief + link) * (reverse ? -1 : 1);
    return { x: x - offset * Math.sin(angle), y: y + offset * Math.cos(angle) };
  });
  function point(i: number) {
    const n = lane.length;
    return lane[open ? Math.max(0, Math.min(n - 1, i)) : (i + n) % n];
  }
  const poses = lane.map(({ x, y }, i) => {
    const distance = Math.max(Math.abs(x - 534) - 30, Math.abs(y - 578) - 50, 0);
    const span = 11 + Math.max(0, 9 - Math.floor(distance / 4));
    const a = point(i - span), b = point(i + span);
    return {
      x: (a.x + b.x) / 2,
      y: (a.y + b.y) / 2,
      angle: Math.atan2(b.y - a.y, b.x - a.x) + (reverse ? Math.PI : 0),
    };
  });
  return route === 1 ? circulate(poses,reverse) : deflectThroughTraffic(poses, reverse);
}
