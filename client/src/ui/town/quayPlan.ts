import { cityScale } from '../../art/town/cityScale';
import { groundPitch } from '../../art/town/projection';

// Harbor coordinates, before the twofold map projection.
export const shippingOffice = {
  x: 148, gate: 760, step: 732, sill: 729,
  half: cityScale.doorWidth / (2 * cityScale.plan),
  rise: cityScale.doorHeight / (cityScale.plan * groundPitch),
} as const;
export const freightLanes = [72, 240] as const;
export const freightHalfWidth = 16;

export function freightAt(lane: number, clock: number) {
  const phase = (clock + (lane === 72 ? 7 : 0)) % 14;
  const fraction = Math.max(0, Math.min(1, (phase - 1) / 5, (13 - phase) / 5));
  const inward = lane < shippingOffice.x ? 1 : -1;
  // Ease shut only after the load has cleared the sill on either leg.
  const u = Math.min(1, Math.max(0, (fraction * 72 - 10) / 14));
  return {
    x: lane - inward * 4, workerX: lane + inward * 8,
    y: 734 + fraction * 72, loaded: phase < 7,
    moving: fraction > 0 && fraction < 1,
    lift: 1 - u * u * (3 - 2 * u),
  };
}

// Two rows of 26 × 14 containers clear of the cranes, gate and both crews.
export const cargoStacks = [
  [30, 732, 1], [92, 732, 0], [179, 732, 1], [258, 732, 0],
  [30, 747, 3], [92, 747, 2], [179, 747, 3], [258, 747, 1],
] as const;
