import {roomSprite,paintRoomActor} from './roomImpact';
import { cityAppearance as appearanceFromSeed } from './cityAppearance';
import { playerShadows, sportSun } from './sportLighting';
import { transferPaths, type TransferStep } from './stadiumTransfer';
import { paintCrowd } from './stadiumCrowd';
import { footballNames, trackNames } from '../../../../shared/residents';
import { crew } from './outdoorCrew';
import { arena, fieldLighting, floodlights, goalMouth, scorePanel, trackWorkout } from './nationalStadium';
import { stadiumScale, stadiumGate } from './stadiumPlan';
import { characterSprite } from '../../art';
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

// Distances stay in the doubled walking grid until the actor transform.
// The farther bank casts a longer, fainter projection away from its mast.
export const stadiumLamps=floodlights.map(({x,head})=>({
  x:centre.x+x*2*stadiumScale,y:centre.y+head*2*stadiumScale,
}));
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
    return {side,x:centre.x+half*lane*(.10+(lead?-.71:.20)*advance),
      y:centre.y+lane*width*(.16+advance*(.05+.09*Math.sin(phase*1.3+pattern)))};
  });
  const kick=players[index%sides.length],next=players[(index+1)%sides.length];
  const support=formation(now,owner,flank,advance,sides.length===1);
  // A short combination plays through midfield. The high cross goes
  // to the touchline. A third pattern keeps the striker on the ball.
  const receiver=support.find(p=>p.side===owner && p.slot===(
    pattern===0 && sides.length===2 ? (flank<0?5:7) : (flank<0?8:9)))!;
  const release=1.1+pattern*.6;
  const send=ease((phase-release)/1.5);
  const back=ease((phase-4.1-pattern*.5)/1.5);
  const pass=pattern===2?0:send*(1-back);
  const shot=ease((phase-7.5)/(impact-7.5));
  const carrierX=mix(kick.x+sign*(10+3*Math.sin(phase*8)),receiver.x+sign*9,pass);
  const carrierY=mix(kick.y,receiver.y,pass);
  const endX=centre.x+sign*(half+(result==='save'?-12:result==='goal'?7:result==='post'?0:18));
  // The posts send the ball back onto the turf before the restart.
  const recoil=result==='post'?1-(1-clamp((phase-impact)/.65))**2:0;
  // A scored ball stretches the mesh and settles inside the line.
  const contact=phase-impact;
  const pulse=result==='goal' && contact>0 ? Math.sin(Math.min(1,contact/.36)*Math.PI) : 0;
  const netFlex=pulse*7;
  const ball={
    x:mix(mix(carrierX,endX,shot)+sign*(pulse*(goalMouth.depth*2*stadiumScale-11)+netFlex-recoil*39),next.x+(next.side?-10:10),restart),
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
  return {players,keepers,support,netFlex,passTarget:pass===1?receiver:undefined,playTime:now,score,ball,lift,owner,live:true,
    reactionTime:phase-impact,event:phase>=impact&&phase<10.5?result:'',
    seconds:Math.ceil(rounds*period-now%(rounds*period))};
}

// Four backs, three midfielders and two wide forwards per side. The
// tracked striker completes the front three. Coordinates are fractions
// of pitch half-extents, measured toward the opposition goal.
const lines=[
  // starting depth, attacking depth, defending depth, lateral lane
  [-.63,-.18,-.89,-.77],[-.72,-.34,-.85,-.23],
  [-.72,-.34,-.85,.23],[-.63,-.18,-.89,.77],
  [-.35,.24,-.47,-.51],[-.42,.09,-.46,0],[-.35,.24,-.47,.51],
  [-.12,.66,-.28,-.72],[-.12,.66,-.28,.72],
] as const;

function formation(now:number,owner:number,flank:number,advance:number,drill:boolean){
  return (drill?[owner]:[0,1]).flatMap(side=>{
    const sign=side?-1:1,attacking=side===owner;
    return lines.flatMap(([start,push,drop,lane],index)=>{
      const slot=index+1;
      if(drill && slot<8)return [];
      const near=Math.sign(lane)===flank;
      const surge=attacking && near && slot>=5 ? .065 : 0;
      const depth=mix(start,(attacking?push:drop)+surge,advance);
      // Off-ball players shade across as a unit, then reset at kickoff.
      const wide=slot>=8;
      const shift=advance*flank*(wide ? .015 : attacking ? .034 : .044);
      const spread=wide ? (attacking ? .14 : -.035) : (attacking && slot>=5 ? -.09 : 0);
      const channel=lane+Math.sign(lane)*ease(advance*4)*spread;
      const stride=now*(.89+slot*.025)+side+slot*2;
      return [{side,slot,x:centre.x+sign*half*(depth+.023*Math.sin(stride)),
        y:centre.y+width*(channel+shift+.03*Math.cos(stride))}];
    });
  });
}

export const teamColors=['#7aedff','#ffbf57'];
const numbers=[9,2,4,5,3,8,6,10,7,11,1];
const clubs=['Harbor','Summit'];
const squads=footballNames.map((names,side)=>names.map((name,slot)=>{
  const person=crew.find(p=>p.id==='resident/'+name)!;
  const uniform={
    top:slot===10?(side?'#ea4764':'#ab79ec'):teamColors[side],
    topAccent:side?'#a43331':'#15569e',bottom:side?'#8a3044':'#203f79',
    bottomStyle:'shorts' as const,topStyle:'tshirt' as const,lanyard:null,
  };
  return {id:person.id,shirt:clubs[side]+' #'+numbers[slot],
    look:{...person.appearance,...uniform},
    substitute:{...appearanceFromSeed(8800+side*11+slot),...uniform,accessory:'none' as const}};
}));

type PlayerPosition=Point & {side:number;slot:number;diving:number};
export function stadiumLineup(frame:ReturnType<typeof exhibitionAt>,office:ReadonlyMap<string,number>,active?:ReadonlySet<string>){
  const pitch:PlayerPosition[]=frame.players.map(p=>({...p,slot:0,diving:0}));
  if(frame.live){
    for(const keeper of frame.keepers){
      if(office.size!==1||keeper.side!==frame.owner)pitch.push({...keeper,slot:10});
    }
    for(const p of frame.support)pitch.push({...p,diving:0});
  }
  const roster=new Map([...office].map(([id,side])=>[side,id]));
  const field=pitch.map(p=>{
    const officeId=p.slot===0?roster.get(p.side):undefined;
    const player=squads[p.side][p.slot];
    const local=!officeId && (!active || active.has(player.id));
    return {...p,officeId,localId:local?player.id:undefined,shirt:player.shirt,
      look:local?player.look:player.substitute,warming:false,travel:undefined as TransferStep|undefined};
  });
  // Keep the remaining squad in the grass crescents behind the goals.
  // Stable slots avoid reshuffling everyone when a visitor joins or leaves.
  const playing=new Set(field.map(p=>p.localId));
  if(office.size)for(const [side,squad] of squads.entries()){
    for(const [slot,player] of squad.entries()){
      if(playing.has(player.id)||(active&&!active.has(player.id)))continue;
      const column=slot%2;
      field.push({side,slot,officeId:undefined,localId:player.id,shirt:player.shirt,
        look:player.look,warming:true,diving:0,travel:undefined,
        x:centre.x+(side?1:-1)*(half+56+column*45),
        y:centre.y+(Math.floor(slot/2)-2.5)*53+column*15});
    }
  }
  return field.sort((a,b)=>a.y-b.y);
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

// Ground geometry is in walking units. Only upright heights lose the camera pitch.
function goalFrames(c:CanvasRenderingContext2D,frame:ReturnType<typeof exhibitionAt>){
  const depth=goalMouth.depth*2*stadiumScale;
  const rise=goalMouth.height*2*stadiumScale/groundPitch;
  for(const sign of [-1,1]){
    c.save();
    c.translate(centre.x+sign*half,centre.y);
    c.scale(sign,1);
    const flex=(frame.owner===0?1:-1)===sign?frame.netFlex:0;
    const origin=frame.ball.y-centre.y;
    const bulge=(y:number)=>flex*Math.max(0,1-Math.abs(y-origin)/18)*Math.min(1,(post-Math.abs(y))/5);
    // Each strand is anchored to the corners. Only the struck pocket yields.
    c.strokeStyle='#e3ffff99';c.lineWidth=.85;
    c.beginPath();
    for(let i=0;i<=12;i++){
      const y=post*(i/6-1);
      c.moveTo(0,y-rise);c.lineTo(depth*.76,y-rise);
      c.lineTo(depth+bulge(y),y);
    }
    for(let row=0;row<=7;row++){
      const height=Math.min(1,row/4);
      for(let i=0;i<=12;i++){
        const y=post*(i/6-1);
        const x=row<4?depth*(1-.24*height)+bulge(y)*(1-height):depth*.76*(8-row)/4;
        if(!i)c.moveTo(x,y-rise*height);
        else c.lineTo(x,y-rise*height);
      }
    }
    // The near return closes the gap between the sloping back and the post.
    for(let i=1;i<4;i++){
      const t=i/4;
      c.moveTo(depth*t,post);c.lineTo(depth*.76*t,post-rise);
      c.moveTo(0,post-rise*t);c.lineTo(depth*(1-.24*t),post-rise*t);
    }
    c.stroke();
    c.beginPath();
    for(const y of [-post,post]){
      c.moveTo(0,y);c.lineTo(depth,y);c.lineTo(depth*.76,y-rise);c.lineTo(0,y-rise);
    }
    c.strokeStyle='#90b7c8';c.lineWidth=1.6;c.stroke();
    c.beginPath();c.moveTo(0,-post);c.lineTo(0,-post-rise);
    c.lineTo(0,post-rise);c.lineTo(0,post);
    c.strokeStyle='#183d53';c.lineWidth=4;c.stroke();
    c.strokeStyle='#fffcec';c.lineWidth=2.3;c.stroke();
    c.restore();
  }
}

function cornerFlags(c:CanvasRenderingContext2D,now:number){
  for(const sx of [-1,1])for(const sy of [-1,1]){
    c.save();
    c.translate(centre.x+sx*half,centre.y+sy*width);
    c.fillStyle='#15364766';c.beginPath();c.ellipse(-4,1,6,1.6,-.2,0,7);c.fill();
    c.fillStyle='#fff5cf';c.fillRect(-1,-18,2,18);
    const flutter=Math.sin(now*5+sx+sy*2);
    c.beginPath();c.moveTo(0,-18);c.lineTo(6,-19+flutter);c.lineTo(12+flutter,-15-flutter);
    c.lineTo(6,-13+flutter);c.lineTo(0,-11);c.fillStyle='#fa6437';c.fill();
    c.fillStyle='#ffcf54';c.fillRect(0,-18,3,7);
    c.restore();
  }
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
  let paths:ReturnType<typeof transferPaths>|undefined;
  let kickoff=0,exhibitionSeed=0;
  function scene(now:number,active?:ReadonlySet<string>){
    const frame=seats.size?current(now):playAt(Math.max(0,now-kickoff),[0,1],exhibitionSeed);
    const progress=(now-start)/walkIn;
    // During entry the support squad is already moving to the upcoming
    // formation. During exit they hold their last positions until release.
    const cast=stadiumLineup({...frame,live:true},seats,active);
    if(paths && progress<1){
      for(const p of cast){
        if(!p.localId)continue;
        const pos=paths(p.localId,progress);
        if(!pos)continue;
        p.x=pos.x;p.y=pos.y;
        if(pos.speed>walkIn*3)p.travel=pos;
      }
      cast.sort((a,b)=>a.y-b.y);
      frame.live=false;
    }
    return {frame,cast};
  }
  function remember(now:number){
    const previous=scene(now).cast;
    for(const p of previous)if(p.officeId)origins.set(p.side,p);
    return new Map(previous.flatMap(p=>p.localId?[[p.localId,p] as const]:[]));
  }
  function change(now:number,from:Map<string,Point>){
    start=now;seed=Math.floor(now);
    if(!seats.size){kickoff=now+walkIn;exhibitionSeed=seed;}
    const target=scene(now+walkIn).cast;
    const to=new Map(target.flatMap(p=>p.localId?[[p.localId,p] as const]:[]));
    paths=transferPaths(from,to,t=>seats.size?current(now+t*walkIn).players:[]);
  }
  function join(id:string,now:number){
    if(seats.has(id)||seats.size===2)return false;
    const previous=remember(now);
    seats.set(id,[...seats.values()].includes(0)?1:0);
    change(now,previous);
    return true;
  }
  function leave(id:string,now:number){
    const side=seats.get(id);
    if(side===undefined)return;
    const previous=remember(now);
    seats.delete(id);origins.delete(side);change(now,previous);
  }
  function paint(c:CanvasRenderingContext2D,now:number,idle:Map<string,AgentInfo>,feet:Map<string,Point & {shirt?:string;warming?:boolean}>,scale:number,workout=trackResidents(now),visitorSeat?:number,active?:ReadonlySet<string>,night=0,preview?:(now:number,game:ReturnType<typeof scene>)=>void,hour=12){
    const snapshot=scene(now,active);
    preview?.(now,snapshot);
    const {frame,cast}=snapshot;
    // Offscreen lookup, pin placement and sprite drawing share one frame.
    for(const p of cast){
      if(p.localId)feet.set(p.localId,p);
      if(p.officeId&&idle.has(p.officeId))feet.set(p.officeId,p);
    }
    const view=c.getTransform();
    if((centre.x-820)*view.a+view.e>c.canvas.width||(centre.x+820)*view.a+view.e<0||
       (centre.y-500)*view.d+view.f>c.canvas.height||(centre.y+520)*view.d+view.f<0)return;
    const sun=sportSun(hour);
    fieldLighting(c,night);
    paintCrowd(c,frame,visitorSeat);
    c.save();
    cornerFlags(c,now);
    // Complete the ground pass before drawing any kit or runner.
    for(const p of cast)if(!p.officeId||idle.has(p.officeId))playerShadows(c,stadiumLamps,night,p.x,p.y,1,1000,sun);
    for(const runner of workout)playerShadows(c,stadiumLamps,night,runner.x,runner.y,1,1000,sun);
    if(frame.live){
      const lift=frame.lift;
      c.fillStyle='#18254177';c.beginPath();c.ellipse(frame.ball.x+sun.dx*sun.power*lift/30,frame.ball.y+sun.dy*sun.power*lift/30,6-lift*.09,2,0,0,7);c.fill();
    }
    // Use the same character proportions as the footballers and keep
    // the foot pivot on the lane, independent of the canvas pitch.
    for(const runner of workout){
      const sprite=characterSprite({appearance:runner.appearance,dir:runner.dir,pose:'run',frame:runner.stride});
      c.save();
      c.translate(runner.x,runner.y);
      c.scale(scale,scale/groundPitch);
      c.fillStyle='#19233e77';c.beginPath();c.ellipse(-2,1,8,3,0,0,Math.PI*2);c.fill();
      roomSprite(c,runner.id,sprite,0,0);
      c.restore();
    }
    const names=seats.size?['Keeper','Keeper']:[...clubs];
    for(const p of cast){
      const {side,officeId}=p;
      const a=officeId?idle.get(officeId):undefined;
      if(officeId&&!a)continue;
      if(a)names[side]=a.name;
      const keeper=p.slot===10;
      const look=a?appearanceFromSeed(a.seed,{look:a.look,parts:a.parts,sub:a.kind==='sub'}):p.look;
      const close=Math.hypot(p.x-frame.ball.x,p.y-frame.ball.y)<44;
      const celebrates=frame.event==='goal' && side===frame.owner && !p.warming && !keeper;
      const cheerTime=frame.reactionTime-.055*p.slot;
      const jump=celebrates && cheerTime>0 && cheerTime<.72 ? Math.sin(cheerTime*Math.PI/.72) : 0;
      const pose=p.travel ? (p.travel.speed>walkIn*40?'run':'walk')
        : p.warming ? ((Math.floor(now/3)+p.slot)%3===0?'stretch':'stand')
        : !frame.live ? (a?'walk':'stand')
        : jump>0 ? 'stretch' : keeper ? (p.diving>.35?'stretch':'stand') : close?'use':'run';
      const dir=p.travel?.dir ?? (p.warming ? (side?'left':'right')
        : frame.live || !a ? (frame.ball.x<p.x?'left':'right')
        : now-start<walkIn?'up':'down');
      const sprite=characterSprite({appearance:look,pose,dir,
        frame:Math.floor(now*10+side+p.slot*1.7)%4});
      c.save();c.translate(p.x,p.y);c.scale(scale,scale/groundPitch);
      c.imageSmoothingEnabled=false;
      c.fillStyle='#13283877';c.beginPath();c.ellipse(0,0,11,4,0,0,7);c.fill();
      c.translate(0,-jump*8);
      // A save brings the gloves toward the incoming ball, inside the goal line.
      if(p.diving){
        const inward=side?-1:1;
        c.translate(-inward*10*p.diving,3*p.diving);
        c.rotate(inward*p.diving*1.26);
      }
      const kit=()=>{
        c.drawImage(sprite.canvas,-sprite.ax,-sprite.ay);
        if(a){c.fillStyle=teamColors[side];c.fillRect(-6,-34,12,3);}
      };
      const id=officeId??p.localId;
      if(id)paintRoomActor(c,id,0,0,false,kit);
      else kit();
      c.restore();
    }
    if(frame.live){
      const lift=frame.lift;
      c.save();

      c.translate(frame.ball.x,frame.ball.y-lift/groundPitch);
      c.scale(1,1/groundPitch);
      c.rotate((frame.ball.x-centre.x)/5);

      c.fillStyle='#132746';c.beginPath();c.arc(0,0,5,0,7);c.fill();
      c.fillStyle='#fff9de';c.beginPath();c.arc(0,0,4.1,0,7);c.fill();
      c.fillStyle='#193053';c.fillRect(-1.3,-1.3,2.6,2.6);
      for(let i=0;i<5;i++){c.fillRect(-1,-4,2,1.4);c.rotate(Math.PI*2/5);}
      c.restore();
    }
    goalFrames(c,frame);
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
    const seconds=frame.live?frame.seconds:Math.ceil(Math.max(0,
      (now-start<walkIn?walkIn:sessionLength)-(now-start)));
    const clock=Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');
    c.fillText(frame.event.toUpperCase()||clock,0,0,46);
    c.restore();
    return frame.score.join(" – ");
  }
  return {seats,join,leave,paint,current,scene,expired:(now:number)=>now-start>=sessionLength};
}
