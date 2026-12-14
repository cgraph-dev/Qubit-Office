import { expect, it } from 'vitest';
import { streetTraffic } from './vehicles';

it('orders scheduled and ambient vehicles by depth in both directions without changing route positions', () => {
  const taxi = { x: 1900, y: 757, index: 88, angle: 0.5, model: 0, braking: false };
  const bus = { ...taxi, model: 5, y: 731, index: 215 };
  const van = { ...taxi, model: 3, y: 712 };
  const cars = [taxi, van];
  expect(streetTraffic(cars, [bus])).toEqual([van, bus, taxi]);
  expect(cars).toEqual([taxi, van]);
  const near = { ...bus, y: 780 };
  expect(streetTraffic(cars, [near])).toEqual([van, taxi, near]);
});
