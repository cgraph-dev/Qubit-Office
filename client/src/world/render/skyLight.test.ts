import { expect, it } from 'vitest';
import { bucharestSun } from '../climate';
import { outdoorAmbient, skyLight } from './skyLight';

it('keeps sunrise, midday, sunset and night distinct and continuous at midnight', () => {
  const hours = [0, 5.25, 5.9, 6.65, 8.6, 12.25, 15.75, 17.55, 18.6, 19.25, 20.2];
  expect(new Set(hours.map((h) => skyLight(h, '').horizon)).size).toBe(hours.length);
  expect(skyLight(0, '')).toEqual(skyLight(24, ''));
  expect(skyLight(8, '').progress).toBeLessThan(0.5);
  expect(skyLight(17, '').progress).toBeGreaterThan(0.5);
  expect(skyLight(12.25, '').elevation).toBeCloseTo(1);
  expect(skyLight(22, '').power).toBe(0);
});

it('reduces daylight and direct rays in rain without lifting night', () => {
  for (const weather of ['rain', 'fog', 'snow', 'clouds']) {
    expect(skyLight(12, weather).power).toBeLessThan(0.25);
    expect(outdoorAmbient(12, weather).outside[0]).toBeLessThan(255);
    expect(outdoorAmbient(23, weather).outside).toEqual(outdoorAmbient(23, '').outside);
  }
});

it('uses short Bucharest winter days and longer summer days independent of host timezone', () => {
  const winter = bucharestSun(new Date(2026, 11, 20, 12));
  const summer = bucharestSun(new Date(2026, 5, 21, 12));
  expect(winter.rise).toBeGreaterThan(Date.UTC(2026, 11, 20, 5, 40) / 1000);
  expect(winter.rise).toBeLessThan(Date.UTC(2026, 11, 20, 6, 10) / 1000);
  expect(winter.set - winter.rise).toBeLessThan(9 * 3600);
  expect(summer.set - summer.rise).toBeGreaterThan(15 * 3600);
});
