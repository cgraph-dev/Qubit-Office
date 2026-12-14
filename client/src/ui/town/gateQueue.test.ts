import { expect, it } from 'vitest';
import { approachTime, hasExcursion, staysOutside } from './excursions';
import { gateQueue } from './gateQueue';
import { lots, directions } from './harbor';
import { queueEntrances } from './yielding';

function visitor(destination: string) {
  return { destination, inside: '', outside: '', pause: 0, leaveAt: 0, route: [] as number[], x: 0, y: 0 };
}

it('keeps competing arrivals and exits separate across all city courtyards', () => {
  const yards = Object.keys(lots).filter(hasExcursion);
  expect(yards.length).toBe(40);
  for (const site of yards) {
    const gate = visitor(site);
    const resident = visitor(site);
    const [x, y] = lots[site];
    const [sx, sy] = site === 'tower' ? lots.hotel : lots.tower;
    const path = directions(sx, sy, x, y);
    const next = { ...visitor(site), x: path.at(-4)!, y: path.at(-3)!, route: path.slice(-2) };
    const people = [gate, next, resident];
    const busy = new Set<string>();
    const turn = () => {
      busy.clear();
      return gateQueue(people, 10, false, false, [], busy).get(site);
    };
    expect(turn(), site).toBe(gate);
    gate.destination = '';
    gate.outside = site;
    expect(turn(), site).toBeUndefined();
    gate.outside = '';
    if (!staysOutside(site) && approachTime(site)) {
      gate.inside = site;
      gate.pause = 6;
      const older = { ...visitor(''), inside: site, pause: 5 };
      people.push(older);
      expect(turn(), site).toBe(older);
      people.pop();
      expect(turn(), site).toBe(gate);
      const held = new Set<typeof next>();
      queueEntrances(people, busy, [], held);
      expect(held.has(next), site).toBe(true);
    }
    people.shift();
    expect(turn(), site).toBe(resident);
    resident.leaveAt = 20;
    expect(turn(), site).toBeUndefined();
    expect(busy.has(site), site).toBe(false);
  }
});

it('preserves independent gates and leaves shared activities to the match scheduler', () => {
  const a = visitor('hotel'),
    b = visitor('airport'),
    c = visitor('court');
  const busy = new Set<string>();
  const gates = gateQueue([a, b, c], 0, false, false, ['court'], busy);
  expect([...gates.values()]).toEqual([a, b]);
  expect([...busy]).toEqual(['hotel', 'airport']);
});
