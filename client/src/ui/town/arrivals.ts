type Street = { walkable(x: number, y: number): boolean };
type Position = { x: number; y: number };

// Use only connected sidewalk cells, in order of distance from reception.
// Space both sides of the doorway, including when a later snapshot adds a group.
export function arrivalSlots(grid: Street, x: number, y: number) {
  const queue = [{ x, y }];
  const seen = new Set([x + ',' + y]);
  const slots: Position[] = [];
  for (let i = 0; i < queue.length && slots.length < 64; i++) {
    const p = queue[i];
    if (i && Math.hypot(p.x - x, p.y - y) >= 24 && slots.every((s) => Math.hypot(s.x - p.x, s.y - p.y) >= 24))
      slots.push(p);
    for (const [a, b] of [
      [p.x + 8, p.y],
      [p.x - 8, p.y],
      [p.x, p.y + 8],
      [p.x, p.y - 8],
    ]) {
      const key = a + ',' + b;
      if (seen.has(key) || !grid.walkable(a / 8, b / 8)) continue;
      seen.add(key);
      queue.push({ x: a, y: b });
    }
  }
  return slots;
}
export function freeArrival(slots: Position[], occupied: Position[]) {
  return slots.find((p) => occupied.every((a) => Math.hypot(a.x - p.x, a.y - p.y) >= 22));
}

// The HQ door and the sidewalk are one narrow path. Reserve the entire
// approach until the previous visitor has cleared its public endpoint.
export function exitAvailable(
  x: number, y: number, clock: number,
  visitors: Iterable<Position & { outside: string; inside: string; pause: number; leaveAt: number; route: number[] }>,
) {
  for (const p of visitors) {
    if (p.outside === 'tower' || (p.inside === 'tower' && p.pause - clock <= 1.6)) return false;
    if (p.inside || p.outside || p.leaveAt > clock) continue;
    if (Math.hypot(p.x - x, p.y - y) < 22) return false;
    // Leave room for the incoming visitor before they reach the gate.
    if (p.route.length && p.route.length <= 8 && p.route.at(-2) === x && p.route.at(-1) === y)
      return false;
  }
  return true;
}
