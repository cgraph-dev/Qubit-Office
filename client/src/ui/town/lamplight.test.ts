import { expect, it } from "vitest";
import { eastLots, eastThreshold } from "./eastLots";
import { entryLight } from "./lamplight";
import { lots } from "./harbor";

it("keeps the light at each eastern entrance, even on a deep or off-centre lot", () => {
  for (const id of Object.keys(eastLots)) {
    const [x, y] = lots[id];
    const [dx, dy] = eastThreshold(id);
    const light = entryLight(id, lots[id]);
    expect(light.x, id).toBeCloseTo(x + dx);
    expect(light.y, id).toBeCloseTo(y + dy - 5);
    expect(light.radius, id).toBeLessThanOrEqual(42);
  }
});

it("keeps the airport glow off the shuttle lane and adjacent properties", () => {
  const { x, y, radius } = entryLight("airport", lots.airport);
  // The terminal moved east. The trailers are no longer directly south.
  expect(y + radius).toBeLessThan(2 * (358 - 10));
  for (const id of ["trailers", "zoo", "school", "football"]) {
    const [cx, gate, w, h] = lots[id];
    const dx = Math.max(0, Math.abs(cx - x) - w / 2);
    const dy = Math.max(0, gate - h - y, y - gate);
    expect(Math.hypot(dx, dy), id).toBeGreaterThan(radius);
  }
});

import { threshold, thresholdLights } from "./thresholdLight";

it("keeps projected light inside the public gate and skips open terrain", () => {
  for (const [id, lot] of Object.entries(lots)) {
    const lamp = threshold(id, lot);
    if (!lamp) continue;
    expect(lamp.start + lamp.reach, id).toBeLessThanOrEqual(lot[1]);
    expect(lamp.radius, id).toBeLessThanOrEqual(42);
    expect(lamp.x - lamp.radius, id).toBeGreaterThanOrEqual(
      lot[0] - lot[2] / 2,
    );
    expect(lamp.x + lamp.radius, id).toBeLessThanOrEqual(lot[0] + lot[2] / 2);
  }
  expect(threshold("forest", lots.forest)).toBeUndefined();
  expect(threshold("tower", lots.tower)?.start).toBe(lots.tower[1] - 32);
});

it("culls distant entrances and bounds wet-weather work at each zoom", () => {
  const paint = thresholdLights({ tower: lots.tower });
  const sample = (
    a: number,
    offset: number,
    wet: boolean,
    sparse: boolean,
    night = 1,
  ) => {
    let count = 0;
    paint(
      {
        canvas: { width: 3000, height: 3000 },
        save() {},
        restore() {},
        createLinearGradient: () => ({ addColorStop() {} }),
        getTransform: () => ({ a, d: a, e: offset, f: 0 }),
        fillRect() {
          count++;
        },
      } as unknown as CanvasRenderingContext2D,
      night,
      wet,
      0,
      sparse,
    );
    return count;
  };
  expect(sample(1, 0, false, false, 0)).toBe(0);
  expect(sample(1, 3000, true, false)).toBe(0);
  expect(sample(0.2, 0, true, false)).toBe(2);
  expect(sample(1, 0, true, true)).toBe(6);
  expect(sample(1, 0, true, false)).toBe(32 + 4);
});
