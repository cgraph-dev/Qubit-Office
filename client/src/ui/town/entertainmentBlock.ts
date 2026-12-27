import type { Lot } from '../../world/town/catalog';
import { facadeHeight, frontageWidth, groundPitch } from '../../art/town/projection';
import { setback } from '../../art/town/forecourt';
import { districts } from './districtRoofs';

export const entertainmentLots = {
  studio: [2080,312,96,104],
  cinema: [2212,312,88,108],
  cabaret: [2080,536,96,130],
  alley: [2212,536,88,122],
} satisfies Record<string, Lot>;

export function venueStop(id:keyof typeof entertainmentLots) {
  const [x,y]=entertainmentLots[id];
  // Set the studio back from the cabaret crown across the street.
  const approach={studio:20,cinema:32,cabaret:40,alley:40};
  return [x-24,y+approach[id],id] as const;
}

// Fixture and glow are separate passes. Reject a pole if its head would
// reappear against a roof, a shelter or a raised planter after dark.
export function venueClearances(){
  return Object.keys(entertainmentLots).flatMap(key=>{
    const id=key as keyof typeof entertainmentLots;
    const [x,y,w]=entertainmentLots[id];
    const sill=y-setback(id), h=facadeHeight(id,entertainmentLots);
    const span=frontageWidth(id,w);
    const [u,v]=venueStop(id);
    return [
      {left:u-12,right:u+13,top:v-19,bottom:v+2},
      {left:x+12,right:x+48,top:y,bottom:y+16},
      ...districts[id].wings.map(([a,b,rise])=>({
        left:x+(a-50)*span/100,right:x+(b-50)*span/100,
        top:sill-(h+rise+(id==='studio'?13:8))/groundPitch,bottom:sill,
      })),
    ];
  });
}
