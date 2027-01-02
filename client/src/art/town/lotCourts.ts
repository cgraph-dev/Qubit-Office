import { commercialSites } from './cityScale';
import { finishes } from '../../world/layout/roomStyle';
import { motif } from '../../world/render/districtArt';
import { tools } from '../../world/render/drawingTools';
import { bed, seat } from './horticulture';
import type { WalkGrid } from '../../world/path/grid';
import type { Block } from './blocks';

type C = CanvasRenderingContext2D;

export function courtBenches(id:string){
  if(id==='cabaret'||id==='alley')return [{dx:26,dy:14,scale:.68}];
  if(id==='borough'||id==='redstreet')return (id==='borough'?[-43,43]:[43]).map(dx=>({dx,dy:15,scale:.72}));
  return [];
}

// Laid over the walkway bond and under street markings. Runners and borders are flush with the ground.
// Raised elements occupy only the side pockets outside the public grid.
export function lotCourts(c: C, blocks: Block[], grid: WalkGrid) {
  const { oval } = tools(c);
  function open(x: number, y: number, radius = 3) {
    return !grid.nearestWalkable(Math.round(x / 4), Math.round(y / 4), radius);
  }
  const courts:Record<string,[number,number]>={
    borough:[29,8],redstreet:[29,8],studio:[37,5],cinema:[37,7],alley:[46,9],cabaret:[46,6],
    tech:[20,2],arcade:[19,3],hospital:[17,2],hotel:[17,2],exchange:[12,1],brokerage:[12,1],
    bank:[15,2],cafe:[14,2],school:[14,3],theatre:[16,1],hall:[14,2],market:[16,1],
  };
  for (const {id,lot:[x,y,w],finish:style,pockets,zone,approach,roadAccess} of blocks) {
    if(!courts[id]) continue;
    const [depth,extra]=courts[id];
    const [ink, enamel, brass, light] = finishes[style];
    const half = w / 2 + extra;
    const deep = id === 'borough' || id === 'redstreet';
    c.save();
    c.translate(x, y);
    if(commercialSites.some(site=>site===id)){
      // The public walk continues through the entrance. Set the edging
      // into the same paving instead of cutting a separate surface patch.
      const reach = approach.end-y;
      for(const {x:centre,width} of pockets){
        const start=centre-x-width/2;
        const count=Math.floor(width/5);
        for(let i=0;i<count;i++){
          const u=start+i*width/count;
          const span=width/count-.25;
          c.fillStyle='#9c856f';
          c.fillRect(u,reach-4,span,3.5);
          c.fillStyle='#e9d8b5';
          c.fillRect(u,reach-3.5,span,2.5);
          c.fillStyle='#fff0ce';
          c.fillRect(u,reach-4,span,.5);
        }
      }
      c.restore();
      continue;
    }
    if(['studio','cinema','cabaret','alley'].includes(id)){
      // Match the existing stone bond instead of tinting a second rectangle.
      // Shelters sit west of the steps. Keep the centre and both through
      // walks free, including the waterfront crossing at x=2096.
      c.save();
      const {dx,dy,scale}=courtBenches(id)[0]??{dx:26,dy:14,scale:.68};
      c.translate(dx,dy);
      c.scale(scale,scale);
      if(id==='cinema'||id==='studio'){
        bed(c,-15,0,30,id==='studio'?3:1);
      }else{
        seat(c,0,0,style);
        bed(c,17,0,12,id==='cabaret'?2:0);
      }
      c.restore();
      c.restore();
      continue;
    }
    if(deep){
      // Keep the continuous street bond. The southern through walk is at
      // +24 and the western Red Street pocket serves the leaflet exchange.
      for(const {dx,dy,scale} of courtBenches(id)){
        const d=Math.sign(dx);
        c.save();
        c.translate(dx,dy);
        c.scale(scale,scale);
        seat(c,0,0,style);
        for(const offset of [-34,18])bed(c,offset,0,16,d===1?2:1);
        c.restore();
      }
      c.restore();
      continue;
    }
    const top = -6;
    c.beginPath();
    c.roundRect(-half, top, half * 2, depth - top, 4);
    c.clip();

    // Flush bronze bands frame a clear central walk. Align the border
    // with the threshold and stop before the curb or service entrance.
    if(roadAccess==='foot' && zone!=='recreation'){
      const end=Math.min(depth-2,approach.end-y);
      for(const pocket of pockets){
        const left=pocket.x-x-pocket.width/2+1, span=pocket.width-2;
        if(span<8)continue;
        c.fillStyle=ink+'28'; c.fillRect(left,0,span,end);
        c.fillStyle=light; c.fillRect(left,end-1,span,1);
        c.fillStyle=brass; c.fillRect(left,end-1.6,span,.6);
        for(let i=2;i<span-1;i+=4){
          c.fillStyle=ink+'55'; c.fillRect(left+i,0,.5,end-2);
        }
      }
    }
    for (const d of [-1, 1]) {
      // Inlaid corner rosettes leave the middle open for foot traffic.
      const u = d * (half - 12);
      if (depth >= 25 && open(x + u, y + 10)) {
        oval(u, 10, 7, 7, ink);
        oval(u, 10, 6, 6, brass);
        oval(u, 10, 5.2, 5.2, enamel);
        motif(c, style, u - 3.5, 6.5, light);
      }
      if (depth >= 20 && open(x + d * 32, y + 8, 4)) {
        c.save();
        c.translate(d * 32, 12);
        c.scale(.75, .65);
        bed(c, -14, 0, 28, 3);
        c.restore();
      }
    }
    c.restore();
  }
}
