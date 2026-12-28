import { roads } from './geography';
import { stadiumCircuit,airportLink, farmRoad, beachRescue, shuttleRoad, terminalAccess, terminalParking } from './expansion';
import { traceStreet } from './pavement';

export type StreetPoint = {x:number;y:number};
const stride=8192;
const key=(x:number,y:number)=>Math.round(y)*stride+Math.round(x)+128;
// Rows north of the origin need a non-negative column as well.
function unpack(n:number){
  const y=Math.floor(n/stride);
  return {x:n-y*stride-128,y};
}
const distance=(a:StreetPoint,b:StreetPoint)=>Math.hypot(a.x-b.x,a.y-b.y);
const network=new Set<number>();
function snap(p:StreetPoint){
  if(!network.size)for(const d of [...roads,...terminalAccess,stadiumCircuit,airportLink,shuttleRoad,beachRescue,farmRoad,terminalParking])
    traceStreet(d,(x,y)=>network.add(key(x,y)));
  let best=17, node:number|undefined;
  for(let dx=-16;dx<=16;dx++)for(let dy=-16;dy<=16;dy++){
    const n=key(p.x+dx,p.y+dy);
    if(!network.has(n))continue;
    const d=distance(p,unpack(n));
    if(d<best){best=d;node=n;}
  }
  return node;
}
export function roadAt(p:StreetPoint){
  const n=snap(p);
  return n===undefined?undefined:unpack(n);
}

// Search only when the closure set changes. No canvas reads or graph work
// on the simulation tick. Every hop is on a painted road centerline.
export function streetRoute(a:StreetPoint,b:StreetPoint,closed:readonly StreetPoint[]){
  const start=snap(a), end=snap(b);
  if(start===undefined||end===undefined)return;
  const parent=new Map([[start,start]]),queue=[start];
  for(const u of queue){
    if(u===end)break;
    for(const dy of [-stride,0,stride])for(const dx of [-1,0,1]){
      const v=u+dx+dy;
      if(!network.has(v)||parent.has(v))continue;
      if(closed.some(p=>distance(p,unpack(v))<18))continue;
      queue.push(v);
      parent.set(v,u);
    }
  }
  if(!parent.has(end))return;
  const path=[unpack(end)];
  for(let u=end;u!==start;){u=parent.get(u)!;path.push(unpack(u));}
  return path.reverse();
}

// Keep the lane's sample addresses stable so forecasts, passenger seats
// and platform reservations refer to the same position after a diversion.
export function reroute<T extends StreetPoint>(lane:T[], closed:readonly StreetPoint[], calls:number[]=[], reverse=false){
  if(!closed.length)return lane;
  const n=lane.length, hit=lane.map(p=>closed.some(q=>distance(p,q)<16));
  if(!hit.some(Boolean))return lane;
  const fixed=new Set(calls);
  if(calls.some(i=>hit[i]))return;
  const wrap=(i:number)=>(i+n)%n;
  const result=lane.slice();
  // Leave the original lane well before the junction. Never displace a stop.
  const ranges:number[][]=[];
  for(let i=0;i<n;i++)if(hit[i]){
    const last=ranges.at(-1);
    if(last && i===last[1]+1)last[1]=i;
    else ranges.push([i,i]);
  }
  const open=distance(lane[0],lane[n-1])>32;
  if(!open&&ranges.length>1&&hit[0]&&hit[n-1]){
    const last=ranges.pop()!;
    ranges[0][0]=last[0]-n;
  }
  for(const r of ranges){
    for(const side of [0,1]){
      const step=side?1:-1;
      for(let d=0;d<320;d++){
        if(fixed.has(wrap(r[side])))break;
        const next=r[side]+step;
        if(open&&(next<0||next>=n)||hit[wrap(next)])break;
        r[side]=next;
      }
    }
  }
  for(let i=ranges.length-1;i>0;i--){
    if(ranges[i-1][1]>ranges[i][0]){
      ranges[i-1][1]=ranges[i][1];ranges.splice(i,1);
    }
  }
  for(const [a,b] of ranges){
    if(b-a>=n||hit[wrap(a)]||hit[wrap(b)])return;
    const start=lane[wrap(a)],end=lane[wrap(b)];
    const path=streetRoute(start,end,closed);
    if(!path||path.length<2)return;
    const at=(i:number)=>path[Math.max(0,Math.min(path.length-1,i))];
    for(let i=a+1;i<b;i++){
      const j=wrap(i),k=Math.round((i-a)*(path.length-1)/(b-a));
      const prev=at(k-7),next=at(k+7);
      const angle=Math.atan2(next.y-prev.y,next.x-prev.x)+(reverse?Math.PI:0);
      const mix=Math.min(1,(i-a)/22,(b-i)/22);
      const x=(prev.x+at(k).x*4+next.x)/6-4*Math.sin(angle);
      const y=(prev.y+at(k).y*4+next.y)/6+4*Math.cos(angle);
      result[j]={...lane[j],x:lane[j].x*(1-mix)+x*mix,y:lane[j].y*(1-mix)+y*mix,angle};
    }
  }
  return result;
}

// Search outward along the clicked road, never across a block to a parallel
// street. Stop at a junction instead of silently closing a different street.
function* placements(point:StreetPoint){
  yield point;
  const start=snap(point);
  if(start===undefined)return;
  const queue=[start],seen=new Set(queue);
  const candidates:StreetPoint[]=[];
  for(const u of queue){
    for(const dy of [-stride,0,stride])for(const dx of [-1,0,1]){
      const v=u+dx+dy;
      if(seen.has(v)||!network.has(v))continue;
      seen.add(v);
      const q=unpack(v),d=distance(q,point);
      if(d>56)continue;
      // Preserve the initial heading once the search has left the junction.
      if(d>10){
        const p=unpack(u);
        if((q.x-p.x)*(p.x-point.x)+(q.y-p.y)*(p.y-point.y)<-1)continue;
      }
      queue.push(v);
      if(d>=12 && candidates.every(c=>distance(c,q)>=10))candidates.push(q);
    }
  }
  for(const p of candidates.sort((a,b)=>distance(a,point)-distance(b,point)))yield p;
}

type Plan=(points:StreetPoint[]) => (()=>void)|undefined;
export function changeClosure(existing:StreetPoint[],point:StreetPoint,planners:Plan[]){
  const nearest=existing.reduce<StreetPoint|undefined>((best,q)=>
    distance(point,q)<(best?distance(point,best):20)?q:best,undefined);
  for(const candidate of nearest?[point]:placements(point)){
    if(!nearest&&existing.some(q=>distance(q,candidate)<32))continue;
    const next=nearest?existing.filter(q=>q!==nearest):[...existing,candidate];
    const commits:Array<()=>void>=[];
    for(const plan of planners){
      const apply=plan(next);
      if(!apply)break;
      commits.push(apply);
    }
    if(commits.length!==planners.length)continue;
    commits.forEach(apply=>apply());
    return next;
  }
  return existing;
}
