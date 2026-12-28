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
    const px=sign*half*(lead?.68*advance-.06:.14+.67*advance);
    const py=width*(lead?-.16:.18)*(1+.58*Math.sin(t*1.6)*Math.sin(t*Math.PI/period));
    return {side,x:centre.x+mix(side?9:-9,px,join),y:mix(entrance[1],centre.y+py,join)};
  });
  const kick=players.find(p=>p.side===owner)!;
  const shot=ease((t-7.5))*(1-ease((t-8.7)/3.3));
  const ball={
    x:mix(kick.x+sign*(10+4*Math.sin(t*7)),centre.x+sign*half,shot),
    y:mix(kick.y,centre.y+width*(goal(turn)?.054:.19)*(turn%3?1:-1),shot)
  };
  return {players,score,ball,owner,live:age>=walkIn&&age<sessionLength-walkIn,seconds:Math.ceil(rounds*period-elapsed)};
}

export function stadiumGame(){
  const seats=new Map<string,number>();
  let start=0,seed=0;
  function join(id:string,now:number){
    if(seats.has(id)||seats.size===2)return false;
    seats.set(id,[...seats.values()].includes(0)?1:0);
    start=now;seed=Math.floor(now)%5;
    return true;
  }
  function leave(id:string,now:number){
    if(seats.delete(id)){start=now;seed=Math.floor(now)%5;}
  }
  function paint(c:CanvasRenderingContext2D,now:number,idle:Map<string,AgentInfo>,feet:Map<string,Point>,scale:number){
    if(!seats.size)return;
    const frame=stadiumFrame(now-start,[...seats.values()],seed);
    c.save();
    const names=['',''];
    for(const [id,side] of seats){
      const a=idle.get(id);
      if(!a)continue;
      names[side]=a.name;
      const p=frame.players.find(p=>p.side===side)!;
      feet.set(id,{x:p.x,y:p.y});
      const sprite=characterSprite({appearance:appearanceFromSeed(a.seed,{look:a.look,parts:a.parts,sub:a.kind==='sub'}),
        pose:'walk',dir:frame.live?(frame.owner?'left':'right'):now-start<walkIn?'up':'down',frame:Math.floor(now*8)%4});
      c.save();c.translate(p.x,p.y);c.scale(scale,scale/groundPitch);
      c.fillStyle='#13283877';c.beginPath();c.ellipse(0,0,11,4,0,0,7);c.fill();
      c.drawImage(sprite.canvas,-sprite.ax,-sprite.ay);
      c.fillStyle=side?'#ffbf57':'#7aedff';c.fillRect(-6,-34,12,3);
      c.restore();
    }
    if(frame.live){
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
  }
  return {seats,join,leave,paint,expired:(now:number)=>now-start>=sessionLength};
}
