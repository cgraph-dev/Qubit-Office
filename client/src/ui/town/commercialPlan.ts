import { frontageWidth } from '../../art/town/projection';
import { setback } from '../../art/town/forecourt';
import type { Lot } from '../../world/town/catalog';

// Keep the station and tram axes fixed. Give the theatre two planted
// returns and set the hotel entrance directly on the avenue crossing.
export const civicLots = {
  theatre: [256,252,150,101],
  hall: [532,260,104,94],
  hotel: [656,260,92,96],
} satisfies Record<string, Lot>;

// The two entrances share the tram sidewalk. The parterres occupy the
// space between door aprons and curb, outside the two crossing lines.
const [hallX,hallY]=civicLots.hall;
export const civicWalks=[
  [460,252,472,252,472,hallY,civicLots.hotel[0],hallY],
];
export const hallBeds=[-1,1].map(side=>({
  left:hallX+side*40-12,right:hallX+side*40+12,top:hallY-16,bottom:hallY-8,
}));
const edge = (id:keyof typeof civicLots, side:1|-1) => {
  const [x,,w] = civicLots[id];
  return x + side * frontageWidth(id,w)/2;
};
export const theatreBanks = [
  {left:178,right:194,top:112,bottom:134},
  {left:242,right:295,top:112,bottom:134},
  {left:313,right:335,top:112,bottom:134},
];
export const civicGardens = [
  {left:39,right:56,top:392,bottom:449},
  {left:165,right:177,top:369,bottom:448},
  {left:168,right:edge('theatre',-1)-1,top:153,bottom:244},
  {left:edge('theatre',1)+2,right:349,top:153,bottom:244},
  {left:edge('hall',1)+3,right:edge('hotel',-1)-3,top:186,bottom:248},
  {left:365,right:377,top:153,bottom:210},
];

// Centre, public entrance, width and ground depth in the harbour plan.
// The plaza opens onto a north arcade and a south exchange boulevard.
export const commercialLots = {
  tech: [644,400,80,64],
  tower: [732,400,76,52],
  market: [600,504,76,72],
  exchange: [732,580,96,96],
  brokerage: [884,560,68,92],
  bank: [968,544,72,88],
  arcade: [440,432,70,80],
} satisfies Record<string, Lot>;

// The north side of the fountain walk stays visible past the Lab return.
export const hallPlatform = [508,304,'hall'] as const;
export const labPlatform = [572,304,'tech'] as const;

const sidewalk = {tech:412,tower:412,market:524,exchange:600,brokerage:580,bank:556,arcade:440};
export const commercialWalks = (Object.keys(commercialLots) as (keyof typeof commercialLots)[]).map(id=>{
  const [x,y] = commercialLots[id];
  return [x,y,x,sidewalk[id]];
});

// Use the same curve for asphalt, markings and vehicle paths.
export const marketBend = 'M558 537 H612 Q660 537 660 489 V468 Q660 424 704 424 H790';

// A single shallow reverse curve leaves space for a walk and a trading
// arcade between the civic and financial streets. Both ends are tangent.
export const financeLink = ' H820 C859 424 865 396 904 396 H986 C1013 396 1034 417 1034 444 V519';
export const tradingRow = { left:832, right:896, back:336, front:368, height:74 };

// Surveyed strips beside the through walks. These are extensions of their
// parent storefront, with display windows rather than a second public door.
function wing(site: keyof typeof commercialLots, side: -1 | 1, w: number) {
  const [center, gate, width] = commercialLots[site];
  const join = center + side * frontageWidth(site,width)/2;
  return {site,side,w,x:join+side*(w/2+1),y:gate-setback(site)};
}

export const passages = [
  {...wing("market",-1,20), floors:2, finish:"hearth",kind:"bakery"},
  {...wing("brokerage",-1,22),floors:4,finish:"studio",kind:"studio"},
  {...wing("exchange",1,23),floors:4,finish:"civic",kind:"gallery"},
] as const;

// The birdbath gardens sit between the entrance paths and the quay curb.
export const financeGardens = [
  {left:828,right:876,top:564,bottom:584},
  {left:928,right:960,top:564,bottom:584},
];
