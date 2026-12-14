import { expect, it } from 'vitest';
import { activityDuration, admitVisitors, canJoin, type Activity } from './activities';
import { queueEntrances } from './yielding';
import { lots } from './harbor';

for (const site of ['garden', 'farm', 'park', 'court', 'football', 'pingpong', 'beach', 'pool', 'marina']) {
  it(site + ' admits only its capacity and retains the next arrivals for another round', () => {
    const [x, y] = lots[site];
    const people = new Map(
      ['first', 'second', 'third', 'fourth'].map((id) => [
        id,
        { destination: site, route: [] as number[], x, y },
      ]),
    );
    const games = new Map<string, Activity>();
    const admit = (t: number) => admitVisitors(site, x, y, t, people, games, () => 2);
    const single = site === 'pool' || site === 'marina';
    admit(3);
    const active = games.get(site)!;
    expect(active.id).toBe('first');
    expect(active.partner).toBe(single ? undefined : 'second');
    expect(canJoin(site, active, 3)).toBe(false);
    expect(people.get('first')!.destination).toBe('');
    expect(people.get('second')!.destination).toBe(single ? site : '');
    expect(people.get('third')!.destination).toBe(site);
    games.clear();
    admit(3 + activityDuration(site));
    expect(games.get(site)?.id).toBe(single ? 'second' : 'third');
  });
}
it('waits for the gate, allows a late partner, then keeps the next visitor back until release', () => {
  const games = new Map<string, Activity>();
  const gate = { x: 0, y: 0, destination: 'garden', route: [] as number[] };
  const second = { ...gate, x: -8, route: [0, 0] };
  const third = { ...gate, x: -24, route: [-16, 0, -8, 0, 0, 0] };
  const walkers = new Map([
    ['a', gate],
    ['b', second],
    ['c', third],
  ]);
  const admit = (t: number) => admitVisitors('garden', 0, 0, t, walkers, games, () => 1);
  admit(0);
  expect(games.get('garden')!.partner).toBeUndefined();
  expect(canJoin('garden', games.get('garden')!, 2.1)).toBe(false);
  second.route = [];
  second.x = 0;
  admit(1);
  expect(games.get('garden')).toMatchObject({ partner: 'b', joined: 1 });
  const held = new Set<typeof third>();
  queueEntrances(walkers.values(), new Set(games.keys()), [], held);
  expect([...held]).toEqual([third]);
  games.clear();
  held.clear();
  queueEntrances(walkers.values(), new Set(games.keys()), [], held);
  expect(held.size).toBe(0);
});
