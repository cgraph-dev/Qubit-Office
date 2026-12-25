import type { Lot } from '../../world/town/catalog';

// Centre, public entrance, width and ground depth in the harbour plan.
// The plaza opens onto a north arcade and a south exchange boulevard.
export const commercialLots = {
  tech: [644,400,84,64],
  tower: [732,400,76,64],
  market: [580,504,100,72],
  exchange: [740,580,120,120],
  brokerage: [868,536,84,92],
  arcade: [964,536,84,80],
} satisfies Record<string, Lot>;

const sidewalk = {tech:412,tower:412,market:524,exchange:600,brokerage:556,arcade:556};
export const commercialWalks = (Object.keys(commercialLots) as (keyof typeof commercialLots)[]).map(id=>{
  const [x,y] = commercialLots[id];
  return [x,y,x,sidewalk[id]];
});

// Use the same curve for asphalt, markings and vehicle paths.
export const marketBend = 'M558 537 H612 Q660 537 660 489 V468 Q660 424 704 424 H790';
