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

export const commercialSites = ['exchange','market','tech','arcade'] as const;
export function entranceScale(w: number, h: number, site?: string) {
  const retail = commercialSites.some(id=>id===site);
  const clearance = retail ? 38 : cityScale.doorHeight;
  const opening = w * cityScale.plan * .2;
  const limit = retail ? Math.max(1.35,32/opening) : 1.35;
  // The model's double door spans 20 by 16 on a 100-unit elevation.
  return {
    sx: Math.max(0.52, Math.min(limit,cityScale.doorWidth/opening)),
    sy: (clearance * 100) / (16 * h * cityScale.plan),
  };
}

// Keep the twelve-unit fascia and four-unit cornice above the door frame.
export function facadeSignY(width: number, height: number, preferred: number, site?:string) {
  return Math.min(preferred, Math.floor(97 - 17 * entranceScale(width, height,site).sy) - 16);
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
  return { length: planMetres(length), width: planMetres(width) };
}

export const speciesHeight = {
  giraffe: metres(5.1), cow: metres(1.42), pig: metres(.78), sheep: metres(.93),
  rabbit: metres(.43), duck: metres(.42), macaw: metres(.69), tortoise: metres(.32),
};

// Occupied levels and the roof volume above them, in metres. The parcel
// projects north from the threshold. The next street can limit that rise.
const skyline: Record<string, [number, number]> = {
  tower: [11, 3], hotel: [3, 4], hall: [3, 3.6], theatre: [3, 3.6],
  cinema: [3, 4], studio: [3, 3.6], alley: [4, 2.4], cabaret: [4, 3.6],
  market: [2, 2.4], cafe: [3, 3], restaurant: [1, 2.8], station: [2, 2],
  bank: [3, 3], exchange: [2, 3.6], brokerage: [2, 3.6], tech: [3, 3.6],
  arcade: [3, 2.1], police: [3, 1.5], prison: [3, 2.7], school: [2, 5],
  homes: [2, 3.6], suburb: [2, 4.2], castle: [3, 5.2],
};
export function elevationTarget(id: string) {
  const section = skyline[id];
  return section && Math.round(section[0] * cityScale.floor + planMetres(section[1]));
}

// The fanlight projects thirteen units above the top of the door leaves.
// Leave room for both the illuminated fascia and its shadow below the clock.
export function civicSignY(id: string, w: number, h: number) {
  if (id === 'school') return 46;
  const arch = 97 - 29 * entranceScale(w, h).sy;
  return Math.min(46, Math.floor(arch) - 15);
}

// Service stalls in harbor units. The shutter and its surrounding masonry
// share the same offsets even when the street projection caps the roof.
export const bays = {
  depot: { offset: 74, width: 14, height: 27, vehicle: 3 },
  fire: { offset: 46, width: 16, height: 29, vehicle: 6 },
};

export function serviceOpening(site: keyof typeof bays, width: number, height: number) {
  const bay = bays[site];
  // The moving door owns both guides and the three-unit motor casing.
  // Reserve the masonry pier and office from its actual outer edge.
  const offset = 100 * bay.offset / width;
  const halfWidth = 100 * (bay.width / 2 + 2) / width;
  const top = 100 - 100 * (bay.height + 3) / height;
  const inner = 50 - offset + halfWidth;
  return {
    offset, halfWidth, top,
    officeStart: inner + 2,
    officeEnd: 29,
    head: Math.min(45, top - 10.5),
    sill: top - 3,
  };
}

// Both display cases leave room for the entrance sconces on narrow lots.
// Coordinates use the same 100-unit elevation as the door and marquee.
export function displayCases(w: number, h: number, site?:string) {
  const sign = facadeSignY(w, h, 61,site);
  const inner = Math.min(30, Math.floor(50 - 18 * entranceScale(w, h,site).sx));
  return { sign, top: sign + 18, bottom: 92, width: inner - 11, starts: [11, 100 - inner] };
}

// Normalize the paired jambs only after measuring the finished street
// elevation. A narrow light gets one sash instead of a second frame grid.
export function residentialLights(w:number,h:number,span:number,height:number){
  const count=Math.max(1,Math.round((span-2)*w/(height*h*.78)));
  const gap=1.5;
  const width=(span-2-(count-1)*gap)/count;
  return Array.from({length:count},(_,i)=>({left:1+i*(width+gap),width}));
}

// Reserve the full portal and pendant footprint before fitting residential bays.
export function residentialElevation(w: number, h: number) {
  const { sx, sy } = entranceScale(w, h);
  const canopy = Math.floor(97 - 20 * sy) - 5;
  const inner = Math.min(34, Math.floor(50 - 20 * sx));
  return { canopy, inner, span: inner - 11, wings: [11, 100 - inner] };
}

// HQ local elevation spans 100 units. This also supplies the silhouette
// used to exclude background streetlights from the occupied wings.
export function officeTerraces(height:number,rise:number) {
  const pitch=rise ? (48+100*rise/height)/10 : 12;
  return Array.from({length:rise ? 4 : 2},(_,level)=>({
    span:21-level*3, v:67-(level+1)*pitch, pitch,
  }));
}

// Cache resolution follows land width even when the source drawing uses
// a compact coordinate system (544 drawing units for 1480 at the airport).
export function facadeDensity(width:number) {
  return width<=120 ? 4 : 3;
}
