import { lakeAxis, lakeRim } from './stadiumPlan';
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
