// One HQ character pixel is one simulation unit. Landscape plans are
// authored at half that resolution. Remove ground pitch on upright art.
export const cityScale = {
  person: 1,
  standingHeight: 30,
  plan: 2,
  cottage: 42,
  terrace: 28,
  homeOpening: 21,
  doorWidth: 36,
  doorHeight: 33,
} as const;

export function activityScale(w: number, h: number, pitch: number) {
  return [(384 * cityScale.person) / w, (224 * cityScale.person) / (h * pitch)] as const;
}

export function entranceScale(w: number, h: number) {
  // The model's double door spans 20 by 16 on a 100-unit elevation.
  return {
    sx: Math.max(0.52, Math.min(1.35, (cityScale.doorWidth * 100) / (20 * w * cityScale.plan))),
    sy: Math.max(0.7, Math.min(1.35, (cityScale.doorHeight * 100) / (16 * h * cityScale.plan))),
  };
}

// Both leaf panels occupy 26 percent of the authored elevation.
export function porchScale(width: number) {
  return cityScale.homeOpening / (width * cityScale.plan * .26);
}
