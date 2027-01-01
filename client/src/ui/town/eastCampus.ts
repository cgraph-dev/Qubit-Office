import {terrainProbe} from './pathMask';
import { surfaceLight } from '../../art/town/surfaceLight';
import { lamp } from '../../art/town/lamp';
import { capeLookout, channelSpan } from './stadiumPlan';
import { deckRadius, deckLandings, deckBounds } from './deckProfile';
import { tennis, tennisLife, courtLights } from './tennis';
import { bankPlantings, lakeVerges } from './lakeVerge';
import { coveSeats } from './resortLayout';
import { nearParking } from './parkingPlan';
import { campusDashes, campusPairs, campusZebras } from './campusMarkings';
import { paintLaneArrows } from './roadMarkings';
import { roadspec } from './roadProfiles';
import { bed } from '../../art/town/horticulture';
import { lotFloor } from '../../art/town/surfaces';
import { trailPath } from './ridgeTrail';
import { landJoins, ridgeLinks } from './mainland';
import { airfieldScale, airfieldTop, terminalGate, terminalSpan, runwayShift, terminalY, terminalDepth, taxiways } from './terminalPlan';
import { eastLimit, reservedPromenade, seaTerrace, rimGardens, lakeCourts, lakeGardens, lakeHomes, stadiumScale, headlandNorth, lakeOutline, lakeAxis, lakeGate, stadiumTrails, lakeDecks } from './stadiumPlan';
import { gardenFence, hedge, grove } from './gardenStreets';
import { track } from './streetTrack';
import { mulberry32 } from '../../../../shared/hash';
import { crossings, northTide } from './southBeachPlan';
import { jet } from '../../art/town/flight';
import { tools } from '../../world/render/drawingTools';
import { strokeStadiumRoads, airportLink, channelDeck, lookoutWalk, stadiumCircuit, stadiumRing, stadiumWalks } from './expansion';
import { nationalStadium, stadiumLife, onOval, arena, ovalLength } from './nationalStadium';
import { coconut } from './palm';
import { parasol } from './resort';
import { canopyClearance, fitsPlant } from './canopyClearance';
import { asphalt, sidewalkStone } from './streetMaterials';
import { streetProp } from './streetProps';

type C=CanvasRenderingContext2D;
const ink='#263751', white='#fff4cd';
const taxiEnd=16-terminalDepth/airfieldScale*(1-7/132)-runwayShift;
const airside=`M2610 -438H3940${taxiways.map(x=>'M'+x+' -438V'+taxiEnd).join(' ')}M2680 -225H3888`;

// Tall, columnar cypress, broad flowering canopy and coastal dune grass.
function planting(c:C,x:number,y:number,i:number){
  const {oval,box}=tools(c);
  oval(x+3,y,13,3,'#18284541');
  if(i%3===0){
    box(x-1,y-16,3,16,'#65432e');
    for(let j=0;j<12;j++){
      const r=8-j*.55;
      oval(x,y-10-j*3,r,6,'#204739');
      oval(x-1,y-11-j*3,r*.76,4,j%2?'#357155':'#52885b');
      box(x-r+1,y-12-j*3,2,2,'#90ad65');
    }
  }else if(i%3===1){
    box(x-2,y-22,4,22,'#674738');
    for(let j=0;j<11;j++){
      const u=x+10*Math.cos(j*2.4),v=y-15-j*1.6;
      oval(u,v,8,7,'#553c66');oval(u,v-1,7,6,'#9256a2');
      oval(u-1,v-3,6,4,'#c287d4');
      for(let k=0;k<4;k++)box(u-4+k*2,v-5+(k*j)%4,1.4,1.6,'#f8c7e8');
    }
  }else{
    const p=streetProp('tree',x,y);
    c.drawImage(p.canvas,x-p.ax,y-p.ay,p.width,p.height);
  }
}

function channelPath(){
  const path=new Path2D();
  path.moveTo(lookoutWalk[0],lookoutWalk[1]);
  for(let i=2;i<lookoutWalk.length-2;i+=2){
    path.arcTo(lookoutWalk[i],lookoutWalk[i+1],lookoutWalk[i+2],lookoutWalk[i+3],12);
  }
  path.lineTo(lookoutWalk.at(-2)!,lookoutWalk.at(-1)!);
  return path;
}

function shoreCircuit(c:C){
  const {west,east,y}=channelDeck;
  const path=channelPath();
  c.save();
  c.lineJoin='round';
  for(const [width,color] of [[17,'#7c6848'],[15,'#ffe7a7'],[12,'#dcac68']] as const){
    c.lineWidth=width;c.strokeStyle=color;c.stroke(path);
  }
  const w=deckRadius(false);
  c.translate(west,y);
  const length=east-west;
  c.fillStyle='#15364b66';c.fillRect(3,-w+6,length,2*w+5);
  for(let i=0;i<=length;i+=32){
    c.fillStyle='#173944';c.fillRect(i-2,w,5,7);
    c.fillStyle='#98573a';c.fillRect(i-2,w,2,6);
  }
  deckLandings(c,length,false);
  c.fillStyle='#543e37';c.fillRect(0,-w,length,2*w+3);
  c.fillStyle='#945639';c.fillRect(0,w,length,1.5);
  for(let x=0;x<length;x+=4){
    c.fillStyle=x%8?'#d18a51':'#c27b45';c.fillRect(x,1-w,3.6,2*w-2);
    c.fillStyle='#ffd994';c.fillRect(x,1-w,.7,2*w-2);
    for(const v of [3-w,w-4]){
      c.fillStyle='#633738';c.fillRect(x+1.6,v,.85,.85);
    }
  }
  c.fillStyle='#502e3144';c.fillRect(0,1-w,length,3);
  for(const v of [1-w,w]){
    c.fillStyle='#633738';c.fillRect(0,v-4,length,2);
    c.fillStyle='#ffc574';c.fillRect(0,v-4,length,.7);
    for(let x=0;x<=length;x+=16){
      c.fillStyle='#412e38';c.fillRect(x-1.6,v-6,3.2,8);
      c.fillStyle='#ac613e';c.fillRect(x-1,v-5,1.3,6);
      c.fillStyle='#ffdf98';c.fillRect(x-1.5,v-6,3,1.4);
    }
  }
  c.restore();
}

function channelLights(c:C,t:number,night:number){
  const {west,east,y}=channelDeck,w=deckRadius(false);
  const m=c.getTransform();
  if(!night || m.e+(west-16)*m.a>c.canvas.width || m.e+(east+16)*m.a<0 ||
    m.f+(y-w-18)*m.d>c.canvas.height || m.f+(y+w+28)*m.d<0)return;
  c.save();
  c.globalAlpha*=night;
  for(let x=west;x<=east;x+=16){
    for(const v of [y-w-4,y+w-5]){
      const light=c.createRadialGradient(x,v,0,x,v,9);
      light.addColorStop(0,'#fff2b0');light.addColorStop(.24,'#ffb45180');light.addColorStop(1,'#ffb45100');
      c.fillStyle=light;c.fillRect(x-9,v-9,18,18);
    }
    // Only the middle bays face open water beyond the piles.
    if(x<west+64||x>east-64)continue;
    for(let i=0;i<7;i++){
      const drift=Math.sin(x+t*2+i*1.7);
      c.fillStyle=i<3?'#ffe9a97a':'#ffce7540';
      c.fillRect(x+drift*2-2,y+w+8+i*2+drift,4+drift*2,1);
    }
  }
  c.restore();
}

// Keep runway thresholds clear. The exposed edges use low stone and scrub,
// rising into irregular woods in the lee of the inlet and the arena.
// Resolve planting once in world coordinates. Retain the draw order and
// original sprites without allocating a permanent full-resolution island.
export function* coastalBelt(shore:Path2D,paving:Path2D){
  const surface=document.createElement('canvas');
  surface.width=eastLimit-2250;
  surface.height=headlandNorth+800;
  const c=surface.getContext('2d',{willReadFrequently:true})!;
  c.translate(-2250,headlandNorth);
  c.lineCap=c.lineJoin='round';
  const probe=terrainProbe(c,true);
  const items:{x:number;y:number;paint:(c:C)=>void}[]=[];
  const m=c.getTransform();
  const road=new Path2D(stadiumCircuit+" "+airportLink);
  const saddle=new Path2D(landJoins[0]);
  const trail=channelPath();
  trail.addPath(trailPath([...stadiumTrails,...stadiumWalks,...ridgeLinks]));
  const deck=new Path2D();deck.rect(...deckBounds(channelSpan,4));
  const room=canopyClearance(c,[{path:deck,radius:1,solid:true},{path:paving,radius:17},{path:road,radius:26},{path:trail,radius:18},
    {path:saddle,radius:1,solid:true}],probe);
  // Use the exposed contour for grouped rock gardens in the narrow strip
  // between high water and the coastal walk. Exclude both the terrace and
  // the taper into the sand. Keep a separate seed from the taller trees.
  const ledges=new Path2D();
  for(const {x,y,nx,ny,step} of northTide){
    if(step%4 || step>-45 || x<2610 || Math.sin(step*.092)+Math.cos(step*.053)<.43)continue;
    const random=mulberry32(51921+step);
    const depth=10+random()*5;
    const a=x-nx*depth,b=y-ny*depth;
    if(a>seaTerrace.west-24 && a<seaTerrace.east+24 && b>seaTerrace.level-41)continue;
    if(reservedPromenade(a,b+3,9,14)||!room(a,b+3,17,14))continue;
    ledges.rect(a-8,b-10,16,13);
    const stone=streetProp('rock',a,b,Math.floor(random()*4));
    const k=.38+random()*.28;
    const side=random()<.5?1:-1;
    const shoots=Array.from({length:5},(_,i)=>({height:2+5*random(),flower:i===2 && random()>.4}));
    items.push({x:a,y:b,paint(c){
      const {oval}=tools(c);
      oval(a,b+1,7,2,'#293d4059');
      c.drawImage(stone.canvas,a-stone.ax*k,b-stone.ay*k,stone.width*k,stone.height*k);
      shoots.forEach(({height,flower},i)=>{
        const u=a+side*(3+i);
        c.beginPath();c.moveTo(u-1,b);c.lineTo(u+side*1.3,b-height);c.lineTo(u+1,b);
        c.fillStyle=i%2?'#497c49':'#afc451';c.fill();
        if(flower)oval(u+side,b-height,1.3,1,'#ffe8ac');
      });
    }});
  }
  // Animated foam draws after the cached ground. A root on dry land
  // alone cannot protect the top of a tall tree on a north-facing bank.
  const ledgeRoom=canopyClearance(c,[{path:ledges,radius:1,solid:true},{path:shore,radius:3}],probe);
  // Test the root against land, leaving the full crown above the coast.
  for(let y=-headlandNorth;y<760;y+=11){
    yield;
    for(let x=2310;x<eastLimit;x+=13){

      const rand=mulberry32(51827+x+8192*y);
      const a=x+rand()*12,b=y+rand()*10;
      if(nearParking(a,b,42,52))continue;
      if(Math.abs(a-terminalGate)<terminalSpan/2+15 && b>airfieldTop-12 && b<terminalY+30)continue;
      if(a<4100 && b> -24)continue;
      if(a>4030 && a<4592 && b> -166)continue;
      if(a>4100 && a<4532 && b> -10)continue;
      if(Math.abs(a-arena.x)<456 && Math.abs(b-arena.y)<308)continue;
      if(a>seaTerrace.west-32 && a<seaTerrace.east+32 && b>seaTerrace.level-36)continue;
      if(a>4532 && b>270)continue;
      if(rimGardens.some(({walk})=>a>walk[0]-46 && a<walk[4]+56 && b>walk[3]-60))continue;
      if(a>5832 && b>0)continue;
      if(a>4440 && reservedPromenade(a,b+5,23,58))continue;
      const p=new DOMPoint(a,b).matrixTransform(m);
      if(!probe(shore,p.x,p.y,true))continue;
      // Mainland is composited last. Keep the underlying tree sprites
      // fully outside that layer, including crowns that lean over the join.
      if(a<2445 && b<0 && b> -155)continue;
      if(a<2610){
        c.lineWidth=46;
        if(probe(saddle,p.x,p.y,true)||probe(saddle,p.x,p.y)||
           probe(saddle,p.x,p.y-22*m.d))continue;
      }
      c.lineWidth=86;
      if(probe(road,p.x,p.y))continue;
      c.lineWidth=44;
      if(probe(trail,p.x,p.y)||probe(trail,p.x,p.y-13*m.d))continue;
      c.lineWidth=38;
      const fringe=probe(shore,p.x,p.y);
      if(fringe || (a<4100&&Math.abs(b-airfieldTop)<24)){
        if(rand()<.38)continue;
        const size=.48+rand()*.55;
        // Keep the entire rock and grass silhouette inland of the surf.
        c.lineWidth=2*(11*size+4);
        if(fringe && probe(shore,p.x,p.y))continue;
        if(!room(a,b+3*size,22*size,14*size))continue;
        if(!ledgeRoom(a,b+3*size,22*size,14*size))continue;
        const rock=streetProp('rock',a,b,Math.floor(rand()*4));
        const x=a+(rand()<.5?1:-1)*6*size;
        const blades=Array.from({length:5},()=>4+rand()*6);
        items.push({x:a,y:b,paint(c){
          c.drawImage(rock.canvas,a-rock.ax*size,b-rock.ay*size,rock.width*size,rock.height*size);
          tools(c).oval(x,b,3*size,1.3*size,'#58473573');
          for(let j=-2;j<=2;j++){
            c.beginPath();c.moveTo(x-1,b);c.lineTo(x+j*1.6*size,b-blades[j+2]*size);
            c.lineTo(x+1,b);c.fillStyle=j%2?'#436345':'#95b757';c.fill();
          }
        }});
        continue;
      }
      if(a>4560 && b<270){
        // Keep the seaward view open along the promenade. Plant in
        // shelter belts on the two points and leave the beach side low.
        const stand=Math.sin(a/59+b/45)+Math.cos(a/37-b/52);
        if(stand<.75 || b>176)continue;
      }
      if(rand()<.24+.19*Math.sin(a/32+b/40))continue;
      // Break up the squared-off airport corners with a low fringe.
      // Measure from the apron, so planting retreats with the terminal.
      const distance=Math.hypot(
        Math.max(0,Math.abs(a-terminalGate)-terminalSpan/2),
        Math.max(0,airfieldTop-b,b-terminalY-30),
      );
      const fringeWidth=82+21*Math.sin(b/31+a/46)+12*Math.cos(a/18-b/26);
      const maturity=Math.min(1,distance/fringeWidth);
      const treeKind=rand()<.38?'pine':'tree';
      const size=.48+rand()*.53;
      const low=maturity<.43 || rand()>maturity;
      const s=streetProp(low?'bush':treeKind,a,b,x+y);
      const k=low ? .48+size*.38 : size*(.58+.42*maturity);
      if(distance<Math.max(s.ax,s.width-s.ax)*k+4)continue;
      if(!fitsPlant(room,s,a,b,k))continue;
      if(!fitsPlant(ledgeRoom,s,a,b,k))continue;
      items.push({x:a,y:b,paint:c=>c.drawImage(s.canvas,a-s.ax*k,b-s.ay*k,s.width*k,s.height*k)});
    }
  }
  surface.width=surface.height=0;
  return (ctx:C)=>{
    const view=ctx.getTransform();
    const left=-view.e/view.a-64,right=(ctx.canvas.width-view.e)/view.a+64;
    const top=-view.f/view.d-64,bottom=(ctx.canvas.height-view.f)/view.d+80;
    ctx.save();
    for(const item of items){
      if(item.x>=left&&item.x<=right&&item.y>=top&&item.y<=bottom)item.paint(ctx);
    }
    ctx.restore();
  };
}

// The ring road is squared off at the ends. Offset its actual tangents
// so curb gardens stay parallel through the bends.
const ringSamples=track(stadiumRing);
function arenaVerge(c:C){
  const paths=new Path2D();
  for(const [x,y,...rest] of [...stadiumTrails,...stadiumWalks,...ridgeLinks]){
    paths.moveTo(x,y);
    for(let i=0;i<rest.length;i+=2)paths.lineTo(rest[i],rest[i+1]);
  }
  const m=c.getTransform(),road=new Path2D(stadiumCircuit+" "+airportLink);
  c.save();
  c.lineCap=c.lineJoin='round';
  const vergeRoom=canopyClearance(c,[{path:paths,radius:9},{path:road,radius:14}]);
  for(let i=0;i<ringSamples.length;i+=17){
    const {x,y,angle}=ringSamples[i];
    const a=x-32*Math.sin(angle),b=y+32*Math.cos(angle)+4;
    if(Math.abs(a-arena.x)<78||Math.abs(b-arena.y)<46||i%11===0)continue;
    const u=a*m.a+m.e,v=b*m.d+m.f;
    if(u< -16||u>c.canvas.width+16||v<0||v>c.canvas.height+16)continue;
    c.lineWidth=35;
    if(c.isPointInStroke(paths,u,v)||c.isPointInStroke(paths,u,v-10*m.d))continue;
    c.lineWidth=46;
    if(c.isPointInStroke(road,u,v)||c.isPointInStroke(road,u,v-9*m.d))continue;
    const s=streetProp(i%4===0?'flowers':'bush',a,b,i);
    if(!fitsPlant(vergeRoom,s,a,b,.61))continue;
    c.drawImage(s.canvas,a-s.ax*.61,b-s.ay*.61,s.width*.61,s.height*.61);
  }
  for(let i=0;i<230;i++){
    const r=583+Math.sin(i*.65)*8;
    const p=onOval(i/230*ovalLength(r),r);
    const x=arena.x+p.x*stadiumScale,y=arena.y+p.y*stadiumScale;
    if(Math.abs(x-arena.x)<88||Math.abs(y-arena.y)<46)continue;
    const u=x*m.a+m.e,v=y*m.d+m.f;
    if(u< -24||u>c.canvas.width+24||v<0||v>c.canvas.height+44)continue;
    c.lineWidth=64;
    if(c.isPointInStroke(road,u,v)||c.isPointInStroke(road,u,v-20*m.d))continue;
    c.lineWidth=40;
    if(c.isPointInStroke(paths,u,v)||c.isPointInStroke(paths,u,v-16*m.d))continue;
    // Reserve the cypress tip, flowering crown and offset ground shadow.
    if(!vergeRoom(x,y+2,24,35))continue;
    c.save();c.translate(x,y);c.scale(.66,.66);c.translate(-x,-y);planting(c,x,y,i);c.restore();
  }
  c.restore();
}

const aprons=[[2740,386],[3236,588]] as const;
export const northStands=aprons.flatMap(([x,w])=>{
  const centres:number[]=[];
  for(let j=x+60;j<x+w-50;j+=130)centres.push(j);
  return centres;
});

function airfield(c:C){
  const {box}=tools(c);
  c.save();
  c.translate(0,runwayShift);
  const links=new Path2D(airside);
  c.lineWidth=34;c.strokeStyle=asphalt(c);c.stroke(links);
  c.strokeStyle='#e7ae54';c.lineWidth=1.6;c.stroke(links);
  for(const [x,w] of aprons){
    c.fillStyle=asphalt(c);c.fillRect(x,-395,w,146);
    for(let j=x+60;j<x+w-50;j+=130){
      c.strokeStyle='#e3b958';c.lineWidth=1.5;c.strokeRect(j-50,-379,100,111);
      box(j,-279,1,25,white);

    }
  }
  // The compact field shares one stand row and one transfer lane.
  c.font='bold 8px sans-serif';c.textAlign='center';
  for(const [index,j] of northStands.entries()){
    box(j-47,-372,24,12,ink);c.fillStyle='#ffde89';
    c.fillText('B'+(index+1),j-35,-363);
    box(j-1,-254,2,30,'#e7ae54');
    // Keep service carts and wheel stops inside the marked stand.
    for(const d of [-1,1]){
      box(j+d*14-3,-324,6,2,'#192a42');
      box(j+d*14-2,-324,4,1,'#ffc45c');
    }
    const u=j+34;
    for(let i=0;i<2;i++){
      const v=-296+i*12;
      box(u-1,v+2,11,10,'#192a425e');
      box(u,v,9,10,ink);box(u+1,v+1,7,8,'#afc7d8');
      box(u+1,v+1,7,2,'#fff2c9');box(u+2,v+5,5,2,'#d78445');
    }
  }
  box(2680,-226,1208,2,'#e7ae54');
  box(2580,-470,1410,64,ink);
  box(2582,-468,1406,60,'#4d596c');
  for(const s of [-1,1]){
    box(2586,-438+s*27,1398,1,white);
    for(let u=2592;u<3980;u+=28)box(u,-439+s*30,5,2,'#b3fff5');
    for(let j=0;j<7;j++)box(s<0?2590:3961,-460+7*j,19,3,white);
  }
  for(let u=2670;u<3930;u+=42)box(u,-439,23,2,white);
  c.font='bold 17px sans-serif';c.fillStyle=white;c.textAlign='center';
  c.fillText('09L',2638,-432);c.fillText('27R',3930,-432);
  for(const x of taxiways){
    box(x-17,-412,34,8,'#4d596c');
    for(let i=0;i<5;i++)box(x-.75,-434+i*6,1.5,3.8,'#e7ae54');
    for(const d of [-1,1])box(x+16*d,-412,1,7,white);
  }
  c.restore();
}

function cove(c:C){
  const {box,oval}=tools(c);
  const sand=mulberry32(715);
  for(let i=0;i<2900;i++)box(4156+sand()*453,768+sand()*184,.55+sand()*1.5,.75,i%3?'#fff8cdac':'#a9623945');
  for(let i=0;i<26;i++){
    const x=4160+17*i,y=754+Math.sin(i*.72)*12;
    oval(x,y,15,4,'#bbad55');
    for(let j=-6;j<=6;j++){
      c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+j,y-6,x+j*2,y-8-Math.sin(i+j)*5);
      c.strokeStyle=j%2?'#64824c':'#90a954';c.lineWidth=1.6;c.stroke();
    }
  }
  for(let i=0;i<10;i++)coconut(c,4175+i*41,783,34+i%3*6,i%2?1:-1,0);
  for(const [x,y] of coveSeats)parasol(c,x,y,x%7);
}

export function eastCampus(c:C){
  c.save();
  const view=c.getTransform();
  if(view.f+airfieldTop*view.d<c.canvas.height&&view.f+terminalY*view.d>=0){
    c.save();
    c.translate(terminalGate,terminalY);c.scale(airfieldScale,airfieldScale);
    c.translate(-terminalGate,-16);
    airfield(c);
    for(const x of [2548,4040]){
      grove(c,x,-560,x+72,-494);
      grove(c,x,-476,x+72,-384);
    }
    c.restore();
  }
  c.lineWidth=52;c.strokeStyle=sidewalkStone(c);strokeStadiumRoads(c);
  if(view.e+4100*view.a<c.canvas.width){
    shoreCircuit(c);
    tennis(c);
    for(const {walk,seats:[[left,y],[right]]} of rimGardens){
      if(view.e+(left-40)*view.a>c.canvas.width || view.e+(right+40)*view.a<0 ||
         view.f+(y-40)*view.d>c.canvas.height || view.f+Math.max(walk[1],walk[7])*view.d<0)continue;
      grove(c,left-30,y-37,right+24,y-12);
      gardenFence(c,left-25,right+24,y-10);
      bed(c,left+9,y,18,1);
      // Leave the full sidewalk and border free on all four sides.
      const west=walk[0]+20,east=walk[4]-20;
      const north=walk[3]+18,south=Math.max(walk[1],walk[7])-18;
      hedge(c,west,north+8,east,north+8);
      bed(c,west,south,east-west,2);
      if(south-north>50)grove(c,west,north+12,east,south-18);
    }
    if(view.e+4560*view.a<c.canvas.width && view.e+4700*view.a>0 &&
       view.f+150*view.d<c.canvas.height && view.f+240*view.d>0){
      // Step the canopy back from the curved road and the diagonal ramp.
      grove(c,4676,158,4696,188);
      grove(c,4676,188,4706,222);
      hedge(c,4676,228,4706,228);
      gardenFence(c,4674,4708,238);
    }
    if(view.e+5684*view.a<c.canvas.width && view.e+5812*view.a>0 &&
       view.f+152*view.d<c.canvas.height && view.f+248*view.d>0){
      grove(c,5698,164,5726,212);
      hedge(c,5696,220,5722,220);
      gardenFence(c,5686,5709,246);
      bed(c,5689,238,18,1);
    }
    if(view.f+700*view.d<c.canvas.height)cove(c);
    if(view.e+4600*view.a<c.canvas.width){
      lakeShelter(c);
      cottageWalks(c);
      lakePark(c);
      for(let x=4880;x<5520;x+=26){
        // The middle two bays are planted together with the opposite bank.
        if(x>=crossings[0]-32 && x<=crossings[2]+32)continue;
        if(lakeGardens.some(({gate})=>Math.abs(gate-x)<28))continue;
        // Reserve the entire crown above the root, including the cypress tip.
        const garden=lakeGardens.find(({gate,turn})=>(x-gate)*(x-turn)<=0);
        const scale=garden?(718-garden.aisle-roadspec.pedestrian.sidewalk-4)/49:1;
        c.save();c.translate(x,718);c.scale(scale,scale);c.translate(-x,-718);
        planting(c,x,718,x);c.restore();
      }
    }
  }
  if(view.f+(arena.y-700)*view.d<c.canvas.height && view.f+(arena.y+700)*view.d>0){
    nationalStadium(c);
    arenaVerge(c);
  }
  c.restore();
}

export function stadiumCrossings(c:C){
  c.save();
  c.lineWidth=1.2;c.strokeStyle=white;c.setLineDash([]);
  c.beginPath();
  for(const [first,...rest] of campusDashes){
    c.moveTo(first.x,first.y);
    for(const p of rest)c.lineTo(p.x,p.y);
  }
  c.stroke();
  c.fillStyle=white;
  const lane=roadspec.local.lane;
  for(const {x,y,vertical} of campusZebras){
    c.save();c.translate(x,y);
    if(vertical)c.rotate(Math.PI/2);
    for(let i=-6;i<=6;i+=3)c.fillRect(i-.8,1-lane,1.6,2*lane-2);
    c.fillRect(-12,1,1.4,lane-2);
    c.fillRect(10.6,1-lane,1.4,lane-2);
    // Keep the tactile paving on the stone side of each curb. The same
    // local crossing basis handles north-south and east-west traffic.
    for(const dir of [-1,1]){
      const top=dir*(lane+2.25)-1.5;
      c.fillStyle='#95623f';c.fillRect(-7,top,14,3);
      c.fillStyle='#e2a04b';c.fillRect(-6.65,top+.32,13.3,2.25);
      c.fillStyle='#ffe9a8';
      for(let j=-6;j<=6;j+=2)c.fillRect(j-.4,top+.8,.8,1);
    }
    c.fillStyle=white;
    c.restore();
  }
  // The narrow express lane has its own one-way zebra.
  for(let i=-6;i<=6;i+=3)c.fillRect(2604,-468+i,16,1.6);
  paintLaneArrows(c,campusPairs.flatMap(({x,y,vertical})=>[-1,1].map(side=>({
    x:x-(vertical?side*lane/2:0),y:y+(vertical?0:side*lane/2),
    angle:(vertical?Math.PI/2:0)+(side<0?Math.PI:0),
  }))));
  c.restore();
}

// The concourse is paved with the rest of the campus. Lay the timber
// crossing after that pass so its deck meets both paths without a stone stripe.
export function lakeBridge(c:C){
  const {box}=tools(c);
  const x=lakeAxis;
  c.save();
  // Cast onto the lake before switching to local (mirrored) deck
  // coordinates. Keep the two landings free of rectangular water tint.
  c.save();
  c.clip(new Path2D(lakeOutline));
  box(x-8,426,27,246,'#15395570');
  for(const {gate,y,dir,end} of lakeDecks){
    box(gate+(dir>0?44:1-end),y+20,end-41,4,'#143e5490');
  }
  c.restore();
  box(x-12,420,26,250,'#452e282e');
  for(const {gate,y,dir,start,end,lights} of lakeDecks){
    c.save();c.translate(gate,y);c.scale(dir,1);
    // A broad landing for the seats and a narrower flush threshold.
    box(start,-14,28,28,'#553c36');
    box(40,-29,end-39,45,'#543936');
    box(41,16,end-39,4,'#352f36');
    for(let d=start;d<end;d+=4){
      const top=d<40?-13:-28;
      box(d,top,3.8,14-top,d%12?'#bd7546':'#d18b53');
      box(d,top,.7,14-top,'#f5ba73');
      box(d+1,top+3,1,1,'#75483b');
      box(d+1,11,1,1,'#75483b');
    }
    for(const v of [-29,14]){
      box(40,v-4,end-40,4,'#643e35');
      box(40,v-4,end-40,1,'#ffca82');
      for(const d of lights){
        box(d-2,v-7,4,10,ink);
        box(d-1,v-5,2,7,'#ad6842');
        box(d-2,v-7,4,2,'#ffe493');
      }
    }
    box(end-2,-30,3,40,'#603e37');
    box(end-2,-30,1,40,'#ffd688');
    c.restore();
  }
  box(x-12,420,24,248,'#523c3e');
  for(let y=420;y<668;y+=4){
    box(x-11,y,22,3.5,y%12?'#c27945':'#dc9755');
    box(x-11,y,22,.7,'#ffce87');
  }
  for(const u of [x-11,x+11]){
    box(u-1,416,2,248,'#673c32');
    box(u-1,416,.7,248,'#ffcf84');
    for(let i=0;i<=12;i++){
      const y=420+i*20;
      box(u-2,y-6,4,9,ink);
      box(u-1,y-5,2,7,'#9b6447');
      box(u-2,y-6,4,2,'#ffd688');
    }
  }
  c.restore();
}

function lakeShelter(c:C){
  const m=c.getTransform();
  for(const {edge,trees} of lakeVerges){
    for(let i=1;i<edge.length;i++){
      const {x,y}=edge[i],a=edge[i-1];
      if(Math.hypot(x-a.x,y-a.y)>13)continue;
      hedge(c,a.x,a.y,x,y);
    }
    for(const {x,y,k,variant} of trees){
      if((x+20)*m.a+m.e<0||(x-20)*m.a+m.e>c.canvas.width||
         (y+5)*m.d+m.f<0||(y-50)*m.d+m.f>c.canvas.height)continue;
      c.save();c.translate(x,y);c.scale(k,k);c.translate(-x,-y);
      planting(c,x,y,variant<3?variant:2);
      c.restore();
    }
  }
}

// Let the two side gardens narrow towards the diagonal paths. Keep
// the full crown inside each terrace and the bench spur open to the south.
function cottageWalks(c:C){
  const m=c.getTransform();
  if(m.f+286*m.d>c.canvas.height||m.f+570*m.d<0)return;
  for(const {mid,aisle,side} of lakeCourts){
    if(m.e+(mid+52)*m.a<0||m.e+(mid-52)*m.a>c.canvas.width)continue;
    const at=(d:number)=>mid+d*side;
    const planting=(from:number,to:number,top:number,bottom:number)=>{
      const a=at(from),b=at(to);
      grove(c,Math.min(a,b),top,Math.max(a,b),bottom);
    };
    planting(-8,42,aisle-91,aisle-43);
    planting(-37,-8,aisle-65,aisle-43);
    gardenFence(c,mid-35,mid+35,aisle-36);
    for(const d of [-25,25])bed(c,mid+d-8,aisle-18,16,side<0?1:2);
    // Opposite the bench, side rails and low flowers follow the slope.
    hedge(c,at(-36),aisle+27,at(-36),aisle+144);
    hedge(c,at(38),aisle+27,at(-10),aisle+136);
    planting(-30,12,aisle+29,aisle+73);
    planting(-30,-2,aisle+74,aisle+114);
    planting(-30,-15,aisle+115,aisle+143);
    for(const d of [-20,9])bed(c,at(d)-12,aisle+29,24,d<0?2:0);
    gardenFence(c,mid-32,mid+32,aisle+34);
    bed(c,at(-34)-10,aisle+168,20,side<0?2:1);
  }
}

function lakePark(c:C){
  const m=c.getTransform();
  if(m.f+lakeGate*m.d>c.canvas.height||m.f+740*m.d<0)return;
  const water=new Path2D(lakeOutline);
  c.save();
  for(const [w,color] of [[30,'#63874d'],[19,'#9eb862'],[10,'#f2d594'],[4,'#a4f6db']] as const){
    c.strokeStyle=color;c.lineWidth=w;c.stroke(water);
  }
  const shade=c.createLinearGradient(0,400,0,685);
  shade.addColorStop(0,'#1c7288');shade.addColorStop(.52,'#219eaa');shade.addColorStop(1,'#58c9b9');
  c.fillStyle=shade;c.fill(water);
  const rand=mulberry32(422);
  c.save();c.clip(water);
  const {oval,box}=tools(c);
  for(let i=0;i<460;i++){
    const x=lakeAxis-170+rand()*340,y=400+rand()*289;
    box(x,y,2+rand()*11,.9,i%2?'#b9fff95c':'#0a598530');
    if(i%8===0&&Math.abs(x-lakeAxis)>28 &&
       !lakeDecks.some(d=>Math.abs(x-d.gate)<d.end+6 && y>d.y+9 && y<d.y+46)){
      oval(x,y,5,3,'#17667e');oval(x,y-1,5,2.4,'#77b456');
      if(i%3===0)oval(x,y-3,2,1.5,'#ffbebf');
    }
  }
  c.restore();
  // Keep the entire sand and turf rim visible. Use world coordinates for
  // placement even when drawing a partial cache tile at a different scale.
  const room=canopyClearance(c,[{path:water,radius:16,solid:true}]);
  for(const {x,y,k,variant} of bankPlantings(room)){
    if(variant===3){
      const shrub=streetProp('bush',x,y);
      const size=Math.min(36*k/shrub.width,49*k/shrub.height);
      c.drawImage(shrub.canvas,x-shrub.ax*size,y-shrub.ay*size,shrub.width*size,shrub.height*size);
    }else{
      c.save();c.translate(x,y);c.scale(k,k);
      c.translate(-x,-y);planting(c,x,y,variant);c.restore();
    }
  }
  // Frame the seating bays with a common back rail and two planted
  // wings. The main walk and both bench spurs are paved by districtGround.
  for(const {gate,turn,side,seats,aisle,verge} of lakeGardens){
    // Offset the lower plants as the diagonal rim widens away from the lane.
    const border=verge+side*9;
    hedge(c,verge,598,border,616);
    bed(c,border-8,634,16,side<0?1:2);
    gardenFence(c,border-9,border+9,642);
    const l=Math.min(gate,turn)+21,r=Math.max(gate,turn)-21;
    const back=580,front=aisle-29;
    hedge(c,l,back,l,front);
    hedge(c,r,back,r,front);
    hedge(c,l,back,r,back);
    for(const [x] of seats){
      grove(c,x-29,back+2,x+29,front-10);
      bed(c,x-16,front,32,x>lakeAxis?2:1);
    }
    const mid=(l+r)/2;
    hedge(c,mid,back+4,mid,front-2);
    gardenFence(c,l,r,front+4);
    for(const offset of [26,98,170]){
      const x=gate+side*offset;
      bed(c,x-7,front+1,14,offset===98?3:0);
    }
  }
  // Paint a single lawn per bank before the shared boundaries. Leave the
  // sidewalk outside the railings and a clear gate around each porch walk.
  for(const side of [-1,1]){
    const row=lakeHomes.filter(h=>(h.x-lakeAxis)*side>0).sort((a,b)=>a.x-b.x);
    const left=row[0].x-34,right=row[row.length-1].x+34;
    const top=row[0].y-96,front=row[0].lane-17;
    // A continuous shelterbelt follows the rear property line. Each
    // crown fits below the upper promenade and above the private yards.
    for(const {x} of row)grove(c,x-34,top-52,x+34,top-3);
    gardenFence(c,left+3,right-3,top-1);
    lotFloor(c,'grass',left,top,right-left,front-top,4);
    hedge(c,left+4,top+6,right-4,top+6);
    hedge(c,right-4,top+6,right-4,front-3);
    row.forEach(({x},i)=>{
      const boundary=i?(row[i-1].x+x)/2:left+4;
      hedge(c,boundary,top+6,boundary,front-3);
      const offset=(i%2?14:-14)*side;
      const tree=streetProp('tree',x+offset,top+40,0,true);
      c.drawImage(tree.canvas,x+offset-tree.ax*.68,top+40-tree.ay*.68,tree.width*.68,tree.height*.68);
      bed(c,x-offset-11,top+33,22,(i+(side>0?1:0))%4);
      gardenFence(c,x-30,x-10,front);
      gardenFence(c,x+10,x+30,front);
    });
  }
  c.restore();
}

// Same transform as the cached paint and markings. Keep the aircraft
// live so the apron can change with weather without rebuilding land tiles.
function apronLife(c:C,t:number,night:number,hour:number){
  const view=c.getTransform();
  if(view.f+airfieldTop*view.d>c.canvas.height||view.f+terminalY*view.d<0||
    view.e+(terminalGate-terminalSpan/2)*view.a>c.canvas.width||
    view.e+(terminalGate+terminalSpan/2)*view.a<0)return;
  const sun=surfaceLight(hour);
  c.save();
  c.translate(terminalGate,terminalY);c.scale(airfieldScale,airfieldScale);
  c.translate(-terminalGate,runwayShift-16);
  const m=c.getTransform();
  for(const j of northStands){
    if(m.e+(j+60)*m.a<0||m.e+(j-60)*m.a>c.canvas.width)continue;
    jet(c,j,-323,-Math.PI/2,1.36,0,-1,t,night,sun,true);
  }
  if(night>.01){
    c.globalCompositeOperation='screen';
    const mark=(x:number,y:number,d:number)=>{
      if(x*m.a+m.e<-18||x*m.a+m.e>c.canvas.width+18)return;
      lamp(c,x,y,9,night*.78,'ice');
      if(!sun.wet)return;
      c.save();c.fillStyle='#99e7ff';
      for(let j=0;j<6;j++){
        c.globalAlpha=night*(6-j)*.092;
        c.fillRect(x-2+Math.sin(j*3+x+t*4),y+d*(2+j*1.6),4-j*.4,1);
      }
      c.restore();
    };
    for(let u=2592;u<3980;u+=28)for(const d of [-1,1])mark(u+2.5,-438+d*30,-d);
    for(const x of taxiways)for(let y=-393;y<taxiEnd;y+=24)
      if(Math.abs(y+225)>18)for(const d of [-1,1])mark(x+15*d,y,1);
  }
  c.restore();
}

export function raceDay(c:C,t:number,night:number,outdoor?:ReadonlySet<string>,hour=12){
  apronLife(c,t,night,hour);
  channelLights(c,t,night);
  stadiumLife(c,t,night);
  tennisLife(c,t,night,outdoor,hour);
  courtLights(c,night);
  if(night>0)for(const [x,y] of capeLookout.lamps)lamp(c,x,y-6,17,night*.78);
  const m=c.getTransform();
  if(m.f+400*m.d>c.canvas.height||m.f+700*m.d<0||m.e+(lakeAxis-180)*m.a>c.canvas.width)return;
  c.save();
  if(night>0){
    for(const x of [lakeAxis-11,lakeAxis+11])for(let y=414;y<=654;y+=60){
      const glow=c.createRadialGradient(x,y,0,x,y,15);
      glow.addColorStop(0,'#ffec92');glow.addColorStop(1,'#ffb03d00');
      c.globalAlpha=night*.7;c.fillStyle=glow;c.fillRect(x-15,y-15,30,30);
      c.fillStyle='#fffbcb';c.fillRect(x-2,y,4,2);
    }
  }
  // Illuminate the actual caps before clipping reflections to water.
  if(night>0)for(const {gate,y,dir,lights} of lakeDecks){
    for(const d of lights)for(const v of [y-35,y+8]){
      const x=gate+dir*d;
      const glow=c.createRadialGradient(x,v,0,x,v,12);
      glow.addColorStop(0,'#ffec92');glow.addColorStop(1,'#ffb03d00');
      c.globalAlpha=night*.8;c.fillStyle=glow;c.fillRect(x-12,v-12,24,24);
      c.fillStyle='#fffbcb';c.fillRect(x-2,v-1,4,2);
    }
  }
  c.clip(new Path2D(lakeOutline));
  // Mirror the central span lamps beyond the rails. End posts on
  // paving cast no reflection because the lake mask stops at the bank.
  if(night>0){
    c.fillStyle='#ffda87';
    for(const side of [-1,1])for(let y=414;y<=654;y+=60){
      for(let j=0;j<7;j++){
        const wave=Math.sin(t*2.2+j*.9+y);
        const length=2+(1+wave)*(1-j/7)*3;
        c.globalAlpha=night*(.5-.06*j);
        c.fillRect(lakeAxis+side*(16+wave)-(side<0?length:0),y+9+2*j,length,.85);
      }
    }
  }
  // Clip moving highlights to open water. The deck lamps cast broken
  // reflections below the south rail, outside the playable surface.
  for(const {gate,y,dir,lights} of lakeDecks){
    for(const d of lights){
      const x=gate+dir*d;
      for(let j=0;j<9;j++){
        const drift=Math.sin(t*2+j*.82+x);
        c.globalAlpha=(.16+.43*night)*(1-j/10);
        c.fillStyle=night>.45?'#ffcd70':'#baffee';
        c.fillRect(x-3+drift*2,y+25+j*2,7+drift*3,1);
      }
    }
  }
  for(let i=0;i<70;i++){
    const x=lakeAxis-154+i*137%308,y=421+i*37%247;
    if(Math.abs(x-lakeAxis)<30 || lakeDecks.some(d=>
      Math.abs(y-d.y)<39 && Math.abs(x-d.gate)<d.end+18))continue;
    c.fillStyle='#edfff8';c.globalAlpha=.24+.21*Math.sin(t*1.6+i);
    c.fillRect(x+4*Math.sin(t*.8+i),y,6+i%7,1);
  }
  c.restore();
}
