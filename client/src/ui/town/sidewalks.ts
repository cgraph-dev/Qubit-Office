import { FREE, SEAT, type WalkGrid } from '../../world/path/grid';
import { roads, turningBays } from './geography';
import { traceStreet } from './pavement';
import { campusCrossings, expanded } from './expansion';

// Grow the two verges independently. The nearest centreline wins at a junction,
// so a verge cannot continue across a second road or an unmarked turning bay.
export function joinVerges(grid: WalkGrid, plan: WalkGrid) {
  const {w,cells}=grid;
  const clearance=new Float32Array(cells.length).fill(Infinity);
  for(const path of [...roads,...turningBays]){
    const radius=path===roads[4]?24:20;
    let lastX=-100,lastY=-100;
    traceStreet(path,(x,y)=>{
      if(Math.abs(x-lastX)+Math.abs(y-lastY)<1)return;
      lastX=x;lastY=y;
      for(let j=Math.max(0,Math.ceil((y-36)/4));j<=(y+36)/4;j++){
        for(let i=Math.max(0,Math.ceil((x-36)/4));i<=(x+36)/4;i++){
          const k=j*w+i;
          const d=Math.sqrt((x-4*i)**2+(y-4*j)**2)-radius;
          if(d<clearance[k])clearance[k]=d;
        }
      }
    });
  }
  const verge=new Uint8Array(cells.length);
  const steps=[1,-1,w,-w];
  const queue:number[]=[];
  for(let j=7;j<=147;j++)for(let i=33;i<=571;i++){
    const k=j*w+i;
    if(clearance[k]<0 || clearance[k]>11 || plan.cells[k]!==SEAT || cells[k])continue;
    const x=i*4,y=j*4;
    // Keep station tracks, service yards, forest, bridge abutments and the
    // spectator row separate from the public sidewalk.
    if((x<416 && y>=236 && y<=324) || (x<296 && y>=504) ||
       (x>=748 && x<=1016 && Math.abs(y-135)<14) ||
       (y===372 && x>=1356 && x<=1572) || (x>=556 && x<=692 && y>=580) || (x>2260 && y<156))continue;
    verge[k]=1;
    if(steps.some(s=>cells[k+s]))queue.push(k);
  }
  // Remove isolated curb stubs before connecting the remaining runs.
  const ends:number[]=[];
  const degree=(k:number)=>steps.reduce((n,s)=>n+Number(!!(cells[k+s]||verge[k+s])),0);
  for(let k=0;k<verge.length;k++)if(verge[k] && degree(k)<2)ends.push(k);
  for(const k of ends){
    if(!verge[k])continue;
    verge[k]=0;
    for(const s of steps)if(verge[k+s] && degree(k+s)<2)ends.push(k+s);
  }
  for(const k of queue){
    if(!verge[k])continue;
    verge[k]=0;cells[k]=FREE;
    for(const s of steps)if(verge[k+s])queue.push(k+s);
  }
}

// The east promenades are painted from surveyed polylines. Give walkers
// the two passing lanes within their stone edges, never extending a pier.
export function widenPromenades(grid:WalkGrid) {
  const {w,cells}=grid;
  const lots=Object.values(expanded);
  const original=cells.slice();
  for(let y=40;y<=261;y++)for(let x=620;x<=1025;x++){
    const k=y*w+x;
    if(!original[k])continue;
    for(const along of [1,w]){
      if(!original[k-along] || !original[k+along])continue;
      const across=along===1?w:1;
      for(const j of [k-across,k+across]){
        const u=(j%w)*4,v=Math.floor(j/w)*4;
        if (v >= 352 && v <= 384 && u > 2520 && u < 4068 && !campusCrossings.some(x => Math.abs(x-u)<=4)) continue;
        if(v<160 || (u>=3008 && v>688) || (u<3008 && v>1044))continue;
        if(lots.some(([a,b,width,height])=>Math.abs(a-u)<=width/2 && v>=b-height && v<b))continue;
        cells[j]=FREE;
      }
    }
  }
}

type Point={x:number;y:number};
// Trace only exposed edges of the cell union. At a diagonal contact the
// clockwise turn keeps the two loops separate. Interior holes wind backwards.
export function outlines(grid:WalkGrid,limit:number) {
  const stride=grid.w+1;
  const edges=new Map<number,number[]>();
  function edge(a:number,b:number){
    const row=edges.get(a);
    if(row)row.push(b);else edges.set(a,[b]);
  }
  for(let y=0;y<grid.h;y++)for(let x=0;x<limit;x++){
    if(!grid.walkable(x,y))continue;
    const a=y*stride+x,b=a+1,d=a+stride,e=d+1;
    if(!grid.walkable(x,y-1))edge(a,b);
    if(x===limit-1 || !grid.walkable(x+1,y))edge(b,e);
    if(!grid.walkable(x,y+1))edge(e,d);
    if(!grid.walkable(x-1,y))edge(d,a);
  }
  const loops:Point[][]=[];
  for(const start of edges.keys()){
    while(edges.has(start)){
      let k=start,prev=0;
      const points:Point[]=[];
      do{
        points.push({x:k%stride*4-2,y:Math.floor(k/stride)*4-2});
        const next=edges.get(k)!;
        const right=Math.abs(prev)===1?prev*stride:-prev/stride;
        const target=next.splice(next.length>1 && next[1]===k+right?1:0,1)[0];
        if(!next.length)edges.delete(k);
        prev=target-k;k=target;
      }while(k!==start);
      loops.push(points);
    }
  }
  return loops;
}

export function paintSidewalks(c:CanvasRenderingContext2D,grid:WalkGrid,limit:number,stone:CanvasPattern){
  const boundary=new Path2D();
  for(const loop of outlines(grid,limit)){
    // Symmetric smoothing removes the grid staircase without moving straight runs.
    const n=loop.length;
    const smooth=loop.map((p,i)=>{
      const a=loop[(i+n-1)%n],b=loop[(i+1)%n],d=loop[(i+n-2)%n],e=loop[(i+2)%n];
      return {x:(d.x+4*a.x+6*p.x+4*b.x+e.x)/16,y:(d.y+4*a.y+6*p.y+4*b.y+e.y)/16};
    });
    const first=smooth[0],last=smooth[n-1];
    boundary.moveTo((first.x+last.x)/2,(first.y+last.y)/2);
    smooth.forEach((p,i)=>{
      const q=smooth[(i+1)%n];
      boundary.quadraticCurveTo(p.x,p.y,(p.x+q.x)/2,(p.y+q.y)/2);
    });
    boundary.closePath();
  }
  c.save();
  c.lineJoin='round';
  for(const [width,tone] of [[7,'#826952'],[5.5,'#ffecbf'],[4,stone]] as const){
    c.strokeStyle=tone;c.lineWidth=width;c.stroke(boundary);
  }
  c.fillStyle=stone;c.fill(boundary,'evenodd');
  c.restore();
}

// Give a walker at the end of an approach a second way out via a passing
// pocket. Prefer joining existing paving over cutting a new strip of land.
export function linkApproaches(grid: WalkGrid, plan: WalkGrid) {
  const {w,cells}=grid;
  const steps=[1,-1,w,-w];
  for(let i=0;i<cells.length;i++){
    if(!cells[i]) continue;
    const adjacent=steps.filter(d=>cells[i+d]);
    if(adjacent.length!==1) continue;
    const forward=adjacent[0];
    const side=Math.abs(forward)===1?w:1;
    const options=[side,-side].map(d=>[i+d,i+d+forward].filter(k=>!cells[k]));
    options.sort((a,b)=>a.length-b.length);
    const pocket=options.find(option=>option.every(k=>{
      const x=k%w*4,y=Math.floor(k/w)*4;
      if(k<0 || k>=cells.length || Math.abs(x-i%w*4)>4) return false;
      if(x>=2472) return !Object.values(expanded).some(([a,b,width,height])=>
        Math.abs(a-x)<=width/2 && y>=b-height && y<b);
      if(y>628 || (x>=380 && x<=412 && y>=248 && y<=304)) return false;
      return plan.cells[k]===SEAT;
    }));
    if(pocket) for(const k of pocket) cells[k]=FREE;
  }
}
