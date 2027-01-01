import { grid, materials } from '../../art/town/worldStyle';
import { FREE, SEAT, WalkGrid } from '../../world/path/grid';
import { roads, turningBays } from './geography';
import { traceStreet } from './pavement';
import { campusCrossings, expanded, terminalApron } from './expansion';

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
      for(let j=Math.max(0,Math.ceil((y-44)/4));j<=(y+44)/4;j++){
        for(let i=Math.max(0,Math.ceil((x-44)/4));i<=(x+44)/4;i++){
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
    if(clearance[k]<0 || clearance[k]>20 || plan.cells[k]!==SEAT || cells[k])continue;
    const x=i*4,y=j*4;
    // Keep station tracks, service yards, forest, bridge abutments and the
    // spectator row separate from the public sidewalk.
    if((x<416 && y>=236 && y<=324) || (x<296 && y>=504) ||
       (x>=748 && x<=1016 && Math.abs(y-135)<14) ||
       (x>=556 && x<=692 && y>=580) || (x>2260 && y<156))continue;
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
  for(let y=40;y<=261;y++)for(let x=620;x<=1130;x++){
    const k=y*w+x;
    if(!original[k])continue;
    for(const along of [1,w]){
      if(!original[k-along] || !original[k+along])continue;
      const across=along===1?w:1;
      for(const j of [k-across,k+across]){
        const u=(j%w)*4,v=Math.floor(j/w)*4;
        // The circular junction has a wider, flush truck apron. Keep the
        // inside passing lane on the pavement, even at the rounded ends.
        if (u >= terminalApron.left-terminalApron.radius && u <= terminalApron.right+terminalApron.radius &&
            Math.abs(v-368)<=terminalApron.radius) continue;
        if (v >= 352 && v <= 384 && u > 2520 && u < 4068 && !campusCrossings.some(x => Math.abs(x-u)<=4)) continue;
        if(u>=4104 && u<=4132 && v!==532 && v!==636)continue;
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
export function outlines(grid:WalkGrid,limit:number,scale=4,offset=2) {
  return traceMask(grid.cells,grid.w,grid.h,Math.min(limit,grid.w),scale,offset,1,1);
}

// Read the alpha byte directly from RGBA for street coverage. Grid callers
// still use one byte per cell and include both free and seat cells.
export function traceMask(data:Uint8Array|Uint8ClampedArray,w:number,h:number,limit:number,
  scale:number,offset:number,step:1|4,threshold:number){
  const stride=w+1, pitch=w*step;
  const edges=new Map<number,number[]>();
  function edge(a:number,b:number){
    const row=edges.get(a);
    if(row)row.push(b);else edges.set(a,[b]);
  }
  for(let y=0;y<h;y++){
    let i=y*pitch+step-1;
    for(let x=0;x<limit;x++,i+=step){
      if(data[i]<threshold)continue;
      const a=y*stride+x,b=a+1,d=a+stride,e=d+1;
      if(y===0||data[i-pitch]<threshold)edge(a,b);
      if(x===limit-1||data[i+step]<threshold)edge(b,e);
      if(y===h-1||data[i+pitch]<threshold)edge(e,d);
      if(x===0||data[i-step]<threshold)edge(d,a);
    }
  }
  const loops:Point[][]=[];
  for(const start of edges.keys()){
    while(edges.has(start)){
      let k=start,prev=0;
      const points:Point[]=[];
      do{
        points.push({x:k%stride*scale-offset,y:Math.floor(k/stride)*scale-offset});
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

// Two circular box filters produce a triangular kernel. Keep the first
// pass as integer sums so the sliding window accumulates no rounding drift.
export function roundBoundary(loop:Point[],radius:number){
  const n=loop.length, width=radius*2+1;
  let points=loop;
  for(let pass=0;pass<2;pass++){
    const src=points, divisor=pass===0?1:width*width;
    let x=0,y=0;
    for(let j=-radius;j<=radius;j++){
      const p=src[(j+n)%n];
      x+=p.x;y+=p.y;
    }
    points=src.map((_,i)=>{
      const p={x:x/divisor,y:y/divisor};
      const next=src[(i+radius+1)%n], prev=src[(i-radius+n)%n];
      x+=next.x-prev.x;y+=next.y-prev.y;
      return p;
    });
  }
  return points;
}

// Merge the actual coverage before tracing the curb. Stroking each route in
// isolation leaves end caps and double borders inside the next junction.
export function streetSurface(width:number,height:number,draw:(g:CanvasRenderingContext2D)=>void, radius:number, smooth=true) {
  const tile=document.createElement('canvas');
  const pad=48;
  tile.width=width+2*pad;
  tile.height=height+2*pad;
  const g=tile.getContext('2d',{willReadFrequently:true})!;
  g.translate(pad,pad);
  g.lineJoin=g.lineCap='round';
  draw(g);
  const {data,width:w,height:h}=g.getImageData(0,0,tile.width,tile.height);
  tile.width=tile.height=0;
  const boundary=new Path2D();
  for(const loop of traceMask(data,w,h,w,1,pad,4,128)){
    const n=loop.length;
    if(n<radius*4) continue;
    const points=roundBoundary(loop,radius);
    if (!smooth) {
      boundary.moveTo(points[0].x, points[0].y);
      for (let i = 1; i < n; i++) boundary.lineTo(points[i].x, points[i].y);
      boundary.closePath();
      continue;
    }
    const last=points[n-2],first=points[0];
    boundary.moveTo((first.x+last.x)/2,(first.y+last.y)/2);
    for(let i=0;i<n;i+=2){
      const p=points[i],q=points[(i+2)%n];
      boundary.quadraticCurveTo(p.x,p.y,(p.x+q.x)/2,(p.y+q.y)/2);
    }
    boundary.closePath();
  }
  return boundary;
}

export function paintSurface(c:CanvasRenderingContext2D,path:Path2D,finish:CanvasPattern,road:boolean){
  c.save();
  c.lineJoin='round';
  const rim: [number,string][] = road
    ? [[2*grid.curb,grid.ink],[1.6*grid.curb,materials.curb.base],[5,'#fff0ce'],[2.2,'#26293b']]
    : [];
  if(!road){
    c.strokeStyle=finish;
    c.lineWidth=3;
    c.stroke(path);
  }
  for(const [width,tone] of rim){
    c.strokeStyle=tone;c.lineWidth=width;c.stroke(path);
  }
  c.fillStyle=finish;c.fill(path,'evenodd');
  if(road){
    // Use the united asphalt contour at every junction and roundabout.
    c.clip(path,'evenodd');
    for(const [width,tone] of [[4.5,'#11183188'],[2.4,'#748290'],[1.2,'#f5e8cb']] as const){
      c.strokeStyle=tone;c.lineWidth=width;c.stroke(path);
    }
  }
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
