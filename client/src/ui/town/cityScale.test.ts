import { expect, it } from 'vitest';
import { activityScale, cityScale, entranceScale } from '../../art/town/cityScale';
import { apertureAt, openAt } from './automaticDoor';
import { groundPitch } from '../../art/town/projection';
import { lots } from './harbor';
import { shoreActivity } from './expansion';

it('keeps HQ sprite pixels upright over differently sized lots', () => {
  for (const id of ['beach', 'garden', 'farm', 'park', 'pool']) {
    const [, , w, h] = id === 'beach' ? shoreActivity(lots[id]) : lots[id];
    const [x, y] = activityScale(w, h, groundPitch);
    expect((x * w) / 384).toBeCloseTo(1);
    expect((y * h * groundPitch) / 224).toBeCloseTo(1);
  }
  for (const height of [80, 102, 140]) {
    const { sy } = entranceScale(100, height);
    expect(sy * height * 0.16 * cityScale.plan).toBeGreaterThan(cityScale.standingHeight);
  }
});
it('opens before passage and closes afterwards without overriding a second visitor', () => {
  const doors = new Map<string, number>();
  for (const d of [-1, 1]) {
    expect(apertureAt(d * 0.7)).toBe(0);
    expect(apertureAt(d * 0.4)).toBeGreaterThan(0);
    expect(apertureAt(d * 0.4)).toBeLessThan(1);
    openAt(doors, 'school', d * 0.1);
    openAt(doors, 'school', d * 0.45);
    expect(doors.get('school')).toBe(1);
  }
  expect(doors.has('hotel')).toBe(false);
});

it('projects identical door openings on both residential modules', async () => {
  const { porchScale } = await import('../../art/town/cityScale');
  for(const w of [cityScale.terrace, cityScale.cottage]){
    expect(w * cityScale.plan * .26 * porchScale(w)).toBeCloseTo(cityScale.homeOpening);
  }
});

it('fits every road vehicle in the swept envelope without stretching', async () => {
  const { fleetDimensions } = await import('../../art/town/cityScale');
  for (let model=0;model<=10;model++){
    const {length,width}=fleetDimensions(model);
    expect(length).toBeLessThanOrEqual(37.50001);
    expect(width).toBeLessThanOrEqual(15.00001);
    expect(length).toBeGreaterThan(width);
  }
  expect(fleetDimensions(5).length * cityScale.plan / cityScale.standingHeight).toBeCloseTo(4.5 / 1.8);
  expect(fleetDimensions(5).width * cityScale.plan).toBeCloseTo(cityScale.standingHeight);
  expect(fleetDimensions(1).length/fleetDimensions(1).width).toBeCloseTo(3.4/1.48);
});

it('anchors zoo and grazing animal heights to the same standing adult', async () => {
  const { speciesHeight } = await import('../../art/town/cityScale');
  expect(speciesHeight.giraffe/cityScale.standingHeight).toBeCloseTo(5.1/1.8);
  expect(speciesHeight.cow).toBeGreaterThan(speciesHeight.sheep);
  expect(speciesHeight.pig).toBeLessThan(cityScale.standingHeight/2);
});
