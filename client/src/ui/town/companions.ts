// Local to the open city. No provider messages, inferred personal data or saved agent IDs.
export function companions() {
  const ties = new Map<string, Map<string, number>>();
  function strengthen(a: string, b: string) {
    const friends = ties.get(a) ?? new Map<string, number>();
    friends.set(b, Math.min(20, (friends.get(b) ?? 0) + 1));
    ties.set(a, friends);
  }
  return {
    completed(a: string, b: string) {
      if (!a || !b || a === b) return;
      strengthen(a, b);
      strengthen(b, a);
    },
    knows(a: string, b: string) {
      return !!ties.get(a)?.has(b);
    },
    invite(id: string, eligible: (other: string) => boolean) {
      const friends = ties.get(id);
      if (!friends) return;
      let best: string | undefined,
        score = 0;
      for (const [other, weight] of friends) {
        if (weight > score && eligible(other)) {
          best = other;
          score = weight;
        }
      }
      return best;
    },
  };
}
