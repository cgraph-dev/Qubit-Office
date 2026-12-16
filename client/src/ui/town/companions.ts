// Local to the open city. No provider messages, inferred personal data or saved agent IDs.
export function companions() {
  const lastBreak = new Map<string, Map<string, number>>();
  let sequence = 0;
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
    seated(a:string,b:string) {
      sequence++;
      for (const [x,y] of [[a,b],[b,a]]) {
        const times = lastBreak.get(x) ?? new Map<string,number>();
        times.set(y,sequence);
        lastBreak.set(x,times);
      }
    },
    invite(id: string, eligible: (other: string) => boolean) {
      const friends = ties.get(id);
      if (!friends) return;
      let best: string | undefined,
        score = 0, oldest = Infinity;
      for (const [other, weight] of friends) {
        const at = lastBreak.get(id)?.get(other) ?? 0;
        if ((at < oldest || (at === oldest && weight > score)) && eligible(other)) {
          oldest = at;
          best = other;
          score = weight;
        }
      }
      return best;
    },
  };
}
