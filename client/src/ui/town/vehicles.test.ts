import { expect, it } from 'vitest';
import { streetTraffic, turnSignal } from './vehicles';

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

it('flashes for the correct side through a wrap in heading, including when stopped', () => {
  expect(turnSignal(3, -3, 0.1)).toBe(1);
  expect(turnSignal(3, -3, 0.6)).toBe(0);
  expect(turnSignal(-3, 3, 0.9)).toBe(-1);
  expect(turnSignal(0, 0.1, 0.1)).toBe(0);
});

it('culls distant vehicles without losing partial sprites or changing the running fleet', () => {
  const view = { left: 100, top: 100, right: 200, bottom: 200 };
  const vehicles = [[51,150], [249,150], [150,54], [150,272], [150,300], [400,150], [0,150], [150,0]]
    .map(([x,y],index) => ({x, y, index, angle: 0, braking: false, model: 8}));
  const cars = vehicles.slice(0,3), buses = vehicles.slice(3);
  expect(streetTraffic(cars,buses,view).map(v => v.index)).toEqual([2,0,1,3]);
  expect(streetTraffic(cars,buses)).toHaveLength(8);
  expect([...cars,...buses]).toEqual(vehicles);
});
