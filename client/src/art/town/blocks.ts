import type { Lot } from '../../world/town/catalog';
import { districtStyle } from '../../world/layout/roomStyle';
import { setback } from './forecourt';
import { frontageWidth } from './projection';
import { grid } from './worldStyle';

const zones = {
  downtown:['tower','bank','exchange','brokerage','tech'],
  commercial:['market','restaurant','cafe','hotel'],
  residential:['suburb','homes','trailers','borough'],
  industrial:['base','depot','farm','airport'],
  civic:['hall','police','hospital','fire','school','station','prison','square'],
  entertainment:['theatre','cinema','studio','arcade','alley','cabaret','redstreet','castle','dungeon'],
  recreation:['park','football','court','pingpong','cemetery','garden','forest','cave','pool','zoo'],
  waterfront:['port','marina','beach','island','vice'],
};
export type Zone = keyof typeof zones;
const bySite=new Map((Object.keys(zones) as Zone[]).flatMap(zone=>zones[zone].map(id=>[id,zone] as const)));
export function zoneFor(id:string) { return bySite.get(id); }

// Parcel coordinates stay in plan space. The approach is centred on the
// public gate even when an eastern compound has a second internal doorway.
export function planBlocks(doors:Record<string,Lot>) {
  return Object.entries(doors).map(([id,lot])=>{
    const [x,y,w,h]=lot, depth=setback(id), span=frontageWidth(id,w);
    const zone=zoneFor(id);
    const half=Math.max(w,span)/2;
    const access=Math.min(half,1.5*grid.tile);
    const side=half-access;
    return {id,lot,zone,finish:districtStyle(id),span,depth,
      footprint:{left:x-half,right:x+half,top:y-h,bottom:y},
      facade:{left:x-span/2,right:x+span/2,base:y-depth},
      approach:{left:x-access,right:x+access,start:y-depth,end:y+grid.tile},
      pockets:[x-access-side/2,x+access+side/2].map(cx=>({x:cx,y,width:side})),
      roadAccess:zone==='industrial'||['hospital','fire','prison','hotel'].includes(id)?'drive':'foot',
      size: id==='tower'||w>=200?'landmark':w>=110?'large':w>=80?'medium':'small',
    };
  });
}
export type Block = ReturnType<typeof planBlocks>[number];
