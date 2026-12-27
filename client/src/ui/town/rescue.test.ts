import { shoreActivity } from './expansion';
import { it, expect } from 'vitest';
import { lots } from './harbor';
import { frontageWidth, groundPitch } from '../../art/town/projection';
import { rescueFlight } from './rescue';

const sites = { hospital: lots.hospital, beach: lots.beach };

it('boards on the trail and on clear sand, returning to the projected hospital pad after each pickup', () => {
  const [x, y, w, h] = lots.hospital;
  for (const start of [0, 32]) {
    const pose = (t: number) => rescueFlight(start + t, sites);
    for (const t of [0, 1, 27, 30, 31.9]) {
      expect(pose(t).x).toBeCloseTo(x + frontageWidth('hospital',w/2)*.4*.44);
      expect(pose(t).y).toBeCloseTo(y * groundPitch - 0.85 * h);
      expect(pose(t).altitude).toBe(0);
    }
    const pickup = pose(14);
    expect(pickup.beach).toBe(start === 32);
    expect(pickup.x).toBeCloseTo(start === 32 ? lots.beach[0] + 94 * 1.2 : 2060);
    expect(pickup.y).toBeCloseTo(
      (start === 32 ? lots.beach[1] - lots.beach[3] / 4 - (19 * 1.2) / groundPitch : 172) * groundPitch,
    );
    expect(pickup.altitude).toBeGreaterThan(50);
    expect(pickup.cable).toBe(1);
    expect(pose(16).cable).toBeCloseTo(0.5);
    expect(pose(17).cable).toBe(0);
    expect(pose(25).unloading).toBe(0);
    expect(pose(30).unloading).toBe(1);
    expect(pose(31).rotor).toBe(0);
  }
  expect(rescueFlight(64, sites)).toEqual(rescueFlight(0, sites));
});

it('separates the projected shadow smoothly at liftoff and reunites it with the skids on landing', () => {
  for (const start of [0, 32]) {
    const pad = rescueFlight(start, sites);
    const hover = rescueFlight(start + 14, sites);
    expect(hover.shadow.alpha).toBeLessThan(pad.shadow.alpha);
    expect(hover.shadow.x).toBeGreaterThan(hover.x);
    expect(rescueFlight(start + 27, sites).shadow).toEqual(pad.shadow);
    let alpha = pad.shadow.alpha;
    for (let frame = 1; frame <= 32 * 30; frame++) {
      const flight = rescueFlight(start + frame / 30, sites);
      expect(flight.shadow.y).toBe(flight.y);
      expect(Math.abs(flight.shadow.alpha - alpha)).toBeLessThan(0.02);
      alpha = flight.shadow.alpha;
    }
  }
});

it('anchors the play area to the tide and keeps beach furniture at pedestrian scale', () => {
  const [x, y, w, h] = shoreActivity(lots.beach);
  expect(x).toBe(lots.beach[0]);
  expect(y - h / 4).toBeCloseTo(lots.beach[1] - lots.beach[3] / 4);
  expect(w / 384).toBeCloseTo((h * groundPitch) / 224);
  expect((w / 384) * 20).toBeLessThan(30);
  expect(shoreActivity([0, 0, 192, 224])[2]).toBe(192);
});
