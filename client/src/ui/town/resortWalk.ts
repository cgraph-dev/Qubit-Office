import { bed } from '../../art/town/horticulture';
import { tools } from '../../world/render/drawingTools';
import { avenues, beachWalks, resortDeck, resortSides } from './expansion';
import { deckThreshold } from './deckThreshold';
import { shoreY, resortLot } from './resortLayout';
import { hedge, railing } from './gardenStreets';
import { throughTramStops, tramSpans } from './throughTram';

type C=CanvasRenderingContext2D;
const {left,right,y,pier}=resortDeck;
const [stop]=throughTramStops[3];
const track=tramSpans[1];
const segments=[[left+14,stop-36],[stop+36,pier-17],[pier+17,right-14]];
export const walkLights=segments.flatMap(([a,b])=>{
  const count=Math.ceil((b-a)/88);
  return Array.from({length:count},(_,i)=>a+(i+.5)*(b-a)/count);
});
// The low border fits between the projected trestle and the island trail.
// Break it at both portals and leave the platform and pier axes open.
export const walkBeds=[
  [track.left+16,stop-38],[stop+38,pier-26],
  [pier+26,track.right-18],[track.right+24,right-36],
].flatMap(([a,b])=>{
  const count=Math.ceil((b-a)/136),pitch=(b-a)/count;
  return Array.from({length:count},(_,i)=>({
    x:Math.round(a+i*pitch),width:Math.floor(pitch)-12,foot:track.y+31
  }));
});

// Split each edge independently. A path arriving from the garden should
// open the garden rail without breaking the rail facing the water.
export const sideRails=resortSides.flatMap(([x,start])=>[-1,1].flatMap(side=>{
  const edge=x+side*8;
  const openings:number[]=[];
  for(const path of [...avenues,...beachWalks]){
    for(let i=2;i<path.length;i+=2){
      const a=path[i-2],b=path[i],v=path[i+1];
      if(path[i-1]===v && Math.min(a,b)<=edge && Math.max(a,b)>=edge)
        openings.push(v);
    }
  }
  let from=start+13;
  const runs:{edge:number;from:number;to:number}[]=[];
  for(const v of [...openings.sort((a,b)=>a-b),y]){
    const to=v-12;
    if(to-from>=14)runs.push({edge,from,to});
    from=Math.max(from,v+16);
  }
  return runs;
}));

function sideGuards(c:C){
  const {box}=tools(c);
  for(const {edge,from,to} of sideRails){
    const length=to-from;
    box(edge-1,from,3,length+2,'#432d3066');
    box(edge-1,from-4,2,length,'#192e42');
    box(edge-.65,from-4,.7,length,'#83a4a8');
    const bays=Math.ceil(length/18);
    for(let i=0;i<=bays;i++){
      const v=Math.round(from+i*length/bays);
      box(edge-1.6,v-7,3.2,8,'#19273a');
      box(edge-.8,v-5,1.3,5,'#ad6843');
      box(edge-1.6,v-6,3.2,1.3,'#ffcb83');
    }
  }
}

export function timberWalk(c:C){
  const m=c.getTransform();
  if((left-12)*m.a+m.e>c.canvas.width||(right+12)*m.a+m.e<0||
    708*m.d+m.f>c.canvas.height||(track.y+36)*m.d+m.f<0)return;
  const {box}=tools(c);
  c.save();
  // Continue the timber around the western corner while keeping the
  // lantern posts south of the turn, clear of the incoming return lanes.
  const turn=resortLot[1]-resortLot[3]+shoreY;
  for(const [x,entrance] of resortSides){
    const start=x===left?turn-8:entrance;
    box(x-9,start,18,y-8-start,'#593e39');
    for(let v=start;v<y-8;v+=4){
      box(x-8,v,16,3.55,v%12?'#ce8952':'#bc7546');
      box(x-8,v,16,.68,'#ffcb87');
      for(const d of [-7,6])box(x+d,v+1,1,1,'#77402e');
    }
  }
  deckThreshold(c,left+8,turn,16,true);
  sideGuards(c);
  // Shade the inner retaining wall without tinting the swimmer or beach.
  const shade=c.createLinearGradient(0,y-23,0,y-8);
  shade.addColorStop(0,'#10406000');shade.addColorStop(1,'#112947b8');
  c.fillStyle=shade;
  c.fillRect(left+9,y-23,pier-left-20,15);
  c.fillRect(pier+11,y-23,right-pier-20,15);
  box(left-9,y-8,right-left+18,18,'#533a36');
  for(let x=left-8;x<right+8;x+=4){
    box(x,y-7,3.6,15,x%12?'#cf854c':'#b96e43');
    box(x,y-7,.7,15,'#fed28b');
    box(x+1.6,y-4+x%3,.55,5,'#82432e6a');
    for(const dy of [-6,6])box(x+1,y+dy,1,1,'#744133');
  }
  // Scarf the gravel returns into the deck. Both walking columns stay
  // flush and the edge stones sit outside the turn at the last plank.
  for(const x of [left,right]){
    box(x-9,y+8,18,3,'#675040');
    for(let i=0;i<6;i++){
      const u=x-9+i*3;
      box(u,y+8.5,2.7,2.2,i%2?'#ddb788':'#eec99b');
      box(u,y+8.5,2.7,.6,'#fff0c4');
    }
    for(const d of [-1,1]){
      const u=x+d*9;
      box(u-1.6,y+5,3.2,6,'#302d40');
      box(u-1,y+6,2,4,'#a56538');
      box(u-1.3,y+5,2.6,1.3,'#ffde90');
    }
  }
  for(const [a,b] of segments)railing(c,a,b,y-7);
  for(const x of walkLights){
    box(x-2,y-17,4,10,'#223542');box(x-1,y-12,2,4,'#996247');
    box(x-1.4,y-16,2.8,3.6,'#ffe9a8');box(x-2.8,y-18,5.6,1.5,'#2c3548');
    box(x-1.5,y-19,3,1,'#f3c178');
  }
  for(const [i,{x,width,foot}] of walkBeds.entries()){
    if((x+width+4)*m.a+m.e<0||x*m.a+m.e>c.canvas.width)continue;
    const inset=i%2?width-31:0;
    bed(c,x+inset,foot,31,i%4);
    if(width>46)hedge(c,x+(inset?4:38),foot-4,x+width-(inset?38:4),foot-4);
  }
  c.restore();
}

export function pierReflections(c:C,t:number,night:number){
  const m=c.getTransform();
  c.save();
  for(const x of walkLights){
    if((x+15)*m.a+m.e<0||(x-15)*m.a+m.e>c.canvas.width)continue;
    const v=y-14;
    for(let i=0;i<12;i++){
      const phase=t*2+x+i*2.7;
      c.globalAlpha=(1-i/12)*(.24+.54*night);
      c.fillStyle=night>.35?'#ffd286':'#9af0eb';
      c.fillRect(x-3+Math.sin(phase)*2,v-5-i*1.35,6+3*Math.cos(phase),.85);
    }
  }
  c.restore();
}
