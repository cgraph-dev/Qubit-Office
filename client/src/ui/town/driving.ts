// Cache the midpoint and bearing between two points on the offset lane.
// A single tangent at the vehicle centre swings the rear into oncoming traffic.
type Sample = { x: number; y: number; angle: number };

export function drivingLine(path: Sample[], route: number, reverse = false): Sample[] {
  const open = route === 3;
  const offset = (open ? 8 : 6.6) * (reverse ? -1 : 1);
  const lane = path.map(({ x, y, angle }) => ({
    x: x - offset * Math.sin(angle),
    y: y + offset * Math.cos(angle),
  }));
  function point(i: number) {
    const n = lane.length;
    return lane[open ? Math.max(0, Math.min(n - 1, i)) : (i + n) % n];
  }
  return lane.map(({ x, y }, i) => {
    const distance = Math.max(Math.abs(x - 534) - 30, Math.abs(y - 578) - 50, 0);
    const span = 9 + Math.max(0, 8 - Math.floor(distance / 4));
    const a = point(i - span), b = point(i + span);
    return {
      x: (a.x + b.x) / 2,
      y: (a.y + b.y) / 2,
      angle: Math.atan2(b.y - a.y, b.x - a.x) + (reverse ? Math.PI : 0),
    };
  });
}
