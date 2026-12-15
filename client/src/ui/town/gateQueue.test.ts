import { canVisit } from './presence';
import type { AgentInfo } from '../../../../shared/types';
import { expect, it } from 'vitest';
import { approachTime, hasExcursion, staysOutside } from './excursions';
import { gateQueue, throughDoor, stairPose, thresholdSeconds, turnOnSteps } from './gateQueue';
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

it('reserves the threshold while feet cross the steps and releases it on interruption', () => {
  const entrant = visitor('cafe');
  const leaving = { ...visitor(''), inside: 'cafe', entered: 1, pause: 8, exitAt: 10 };
  const approaching = { ...visitor(''), inside: 'cafe', entered: 10, pause: 30 };
  const turn = (people: ReturnType<typeof visitor>[], now: number) =>
    gateQueue(people, now, false, false, [], new Set()).get('cafe');
  expect(turn([entrant, approaching], 10.1)).toBeUndefined();
  expect(turn([entrant, approaching], 10 + thresholdSeconds + 0.01)).toBe(entrant);
  expect(turn([entrant, leaving], 10.2)).toBe(leaving);
  expect(turn([entrant], 10.21)).toBe(entrant);
  expect([0, 1, 2, 3].map(i => stairPose(i / 3).rise)).toEqual([0, 2, 4, 6]);
  expect(stairPose(1).alpha).toBe(0);
  expect(stairPose(0).alpha).toBe(1);
});

it('reverses on the same step twice without restarting a pending exit', () => {
  const p = { entered: 10, pause: 40, exitAt: undefined as number | undefined };
  expect(turnOnSteps(p, 10.2, false, 30)).toBe(true);
  expect(p.exitAt).toBeCloseTo(10);
  turnOnSteps(p, 10.25, false, 30);
  expect(p.exitAt).toBeCloseTo(10);
  turnOnSteps(p, 10.3, true, 30);
  expect(p.exitAt).toBeUndefined();
  expect(p.entered).toBeCloseTo(10.2);
  expect(p.pause).toBeCloseTo(40.2);
});

it('never shows the same visitor inside while fading back onto the street', () => {
  for (const site of Object.keys(lots)) {
    const w = { inside: site, entered: 0, pause: 10 };
    expect(throughDoor(w, site, .2)).toBe(false);
    expect(throughDoor(w, site, 1)).toBe(true);
    expect(throughDoor(w, site, 9.9, true)).toBe(false);
    expect(throughDoor(w, site, 9.9)).toBe(!!approachTime(site));
    expect(throughDoor({ ...w, exitAt: 10 }, site, 10.1)).toBe(false);
  }
});

it('releases each courtyard on work recall without displacing another queue', () => {
  for (const site of Object.keys(lots).filter(hasExcursion)) {
    const other = site === 'hotel' ? 'farm' : 'hotel';
    const queue = [site, site, other].map((destination, i) => ({
      ...visitor(destination),
      agent: { id: String(i), status: 'idle' } as AgentInfo,
    }));
    const turns = () => gateQueue(
      queue.filter(({ agent }) => canVisit(agent, new Set())),
      10, false, false, [], new Set(),
    );
    expect(turns().get(site), site).toBe(queue[0]);
    queue[0].agent.status = 'working';
    const after = turns();
    expect(after.get(site), site).toBe(queue[1]);
    expect(after.get(other), site).toBe(queue[2]);
  }
});
