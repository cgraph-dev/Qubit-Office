// One board, two fixed seats. A visit can join once, including if interrupted.
// Arrival and departure are driven by city time, independent of the camera.
export function councilBoard() {
  const served = new Map<string, number>();
  let pair: { speakers: [string, string]; start: number } | undefined;
  return (now: number, visitors: readonly string[], lookup: (id: string) => {entered: number; pause: number}) => {
    for (const [id, entered] of served)
      if (!visitors.includes(id) || lookup(id).entered !== entered) served.delete(id);
    if (pair && (now < pair.start || now - pair.start >= 8 || pair.speakers.some(id => !served.has(id))))
      pair = undefined;
    if (!pair) {
      const waiting = visitors.filter(id => !served.has(id) && lookup(id).pause >= now + 8)
        .sort((a,b) => lookup(a).entered - lookup(b).entered || a.localeCompare(b));
      if (waiting.length >= 2) {
        pair = { speakers: [waiting[0], waiting[1]], start: now };
        for (const id of pair.speakers) served.set(id, lookup(id).entered);
      }
    }
    return pair;
  };
}
