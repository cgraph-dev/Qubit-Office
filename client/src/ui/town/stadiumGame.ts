import { paintCrowd } from './stadiumCrowd';
import { trackNames } from '../../../../shared/residents';
import { crew } from './outdoorCrew';
import { arena, goalMouth, scorePanel, trackWorkout } from './nationalStadium';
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
  const frame=playAt(elapsed,sides,seed);
  const join=ease(Math.min(age,sessionLength-age)/walkIn);
  for(const p of frame.players){
    p.x=mix(centre.x+(p.side?9:-9),p.x,join);
    p.y=mix(entrance[1],p.y,join);
  }
  frame.live=age>=walkIn&&age<sessionLength-walkIn;
  return frame;
}

// Reconstruct each play from the city clock, even after panning away.
// Target and keeper read are independent. Both use the painted goal mouth.
// Stadium art uses plan units. Match positions use the doubled walking grid.
const post=goalMouth.halfWidth*2*stadiumScale;
function attempt(n:number){
  const sample=(offset:number)=>{
    const x=Math.sin(n*17.134+offset)*43758.5453;
    return x-Math.floor(x);
  };
  const target=(sample(1)-.5)*post*2.7;
  const read=(sample(7)-.5)*post*1.6;
  const reach=7;
  const save=Math.abs(target-read)<=reach;
  const result=Math.abs(target)>post+4?'wide':save?'save':Math.abs(target)>=post-4?'post':'goal';
  return {target,read,result,flank:sample(2)<.5?-1:1,pattern:Math.floor(sample(3)*3)};
}

export function exhibitionAt(now:number){
  return playAt(now,[0,1],0);
}

function playAt(now:number,sides:readonly number[],seed:number){
  const index=Math.floor(now/period),phase=now-index*period;
  const team=(turn:number)=>sides[turn%sides.length];
  const owner=team(index),sign=owner?-1:1;
  const {target,read,result,flank,pattern}=attempt(seed+index);
  const score=[0,0];
  const impact=8.5;
  for(let n=index-index%rounds;n<=index;n++){
    if((n<index||phase>=impact)&&attempt(seed+n).result==='goal')score[team(n)]++;
  }
  const restart=ease((phase-9)/3);
  const advance=ease(phase/7.5)*(1-restart);
  const players=sides.map(side=>{
    const lead=side===owner;
    const lane=side?1:-1;
    return {side,x:centre.x+half*lane*(.10+(lead?-.71:.65)*advance),
      y:centre.y+lane*width*(.16+advance*(.05+.09*Math.sin(phase*1.3+pattern)))};
  });
  const kick=players[index%sides.length],next=players[(index+1)%sides.length];
  const wing=wingAt(now,owner,flank);
  const release=1.1+pattern*.6;
  const send=ease((phase-release)/1.5);
  const back=ease((phase-4.1-pattern*.5)/1.5);
  const pass=pattern===2?0:send*(1-back);
  const shot=ease((phase-7.5)/(impact-7.5));
  const carrierX=mix(kick.x+sign*(10+3*Math.sin(phase*8)),wing.x+sign*9,pass);
  const carrierY=mix(kick.y,wing.y,pass);
  const endX=centre.x+sign*(half+(result==='save'?-12:result==='goal'?7:result==='post'?0:18));
  // The posts send the ball back onto the turf before the restart.
  const recoil=result==='post'?1-(1-clamp((phase-impact)/.65))**2:0;
  const ball={
    x:mix(mix(carrierX,endX,shot)-sign*recoil*39,next.x+(next.side?-10:10),restart),
    y:mix(mix(carrierY,centre.y+target,shot)-Math.sign(target)*recoil*11,next.y,restart)
  };
  const dive=ease((phase-7.65)/.85)*(1-ease((phase-9)/1.6));
  const keepers=[0,1].map(side=>({
    side,x:centre.x+(side?1:-1)*(half-12),
    y:centre.y+mix((ball.y-centre.y)*.09,read,side===owner?0:dive),
    diving:side!==owner?dive:0
  }));
  const lift=(pattern===1?17:6)*Math.sin(Math.PI*pass)+
    14*Math.sin(Math.PI*shot)+6*Math.sin(Math.PI*recoil)+22*Math.sin(Math.PI*restart);
  return {players,keepers,playTime:now,score,ball,lift,owner,live:true,
    reactionTime:phase-impact,event:phase>=impact&&phase<10.5?result:'',
    seconds:Math.ceil(rounds*period-now%(rounds*period))};
}

function wingAt(now:number,side:number,wing:number){
  const phase=now%period;
  const advance=ease(phase/7)*(1-ease((phase-8)/4));
  return {
    x:centre.x+half*(side?-1:1)*(.13+.46*advance+wing*.09+.06*Math.sin(now*1.7+side+wing)),
    y:centre.y+wing*width*(.63+.09*Math.sin(now*.81+wing+side))
  };
}

// Keep identity tied to the lane, even when the draw order flips.
const runners=trackNames.map(name=>crew.find(person=>person.id==='resident/'+name)!);
export function trackResidents(now:number,active?:ReadonlySet<string>){
  return trackWorkout(now).flatMap(p=>{
    const person=runners[p.index/2];
    if(active && !active.has(person.id))return [];
    return [{...person,...p,x:centre.x+p.x*2*stadiumScale,y:centre.y+p.y*2*stadiumScale}];
  });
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
    start=now;seed=Math.floor(now);
    return true;
  }
  function leave(id:string,now:number){
    const side=seats.get(id);
    if(side===undefined)return;
    remember(now);
    seats.delete(id);origins.delete(side);start=now;seed=Math.floor(now);
  }
  function paint(c:CanvasRenderingContext2D,now:number,idle:Map<string,AgentInfo>,feet:Map<string,Point>,scale:number,workout=trackResidents(now),visitorSeat?:number){
    const view=c.getTransform();
    if((centre.x-820)*view.a+view.e>c.canvas.width||(centre.x+820)*view.a+view.e<0||
       (centre.y-500)*view.d+view.f>c.canvas.height||(centre.y+520)*view.d+view.f<0)return;
    const frame=seats.size?current(now):exhibitionAt(now);
    paintCrowd(c,frame,visitorSeat);
    c.save();
    // Use the same character proportions as the footballers and keep
    // the foot pivot on the lane, independent of the canvas pitch.
    for(const runner of workout){
      const sprite=characterSprite({appearance:runner.appearance,dir:runner.dir,pose:'run',frame:runner.stride});
      c.save();
      c.translate(runner.x,runner.y);
      c.scale(scale,scale/groundPitch);
      c.fillStyle='#19233e77';c.beginPath();c.ellipse(-2,1,8,3,0,0,Math.PI*2);c.fill();
      c.drawImage(sprite.canvas,-sprite.ax,-sprite.ay);
      c.restore();
    }
    const names=seats.size?['Keeper','Keeper']:['Harbor','Summit'];
    const roster=new Map([...seats].map(([id,side])=>[side,id]));
    const teamColors=['#7aedff','#ffbf57'];
    const cast=frame.players.map(p=>({...p,role:'striker',diving:0}));
    if(frame.live){
      for(const side of [0,1]){
        if(seats.size!==1||side!==frame.owner)cast.push({...frame.keepers[side],role:'keeper'});
        if(seats.size===1&&side!==frame.owner)continue;
        for(const wing of [-1,1])cast.push({side,diving:0,role:wing<0?'north':'south',
          ...wingAt(frame.playTime,side,wing)});
      }
    }
    for(const p of cast.sort((a,b)=>a.y-b.y)){
      const {side}=p;
      // Supporting players never own an office identity or a follow target.
      const id=p.role==='striker'?roster.get(side):undefined;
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
        pose:!frame.live?'walk':keeper?p.diving>.35?'stretch':'stand':close?'use':'run',
        dir:frame.live?(frame.ball.x<p.x?'left':'right'):now-start<walkIn?'up':'down',
        frame:Math.floor(now*10+side)%4});
      c.save();c.translate(p.x,p.y);c.scale(scale,scale/groundPitch);
      c.fillStyle='#13283877';c.beginPath();c.ellipse(0,0,11,4,0,0,7);c.fill();
      // Keep the feet pinned during the lunge and lean toward the field.
      if(p.diving)c.rotate((side?-1:1)*p.diving*.82);
      c.drawImage(sprite.canvas,-sprite.ax,-sprite.ay);
      if(a){c.fillStyle=teamColors[side];c.fillRect(-6,-34,12,3);}
      c.restore();
    }
    if(frame.live){
      const lift=frame.lift;
      c.save();
      c.fillStyle='#18254177';c.beginPath();c.ellipse(frame.ball.x+2,frame.ball.y+4,6-lift*.09,2,0,0,7);c.fill();
      c.translate(0,-lift/groundPitch);
      c.fillStyle='#152a49';c.beginPath();c.arc(frame.ball.x,frame.ball.y,5,0,7);c.fill();
      c.fillStyle='#fff9de';c.beginPath();c.arc(frame.ball.x,frame.ball.y-1,3.8,0,7);c.fill();
      c.fillStyle='#152a49';c.fillRect(frame.ball.x-1.5,frame.ball.y-2,3,3);
      c.restore();
    }
    // Mount the display in the reserved central bays. Events replace
    // the clock on the same screen so nothing extends onto seats or lanes.
    c.translate(centre.x,centre.y+(scorePanel.top+scorePanel.bottom)*stadiumScale);
    c.scale(2*stadiumScale,2*stadiumScale/groundPitch);
    const edge=scorePanel.halfWidth-5;
    c.fillStyle='#08152c';c.fillRect(-edge,-17,edge*2,34);
    c.textAlign='center';c.textBaseline='middle';
    for(const i of [0,1]){
      const side=i?1:-1;
      c.fillStyle=teamColors[i];
      c.fillRect(side*(edge-4)-2,-15,4,30);
      if(frame.live&&frame.owner===i)c.fillRect(side*111-48,12,96,2);
      c.font='bold 17px sans-serif';c.fillText(names[i],side*110,0,103);
      c.fillStyle='#233853';c.fillRect(side*40-14,-15,28,30);
      c.fillStyle='#fff4ce';c.font='bold 23px monospace';c.fillText(String(frame.score[i]),side*40,1);
    }
    c.font='bold 14px monospace';c.fillStyle=frame.event?'#ffcd76':'#bdf4ff';
    const clock=Math.floor(frame.seconds/60)+':'+String(frame.seconds%60).padStart(2,'0');
    c.fillText(frame.event.toUpperCase()||clock,0,0,46);
    c.restore();
    return frame.score.join(" – ");
  }
  return {seats,join,leave,paint,current,expired:(now:number)=>now-start>=sessionLength};
}
