import type { Lot } from '../../world/town/catalog';
import { facadeHeight, frontageWidth, groundPitch } from '../../art/town/projection';
import { setback } from '../../art/town/forecourt';
import { districts } from './districtRoofs';

export const entertainmentLots = {
  studio: [2216,316,88,108],
  cinema: [2080,308,88,100],
  cabaret: [2080,524,88,118],
  alley: [2212,532,88,118],
} satisfies Record<string, Lot>;

export function venueStop(id:keyof typeof entertainmentLots) {
  const [x]=entertainmentLots[id];
  const curb={studio:344,cinema:344,cabaret:576,alley:576};
  return [x-24,curb[id],id] as const;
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

// Paired entrance gardens stop at the public forecourt. The northwest
// frontage has room for a deeper side garden along the cinema wall.
export const venueGardens=[
  {left:2025,right:2033,top:203,bottom:301},
  ...Object.keys(entertainmentLots).flatMap(key=>{
    const id=key as keyof typeof entertainmentLots;
    const [x,y]=entertainmentLots[id];
    const [,curb]=venueStop(id);
    // Project shelter height into ground units. Leave room for fence
    // shadow and boarding clearance. The studio has a low curb seat.
    const limit=curb-Math.ceil((id==="studio"?4.5:19)/groundPitch)-3;
    return [-1,1].map(side=>({
      left:side<0?x-39:x+13,right:side<0?x-13:x+39,
      top:y+7,bottom:Math.min(y+(y<368?16:26),side<0?limit:Infinity),
    }));
  }),
];
export const venueWalks=Object.keys(entertainmentLots).map(key=>{
  const id=key as keyof typeof entertainmentLots;
  const [x,y]=entertainmentLots[id];
  const [u,v]=venueStop(id);
  return [x,y,x,v,u,v];
});
