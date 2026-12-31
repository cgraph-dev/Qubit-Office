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
export function playSet(court:number,round=0,first=(court+round)%2,initialNorth=0){
  let north=initialNorth;
  const random=mulberry32(4517+court*961+round*7919);
  const games:Pair=[0,0],points:Pair=[0,0],strokes:Stroke[]=[];
  let clock=0;
  while(Math.max(...games)<6 || (Math.max(...games)===6&&Math.min(...games)>4)){
    const completed=games[0]+games[1];
    const breaker=completed===12;
    const played=points[0]+points[1];
    const server=(first+completed+(breaker?Math.ceil(played/2):0))%2;
    const side=((points[0]+points[1])%2?1:-1);
    let serve=1,hitter=server;
    // Player indices stay constant even when their ends change.
    const ready:Positions=[[0,0],[0,0]];
    ready[north]=[side*(server===north?7:12),-75];
    ready[1-north]=[-side*(server===north?12:7),75];
    let players=ready;
    let from:Pair=[ready[server][0]*.65,ready[server][1]];
    const last=strokes.at(-1);
    const change=last&&last.after[0][1]*ready[0][1]<0;
    let delay=change?9:last?2.8:1.5;
    for(;;){
      const other=1-hitter,dir=hitter===north?1:-1;
      // A stretched opponent invites a shot into the open court.
      const offset=serve?0:players[other][0];
      const aim=serve?-Math.sign(from[0])*(4+random()*(serve===1?24:17)):Math.abs(offset)>9&&random()<.58?
        -Math.sign(offset)*(12+random()*14):(random()-.5)*53;
      const depth=serve?23+random()*(serve===1?19:16):33+random()*41;
      const bounce:Pair=[aim,depth*dir];
      const out=depth>(serve?lines.service:h)||Math.abs(aim)>lines.singles;
      // Preserve the lateral direction after the bounce. A short ball
      // brings the receiver off the baseline rather than teleporting it.
      const speed=(serve===1?149:110)+random()*24+court*3;
      const timeToBounce=(depth+Math.abs(from[1]))/speed;
      const extra=Math.min(serve?31:21,80-depth);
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
      if(++points[winner]>=(breaker?7:4)&&points[winner]-points[1-winner]>=2){
        games[winner]++;points.fill(0);
        if(completed%2===0)north=1-north;
      }else if(breaker&&(played+1)%6===0){
        north=1-north;
      }
      break;
    }
  }
  return {strokes,games,duration:clock+2.6,north,nextServer:(first+games[0]+games[1])%2};
}

type SetResult=ReturnType<typeof playSet>;
export function fixture(court:number,round=0){
  const wins:Pair=[0,0];
  const sets:SetResult[]=[];
  let server=(court+round)%2,north=0;
  while(Math.max(...wins)<2){
    const set=playSet(court,round*3+sets.length,server,north);
    sets.push(set);
    wins[set.games[0]>set.games[1]?0:1]++;
    server=set.nextServer;
    north=set.north;
  }
  return sets;
}

// Opposite corridors keep competitors outside the posts during changeovers.
function recover(a:Pair,b:Pair,i:number,f:number):Pair{
  if(a[1]*b[1]>0)return lerp(a,b,f);
  const x=i?39:-39,y=Math.sign(a[1])*10;
  if(f<.43)return lerp(a,[x,y],f/.43);
  if(f<.57)return [x,mix(y,-y,(f-.43)/.14)];
  return lerp([x,-y],b,(f-.57)/.43);
}

function scheduleFor(court:number){
  return [0,1,2].flatMap(round=>{
    const wins:Pair=[0,0];
    const match=fixture(court,round);
    return match.map((set,index)=>{
      const previous=match[index-1]?.strokes.at(-1);
      const change=previous&&previous.after[0][1]*set.strokes[0].before[0][1]<0;
      const pause=change?8:index?2:0;
      const before:Pair=[...wins];
      wins[set.games[0]>set.games[1]?0:1]++;
      const final=index===match.length-1;
      return {set,previous,pause,before,after:[...wins] as Pair,final,
        duration:set.duration+pause+(final?10:0)};
    });
  });
}
const schedules=new Map<number,ReturnType<typeof scheduleFor>>();
export function tennisAt(court:number,seconds:number){
  let schedule=schedules.get(court);
  if(!schedule){
    schedule=scheduleFor(court);
    schedules.set(court,schedule);
  }
  let time=(Math.max(0,seconds)+court*18.7)%schedule.reduce((n,item)=>n+item.duration,0);
  let index=0;
  while(index<schedule.length-1&&time>=schedule[index].duration)time-=schedule[index++].duration;
  const item=schedule[index],set=item.set;
  time-=item.pause;
  const elapsed=time-set.strokes.at(-1)!.end;
  const done=elapsed>0;
  let lo=0,hi=set.strokes.length-1;
  while(lo<hi){
    const mid=(lo+hi)>>1;
    if(set.strokes[mid].end<=time)lo=mid+1;else hi=mid;
  }
  const s=set.strokes[lo],age=time-s.start;
  const previous=set.strokes[lo-1]??item.previous;
  const previousEnd=lo?previous!.end:-item.pause;
  const reset=previous&&age<0?Math.min(1,(time-previousEnd)/(s.start-previousEnd)*1.18):1;
  const players=s.before.map((p,i)=>{
    const progress=Math.max(0,Math.min(1,(age-(i===s.hitter?0:.13))/(s.end-s.start-(i===s.hitter?0:.13))));
    let [x,y]=age<0&&previous?recover(previous.after[i],p,i,reset):lerp(p,s.after[i],progress);
    let walking=age<0&&reset<1;
    if(done&&item.final){
      // Meet on opposite sides of the net, then walk back to the baseline.
      const sign=Math.sign(y);
      const meet:Pair=[i?3.5:-3.5,sign*4];
      const home:Pair=[(i?1:-1)*((court+index+1)%2===i?7:12),i?75:-75];
      const pos=elapsed<6?lerp([x,y],meet,Math.min(1,elapsed/4)):
        recover(meet,home,i,Math.min(1,(elapsed-6)/6));
      [x,y]=pos;
      walking=elapsed<4||(elapsed>6&&elapsed<12);
    }
    const swing=i===s.hitter&&age>-.18&&age<.2;
    const run=age>=0&&progress>0&&progress<1;
    const heading=walking&&Math.abs(x)>37?(age<0?p[1]:i?75:-75): -y;
    return {x,y,swing,run,walking,heading};
  });
  const bounce=age-s.timeToBounce;
  // Sample the trail on this shot only. Never connect a fault to a new serve.
  function ballAt(a:number){
    const q=Math.max(0,a)/s.timeToBounce;
    const f=Math.min(1,Math.max(0,(a-s.timeToBounce)/(s.end-s.start-s.timeToBounce)));
    const [x,y]=q<1?lerp(s.from,s.bounce,q):lerp(s.bounce,s.to,f);
    const z=a<0?6+Math.max(0,1+a*2)*8:
      q<1?(s.serve?14:7)*(1-q)+32*q*(1-q):f*(15-8*f);
    return {x,y,z};
  }
  const {x,y,z}=ballAt(age);
  const trail=age>0&&!done?[.02,.04,.06].map(dt=>{
    const p=ballAt(Math.max(0,age-dt));
    return [p.x,p.y-p.z];
  }):[];
  return {players,x,y,z,bounce,trail,landing:s.bounce,visible:age>-.5&&!done,server:done?-1:s.server,
    sets:done?item.after:item.before,breaker:!done&&s.games[0]===6&&s.games[1]===6,
    games:done?set.games:s.games,points:done?[0,0] as Pair:s.points};
}
