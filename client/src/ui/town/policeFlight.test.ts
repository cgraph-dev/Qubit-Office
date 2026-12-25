import { cityRise } from './metropolitan';
import { it, expect } from 'vitest';
import { lots, policeHeight } from './harbor';
import { policeFlight } from './policeFlight';
import { groundPitch } from '../../art/town/projection';
import { setback } from '../../art/town/forecourt';

it('takes a single passenger from the bank to prison and returns to the projected police pad', () => {
  const pose = (t: number) => policeFlight(t, lots, policeHeight);
  const [x, y] = lots.police;
  expect(pose(0).x).toBeCloseTo(x);
  expect(pose(0).y).toBeCloseTo((y - setback('police') * 2) * groundPitch - 2 * (policeHeight + cityRise('police') + 2));
  expect(pose(21)).toMatchObject({ bank: true, door: 1, altitude: 0, aboard: false });
  expect(pose(21).x).toBeCloseTo(pose(0).bankX);
  expect(pose(34).aboard).toBe(true);
  expect(pose(34).altitude).toBeGreaterThan(60);
  expect(pose(44)).toMatchObject({ escort: true, door: 1, altitude: 0, aboard: false });
  expect(pose(44).x).toBeCloseTo(pose(0).gateX);
  expect(pose(59).x).toBeCloseTo(pose(0).x);
  expect(pose(59).y).toBeCloseTo(pose(0).y);
  expect(pose(60)).toEqual(pose(0));
});
