import { lakeAxis, lakeRim, lakeGate, lakeSpine, lakeCrossings } from './stadiumPlan';
import { dunePoint } from './southBeachPlan';

// The inner trail is angular while the road is quadratic. Measure the
// clearance to every segment, including the two clipped corners.
function room(x:number,y:number){
  let nearest=Infinity;
  for(let i=2;i<lakeRim.length;i+=2){
    const u=lakeRim[i-2],v=lakeRim[i-1];
    const dx=lakeRim[i]-u,dy=lakeRim[i+1]-v;
    const t=Math.max(0,Math.min(1,((x-u)*dx+(y-v)*dy)/(dx*dx+dy*dy)));
    nearest=Math.min(nearest,Math.hypot(x-u-t*dx,y-v-t*dy));
  }
  return nearest;
}

// The two return bends share a radius. Step along each arc by distance
// so the planting density stays even as the curve flattens out.
export const lakeVerges=[-1,1].map(side=>{
  const edge:{x:number;y:number}[]=[];
  const trees:{x:number;y:number;k:number;variant:number}[]=[];
  for(const [row,inset] of [38,57,76].entries()){
    let last:{x:number;y:number}|undefined;
    for(let i=0;i<=200;i++){
      const p=dunePoint(i/200,-inset);
      const x=lakeAxis+side*(p.x-lakeAxis),y=p.y;
      if(last && Math.hypot(x-last.x,y-last.y)<(row?18:8))continue;
      if(!row){
        if(room(x,y)<32)continue;
        edge.push({x,y});
      }else{
        const k=(row===1?.71:.56)+.09*Math.sin(i+side);
        // Enclose the 36 x 48 sprite about its visual centre. The
        // trunk anchor sits 21 units below that centre.
        if(room(x,y)<25+30*k)continue;
        trees.push({x,y:y+21*k,k,variant:(trees.length+row)%5});
      }
      last={x,y};
    }
  }
  return {edge,trees:trees.sort((a,b)=>a.y-b.y)};
});

// Both banks share the same planting grid. Reserve the full shadow and
// crown, then step down to low shrubs where the shoreline bows inland.
export function bankPlantings(clear:(x:number,y:number,width:number,height:number)=>boolean){
  const plants:{x:number;y:number;k:number;variant:number}[]=[];
  for(const gate of lakeCrossings){
    const side=Math.sign(gate-lakeAxis);
    for(const north of [true,false]){
      const edge=north?lakeGate+22:lakeSpine[3]-22;
      const span=Math.abs(gate-lakeAxis)-90;
      for(let i=0;i<5;i++){
        const x=lakeAxis+side*(45+span*i/4);
        const variant=(i+(north?1:0)+(side>0?2:0))%3;
        const max=i===1||i===3?.79:.67;
        for(const k of [max,.54,.39,.26]){
          const y=north?edge+49*k:edge-3*k;
          if(!clear(x,y+3*k,36*k,52*k))continue;
          plants.push({x,y,k,variant:k<.39?3:variant});
          break;
        }
      }
    }
  }
  return plants.sort((a,b)=>a.y-b.y);
}

// Reserve the hedge nodes as well as each canopy. The
// lighting planner can try the opposite curb when either blocks the pole.
const lakePlantings=lakeVerges.flatMap(({trees,edge})=>[
  ...trees.map(({x,y,k})=>({x,y:y-21*k,r:30*k})),
  ...edge.map(({x,y})=>({x,y,r:8})),
]);
const west=Math.min(...lakePlantings.map(p=>p.x-p.r));
const east=Math.max(...lakePlantings.map(p=>p.x+p.r));
export function touchesLakeVerge(x:number,top:number,bottom:number,radius:number){
  if(x+radius<west || x-radius>east)return false;
  return lakePlantings.some(p=>{
    const d=p.r+radius,dx=p.x-x;
    if(Math.abs(dx)>d)return false;
    const dy=Math.max(top-p.y,p.y-bottom,0);
    return dx*dx+dy*dy<=d*d;
  });
}
