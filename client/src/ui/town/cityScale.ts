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

// Street fleet dimensions in metres. The two-lane roads support city
// compacts, a delivery van and a short shuttle, not full-length coaches.
export function fleetDimensions(model: number) {
  const [length, width] = model === 8 ? [1.95,.72] :
    model === 5 ? [4.5,1.8] : model === 9 ? [4.25,1.65] :
    [3,6,10].includes(model) ? [3.9,1.6] : model === 4 ? [3.1,1.4] : [3.4,1.48];
  // Conservative swept envelope verified by check-city-traffic.cjs.
  // Uniform fit retains aspect ratio through the narrow mainland bends.
  const fit = Math.min(1,28/planMetres(length),11.2/planMetres(width));
  return { length: planMetres(length)*fit, width: planMetres(width)*fit };
}

export const speciesHeight = {
  giraffe: metres(5.1), cow: metres(1.42), pig: metres(.78), sheep: metres(.93),
  rabbit: metres(.43), duck: metres(.42), macaw: metres(.69), tortoise: metres(.32),
};
