import type { Point } from './routes';

// Front-row chairs face the screen. Smaller lounges have two conversation
// seats instead. Keep the centre column open for the door and service queue.
export function loungeSeats() {
  const claimed = new Map<string, number>();
  let floor = '';
  function sync(room: string, place: string, ids: readonly string[]) {
    if (room !== floor) claimed.clear();
    floor = room;
    const columns = ['cafe', 'hotel', 'restaurant'].includes(place) ? [10, 14] : [10, 14, 15, 11, 13];
    const present = new Set(ids);
    for (const id of claimed.keys()) if (!present.has(id)) claimed.delete(id);
    const taken = new Set(claimed.values());
    for (const id of ids) {
      if (claimed.has(id)) continue;
      const col = columns.find((x) => !taken.has(x));
      if (col === undefined) break;
      taken.add(col);
      claimed.set(id, col);
    }
    return claimed as ReadonlyMap<string, number>;
  }
  function home(id: string, desk: number): Point {
    if (desk >= 0) return [[5, 12, 19][desk], 0];
    const col = claimed.get(id);
    return col === undefined ? [12, 9] : [col, 6];
  }
  return { sync, home, clear: () => claimed.clear() };
}
