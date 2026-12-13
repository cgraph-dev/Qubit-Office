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
