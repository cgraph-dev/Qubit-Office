// One HQ character pixel is one simulation unit. Landscape plans are
// authored at half that resolution. Remove ground pitch on upright art.
const standingHeight = 30;
const plan = 2;
// Art direction reference: one standing adult is 1.80 m. Use world
// units for actors, plan units for ground positions and facade elevations.
export const metres = (m: number) => m * standingHeight / 1.8;
export const planMetres = (m: number) => metres(m) / plan;
const frontage = Math.round(planMetres(4.8));
export const cityScale = {
  person: 1,
  standingHeight,
  plan,
  cottage: frontage,
  terrace: frontage,
  ridge: Math.round(planMetres(3 + 1.8)),
  floor: planMetres(3),
  homeOpening: metres(1.26),
  doorWidth: metres(2.16),
  doorHeight: metres(2.1),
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
