import { mulberry32 } from '../../../../shared/hash';
import { tennisGround } from './stadiumPlan';

// Centre-relative court units. The same lines are used for calls and paint.
const w=tennisGround.half-9;
const h=w*23.77/10.97;
export const lines={w,h,singles:w*8.23/10.97,service:h*6.4/11.885};
type Pair=[number,number];
type Positions=[Pair,Pair];
interface Stroke {
  start:number; end:number; hitter:number; server:number; serve:number;
  from:Pair; bounce:Pair; to:Pair; before:Positions; after:Positions;
  timeToBounce:number; reason:'return'|'fault'|'out'|'winner'|'double';
  games:Pair; points:Pair;
}
const mix=(a:number,b:number,q:number)=>a+(b-a)*q;
const limit=(n:number,r:number)=>Math.max(-r,Math.min(r,n));
const lerp=(a:Pair,b:Pair,f:number):Pair=>[mix(a[0],b[0],f),mix(a[1],b[1],f)];
export function pointText(points:Pair,i:number){
  const n=points[i],other=points[1-i];
  if(Math.min(n,other)>=3)return n===other?'40':n>other?'AD':'–';
  return ['0','15','30','40'][n];
}

// Simulate once per court, using elapsed game time for playback. Cameras,
// pauses and frame rate cannot change who got to a shot or won a point.
export function playSet(court:number,round=0){
  const random=mulberry32(4517+court*961+round*7919);
  const games:Pair=[0,0],points:Pair=[0,0],strokes:Stroke[]=[];
  let clock=0;
  while(Math.max(...games)<6||Math.abs(games[0]-games[1])<2){
    const server=(games[0]+games[1]+court+round)%2;
    const side=((points[0]+points[1])%2?1:-1);
    let serve=1,hitter=server;
    const ready:Positions=[[side*(server?12:7),-75],[-side*(server?7:12),75]];
    let players=ready;
    let from:Pair=[ready[server][0]*.65,ready[server][1]];
    let delay=1.5;
    for(;;){
      const other=1-hitter,dir=hitter?-1:1;
      const aim=serve?-Math.sign(from[0])*(4+random()*(serve===1?24:17)):(random()-.5)*53;
      const depth=serve?23+random()*(serve===1?19:16):33+random()*41;
      const bounce:Pair=[aim,depth*dir];
      const out=depth>(serve?lines.service:h)||Math.abs(aim)>lines.singles;
      // Preserve the lateral direction after the bounce. A short ball
      // brings the receiver off the baseline rather than teleporting it.
      const speed=(serve===1?149:110)+random()*24+court*3;
      const timeToBounce=(depth+Math.abs(from[1]))/speed;
      const extra=Math.min(21,80-depth);
      const duration=timeToBounce+extra/(speed*.67);
      const to:Pair=[aim+(aim-from[0])*extra/(depth+Math.abs(from[1])),dir*(depth+extra)];
      const target:Pair=[limit(to[0]-Math.sign(to[0]-players[other][0])*4,29),to[1]];
      const distance=Math.hypot(target[0]-players[other][0],target[1]-players[other][1]);
      const reach=(duration-.13)*(30+random()*12);
      const caught=distance<=reach&&Math.abs(target[0]-to[0])<=6;
      const after:Positions=[...players];
      after[other]=lerp(players[other],target,Math.min(1,reach/Math.max(.01,distance)));
      after[hitter]=[players[hitter][0]*.42,-dir*(serve?68:60+random()*10)];
      const reason=out?(serve===1?'fault':serve?'double':'out'):caught?'return':'winner';
      const start=clock+delay;
      clock=start+duration;
      strokes.push({start,end:clock,hitter,server,serve,from,bounce,to,before:players,after,
        timeToBounce,reason,games:[...games],points:[...points]});
      if(reason==='fault'){serve=2;delay=1.35;continue}
      if(reason==='return'){
        players=after;from=to;hitter=other;serve=0;delay=0;continue;
      }
      const winner=out?other:hitter;
      if(++points[winner]>=4&&points[winner]-points[1-winner]>=2){
        games[winner]++;points.fill(0);
      }
      break;
    }
  }
  return {strokes,games,duration:clock+2.6};
}

// Cycle through a fixture list rather than repeating the same set. A
// bounded schedule also permits instant seeking on a long-running clock.
const schedules=new Map<number,ReturnType<typeof playSet>[]>();
export function tennisAt(court:number,seconds:number){
  let schedule=schedules.get(court);
  if(!schedule){
    schedule=Array.from({length:6},(_,round)=>playSet(court,round));
    schedules.set(court,schedule);
  }
  let time=(Math.max(0,seconds)+court*18.7)%schedule.reduce((n,set)=>n+set.duration,0);
  let index=0;
  while(index<schedule.length-1&&time>=schedule[index].duration)time-=schedule[index++].duration;
  const set=schedule[index];
  let lo=0,hi=set.strokes.length-1;
  while(lo<hi){
    const mid=(lo+hi)>>1;
    if(set.strokes[mid].end<time)lo=mid+1;else hi=mid;
  }
  const s=set.strokes[lo],age=time-s.start;
  const previous=set.strokes[lo-1];
  const reset=previous&&age<0?Math.min(1,(time-previous.end)/(s.start-previous.end)*1.3):1;
  const players=s.before.map((p,i)=>{
    const progress=Math.max(0,Math.min(1,(age-(i===s.hitter?0:.13))/(s.end-s.start-(i===s.hitter?0:.13))));
    const [x,y]=age<0&&previous?lerp(previous.after[i],p,reset):lerp(p,s.after[i],progress);
    const swing=i===s.hitter&&age>-.18&&age<.2;
    const run=age<0?reset<1:progress>0&&progress<1;
    return {x,y,swing,run};
  });
  const bounce=age-s.timeToBounce;
  const q=Math.max(0,age)/s.timeToBounce;
  const f=Math.min(1,Math.max(0,bounce/(s.end-s.start-s.timeToBounce)));
  const [x,y]=bounce<0?lerp(s.from,s.bounce,q):lerp(s.bounce,s.to,f);
  const z=age<0?6+Math.max(0,1+age*2)*8:
    bounce<0?(s.serve?14:7)*(1-q)+32*q*(1-q):f*(15-8*f);
  const done=time>set.strokes.at(-1)!.end;
  return {players,x,y,z,bounce,visible:age>-.5&&!done,server:s.server,
    games:done?set.games:s.games,points:done?[0,0] as Pair:s.points};
}
