// Device-local simulation memory. Never serialize names, session IDs, prompts or jobs.
const groups = [
  'cafe restaurant market farm hotel',
  'park garden homes suburb island trailers hotel',
  'football court beach pingpong pool forest',
  'cinema theatre square hall arcade studio cafe',
].map((s) => new Set(s.split(' ')));
const minute = 60000;
type Day = {
  at: number;
  needs: number[];
  recent: string[];
  bonds: [string, number][];
};
const keyOf = (id: string) => {
  let n = 2166136261;
  for (let i = 0; i < id.length; i++)
    n = Math.imul(n ^ id.charCodeAt(i), 16777619);
  return (n >>> 0).toString(36);
};

export function rhythms(
  storage: Pick<Storage, 'getItem' | 'setItem'> | undefined,
  demo: boolean,
  now = Date.now,
) {
  const name = 'qubit-city:routines:1:' + (demo ? 'demo' : 'live');
  const days = new Map<string, Day>();
  let dirty = false;
  try {
    const rows = JSON.parse(storage?.getItem(name) ?? '[]');
    for (const [k, d] of rows.slice(-256)) {
      if (
        /^[a-z0-9]{1,7}$/.test(k) &&
        Number.isFinite(d.at) &&
        now() - d.at < 7 * 1440 * minute &&
        Array.isArray(d.needs) &&
        d.needs.length === 4 &&
        d.needs.every(Number.isFinite) &&
        Array.isArray(d.recent) &&
        d.recent.every((s: unknown) => typeof s === 'string') &&
        Array.isArray(d.bonds) &&
        d.bonds.every(
          (b: unknown[]) =>
            Array.isArray(b) &&
            typeof b[0] === 'string' &&
            Number.isFinite(b[1]),
        )
      )
        days.set(k, d);
    }
  } catch {
    /* Missing or blocked storage starts a fresh routine. */
  }
  function day(id: string) {
    const k = keyOf(id),
      at = now();
    const d: Day = days.get(k) ?? {
      at,
      needs: [0.3, 0.25, 0.25, 0.3],
      recent: [],
      bonds: [],
    };
    const elapsed = Math.max(0, at - d.at) / minute;
    d.needs = d.needs.map((n, i) =>
      Math.min(1, Math.max(0, n + elapsed / [40, 55, 33, 45][i])),
    );
    d.at = at;
    days.delete(k);
    days.set(k, d);
    if (days.size > 256) days.delete(days.keys().next().value!);
    return d;
  }
  return {
    prefer(id: string, hour: number, rain: boolean) {
      const d = day(id);
      // Offset each person's meal and sleep schedule by up to an hour.
      const h = (hour + 23 + (parseInt(keyOf(id), 36) % 3)) % 24;
      const slot =
        h < 6 || h >= 22
          ? 1
          : h < 10 || (h >= 12 && h < 14) || (h >= 18 && h < 20)
            ? 0
            : h < 17
              ? 2
              : 3;
      const weights = d.needs.map((n, i) => n + (i === slot ? 0.39 : 0));
      return (site: string) => {
        let score = 0;
        groups.forEach((g, i) => {
          if (g.has(site)) score = Math.max(score, weights[i]);
        });
        if (
          rain &&
          ['park', 'beach', 'forest', 'court', 'football'].includes(site)
        )
          score *= 0.25;
        return (1 + score * score * 6) * (d.recent.includes(site) ? 0.12 : 1);
      };
    },
    visit(id: string, site: string) {
      const d = day(id);
      d.recent = [...d.recent.filter((s) => s !== site), site].slice(-6);
      d.needs = d.needs.map((n, i) =>
        groups[i].has(site) ? 0 : Math.min(1, n + 0.12),
      );
      dirty = true;
    },
    bond(id: string, other: string) {
      const d = day(id),
        k = keyOf(other);
      const n = d.bonds.find((b) => b[0] === k)?.[1] ?? 0;
      d.bonds = d.bonds.filter((b) => b[0] !== k).slice(-11);
      d.bonds.push([k, Math.min(20, n + 1)]);
      d.needs[3] = 0;
      dirty = true;
    },
    ties(id: string) {
      return days.get(keyOf(id))?.bonds ?? [];
    },
    keyOf,
    flush() {
      if (!dirty) return;
      try {
        storage?.setItem(name, JSON.stringify([...days]));
      } catch {
        /* Memory only. */
      }
      dirty = false;
    },
  };
}
