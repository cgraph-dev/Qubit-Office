import { it, expect } from 'vitest';
import { network } from './harbor';
import { traffic, zebras } from './yielding';

it('connects each painted crossing to both curbs', () => {
  for (const { x, y, verticalRoad: v } of zebras)
    for (let i = -3; i <= 3; i++)
      expect(network.walkable(Math.round(x / 4) + (v ? i : 0), Math.round(y / 4) + (v ? 0 : i))).toBe(true);
});

const lane = Array.from({ length: 800 }, (_, x) => ({ x, y: 618 }));
const walker = { x: 1000, y: 1204, route: [1000, 1212] };
it('queues cars behind the stop line and releases them after the crossing clears', () => {
  const {
    advance,
    fleets: [cars],
  } = traffic([lane], [4], []);
  for (let i = 0; i < 450; i++) advance(1 / 30, [walker]);
  expect(cars[2].position).toBeCloseTo(475);
  expect(cars[2].position - cars[1].position).toBeGreaterThanOrEqual(42);
  advance(1 / 30, []);
  expect(cars[2].position).toBeGreaterThan(475);
});
it('lets a car already crossing clear before a walker steps out', () => {
  const {
    advance,
    fleets: [cars],
  } = traffic([lane], [4], []);
  cars[2].position = 490;
  expect(advance(0, [walker]).has(walker)).toBe(true);
  for (let i = 0; i < 60; i++) advance(1 / 30, [walker]);
  expect(advance(0, [walker]).has(walker)).toBe(false);
});
it('stops reverse traffic at the opposite curb', () => {
  const { advance, fleets } = traffic([[], [], [], lane], [0, 0, 0, 2], lane);
  const car = fleets[3][1];
  car.position = 260;
  for (let i = 0; i < 180; i++) advance(1 / 30, [walker]);
  expect(car.position).toBeCloseTo(276);
});

it('shows clearance before walk, then releases traffic after the pedestrian leaves', () => {
  const sim = traffic([lane], [1], []);
  const zebra = zebras.findIndex((z) => z.x === 500 && z.y === 618);
  expect(sim.served.has(zebra)).toBe(true);
  expect(sim.phase(zebra)).toBe('drive');
  const car = sim.fleets[0][0];
  car.position = 490;
  sim.advance(0, [walker]);
  expect(sim.phase(zebra)).toBe('clear');
  car.position = 530;
  expect(sim.advance(0, [walker]).has(walker)).toBe(false);
  expect(sim.phase(zebra)).toBe('walk');
  sim.advance(0, []);
  expect(sim.phase(zebra)).toBe('drive');
});

it('holds a late approach at an occupied crossing and lets the walker finish', () => {
  const sim = traffic([lane], [1], []);
  const car = sim.fleets[0][0];
  car.position = 478;
  const crossing = { x: 1000, y: 1236, route: [1000, 1244] };
  expect(sim.advance(0.08, [crossing], [{ x: 1000, y: 1236 }]).has(crossing)).toBe(false);
  expect(car.position).toBe(478);
});

it('checks incoming scheduled vehicles before a walker steps off the curb', () => {
  const sim = traffic([lane], [1], []);
  const forecast = (dt: number) => [{ x: 880 + 72 * dt, y: 1224 }];
  expect(sim.advance(0, [walker], [], forecast).has(walker)).toBe(true);
  expect(sim.advance(0, [walker]).has(walker)).toBe(false);
});

it('takes the distributor at the shared seam and rejoins the normal loop next lap', () => {
  const shortcut = lane.slice(0, 600);
  const sim = traffic([[], [], [], [], lane], [0, 0, 0, 0, 1], [], shortcut);
  const car = sim.fleets[4][0];
  car.position = 799;
  sim.advance(0.08, [], [{ x: 4500, y: 736 }]);
  expect(car.lane.points).toBe(shortcut);
  expect(car.position).toBeCloseTo(0.92);
  car.position = 599;
  sim.advance(0.08, []);
  expect(car.lane.points).toBe(lane);
});

it('keeps the zebra clear behind a queue even before a pedestrian arrives', () => {
  const sim = traffic([lane], [2], []);
  const [approach, leader] = sim.fleets[0];
  approach.position = 475;
  leader.position = 540;
  sim.advance(0.08, []);
  expect(approach.position).toBe(475);
  leader.position = 580;
  sim.advance(0.08, []);
  expect(approach.position).toBeGreaterThan(475);
});

it('advances wheel distance continuously over a lap and freezes on pause', () => {
  const sim = traffic([lane], [1], []);
  const car = sim.fleets[0][0];
  car.position = 799;
  sim.advance(0.08, []);
  sim.advance(0, []);
  expect(car.position).toBeCloseTo(0.92);
  expect(car.distance).toBeCloseTo(1.92);
  expect(sim.elapsed).toBeCloseTo(0.08);
});
