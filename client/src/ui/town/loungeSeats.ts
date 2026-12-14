import type { Point } from './routes';

// Front-row chairs face the screen. Smaller lounges have two conversation
// seats instead. Keep the centre column open for the door and service queue.
export function loungeSeats() {
  const claimed = new Map<string, number>();
  // Keep the doorway (12,9) and the cross aisle (row 6) clear. People
  // waiting behind the chairs keep their place even if the snapshot reorders.
  const standing = new Map<string, number>();
  const bays = [9, 16, 11, 14];
  const line = new Set<string>();
  function clear() {
    claimed.clear();
    standing.clear();
    line.clear();
  }
  let floor = '';
  function sync(room: string, place: string, ids: readonly string[]) {
    if (room !== floor) clear();
    floor = room;
    const columns = ['cafe', 'hotel', 'restaurant'].includes(place) ? [10, 14] : [10, 14, 15, 11, 13];
    const present = new Set(ids);
    for (const id of claimed.keys()) if (!present.has(id)) claimed.delete(id);
    for (const id of line) if (!present.has(id)) line.delete(id);
    for (const id of ids) line.add(id);
    const taken = new Set(claimed.values());
    for (const id of line) {
      if (claimed.has(id)) continue;
      const col = columns.find((x) => !taken.has(x));
      if (col === undefined) break;
      taken.add(col);
      claimed.set(id, col);
    }
    for (const id of standing.keys()) if (!present.has(id) || claimed.has(id)) standing.delete(id);
    const occupied = new Set(standing.values());
    for (const id of line) {
      if (claimed.has(id) || standing.has(id)) continue;
      const col = bays.find(x => !occupied.has(x));
      if (col === undefined) break;
      standing.set(id, col);
      occupied.add(col);
    }
    return claimed as ReadonlyMap<string, number>;
  }
  function home(id: string, desk: number): Point {
    if (desk >= 0) return [[5, 12, 19][desk], 0];
    const col = claimed.get(id);
    return col === undefined ? [standing.get(id) ?? 12, 9] : [col, 6];
  }
  return { sync, home, clear, standing: standing as ReadonlyMap<string, number> };
}

// A single visitor has the aisle, shared table and shelf until the walk ends.
// Reordering the snapshot must never move a newcomer ahead of a waiting guest.
export function loungeTurns() {
  const rounds = new Map<string, number>();
  function sync(ids: readonly string[]) {
    const present = new Set(ids);
    for (const id of rounds.keys()) if (!present.has(id)) rounds.delete(id);
    for (const id of ids) if (!rounds.has(id)) rounds.set(id, 0);
  }
  function finish(id: string) {
    const count = rounds.get(id);
    if (count === undefined) return;
    rounds.delete(id);
    rounds.set(id, count + 1);
  }
  return {
    sync, finish,
    first: () => rounds.keys().next().value,
    round: (id: string) => rounds.get(id) ?? 0,
    clear: () => rounds.clear(),
  };
}
