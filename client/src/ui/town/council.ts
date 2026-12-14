// One board, two fixed seats. A visit can join once, including if interrupted.
// Arrival and departure are driven by city time, independent of the camera.
const passAt = 4;
const duration = 8;

// Both actors walk to the centre, exchange one plan and return to their marks.
// The paper follows the giver's hand up to contact and the recipient's after.
export function planPass(seconds: number) {
  const offset = Math.abs(seconds - passAt);
  const approach = Math.min(1, Math.max(0, (1.2 - offset) / 1.1));
  const gap = 57 - 44 * approach;
  const hand = (seconds < passAt ? -1 : 1) * (gap - 13);
  return { gap, hand, moving: approach > 0 && approach < 1 };
}

export function councilBoard(onPass?: (from: string, to: string) => void) {
  const served = new Map<string, number>();
  let pair: { speakers: [string, string]; start: number; passed: boolean } | undefined;
  return (now: number, visitors: readonly string[], lookup: (id: string) => {entered: number; pause: number}) => {
    for (const [id, entered] of served)
      if (!visitors.includes(id) || lookup(id).entered !== entered) served.delete(id);
    if (pair && (now < pair.start || pair.speakers.some(id => !served.has(id) || lookup(id).pause < pair!.start + duration)))
      pair = undefined;
    if (pair && !pair.passed && now - pair.start >= passAt) {
      pair.passed = true;
      onPass?.(...pair.speakers);
    }
    if (pair && now - pair.start >= duration) pair = undefined;
    if (!pair) {
      const waiting = [...new Set(visitors)].filter(id => !served.has(id) && lookup(id).pause >= now + duration)
        .sort((a,b) => lookup(a).entered - lookup(b).entered || a.localeCompare(b));
      if (waiting.length >= 2) {
        pair = { speakers: [waiting[0], waiting[1]], start: now, passed: false };
        for (const id of pair.speakers) served.set(id, lookup(id).entered);
      }
    }
    return pair;
  };
}
