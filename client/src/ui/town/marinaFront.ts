import { streetCover } from './trackedWalker';
import { elevationCrop, streetOptics } from './streetOptics';
import { streetDoor } from './automaticDoor';
import { roofGallery } from './blockDepth';
import { tools } from '../../world/render/drawingTools';
import { bed, seat } from '../../art/town/horticulture';
import { gable, ledge } from '../../art/town/roofForms';
import { shopWindow, sconce } from './facadeGlass';
import { lamp } from './lamplight';
import type { StreetLayer } from './frontage';
import { clubDecks, fairway, quaySeats } from './marinaPlan';

type C = CanvasRenderingContext2D;
type Club = typeof clubDecks[number];
const ink='#1c3045', cream='#fff1c5', brass='#efb255';
const trim = {rental:'#107b80', sailing:'#2a526f', rescue:'#b3413a'};

// Fixed piling shadows, copper-capped posts and boards below the live buildings.
export function marinaDecks(c:C){
  const {box,oval}=tools(c);
  function deck(x:number,y:number,half:number,end:number){
    box(x-half+3,y+3,half*2,end-y+1,'#153f5359');
    box(x-half,y,half*2,end-y,ink);
    for(let v=y+1;v<end-2;v+=3){
      box(x-half+1,v,half*2-2,2.7,v%2?'#ce8752':'#bd7149');
      box(x-half+1,v,half*2-2,.55,'#ffcb86');
      for(let u=x-half+8+v%3;u<x+half;u+=16)box(u,v,.6,2.6,'#74453a');
    }
    for(const d of [-1,1]){
      const u=x+d*(half-1);
      box(u-1,y,2,end-y,'#78453d');
      box(u-.5,y,1,end-y,brass);
      for(let v=end;v>=y;v-=14){
        box(u-2,v-5,4,7,ink);
        box(u-1,v-4,2,5,'#99624a');
        oval(u,v-5,2.4,1.3,ink);
        oval(u,v-5.5,1.6,.8,cream);
      }
    }
  }
  for(const {x,face,aisle} of clubDecks){
    deck(x,175,aisle+5,face+19);
    box(x-aisle,face+17,aisle*2,1,cream);
    // The brass threshold stops before the clear cross-deck walking row.
    for(let i=0;i<3;i++){
      box(x-9-i,face+i*1.6,18+2*i,1.6,ink);
      box(x-8-i,face+i*1.6,16+2*i,.9,cream);
    }
    for(const d of [-1,1]){
      const u=x+d*(aisle-6);
      oval(u,face+20,3.8,2.8,ink);
      oval(u,face+20,2,1.4,'#598690');
    }
  }
  for(const [x,y] of quaySeats){
    deck(x,y-15,33,325);
    seat(c,x,y,'coast');
    for(const d of [-1,1]) bed(c,x+d*23-6,312,12,2);
  }
}

function clubhouse(c:C,{kind,half}:Club,time:number,night:number,open:number){
  const {box,oval}=tools(c);
  const color=trim[kind];
  const high=kind==='sailing';
  const roof=high?-40:-23;
  box(-half,roof,half*2,-roof,ink);
  for(let y=roof+1;y<-2;y+=3){
    box(1-half,y,half*2-2,2.8,high?'#d9b786':'#dd945f');
    box(1-half,y,half*2-2,.7,cream);
  }
  function pane(x:number,y:number,w:number,h:number){
    shopWindow(c,x,y,w,h-1,time+half,night);
    box(x,y+h-1,w,1,brass);
  }
  if(high){
    // End the sill above the balcony rail, leaving one post per bay.
    for(let k=-2;k<=2;k++) pane(k*9-4,-39,8,11);
    ledge(c,-half-1,-22,2*half+2,3,color,brass);
    for(let x=-half;x<=half;x+=2)box(x,-28,.7,5,ink);
    box(-half,-28,half*2,1,cream);
    // A continuous watch gallery under the pennant, clear of the aisles.
    const face=roofGallery(c,-half,-55,half*2,-40,0,color,brass,true);
    const bay=(face-4)/4;
    for(let i=0;i<4;i++)pane(2-half+i*bay,-52,bay-1,10);
    box(-half,-41,2*half,1,brass);
    box(-.6,-72,1.2,17,ink);
    box(-2,-58,4,3,cream);
    for(let i=0;i<10;i++)box(i,-72+i*.2+Math.sin(time*3-i*.5)*.8,1,5-i*.43,'#e85443');
    for(const d of [-1,1]){
      pane(d*15-5,-18,10,15);
      // A pair of framed leaves replaces the additional bar over the
      // middle of a single divided display window.
      const left=d<0?-7:0;
      box(left,-18,7,17,color);
      pane(left+.5,-17,6,14);
      box(d*1.5-.35,-9,.7,3,brass);
    }
    for(const d of [-1,1]){
      box(d*8-1,-20,2,19,color);
      box(d*8-1,-4,2,3,brass);
    }
  }else{
    if(kind==='rental'){
      gable(c,-half-2,-38,2*half+4,15,'#38a298',color,brass,cream);
    }else{
      const face=roofGallery(c,-half,-34,half*2,-23,0,color,cream);
      for(const d of [2,face-11])pane(d-half,-32,9,8);
      box(-2,-40,4,6,ink);
      box(-1,-39,2,3,Math.sin(time*4)>.65?'#fff5cd':'#ed5049');
    }
    const rental=kind==='rental';
    const jamb=5;
    for(const side of [-1,1]){
      const mid=side*(rental?8:9.5);
      pane(mid-(rental?2.5:3.5),-18,rental?5:7,13);
      box(mid-3,-5,6,3,color);
      box(mid-3,-5,6,.6,brass);
      if(rental){
        // Upright boards in side racks leave the centre door unobstructed.
        c.save();c.translate(mid,-9);c.rotate(side*.08);
        oval(0,0,2.25,8,ink);oval(0,0,1.8,7.3,side<0?'#ff814d':'#65e0db');
        box(-.2,-6.8,.4,13,cream);
        for(const y of [-3,-1.7])box(-1.7,y,3.4,.8,cream);
        box(-2.6,4,5.2,1.3,ink);box(-2.3,4,4.6,.5,brass);
        c.restore();
      }else{
        box(mid-2,-14,4,7,ink);box(mid-1.6,-13,3.2,5,'#ff9348');
        box(mid-1.6,-11,3.2,1,cream);
      }
    }
    box(-6,-19,12,19,ink);
    streetDoor(c,rental?'beach':'marina',0,0,jamb,17,open,night);
    ledge(c,-6,-19,12,1.6,color,brass);
    if(!rental){
      oval(0,-28,5,5,ink);oval(0,-28,4.4,4.4,cream);oval(0,-28,2.6,2.6,color);
      for(const d of [-1,1]){
        box(d*3.5-1,-29,2,2,color);
        box(-1,-29+d*3.5,2,2,color);
      }
    }
  }
  for(const d of [-1,1]){
    box(d*(half-2)-1,-22,2,21,color);
    c.save();
    c.translate(d*(half-2),-12);
    c.scale(.56,.75);
    sconce(c,0,0,night);
    c.restore();
  }
  for(let i=0;i<8;i++)box(-half+i*half/4,-22,half/4,3,i%2?cream:color);
}

// A single still of the entire clubhouse supplies both the silhouette
// and the sill crop. Leave room for the watch gallery and pennant.
function clubCover(site:Club){
  const x=site.x*2,y=site.face*2;
  const half=site.half+4, above=site.kind==='sailing'?74:42;
  let tile:HTMLCanvasElement|undefined;
  const shell=()=>{
    if(!tile){
      tile=document.createElement('canvas');
      tile.width=half*8;
      tile.height=(above+6)*4;
      const c=tile.getContext('2d')!;
      c.scale(4,4);
      c.translate(half,above);
      clubhouse(c,site,0,0,0);
    }
    return tile;
  };
  const width=2*site.half;
  const crop=elevationCrop(width,half,above,34);
  return {x,y,...streetCover(x,y,half*4,2*above,12,shell),
    groundPass:streetOptics(x,y,width,site.kind==='sailing'?63:34,
      [[0,100,0]],shell,0,{...crop,deckHalf:site.aisle*2})};
}

export function marinaFronts():StreetLayer[]{
  return clubDecks.map(site=>({
    ...clubCover(site),
    paint(c,t,doors,n=0){
      c.save();
      c.translate(site.x*2,site.face*2);
      c.scale(2,2);
      clubhouse(c,site,t,n,doors.get('home/'+site.x+'/'+(site.face+4))??0);
      c.restore();
    },
    glow(c,t,n){
      c.save();
      c.scale(2,2);
      c.translate(site.x,site.face);
      for(const d of [-1,1]){
        const x=d*(site.half-2);
        lamp(c,x,-12,10,n*.72);
        // Broken reflections begin beyond the fenders. Stop before the
        // launch channel, even at the long central landing.
        for(let v=24;v<Math.min(39,fairway[0]-site.face);v+=2){
          const wave=Math.sin(site.x+v*1.7+d+t*2);
          const w=(8+wave*3)*(40-v)/16;
          c.globalAlpha=n*(40-v)/34;
          c.fillStyle=v%4?'#ffe6a1':'#a0f4eb';
          c.fillRect(x+wave*2-w/2,v,w,1);
        }
        c.globalAlpha=1;
      }
      if(site.kind==='sailing') lamp(c,0,-53,12,n*.75);
      c.restore();
    }
  }));
}
