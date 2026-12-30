import { arena } from './nationalStadium';
import { stadiumScale, stadiumGate } from './stadiumPlan';
import { characterSprite,appearanceFromSeed } from '../../art';
import type { AgentInfo } from '../../../../shared/types';
import { groundPitch } from '../../art/town/projection';

export const entrance=[arena.x*2,stadiumGate*2] as const;
const half=arena.length*stadiumScale;
const width=arena.width*stadiumScale;
const period=12, rounds=6, walkIn=8;
export const sessionLength=walkIn*2+rounds*period;
const clamp=(x:number)=>Math.max(0,Math.min(x,1));
const ease=(x:number)=>clamp(x)**2*(3-2*clamp(x));
const mix=(a:number,b:number,t:number)=>a+(b-a)*t;
type Point={x:number;y:number};
const centre={x:arena.x*2,y:arena.y*2};

// One timed attack per possession. A lone visitor trains against the goal.
// Keep each player attached to a stable side even if a colleague is recalled.
export function stadiumFrame(age:number,sides:readonly number[],seed:number){
  const elapsed=Math.max(0,Math.min(rounds*period-.001,age-walkIn));
  const turn=Math.floor(elapsed/period),t=elapsed%period;
  const owner=sides[turn%sides.length];
  const sign=owner===0?1:-1;
  const goal=(n:number)=>(n*7+seed)%5!==0;
  const score=[0,0];
  for(let n=0;n<=turn;n++)if((n<turn||t>=8.5)&&goal(n))score[sides[n%sides.length]]++;
  const advance=ease(t/7.6)*(1-ease((t-8.6)/3.4));
  const join=ease(Math.min(age,sessionLength-age)/walkIn);
  const players=sides.map(side=>{
    const lead=side===owner;
    const px=sign*half*(lead ? .68*advance-.1 : .1+.67*advance);
    const py=width*(side===0?-.16:.18)*(1+.58*Math.sin(t*1.6)*Math.sin(t*Math.PI/period));
    return {side,x:centre.x+mix(side?9:-9,px,join),y:mix(entrance[1],centre.y+py,join)};
  });
  const kick=players.find(p=>p.side===owner)!;
  const shot=ease(t-7.5);
  const restart=ease((t-8.7)/3.3);
  const next=players.find(p=>p.side===sides[(turn+1)%sides.length])!;
  const toe=10+4*Math.sin(t*7)*(1-restart);
  // Return the ball to the next owner before possession changes.
  const goalX=centre.x+sign*half;
  const goalY=centre.y+width*(goal(turn)?.054:.19)*(turn%3?1:-1);
  const ball={
    x:mix(mix(kick.x+sign*toe,goalX,shot),next.x+(next.side?-10:10),restart),
    y:mix(mix(kick.y,goalY,shot),next.y,restart)
  };
  return {players,score,ball,owner,live:age>=walkIn&&age<sessionLength-walkIn,seconds:Math.ceil(rounds*period-elapsed)};
}

// Six alternating attacks return to the same kickoff positions. Keep
// exhibition play on the city clock even if the viewer pans away.
export function exhibitionAt(now:number){
  const length=rounds*period;
  const round=Math.floor(now/length);
  const frame=stadiumFrame(walkIn+(now-round*length),[0,1],round%5);
  // A diagonal pass to the wing and back before the shot. Use the same
  // target and clock as the runner, independent of the ball's new position.
  const phase=now%period;
  const flank=round%2===0?1:-1;
  const receiver=wingAt(now,frame.owner,flank);
  const pass=ease((phase-1.6)/1.8)*(1-ease((phase-3.8)/1.9));
  frame.ball.x=mix(frame.ball.x,receiver.x+(frame.owner?-8:8),pass);
  frame.ball.y=mix(frame.ball.y,receiver.y,pass);
  return frame;
}

function wingAt(now:number,side:number,wing:number){
  const phase=now%period;
  const advance=ease(phase/7)*(1-ease((phase-8)/4));
  return {
    x:centre.x+half*(side?-1:1)*(.13+.46*advance+wing*.09+.06*Math.sin(now*1.7+side+wing)),
    y:centre.y+wing*width*(.63+.09*Math.sin(now*.81+wing+side))
  };
}

export function stadiumGame(){
  const seats=new Map<string,number>();
  let start=0,seed=0;
  const origins=new Map<number,Point>();
  function current(now:number){
    const frame=stadiumFrame(now-start,[...seats.values()],seed);
    const progress=ease((now-start)/walkIn);
    for(const player of frame.players){
      const origin=origins.get(player.side);
      if(!origin || progress===1)continue;
      player.x+=(origin.x-centre.x-(player.side?9:-9))*(1-progress);
      player.y+=(origin.y-entrance[1])*(1-progress);
    }
    return frame;
  }
  function remember(now:number){
    if(!seats.size)return;
    for(const p of current(now).players)origins.set(p.side,p);
  }
  function join(id:string,now:number){
    if(seats.has(id)||seats.size===2)return false;
    remember(now);
    seats.set(id,[...seats.values()].includes(0)?1:0);
    start=now;seed=Math.floor(now)%5;
    return true;
  }
  function leave(id:string,now:number){
    const side=seats.get(id);
    if(side===undefined)return;
    remember(now);
    seats.delete(id);origins.delete(side);start=now;seed=Math.floor(now)%5;
  }
  function paint(c:CanvasRenderingContext2D,now:number,idle:Map<string,AgentInfo>,feet:Map<string,Point>,scale:number){
    const view=c.getTransform();
    if((centre.x-820)*view.a+view.e>c.canvas.width||(centre.x+820)*view.a+view.e<0||
       (centre.y-500)*view.d+view.f>c.canvas.height||(centre.y+520)*view.d+view.f<0)return;
    const frame=seats.size?current(now):exhibitionAt(now);
    c.save();
    const names=seats.size?['','']:['Harbor','Summit'];
    const roster=new Map([...seats].map(([id,side])=>[side,id]));
    const teamColors=['#7aedff','#ffbf57'];
    const cast=frame.players.map(p=>({...p,role:'striker'}));
    if(!seats.size){
      for(const side of [0,1]){
        const direction=side?-1:1;

        cast.push({side,role:'keeper',x:centre.x-direction*(half-12),
          y:centre.y+Math.max(-20,Math.min(20,(frame.ball.y-centre.y)*.45))});
        for(const wing of [-1,1])cast.push({side,role:wing<0?'north':'south',
          ...wingAt(now,side,wing)});
      }
    }
    for(const p of cast.sort((a,b)=>a.y-b.y)){
      const {side}=p;
      const id=roster.get(side);
      const a=id?idle.get(id):undefined;
      if(id&&!a)continue;
      if(a){
        names[side]=a.name;
        feet.set(a.id,{x:p.x,y:p.y});
      }
      const keeper=p.role==='keeper';
      const look=a?appearanceFromSeed(a.seed,{look:a.look,parts:a.parts,sub:a.kind==='sub'}):
        {...appearanceFromSeed(8800+side*7+p.role.charCodeAt(1)),top:keeper?'#f65e62':teamColors[side]};
      const close=Math.hypot(p.x-frame.ball.x,p.y-frame.ball.y)<44;
      const sprite=characterSprite({appearance:look,
        pose:!frame.live?'walk':keeper?close?'stretch':'stand':close?'use':'run',
        dir:frame.live?(frame.ball.x<p.x?'left':'right'):now-start<walkIn?'up':'down',
        frame:Math.floor(now*10+side)%4});
      c.save();c.translate(p.x,p.y);c.scale(scale,scale/groundPitch);
      c.fillStyle='#13283877';c.beginPath();c.ellipse(0,0,11,4,0,0,7);c.fill();
      c.drawImage(sprite.canvas,-sprite.ax,-sprite.ay);
      if(a){c.fillStyle=teamColors[side];c.fillRect(-6,-34,12,3);}
      c.restore();
    }
    if(frame.live){
      c.fillStyle='#18254177';c.beginPath();c.ellipse(frame.ball.x+2,frame.ball.y+4,6,2,0,0,7);c.fill();
      c.fillStyle='#152a49';c.beginPath();c.arc(frame.ball.x,frame.ball.y,5,0,7);c.fill();
      c.fillStyle='#fff9de';c.beginPath();c.arc(frame.ball.x,frame.ball.y-1,3.8,0,7);c.fill();
      c.fillStyle='#152a49';c.fillRect(frame.ball.x-1.5,frame.ball.y-2,3,3);
    }
    c.translate(centre.x,centre.y-width-58);c.scale(1,1/groundPitch);
    c.fillStyle='#101e36';c.fillRect(-219,-21,438,42);
    c.font='bold 17px sans-serif';c.textAlign='center';c.textBaseline='middle';
    for(const i of [0,1]){
      c.fillStyle=i?'#ffbf57':'#7aedff';c.fillText(names[i],i?143:-143,0,135);
    }
    c.fillStyle='#fff4ce';c.fillText(frame.score.join(' – ')+'    '+frame.seconds+'s',0,0,120);
    c.restore();
    return frame.score.join(" – ");
  }
  return {seats,join,leave,paint,current,expired:(now:number)=>now-start>=sessionLength};
}
