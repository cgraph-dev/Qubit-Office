import { expect, it } from 'vitest';
import { activityDuration, admitVisitors, benchRotation, canJoin, type Activity } from './activities';
import { directions, lots } from './harbor';
import { outdoors } from './outdoors';
import { advanceWalker, queueEntrances, queueWalkers } from './yielding';

const activities = ['court', 'football', 'pingpong', ...outdoors];

// Exercise the last stretch of the real approach, including the frame cap
// and the slower clock used while viewing a building.
for (const dt of [1 / 30, 0.075, 0.09]) {
  it('admits six walkers in rounds at every outdoor activity at ' + dt + ' s per tick', () => {
    const next = benchRotation();
    for (const site of activities) {
      const [x, y] = lots[site];
      const path = directions(lots.tower[0], lots.tower[1], x, y);
      const group = new Map(
        Array.from({ length: 6 }, (_, index) => {
          const start = path.length - 2 - 8 * (index + 1);
          expect(start, site).toBeGreaterThanOrEqual(0);
          return [
            String(index),
            {
              x: path[start],
              y: path[start + 1],
              route: path.slice(start + 2),
              destination: site,
            },
          ] as const;
        }),
      );
      const games = new Map<string, Activity>();
      const rounds = new Set<Activity>();
      for (let t = 0; t < 100; t += dt) {
        const last = games.get(site);
        if (last && t - last.start >= activityDuration(site)) games.delete(site);
        admitVisitors(site, x, y, t, group, games, next);
        const game = games.get(site);
        if (game) rounds.add(game);
        if (![...group.values()].some((p) => p.destination)) break;
        const held = queueWalkers(group.values());
        const occupied = game && !canJoin(site, game, t) ? [site] : [];
        queueEntrances(group.values(), new Set(occupied), [], held);
        for (const p of group.values()) if (p.route.length && !held.has(p)) advanceWalker(p, dt);
      }
      const admissions = [...rounds].map((g) => (g.partner ? [g.id, g.partner] : [g.id]));
      expect(admissions.flat(), site).toEqual([...group.keys()]);
      expect(admissions.length, site).toBe(site === 'pool' || site === 'marina' ? 6 : 3);
    }
  });
}

it('uses all bench positions even when venues always run in the same order', () => {
  const next = benchRotation();
  for (let round = 0; round < 12; round++) {
    for (const site of ['court', 'football', 'park', 'garden', 'farm']) {
      const [x, y] = lots[site];
      const games = new Map<string, Activity>();
      const group = new Map(['first', 'second'].map((id) => [id, { x, y, route: [], destination: site }]));
      admitVisitors(site, x, y, round * 12, group, games, next);
      expect(games.get(site), site).toMatchObject({
        bench: round,
        id: 'first',
        partner: 'second',
      });
    }
  }
});
