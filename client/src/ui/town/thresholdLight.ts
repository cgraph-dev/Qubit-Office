import { setback } from "../../art/town/forecourt";
import { cityScale } from "../../art/town/cityScale";
import { eastLots } from "./eastLots";
import { entryLight } from "./lamplight";

const lamps = {
  gold: ["#ffbd68", "#fff2bc"],
  neon: ["#ff78ae", "#ffdcea"],
  glass: ["#8dc9dc", "#ddffff"],
} as const;

export function threshold(id: string, lot: number[]) {
  const east = eastLots[id];
  const depth = setback(id) * cityScale.plan;
  if (!east && !depth) return;
  const { x, y, radius } = entryLight(id, lot);
  const start = east ? y + 5 : lot[1] - depth;
  const reach = Math.min(lot[1] - start, 32);
  if (reach < 2) return;
  const ramp = ["arcade", "alley", "cabaret", "redstreet", "vice"].includes(id)
    ? lamps.neon
    : ["tech", "airport", "hospital", "police"].includes(id)
      ? lamps.glass
      : lamps.gold;
  return { x, start, reach, radius, ramp };
}

// Compile static geometry once per map. Paint after paving and before feet.
export function thresholdLights(lots: Record<string, number[]>) {
  const lights = Object.entries(lots).flatMap(([id, lot]) => {
    const gate = threshold(id, lot);
    return gate ? [gate] : [];
  });
  return (
    c: CanvasRenderingContext2D,
    night: number,
    wet: boolean,
    time: number,
    sparse: boolean,
  ) => {
    if (night <= 0.01 && !wet) return;
    const m = c.getTransform();
    c.save();
    c.globalCompositeOperation = "screen";
    for (const { x, start, reach, radius, ramp } of lights) {
      if (
        (x + radius) * m.a + m.e < 0 ||
        (x - radius) * m.a + m.e > c.canvas.width ||
        (start + reach) * m.d + m.f < 0 ||
        start * m.d + m.f > c.canvas.height
      )
        continue;
      c.fillStyle = ramp[0];
      const count = m.a < 0.32 ? 2 : 6;
      for (let i = 0; i < count; i++) {
        const top = Math.round((reach * i) / count),
          bottom = Math.round((reach * (i + 1)) / count);
        const half = Math.floor(radius * (0.42 + (0.43 * i) / count));
        c.globalAlpha = night * 0.56 * (1 - i / count);
        c.fillRect(x - half, start + top, 2 * half, bottom - top);
      }
      if (!wet || m.a < 0.45 || sparse) continue;
      c.fillStyle = ramp[1];
      for (let i = 0; i < 4; i++) {
        const phase = time * 1.7 + x * 0.07 + i * 2.4;
        c.globalAlpha = (0.28 + 0.3 * night) * (0.72 + 0.28 * Math.sin(phase));
        c.fillRect(
          x + (i % 2 ? 5 : -9) + Math.round(Math.sin(phase)),
          start + Math.floor(reach * (0.28 + i * 0.16)),
          4 + i,
          1,
        );
      }
    }
    c.restore();
  };
}
