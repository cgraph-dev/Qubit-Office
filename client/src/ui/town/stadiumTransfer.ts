import { arena,goalMouth } from './nationalStadium';
import { stadiumScale } from './stadiumPlan';

// Plan at roster changes, never from the render cadence. Sample the same
// paths when the camera returns mid-transfer or an agent is recalled.
export type TransferStep={x:number;y:number;dir:'left'|'right'|'up'|'down';speed:number};
type Point={x:number;y:number};
const steps=96;
const mouth=arena.length*stadiumScale;
const depth=goalMouth.depth*2*stadiumScale;
const posts=goalMouth.halfWidth*2*stadiumScale;
const nets=[-1,1].map(side=>({
  x:2*arena.x+side*(mouth+depth/2),y:2*arena.y,
  w:depth/2+10,h:posts+14,
}));

// Run around the shorter end of the net. Use distance along the detour
// so a goalkeeper leaving the line does not cut through the back mesh.
function route(a:Point,b:Point){
  const points=[a];
  for(const net of nets){
    const sign=Math.sign(b.x-a.x);
    const near=net.x-sign*net.w,far=net.x+sign*net.w;
    if(!sign || (b.x-far)*sign<0 || (a.x-far)*sign>=0)continue;
    if((near-a.x)*sign<0){
      // A second roster change can interrupt a player alongside a post.
      points.push({x:far,y:net.y+(a.y<net.y?-1:1)*(net.h+6)});
      continue;
    }
    const cross=(x:number)=>a.y-net.y+(b.y-a.y)*(x-a.x)/(b.x-a.x);
    const u=cross(near),v=cross(far);
    if(Math.min(u,v)>=net.h||Math.max(u,v)<=-net.h)continue;
    const y=net.y+(u+v<0?-1:1)*(net.h+6);
    points.push({x:near,y},{x:far,y});
  }
  points.push(b);
  const legs=points.slice(1).map((end,i)=>{
    const start=points[i],x=end.x-start.x,y=end.y-start.y;
    return {start,x,y,length:Math.hypot(x,y)};
  });
  const total=legs.reduce((n,leg)=>n+leg.length,0);
  return (t:number)=>{
    let remaining=t*total;
    for(const {start,x,y,length} of legs){
      if(length && remaining<=length)return {x:start.x+x*remaining/length,y:start.y+y*remaining/length};
      remaining-=length;
    }
    return {...b};
  };
}

function clearNet(p:Point){
  for(const net of nets){
    const dx=p.x-net.x,dy=p.y-net.y;
    const x=net.w-Math.abs(dx),y=net.h-Math.abs(dy);
    if(x<=0||y<=0)continue;
    if(x<y)p.x+=dx<0?-x:x;
    else p.y+=dy<0?-y:y;
  }
}

export function transferPaths(from:Map<string,Point>,to:Map<string,Point>,visitors:(t:number)=>Point[]){
  const keys=[...to.keys()].filter(id=>from.has(id));
  const paths=keys.map(id=>{
    const at=route(from.get(id)!,to.get(id)!);
    return Array.from({length:steps+1},(_,i)=>{
      const t=i/steps,u=t*t*(3-2*t);
      return at(u);
    });
  });
  const gates=Array.from({length:steps+1},(_,i)=>visitors(i/steps));
  // Relax neighbouring samples together so two crossing paths bend around
  // each other. Office visitors own their entry aisle. Endpoints stay fixed.
  for(let pass=0;pass<14;pass++){
    for(let i=1;i<steps;i++){
      for(let j=0;j<paths.length;j++){
        const path=paths[j],p=path[i];
        p.x+=(path[i-1].x+path[i+1].x-2*p.x)*.34;
        p.y+=(path[i-1].y+path[i+1].y-2*p.y)*.34;
        for(let k=-gates[i].length;k<j;k++){
          const q=k<0?gates[i][-k-1]:paths[k][i];
          const dx=p.x-q.x,dy=p.y-q.y;
          if(Math.abs(dx)>25 || Math.abs(dy)>36)continue;
          const d=Math.hypot(dx,dy*.7);
          if(d>=25)continue;
          const amount=(25-d)*(k<0?1:.5);
          const x=d?dx*amount/d:amount,y=d?dy*amount/d:0;
          p.x+=x;p.y+=y;
          if(k>=0){q.x-=x;q.y-=y;}
        }
      }
      for(const path of paths)clearNet(path[i]);
    }
  }
  const byId=new Map(keys.map((key,i)=>[key,paths[i]]));
  return (key:string,progress:number):TransferStep|undefined=>{
    const path=byId.get(key);
    if(!path)return;
    const t=Math.max(0,Math.min(1,progress))*steps;
    const i=Math.min(steps-1,Math.floor(t)),a=path[i],b=path[i+1];
    const dx=b.x-a.x,dy=b.y-a.y;
    const dir=Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up');
    return {x:a.x+dx*(t-i),y:a.y+dy*(t-i),dir,speed:Math.hypot(dx,dy)*steps};
  };
}
