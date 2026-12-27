import { cityRise } from './metropolitan';
import { it, expect } from 'vitest';
import { lots, policeHeight } from './harbor';
import { policeFlight, policePatrol } from './policeFlight';
import { frontageWidth, groundPitch } from '../../art/town/projection';
import { setback } from '../../art/town/forecourt';

it('takes a single passenger from the bank to prison and returns to the projected police pad', () => {
  const pose = (t: number) => policeFlight(t, lots, policeHeight);
  const [x, y, w] = lots.police;
  expect(pose(0).x).toBeCloseTo(x + frontageWidth('police',w/2)*.36*.44);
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

it('skips the parked helicopter when a tracked walker hides the landing deck',()=>{
  const canvas=new Proxy({} as CanvasRenderingContext2D,{
    get(){throw new Error('drew the patrol without its deck');},
  });
  for(const time of [0,1,59,60]) policePatrol(canvas,time,lots,policeHeight,true);
});

it('lands beyond the Bank frontage with the passenger on the paved approach', () => {
  const [x, y, width] = lots.bank;
  for (const time of [20, 21, 22, 23, 24]) {
    const pose = policeFlight(time, lots, policeHeight);
    expect(pose.x).toBeGreaterThan(x + width / 2);
    expect(pose.y).toBeGreaterThan(y * groundPitch);
    expect(pose.x - 46).toBeGreaterThan(x);
  }
});
