import {terrainProbe} from './pathMask';
import {trailLantern,floweringBack,marker,seatMarkers,seatScale,seatWalk} from './benchVerge';
import {fairway} from './harborChannel';
import { gardenShoals, inletSamples } from './gardenCoast';
import { deckLandings, deckRadius, deckBounds } from './deckProfile';
import { bridgeBeacons, outletLight } from './alpineCrossings';
import { districtShore } from './expansion';
import { beachPier, beachShore, farmLanding, boardwalks, lagoonHalfWidth, lagoonPier, shoreline } from './geography';
import { hedge, gardenFence, orchardTree } from './gardenStreets';
import { lamp } from '../../art/town/lamp';
import { canopyClearance, fitsPlant } from './canopyClearance';
import {gardenLink,landJoins,marinaScale,marinaSeam,southLinks} from './mainland';
import { joinedTrails, trailPath } from './ridgeTrail';
import { pier } from "./waterfront";
import { paintCycleways } from './cycleways';
import { refuge } from './highlands';
import { mulberry32 } from '../../../../shared/hash';
import { meadowMaterial } from './mapTerrainDetails';
import { groundTiles } from './groundTiles';
import { streetProp } from './streetProps';
import { datePalm } from './regional';
import { gull } from './seaLife';
import { windowFrame } from './windowFrame';
import { tools } from '../../world/render/drawingTools';
import { gardenWalks, gardenCourt, marshGull, marshSpans, marshRoutes, harvestAisle, harvestWalks, farmStalls, orchardRows, orchardTrees, farmSections } from "./reservePlan";
import { farmApproach,farmRide,riverBands,produceWalk,millWalks,millFields,millRotor,farmMills as mills, valleyDecks, valleyOutflow,alpineBanks,alpineLake,tideBridges,bayPalms,bayPalmBounds,lagoonLights,deltaFences,villaBeds,villaGate,farmLights,deltaBays,bayStems,bayRoutes,bayLights,wakePoint,deltaTrails,deltaShore,lagoons,reedIslets,duckPosition,lagoonCircuits } from './reservePlan';

type C=CanvasRenderingContext2D;
function edge(c:C,path:Path2D,bands:[number,string][]){
  for(const [w,hue] of bands){
    c.strokeStyle=hue;c.lineWidth=w;c.stroke(path);
  }
}
// Use the rail post pitch for the lights on both banks and over water.
const railBays=(length:number)=>Math.max(1,Math.round(length/16));
const marshLamps=marshSpans.flatMap(({x,top,bottom})=>{
  const count=railBays(bottom-top);
  return [0,3,count-3,count].flatMap(i=>[-1,1].map(d=>({
    u:x+d*(deckRadius(true)-1),y:top+(bottom-top)*i/count,d,wet:i>0&&i<count,
  })));
});

export function bridge(c:C,[x,y,u,v]:readonly number[]){
  c.save();
  c.translate(x,y);
  // Sunlight is fixed in world space even where the trail turns south.
  const span=Math.hypot(u-x,v-y),w=deckRadius(x===u);
  const angle=Math.atan2(v-y,u-x);
  c.save();
  c.translate(3,4);c.rotate(angle);
  c.fillStyle='#15364e68';c.fillRect(0,-w,span,2*w);
  c.restore();
  c.rotate(angle);
  c.fillStyle='#51373b';c.fillRect(0,-w,span,2*w);
  if(y===v && u>x){
    // Recess the crossbeam under the rail. Keep the two footings on
    // the bank side of the channel so the central wake stays unobstructed.
    c.fillStyle='#322635';c.fillRect(1,w-1,span-2,3);
    c.fillStyle='#985333';c.fillRect(2,w,span-4,1);
    for(const foot of [span*.18,span*.82]){
      c.fillStyle='#19304466';c.fillRect(foot-3,w+4,11,3);
      c.fillStyle='#432c32';c.fillRect(foot-2,w,4,6);
      c.fillStyle='#b67547';c.fillRect(foot-1.6,w,1.4,5);
      for(const dir of [-1,1]){
        c.beginPath();c.moveTo(foot,w+5);c.lineTo(foot+dir*6,w+1);
        c.strokeStyle='#553539';c.lineWidth=1.6;c.stroke();
      }
      c.fillStyle='#394056';c.fillRect(foot-2.5,w+3,5,1.6);
      c.fillStyle='#a5bec1';c.fillRect(foot-2,w+3,2,.75);
    }
  }
  deckLandings(c,span,x===u);
  // Fit whole boards and equal railing bays even on diagonal spans.
  const boards=Math.max(1,Math.round(span/4)),pitch=span/boards;
  for(let n=0;n<boards;n++){
    const i=n*pitch;
    c.fillStyle=n%3?'#b97d4a':'#c88951';c.fillRect(i,1-w,pitch-.2,2*w-2);
    c.fillStyle='#edb775';c.fillRect(i,2-w,.6,2*w-4);
    c.fillStyle='#644236';
    for(const side of [3-w,w-4])c.fillRect(i+pitch*.45,side,.8,.85);
  }
  const bays=railBays(span);
  for(const side of [1-w,w-1]){
    c.fillStyle='#683c33';c.fillRect(0,side-1,span,2);
    c.fillStyle='#ffcf80';c.fillRect(0,side-1,span,.8);
    for(let n=0;n<=bays;n++){
      const i=n*span/bays;
      c.fillStyle='#412d36';c.fillRect(i-1.6,side-2,3.3,4);
      c.fillStyle='#ffce81';c.fillRect(i-1,side-2,2,1.5);
      if(n===0||n===bays){
        c.fillStyle='#26344b';c.fillRect(i-2,side-2,4,4);
        c.fillStyle='#ffe397';c.fillRect(i-1,side-1,2,2);
      }
    }
  }
  c.restore();
}
export function mountainWater(c:C){
  const pool=new Path2D(alpineLake),stream=new Path2D(valleyOutflow);
  const banks=new Path2D(alpineBanks);
  const deep=c.createLinearGradient(0,-367,0,-234);
  deep.addColorStop(0,'#298fa1');deep.addColorStop(.33,'#1f556a');
  deep.addColorStop(.67,'#277e96');deep.addColorStop(1,'#388ea1');
  // The downstream bank is owned by the saddle. Stop the opaque
  // upstream stroke inside the overlap, before the translucent estuary.
  c.save();c.lineCap='butt';c.beginPath();c.rect(1700,-420,570,460);c.clip();
  // Finish each material across both paths before starting the next.
  // Otherwise the bank cap darkens the stream's already painted shallows.
  const width=riverBands[3][0];
  for(const [band,color] of riverBands.slice(0,-1)){
    const rim=band-width;
    c.strokeStyle=color;
    c.lineWidth=width+rim;c.stroke(stream);
    c.lineWidth=rim;c.stroke(banks);
  }
  c.lineWidth=width;c.strokeStyle=riverBands[3][1];c.stroke(stream);
  c.fillStyle=deep;c.fill(pool);
  c.clip(pool);
  // Taper the shallows before the current narrows under the crossing.
  for(const [w,col] of [[22,'#1b385545'],[12,'#66c7b855'],[4,'#ceffda85']] as const){
    const surf=c.createLinearGradient(0,-367,0,-235);
    surf.addColorStop(0,'transparent');surf.addColorStop(.3,col);
    surf.addColorStop(.68,col);surf.addColorStop(1,'transparent');
    c.strokeStyle=surf;c.lineWidth=w;c.stroke(banks);
  }
  c.restore();
  // Ripple fans soften the drop into deep water without crossing the bank.
  c.save();
  c.clip(pool);
  for(let i=0;i<5;i++){
    const x=1908+i*5,y=-312+i*4;
    c.beginPath();
    c.moveTo(x-15-i,y-1);
    c.quadraticCurveTo(x,y+5,x+15+i,y-4);
    c.lineWidth=.8;
    c.strokeStyle=['#a2efea66','#b4fff255','#a2efea44','#a2efea30','#a2efea22'][i];
    c.stroke();
  }
  c.restore();
}
export function ridgeDecks(c:C){
  for(const span of valleyDecks)bridge(c,span);
}
function canopy(c:C,x:number,y:number,k:number,palm=false){
  const s=streetProp('tree',x,y);
  const sprite=palm?datePalm({canvas:{width:s.width,height:s.height},ax:s.ax,ay:s.ay},x%2?1:-1):s.canvas;
  c.drawImage(sprite,x-s.ax*k,y-s.ay*k,s.width*k,s.height*k);
}
function reed(c:C,x:number,y:number,h:number){
  c.fillStyle='#1f473e66';c.fillRect(x-4,y,8,1.6);
  for(let i=-3;i<=3;i++){
    const rise=h*(1-Math.abs(i)/5);
    c.strokeStyle=i%2?'#416440':'#a4bf4e';c.lineWidth=1.2;
    c.beginPath();c.moveTo(x+i*.4,y);c.lineTo(x+i*1.6,y-rise);c.stroke();
    if(i===1||i===-2){c.fillStyle='#9a502e';c.fillRect(x+i*1.6-.6,y-rise-2,1.4,3);}
  }
}

function mill(c:C,x:number,y:number){
  c.save();c.translate(x,y);
  c.fillStyle='#31403155';c.beginPath();c.ellipse(6,0,31,9,0,0,7);c.fill();
  for(const [path,hue] of [
    ['M-19 0L-12 -49H12L19 0Z','#3c3040'],['M-16 -2L-10 -48H10L16 -2Z','#fae6b9'],
    ['M6 -48H10L16 -2H8Z','#bf9173'],['M-18 -44L-2 -63H3L18 -44Z','#432f41'],
    ['M-14 -46L0 -61L13 -46Z','#b6463b'],['M-14 -46L0 -61L-3 -46Z','#ed854a'],
  ]){c.fillStyle=hue;c.fill(new Path2D(path));}
  const {box}=tools(c);
  // Narrow the horizontal courses with the taper of the tower.
  for(let h=4;h<44;h+=4){
    const r=16-h*.125;
    box(-r,-h,2*r,.75,'#985f414a');
    box(-r,-h+.75,2*r,.6,'#fffbd880');
  }
  for(let i=0;i<4;i++){
    const r=3+3*i;
    box(-r,-58+i*4,2*r,1,'#943c36');
    box(-r,-57+i*4,r,1,'#ffb566');
  }
  for(const h of [-45,-22]){
    const r=h===-45?18:20;
    box(-r,h,2*r,3,'#392c40');
    box(1-r,h+.4,2*r-2,1,'#edb86a');
    box(4-r,h+3,2*r-8,1.4,'#814c436b');
  }
  for(const x of [-10.5,3.5]){
    windowFrame(c,'farm',x,-34,7,10,(a,b,w,h)=>{
      box(a,b,w,h,'#416283');
      box(a,b,w,h*.4,'#96d0da');
      box(a+1,b,.7,h,'#d7f3ff78');
    });
    box(x-.5,-24,8,1,'#543740');
  }
  box(-7,-16,14,16,'#3a2a3d');
  box(-5,-14,10,14,'#975032');
  for(const a of [-4,-1,2])box(a,-13,1.7,12,'#c37440');
  box(-5,-13,10,3,'#293c51');
  box(-4,-12,8,1,'#f8cb74');
  box(2,-7,1.5,2,'#ffdc83');
  box(-8,-17,16,2,'#573341');
  box(-7,-17,14,.8,'#ffc079');
  for(const a of [-10,10]){
    box(a-1.6,-13,3.2,5,'#392e40');
    box(a-.9,-12,1.8,3,'#ffcf76');
  }
  c.restore();
}

function turnMill(c:C,x:number,y:number,t:number,night:number){
  const {box,oval}=tools(c);
  const {hub,span,sail}=millRotor;
  for(const a of [-10,10])lamp(c,x+a,y-10,10,night*.84);
  c.save();
  c.translate(x,y);
  const angle=t*(x<1100?.46:.39)+x;
  // Project the moving sails onto the tower only. Window light sits
  // behind the spars, with both panes inset from the existing frame.
  for(const a of [-10.5,3.5]){
    c.globalAlpha=night*.8;
    box(a+1.4,-32.5,1.8,7,'#ffcb71');
    box(a+3.9,-32.5,1.7,7,'#ffe9ae');
  }
  c.globalAlpha=1;
  c.save();
  c.clip(new Path2D('M-19 0L-12 -44L-18 -44L0 -63L18 -44H12L19 0Z'));
  c.translate(2.5,3-hub);
  c.rotate(angle);
  c.globalAlpha=.31*(1-night);
  for(let i=0;i<4;i++){
    box(-1,-span,2,span,'#242137');
    box(1,-span,sail-1,24,'#242137');
    c.rotate(Math.PI/2);
  }
  c.restore();
  c.translate(0,-hub);
  c.rotate(angle);
  for(let j=0;j<4;j++){
    c.rotate(Math.PI/2);
    box(-1,-span,2,span,'#452e40');
    box(0,-span,.55,span,'#c4824e');
    box(1,-span,sail-1,24,'#553546');
    box(1,-span+1,sail-2,22,'#fff0c2');
    box(sail-2,-span+1,1,22,'#d6a169');
    for(let i=1;i<6;i++)box(1,-span+4*i,sail-1,.85,'#a66645');
    box(1,-span+1,sail-2,2,'#cd513c');
  }
  oval(0,0,3.2,3.2,'#462d39');
  oval(0,0,2.2,2.2,'#db873e');
  oval(-.45,-.5,1.1,1.1,'#ffedab');
  c.restore();
}

function marketGarden(c:C){
  const {box,oval}=tools(c);
  for(const {x,y,scale,hue} of orchardTrees)orchardTree(c,x,y,scale,hue);
  for(const [x,count,y] of orchardRows){
    const end=x+24*(count-1);
    gardenFence(c,x-10,end+10,y+6);
    for(let u=x;u<end;u+=24)floweringBack(c,u+12,y+5,9);
  }
  // An uninterrupted shopfront landing with a separate bypass on gravel.
  const left=farmStalls[0][0]-20,right=farmStalls[farmStalls.length-1][0]+20;
  const front=harvestAisle.row+2;
  box(left,front-14,right-left,15,'#603c36');
  for(let u=left;u<right;u+=4){
    box(u,front-14,3.8,14,u%8?'#ba7848':'#d2955e');
    box(u,front-14,.75,14,'#ffd191');
    box(u+1.5,front-2,.85,.85,'#754537');
  }
  for(const [x] of farmStalls){
    box(x-11,front-6,22,3,'#905636');
    box(x-11,front-6,22,.75,'#ffe2a1');
  }
  // The median ends before each walking transfer and the bridge abutment.
  for(const {x,top,bottom} of farmSections){
    const start=Math.max(top+4,fairway.south+12),end=bottom-5;
    const axis=x+12;
    box(axis-2,start,4,end-start,'#604339');
    for(let y=start+2;y<=end-2;y+=3){
      oval(axis,y,2,2.1,'#245038');
      oval(axis-.25,y-.7,1.7,1.6,'#63973e');
      box(axis-.9,y-1.6,1,1,'#a4d76d');
      if(y%2)box(axis+.35,y-.7,1,1,'#ffb567');
    }
    for(const y of [start,end])marker(c,axis,y);
  }
}

function orchardLife(c:C,t:number,n:number){
  const {oval}=tools(c);
  for(const [left,count,y] of orchardRows){
    const phase=t*.85+left;
    const x=left+(count-1)*12*(1+Math.sin(phase));
    const v=y-8+Math.cos(phase*3)*3;
    const wing=.35+Math.abs(Math.sin(t*9+left))*1.6;
    for(const d of [-1,1])oval(x+d*wing,v,wing,1.45,n>.5?'#ffe98c':'#fff4c9');
    oval(x,v,.4,1.3,'#593444');
    if(n>.4)lamp(c,x,v,9,(n-.4)*(.65+.2*Math.cos(phase*4)));
  }
}

function horticulture(c:C){
  const rnd=mulberry32(557);
  for(const [x,y,w,h] of millFields){
    c.fillStyle='#534437';c.fillRect(x-2,y-2,w+4,h+4);
    c.fillStyle='#935739';c.fillRect(x,y,w,h);
    for(let v=y+4;v<y+h;v+=8){
      c.fillStyle='#663f33';c.fillRect(x+2,v,w-4,2);
      for(let u=x+4;u<x+w;u+=6){
        const row=v+(rnd()-.5)*1.25;
        const fruit=x===1136?'#9455ac':y>1364?'#ff9544':x===1016?'#e95a41':'#f2c14c';
        c.fillStyle='#4c322b';c.fillRect(u-2,row+1,5,1.4);
        c.fillStyle='#264b38';c.fillRect(u-2,row-2,5,3.8);
        c.fillStyle='#579447';c.fillRect(u-2.5,row-3,2,3);c.fillRect(u+1,row-3.5,2,3);
        c.fillStyle='#accc5d';c.fillRect(u-2.5,row-3,1.4,1);c.fillRect(u+1,row-3.5,1,1);
        c.fillStyle=fruit;c.fillRect(u-1,row-2,2.4,2.6);
        c.fillStyle='#fff0ad';c.fillRect(u-.8,row-2,1,.8);
      }
    }
    for(const side of [y-2,y+h]){
      c.fillStyle='#c98850';c.fillRect(x,side,w,2);
      for(let u=x;u<=x+w;u+=8){
        c.fillStyle='#4b3541';c.fillRect(u,side-4,2,7);
        c.fillStyle='#ffcf91';c.fillRect(u,side-4,2,1);
      }
    }
  }
  for(const [x,y] of mills){
    // Timber sills bridge the stone foundation and gravel.
    c.fillStyle='#594038';c.fillRect(x-9,y,18,8);
    for(let i=0;i<3;i++){
      c.fillStyle='#c0834f';c.fillRect(x-8,y+1+2*i,16,1.8);
      c.fillStyle='#ffe2a1';c.fillRect(x-8,y+1+2*i,16,.65);
    }
    mill(c,x,y);
  }
}
const marketRamp=[...produceWalk.slice(0,-4),produceWalk.at(-4)!,produceWalk[1]];
function marketHedges(c:C){
  // Leave the market ramp and both bends unobstructed. Plant along
  // the bank rather than scattering shrubs across the transfer lanes.
  for(const side of [-1,1]){
    const x=(farmLanding[0]+farmLanding[1])/2+side*17;
    hedge(c,x,beachShore+11,x,beachPier-12);
    for(let y=beachShore+8;y<beachPier-13;y+=4){
      c.fillStyle=side<0?'#ff8b89':'#ffce61';c.fillRect(x-1,y,2,1.8);
      c.fillStyle='#fff4bc';c.fillRect(x,y-.5,1,1);
    }
  }
}

// This isolated peninsula is visible from both market rows. Render its
// small native tile on demand while the rest of the delta is generating.
export function marketBank(c:C){
  meadowMaterial(c,new Path2D(deltaShore[1]));
  c.save();
  c.beginPath();
  c.rect(700,beachShore-1,360,fairway.north-beachShore+1);
  c.clip();
  joinedTrails(c,[{paths:[farmRide,marketRamp,farmApproach],scale:.74}]);
  c.restore();
  marketHedges(c);
}

export function* buildDelta(){
  const tile=document.createElement('canvas');
  tile.width=3*2880;tile.height=3*1084;
  const c=tile.getContext('2d',{willReadFrequently:true})!;
  c.scale(3,3);c.translate(0,-600);
  c.lineJoin=c.lineCap='round';
  const land=new Path2D(deltaShore.join(' ')),water=new Path2D(lagoons.join(' '));
  // The return column is a navigation lane, not another gravel cap.
  // Stop both ends inside the through path at the bend.
  // Only the orchard approach needs a new gravel stroke. The parallel
  // counter lane and its short connections share the timber apron.
  const paths=deltaTrails.filter(p=>!gardenWalks.includes(p) && !bayRoutes.includes(p) && !marshRoutes.includes(p) && !harvestWalks.includes(p)).map(p=>{
    // Let the shoulder narrow inside the main trail before the turn.
    // The second walking column stays inside the gravel throughout.
    if(p===produceWalk)return marketRamp;
    // Both walk cells share one surfaced approach, centred on the door.
    if(p===millWalks[2]||p===millWalks[3])return p.slice(0,4);
    return p;
  });
  const seats=deltaBays.map(({x,y})=>seatWalk(x,y));
  // Sample the established woodland independently of the new approach.
  // The final crown clearance below still checks every new segment.
  const scatter=trailPath([...paths,...bayStems,...seats]);
  paths.push(harvestWalks[0],...gardenWalks);
  for(const {x,from,to} of marshSpans)paths.push([x,from,x,to]);
  const walk=trailPath([...paths,...bayStems,...seats]);
  // These decks are painted after the delta canopy. Reserve the actual
  // span plus the piles and the outer shadow, including the farm crossing.
  const borders=new Path2D();
  const court=gardenCourt;
  borders.rect(court.x-court.half-6,court.y-25,2*court.half+12,49);
  for(const {x,top,bottom} of marshSpans)borders.rect(...deckBounds([x,top,x,bottom],3));
  for(const {x,y} of deltaBays)borders.rect(x-21,y-19,42,28);
  for(const [left,y,right] of tideBridges){
    // Include the signal caps, raised leaves and curved foot approaches.
    borders.rect(left-10,y-19,right-left+20,36);
    borders.rect((left+right)/2-46,y-55,92,55);
  }
  for(const [x,y,u,v] of boardwalks){
    if(Math.max(y,v)<600)continue;
    const edge=lagoonHalfWidth+2;
    borders.rect(Math.min(x,u)-edge,Math.min(y,v)-edge,
      Math.abs(u-x)+2*edge,Math.abs(v-y)+2*edge);
  }
  for(const {x,y} of orchardTrees)borders.rect(x-13,y-31,26,39);
  for(const [x,y] of deltaLights)borders.rect(x-3,y-10,6,12);
  for(const [a,b,y] of deltaFences)borders.rect(a-6,y-12,b-a+12,16);
  borders.rect(946,1499,108,12);
  for(const [left,right] of villaBeds)borders.rect(left-2,953,right-left+4,30);
  borders.rect(villaGate.axis-villaGate.half,villaGate.start,2*villaGate.half,villaGate.end-villaGate.start);
  const {half,height}=bayPalmBounds;
  for(const [x,y] of bayPalms)borders.rect(x-half,y-height,2*half,height+8);
  const plantProbe=terrainProbe(c,true);
  const room=canopyClearance(c,[{path:trailPath(southLinks),radius:10},{path:new Path2D(shoreline),radius:5,solid:true},{path:borders,radius:1,solid:true},{path:walk,radius:10},{path:water,radius:9.5,solid:true},
    {path:new Path2D(landJoins[1]),radius:1,solid:true}],plantProbe);
  // All groves share the same ground plane, regardless of planting pass.
  const trees:{x:number;y:number;k:number;palm:boolean}[]=[];
  const roots=new Set<number>();
  const rootCell=(x:number,y:number)=>Math.floor(y/5)*1024+Math.floor(x/5);
  // The garden is painted after this tile. Screen the complete sprite
  // against its curved corners, including the shadow below the trunk.
  const gardenRoom=canopyClearance(c,[{path:new Path2D(districtShore),radius:1,solid:true}],plantProbe);
  const bankRoom=canopyClearance(c,[{path:land,radius:4}],plantProbe);
  function plant(x:number,y:number,k:number,palm:boolean){
    const s=streetProp('tree',x,y);
    const cell=rootCell(x,y);
    if(roots.has(cell))return;
    // Include the below-anchor shadow and keep the trunk inside the dry bank.
    const root=3*(y-600);
    const bank=3*(5+6*k);
    if(!plantProbe(land,3*x,root,true) ||
      !plantProbe(land,3*x-bank,root,true) || !plantProbe(land,3*x+bank,root,true) ||
      !plantProbe(land,3*x,root-bank,true) || !plantProbe(land,3*x,root+bank,true))return;
    if(x>2200 && !fitsPlant(bankRoom,s,x,y,k))return;
    if(x>2400 && y<1140 && !fitsPlant(gardenRoom,s,x,y,k))return;
    if(!fitsPlant(room,s,x,y,k))return;
    roots.add(cell);
    trees.push({x,y,k,palm});
  }
  meadowMaterial(c,land);
  gardenShoals(c);
  // A windbreak follows the cove all the way up to the eastern footbridge.
  const windbreak=mulberry32(2137);
  c.lineWidth=44;
  for(let y=678;y<828;y+=12)for(let x=2228;x<2440;x+=14){
    const u=x+windbreak()*12,v=y+windbreak()*9;
    const a=3*u,b=3*(v-600);
    if(!plantProbe(land,a,b,true)||plantProbe(land,a,b)||
      plantProbe(walk,a,b)||plantProbe(walk,a,b-54))continue;
    if(windbreak()>.23)plant(u,v,.63+windbreak()*.47,x<2260);
  }
  yield;
  edge(c,water,[[19,'#486f41'],[12,'#baae6f'],[6,'#acf2ce']]);
  const tide=c.createLinearGradient(0,1210,0,1440);
  tide.addColorStop(0,'#1a536e');tide.addColorStop(.52,'#217f8a');tide.addColorStop(1,'#58b8a2');
  c.fillStyle=tide;c.fill(water);
  c.save();c.clip(water);edge(c,water,[[26,'#7adcc033'],[11,'#8de7bf55'],[3,'#daffe5aa']]);c.restore();
  // The upper promenade crosses the existing paving between the stalls
  // and pier. Only draw gravel from the first dry step south.
  c.save();c.beginPath();c.rect(0,600,700,1100);c.rect(700,773,360,925);c.rect(1060,600,1820,1100);c.clip();
  const openings=new Path2D();openings.rect(0,600,2880,1084);
  for(const [left,y,right] of tideBridges)openings.rect((left+right)/2-38,y-17,76,34);
  // Remove both gravel shoulders and their shadow beneath each span.
  for(const {x,top,bottom} of marshSpans)openings.rect(x-12,top,24,bottom-top);
  openings.rect(826,fairway.north,60,fairway.south-fairway.north);
  c.clip(openings,"evenodd");
  c.beginPath();c.rect(0,600,marinaSeam,1084);c.clip();
  // Weld the three travel widths one material at a time. Both terrain
  // caches now use the same grain seed and spacing on the shared link.
  joinedTrails(c,[
    {paths,scale:.74},{paths:bayStems,scale:.74},{paths:seats,scale:seatScale},{paths:[gardenLink],scale:marinaScale},
  ]);
  c.restore();
  for(const {x,y} of deltaBays){
    hedge(c,x-13,y-11,x+13,y-11);
    floweringBack(c,x,y-11,13);
    gardenFence(c,x-14,x+14,y-7);
    for(const [u,v] of seatMarkers(x,y))marker(c,u,v);
  }
  marketHedges(c);
  // Orchard windbreaks line the farm lane between the quay and the mill.
  for(const x of [814,902])for(let y=854;y<1160;y+=22){
    if(Math.abs(y-1088)>26)plant(x,y,.81+Math.sin(y)*.1,false);
  }
  horticulture(c);
  marketGarden(c);
  hedge(c,950,1506,1050,1506);
  for(const [left,right,y] of deltaFences){
    hedge(c,left,y-4,right,y-4);
    gardenFence(c,left,right,y);
  }
  // Reserve the entire crown row above. Draw the low rail in front
  // of the trunks so its posts never cut through the fruit.
  for(const offset of [-28,0,28]){
    orchardTree(c,court.x+offset,court.y+6,.73,offset===0?'#ffe075':'#ff8250');
  }
  hedge(c,court.x-court.half,court.y+15,court.x+court.half,court.y+15);
  for(const offset of [-30,0,30])floweringBack(c,court.x+offset,court.y+15,13);
  gardenFence(c,court.x-court.half,court.x+court.half,court.y+19);
  const random=mulberry32(793);
  for(let y=828;y<1640;y+=10){
    yield;
    for(let x=78;x<2850;x+=11){
      const a=x+Math.floor(random()*10),b=y+Math.floor(random()*9);
      const px=3*a,py=3*(b-600);
      if(!plantProbe(land,px,py,true)||plantProbe(water,px,py,true))continue;
      if(b<1070 && (a<560 || Math.abs(a-868)<58 || a>2440 || (a>1700&&a<2244&&b<998)))continue;
      if(a>894&&a<1500&&b>1120&&b<1490)continue;
      c.lineWidth=39;
      if(plantProbe(scatter,px,py)||plantProbe(scatter,px,py-54))continue;
      c.lineWidth=24;
      if(plantProbe(water,px,py)){
        const height=6+random()*7;
        if(!marshSpans.some(s=>Math.abs(a-s.x)<18 && b>s.top-12 && b<s.bottom+20))
          reed(c,a,b,height);
        continue;
      }
      c.lineWidth=38;
      const palm=plantProbe(land,px,py);
      if(random()<(palm?.33:.44)+.28*Math.sin(a/52+b/26))continue;
      plant(a,b,.55+random()*.54,palm);
    }
  }
  // Separate seed keeps the established wetland trees in place. The
  // northern cape is narrower than the farm, with a trail on either side.
  const grove=mulberry32(721);
  c.lineWidth=44;
  for(let y=996;y<1070;y+=10)for(let x=312;x<580;x+=12){
    const a=x+grove()*9,b=y+grove()*8;
    const px=3*a,py=3*(b-600);
    if(!plantProbe(land,px,py,true)||plantProbe(land,px,py))continue;
    if(plantProbe(walk,px,py)||plantProbe(walk,px,py-48))continue;
    if(grove()>.22)plant(a,b,.6+.42*grove(),false);
  }
  // Small groves follow the dry shoulder instead of a rectangular scatter.
  // Leave the garden terrace, the lift approaches and existing roots intact.
  for(const bank of inletSamples){
    for(let i=12;i<bank.length-10;i+=4){
      const {x,y,nx,ny}=bank[i];
      if((x>2400 && y<1100) || Math.sin(i*.077)<-.2)continue;
      const inset=26+6*Math.cos(i*.32);
      const u=Math.round(x-nx*inset),v=Math.round(y-ny*inset);
      if(trees.some(tree=>Math.hypot(u-tree.x,v-tree.y)<12))continue;
      plant(u,v,.63+.1*Math.sin(i),i%12===0);
    }
  }
  // Small groups fit below the terrace rails. Use the same clearance
  // checks as the surrounding grove, including the two fork lanterns.
  for(const start of [2512,2592,2672]){
    for(let i=0;i<4;i++)plant(start+i*21,1103+(i%2)*2,.36+.025*(i%2),false);
  }
  // Orchard windbreaks flank the grain rows. Keep both mills and the
  // approaches to the bridges free of branches.
  for(const [x,y,count] of [[898,1174,3],[1312,1196,7],[1104,1524,7]]){
    for(let i=0;i<count;i++)plant(x+i*18,y+Math.sin(i)*3,(x===1016?.49:.65)+random()*.17,false);
  }
  trees.sort((a,b)=>a.y-b.y || a.x-b.x);
  for(const [i,tree] of trees.entries()){
    if(i%512===0)yield;
    canopy(c,tree.x,tree.y,tree.k,tree.palm);
  }
  for(const [x,y] of reedIslets){
    for(const [r,hue] of [[27,'#70c7ac'],[23,'#f1ce86'],[18,'#8eae54']] as const){
      c.fillStyle=hue;c.beginPath();c.ellipse(x,y,r,r*.49,0,0,7);c.fill();
    }
    canopy(c,x+3,y,1.08,true);
    reed(c,x-10,y+3,7);
    for(let i=0;i<14;i++){
      const u=x+30*Math.cos(i*.44),v=y+16*Math.sin(i*.44);
      c.fillStyle='#336e54';c.beginPath();c.ellipse(u,v,3,2,0,0,7);c.fill();
      c.fillStyle=i%4?'#98c256':'#ffb0ac';c.fillRect(u-1,v-2,3,2);
    }
  }
  for(const {x,top,bottom} of marshSpans)bridge(c,[x,top,x,bottom]);
  for(const {u,y} of marshLamps){
    c.fillStyle='#192940';c.fillRect(u-1.6,y-2,3.2,4);
    c.fillStyle='#ffcb70';c.fillRect(u-1,y-1.5,2,2);
    c.fillStyle='#fffbcc';c.fillRect(u-.7,y-1.3,1,1.4);
  }
  // Continue the boardwalk over the opaque sand and grass of this tile.
  // Fit a stone abutment to the deck and narrow it inside the gravel.
  const [,,landingX,landingY]=lagoonPier;
  c.save();c.translate(landingX,landingY);
  for(const side of [-1,1]){
    c.save();c.scale(side,1);
    c.beginPath();c.moveTo(lagoonHalfWidth+1,0);c.lineTo(lagoonHalfWidth+1,5);
    c.quadraticCurveTo(8,9,8,15);c.lineTo(6,15);c.lineTo(6,0);c.closePath();
    c.fillStyle='#765646';c.fill();
    c.beginPath();c.moveTo(10,4);c.quadraticCurveTo(7,9,7,14);
    c.strokeStyle='#ffda91';c.lineWidth=1.3;c.stroke();
    c.restore();
  }
  for(let j=0;j<3;j++){
    const half=lagoonHalfWidth-j;
    c.fillStyle='#765646';c.fillRect(-half,4+2*j,2*half,2);
    c.fillStyle='#ebc38d';c.fillRect(1-half,4+2*j,2*half-2,1.6);
  }
  c.restore();
  c.save();
  c.beginPath();c.rect(380,760,100,260);
  c.rect(398,fairway.north,68,fairway.south-fairway.north);c.clip('evenodd');
  pier(c,...lagoonPier);
  c.restore();
  paintCycleways(c,'delta');
  const draw=yield* groundTiles(tile);
  return (ctx:C)=>{
    ctx.save();ctx.translate(0,1200);draw(ctx);ctx.restore();
  };
}

const deltaLights=[...farmLights,...lagoonLights,...bayLights];
export function reserveLife(c:C,t:number,north:boolean,night:number){
  c.save();
  if(north){
    c.save();
    bridgeBeacons(c,night);
    c.scale(.5,.5);
    refuge(c,1816,-205,t,night,'lake');
    c.restore();
  }else{
    orchardLife(c,t,night);
    c.save();
    for(const {u,y,d,wet} of marshLamps){
      c.globalAlpha=1;
      lamp(c,u,y-1,12,night*.92);
      if(!wet)continue;
      for(let i=0;i<6;i++){
        const wave=Math.sin(t*2.7+i*1.6+y);
        c.globalAlpha=(.44+.21*wave)*(1-i/6);
        c.fillStyle=night>.4?'#ffe292':'#afe5db';
        c.fillRect(u+d*(4.5+.55*i+wave),y-2+i*1.6,d*(2.5+wave),.7);
      }
    }
    c.restore();
    for(const [x,y] of mills)turnMill(c,x,y,t,night);
    for(let i=0;i<5;i++){
      const {x,y,heading}=marshGull(t,i);
      c.save();c.translate(x,y);c.rotate(heading);
      gull(c,0,0,t*7+i,.71);
      c.restore();
    }
    for(const [a,b] of deltaLights)trailLantern(c,a,b,night);
  }
  if(!north)for(let pool=0;pool<lagoonCircuits.length;pool++){
    for(let i=0;i<4;i++){
      const {x,y,dir}=duckPosition(pool,i,t);
      const phase=t*2.4+i;
      c.save();
      const near=wakePoint(pool,i,t,2);
      const mid=wakePoint(pool,i,t,5);
      const tail=wakePoint(pool,i,t,8);
      c.strokeStyle='#c2fff1a6';c.lineWidth=.75;
      c.beginPath();
      for(const d of [-1,1]){
        const spread=d*(2.5+.6*Math.sin(phase));
        c.moveTo(near.x+d*near.nx,near.y+d*near.ny);
        c.quadraticCurveTo(mid.x+2*d*mid.nx,mid.y+2*d*mid.ny,
          tail.x+spread*tail.nx,tail.y+spread*tail.ny);
      }
      c.stroke();
      c.translate(x,y);c.scale(dir,1);
      // A low wake and a broken reflection sit below the swimming sprite.
      c.fillStyle='#15324b66';
      c.fillRect(-3,2,6,1);
      c.fillRect(Math.sin(phase),3.6,3,1);
      const oval=(u:number,v:number,w:number,h:number,hue:string)=>{
        c.fillStyle=hue;c.beginPath();c.ellipse(u,v,w,h,0,0,7);c.fill();
      };
      oval(0,0,6+Math.sin(phase),1.6,'#a4eddd');
      oval(0,-1.4,4,1.8,'#472d32');
      oval(-1,-2,3,1.2,i?'#c79355':'#e9d8b6');
      oval(2,-3.6,1.8,1.9,i?'#8f5b39':'#165b49');
      c.fillStyle='#ffae42';c.fillRect(3,-4,2,1);
      c.restore();
    }
  }
  if(north){
    const [x,y,w,h]=[1936,-290,94,18];
    for(let i=0;i<24;i++){
      c.fillStyle=i%2?'#a1f2de':'#77cfc9';
      c.fillRect(x+Math.cos(i*37)*w+Math.sin(t+i)*4,y+Math.sin(i*82)*h,4+2*Math.cos(t+i),1);
    }
  }
  c.restore();
}


// The shore is a closed water mask. Subtract the planted cores and
// their lily rings, even where an outer ring approaches a bank.
let marshOpenings:Path2D;
function lagoonReflections(c:C,t:number,night:number){
  if(!marshOpenings){
    marshOpenings=new Path2D();
    marshOpenings.rect(240,1180,2040,300);
    for(const [x,y] of reedIslets){
      marshOpenings.moveTo(x+34,y);
      marshOpenings.ellipse(x,y,34,19,0,0,Math.PI*2);
    }
  }
  c.clip(marshOpenings,'evenodd');
  for(const [x,y] of reedIslets){
    const s=streetProp('tree',x+3,y);
    const palm=datePalm({canvas:{width:s.width,height:s.height},ax:s.ax,ay:s.ay},1);
    // Reflect the same crown in narrow displaced strips. The mirrored
    // image is shorter than the tree and fades towards its outer edge.
    c.save();c.translate(x+3,y+10);c.scale(1,-.72);
    for(let k=0;k<12;k++){
      const drift=Math.sin(x+t*2+k*1.6)*1.6;
      c.globalAlpha=(.36-k*.017)*(1-night*.55);
      c.drawImage(palm,0,k*palm.height/12,palm.width,palm.height/12,
        -s.ax*1.08+drift,(k*s.height/12-s.ay)*1.08,s.width*1.08,s.height*1.08/14);
    }
    c.restore();
  }
}

let lakeMask:Path2D, marshMask:Path2D;
export function valleyReflections(c:C,t:number,night:number,north:boolean){
  c.save();
  if(north)outletLight(c,t,night);
  const mask=north?(lakeMask??=new Path2D(alpineLake)):(marshMask??=new Path2D(lagoons.join(' ')));
  c.clip(mask);
  if(!north)lagoonReflections(c,t,night);
  for(let i=0;i<(north?94:290);i++){
    const x=(north?1800:i%2?1840:250)+i*137%(north?312:410);
    const y=(north?-339:1202)+i*37%(north?99:244);
    const phase=t*1.25+i*2.7;
    c.globalAlpha=(.28+.18*Math.sin(phase))*(1-night*.54);
    c.fillStyle=i%4?'#b8ffff':'#0a3761';
    c.fillRect(x+Math.sin(phase*.67)*5,y,3+i%11,.7+i%2*.55);
  }
  c.restore();
}
