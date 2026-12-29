import { stemClearance } from './saddleForest';
import { coversTramDeck } from './throughTram';
import { resortDeck } from './expansion';
import { canopyClearance, fitsPlant } from './canopyClearance';
import { headlands, harborPlantBuffer, harborTrails } from './soundPlan';
import { deckMask } from './deckProfile';
import { alpineDecks, plantWaterMargin } from './alpineCrossings';
import { alpineRiver, alpineTrails, riverBands, inletContour } from './reservePlan';
import { ridgeTrail, trailPath } from './ridgeTrail';
import { beachBank, bluffReturn, duneMargins } from './southBeachPlan';
import { mulberry32 } from '../../../../shared/hash';
import { meadowMaterial } from './mapTerrainDetails';
import { streetProp } from './streetProps';
import { groundTiles } from './groundTiles';

type C=CanvasRenderingContext2D;
// Open ends lie inland. Only exposed banks get surf, so an old shore
// cannot leave a pair of sand stripes running through the new woodland.
const northBank='M2072 -1124 C2116 -914 2364 -876 2448 -1136 Q2482 -1270 2540 -1340';
const inletBank='L2448 -60 L2417 -46 Q2415 -84 2388 -88 Q2342 -130 2232 -88';
// A single southern bluff backs the four slips. The yacht club and
// lighthouse form its two outer points, with open sea between them.
const westBank='M2692 1378 C2800 1380 2844 1558 2992 1558';
// Return beneath the two timber landings, inside the headlands. Near
// each abutment the exposed coast runs parallel to the adjacent bank.
const marinaStart='3252 1252';
const marinaCurve='C3292 1228 3250 1192 3320 1186 Q3400 1176 3500 1192 T3744 1188 C3924 1180 3870 1216 3920 1256';
const marinaLip='M'+marinaStart+' '+marinaCurve;
// Both gravel caches meet on a straight run, west of the first opaque
// mainland pixel at x=2828. Keep the entire fork in the delta cache.
export const marinaSeam=2808;
export const marinaScale=.8;
export const gardenLink=[2768,1256,2860,1224,3008,1224];
export const southLinks=[
  gardenLink,
  [3008,1224,3008,1080],
  [4144,1224,4144,1080],
  [3008,1144,4144,1144],
];
export const landJoins=[
  northBank+' L2560 -1000 L2560 -344 L2512 -148 '+inletBank+
    ' Q2230 -136 2200 -252 L2224 -330 L2160 -420 L2032 -476 Q1860 -532 1820 -664 L1932 -808 Q2000 -860 2020 -1060Z',
  westBank+' L3164 1340 L'+marinaStart+' '+marinaCurve+' L4100 1272 L4224 1292 L'+beachBank.slice(1)+
    bluffReturn+'L4144 1044 V1078 H3016 V1056 H2828 L2828 1300 L2692 1340Z',
];
const highApproach=[1960,-640,2112,-720,2272,-804,2412,-844,2456,-808,2520,-680,2520,-468];
export const ridgeLinks=[
  highApproach,
  [2180,-288,2272,-336,2296,-492,2232,-688,2456,-808],
];
export const saddleTile={x:1780,y:-1380,w:1080,h:1368};
const joinTiles=[
  {...saddleTile,edges:[northBank,'M2512 -148 '+inletBank],paths:ridgeLinks},
  {x:2584,y:896,w:2160,h:704,edges:[westBank,beachBank,marinaLip],paths:southLinks},
];

export type SaddleTree={x:number;y:number;k:number;tree:ReturnType<typeof streetProp>};
// Overlap the two fills on the horizontal tangent. Paint each material
// across the seam before moving inward so no stroke cap crosses the water.
function paintEstuary(c:C,stream:Path2D,trail:Path2D){
  const contours=riverBands.map(([width])=>inletContour(width));
  for(const [i,[width,color,sea]] of riverBands.entries()){
    c.save();
    c.beginPath();c.rect(2200,-180,141,168);c.clip();
    c.lineWidth=width;c.strokeStyle=color;c.stroke(stream);
    c.restore();
    const tint=c.createLinearGradient(0,-78,0,-18);
    tint.addColorStop(0,color);
    tint.addColorStop(.55,sea);
    tint.addColorStop(1,sea+'00');
    c.fillStyle=tint;
    // Open the inner channel to the sea without fading stacked soil
    // colours through the transparent water.
    const shape=new Path2D(contours[i].area);
    if(i+1<contours.length)shape.addPath(new Path2D(contours[i+1].area));
    c.fill(shape,'evenodd');
  }
  const bank=contours[0];
  plantWaterMargin(c,trail,new Path2D(bank.area),[bank.west,bank.east]);
}

export function* buildMainland(saddleTrees:SaddleTree[]){
  const paints:((c:C)=>void)[]=[];
  for(const [index,{x,y,w,h,edges,paths}] of joinTiles.entries()){
    const source=document.createElement('canvas');
    source.width=w*2;source.height=h*2;
    const c=source.getContext('2d',{willReadFrequently:true})!;
    c.scale(2,2);c.translate(-x,-y);
    const land=new Path2D(landJoins[index]),shore=new Path2D(edges.join(' '));
    const approach=[1800,-756,1960,-640,1712,-608];
    const crossing=[2520,-468,2584,-468];
    const trail=trailPath(index===0?[...paths,approach,crossing]:paths);
    if(index===0){
      trail.addPath(trailPath(alpineTrails));
    }
    const room=canopyClearance(c,[{path:trail,radius:index===0?13:10},
      {path:shore,radius:8},
      ...(index===0?[{path:new Path2D(alpineRiver),radius:19},{path:deckMask(alpineDecks),radius:2,solid:true}]:[]),
      ...(index===1?[
        {path:new Path2D(headlands.join(' ')),radius:1,solid:true},
        {path:harborPlantBuffer(),radius:1,solid:true},
        {path:trailPath(harborTrails),radius:11},
      ]:[])]);
    meadowMaterial(c,land);
    if(index===1)plantBluff(c);
    if(index===0){
      const slope=c.createLinearGradient(0,-1650,0,-800);
      slope.addColorStop(0,'#426969');slope.addColorStop(.55,'#325840bb');slope.addColorStop(1,'#69953400');
      c.save();c.clip(land);c.fillStyle=slope;c.fillRect(x,y,w,h);
      const forestLight=c.createLinearGradient(2390,0,2540,0);
      forestLight.addColorStop(0,'#82ac5900');forestLight.addColorStop(1,'#81b556');
      // Match the slope fade at -800 instead of cutting the light off
      // along a horizontal line behind the windbreak.
      c.fillStyle=forestLight;
      for(let v=y;v< -800;v+=2){
        c.globalAlpha=Math.min(1,(-800-v)/150);
        c.fillRect(2390,v,172,2);
      }
      // The airport meadow continues under this tile. Fade only the
      // overlapping grass, before trees and paths are drawn. Start with
      // zero overlap at the headland tip and widen along its inland edge.
      c.globalCompositeOperation='destination-out';
      for(let v=-1340;v< -1000;v+=2){
        const edge=2540+(v+2+1340)/17;
        const overlap=Math.min(42,Math.max(0,v+1304)*.31);
        if(!overlap)continue;
        const fade=c.createLinearGradient(edge-overlap,0,edge,0);
        fade.addColorStop(0,'#0000');fade.addColorStop(1,'#000');
        c.globalAlpha=Math.min(1,(-1000-v)/120);
        c.fillStyle=fade;c.fillRect(edge-overlap,v,overlap,2);
      }
      c.restore();
    }
    c.lineJoin='round';
    if(index===0){
      // Join on the straight section, hiding the duplicate round cap
      // while keeping the eastern approach open to the crossing.
      c.save();c.beginPath();c.rect(1820,y,w,h);c.clip();
      // The main walk splits at the high saddle. Only repaint the eastern
      // part of the lake circuit, leaving the river decks on the lower tile.
      c.beginPath();c.rect(x,y,w,-570-y);c.rect(2130,-570,500,340);c.clip();
      const trunk=trailPath([approach,[...highApproach,...crossing.slice(2)]]);
      ridgeTrail(c,trail,[...paths,approach,crossing,...alpineTrails],.68,trunk);
      c.restore();
    }
    if(index===0){
      // Reveal the cached stone walk through a splayed threshold. The
      // tapered cheeks widen the 23-unit trail to the 29-unit paving.
      c.save();
      const apron=new Path2D('M2540 -479.5 L2556 -484 H2600 V-452 H2556 L2540 -456.5 Z');
      c.globalCompositeOperation='destination-out';
      c.fillStyle='#000';c.fill(apron);
      c.globalCompositeOperation='source-over';
      for(const side of [-1,1]){
        c.beginPath();c.moveTo(2540,-468+side*11);
        c.lineTo(2556,-468+side*15.25);
        c.strokeStyle='#85633e';c.lineWidth=1.2;c.stroke();
      }
      c.fillStyle='#967351';c.fillRect(2539,-479,1,22);
      c.fillStyle='#ffe2ad';c.fillRect(2540,-479,1,22);
      c.restore();
      // Carve the outlet after the joining ground. Both banks follow the
      // very same river centreline used by the headland and minimap.
      c.save();c.beginPath();c.rect(2200,-180,318,168);c.clip();
      const stream=new Path2D(alpineRiver);
      paintEstuary(c,stream,trail);
      c.restore();
    }
    const trees:SaddleTree[]=[];
    if(index===0){
      for(const entry of saddleTrees){
        const {x:u,y:v,k,tree}=entry;
        c.lineWidth=24+k*tree.width;
        if(!c.isPointInStroke(trail,2*(u-x),2*(v-y)) &&
           fitsPlant(room,tree,u,v,k))trees.push(entry);
      }
    }
    const clearStem=stemClearance(trees);
    const random=mulberry32(191+x);
    for(let b=y+14;b<y+h;b+=12){
      for(let a=x+8;a<x+w;a+=14){
        const u=Math.floor(a+random()*11),v=Math.floor(b+random()*10);
        const px=2*(u-x),py=2*(v-y);
        // Carry the wood across the airport tile boundary. A straight
        // cut at x=2560 would expose a slice of the older coastal belt.
        const belt=index===0 && v< -540 && v> -1300 && u>=2540 &&
          u<(v< -880 ? 2592+18*Math.sin(v/39) : 2572+6*Math.sin(v/21));
        if(!belt&&!c.isPointInPath(land,px,py))continue;
        c.lineWidth=46;
        if(c.isPointInStroke(trail,px,py)||c.isPointInStroke(trail,px,py-40)||
           c.isPointInStroke(shore,px,py))continue;
        if(index===0 && (v> -142 || u<1990&&v< -710 || u<2210&&v> -420 || u>2652&&v> -530))continue;
        if(index===1 && (u<2820 && v<1344 || v<1100))continue;
        if(!belt && index===0 && v> -924 && u>2120 && Math.sin(u/56+v/75)+Math.cos(v/46)<.36)continue;
        if(random()<(index===0 && u>2420 && v< -905?.13:.18+.28*Math.sin(u/42+v/75)+.2*Math.cos(v/31)))continue;
        const size=.62+.52*random();
        const species=random()<(index===0?.48:.12)?'pine':'tree';
        // Thin out towards the airport road. The lower fringe used to
        // form a single straight line of full-height trees beside the bend.
        let low=false;
        if(index===0 && v> -850 && v< -540 && u>2470){
          // Reserve the shoulder on both sides, then taper clusters along
          // the diagonal approach. Keep the terrain seed stream unchanged.
          const lane=2520+Math.min(0,(v+680)/2);
          if(u>lane){
            const distance=u-lane;
            const centre=47+9*Math.sin(v/27);
            const patch=Math.cos(v/16)+.45*Math.sin(u/9+v/11);
            if(v> -790 && (patch<-.35 || Math.abs(distance-centre)>18+patch*7))continue;
            low=distance>centre+4 || patch<.48;
          }
        }
        const k=low?size*.79:size;
        const s=streetProp(low?'bush':species,u,v,low?Math.abs(u+v)%2:0,true);
        // Preserve the full upright sprite at cache boundaries. Check
        // its crown as well as its trunk against the rounded path.
        if(u-x<s.ax*k || x+w-u<(s.width-s.ax)*k ||
           v-y<s.ay*k || y+h-v<(s.height-s.ay)*k)continue;
        if(index===1){
          // This cache draws at plan scale. Test the entire painted crown.
          const {left,right,y:landing}=resortDeck;
          const top=v-k*s.ay;
          if(coversTramDeck(u,v,k*s.width,k*s.ay))continue;
          if(top<1100 && u+k*s.width/2>4230 && u-k*s.width/2<4530)continue;
          if(top<=landing+12 && u+k*(s.width-s.ax)>=left-10 && u-k*s.ax<=right+10)continue;
        }
        if(index===0 && !clearStem(u,v,k*s.width))continue;
        if(!fitsPlant(room,s,u,v,k))continue;
        trees.push({x:u,y:v,k,tree:s});
      }
      if((b-y-14)%240===0)yield;
    }
    for(const {tree:s,x:u,y:v,k} of trees.sort((a,b)=>a.y-b.y)){
      c.drawImage(s.canvas,u-s.ax*k,v-s.ay*k,s.width*k,s.height*k);
    }
    const paint=yield* groundTiles(source,2);
    paints.push(ctx=>{ctx.save();ctx.translate(x*2,y*2);paint(ctx);ctx.restore()});
  }
  return (ctx:C)=>{for(const paint of paints)paint(ctx)};
}


// Sample the actual sand/meadow seam. Both runs taper out before the
// palms, leaving the narrow neck between the pool and surf untouched.
function plantBluff(c:C){
  const random=mulberry32(2307);
  const roots=[];
  c.save();
  for(const [i,{x,y,angle,width}] of duneMargins.entries()){
    const reach=width*(6+2*Math.sin(i*.18)+2*Math.cos(i*.32));
    const at=(d:number)=>[x-d*Math.sin(angle),y+d*Math.cos(angle)] as const;
    for(const [d,color] of [[.42,'#e3bf77'],[.12,'#c7bd69'],[-.24,'#9fb851']] as const){
      const [u,v]=at(reach*(d+random()*.24));
      c.fillStyle=color;c.beginPath();c.ellipse(u,v,1.1+reach*.46,1+reach*.34,angle,0,Math.PI*2);c.fill();
    }
    for(let j=0;j<3;j++){
      const [u,v]=at(reach*(random()*3-1.3));
      c.fillStyle=['#fff2bb','#699342','#dca669'][j];
      c.fillRect(Math.round(u),Math.round(v),random()+.5,.5);
    }
    if(i%5===0 && width>.7 && random()<.72)roots.push(at(reach*(random()-.7)));
  }
  for(const [x,y] of roots.sort((a,b)=>a[1]-b[1])){
    c.fillStyle='#63453450';c.beginPath();c.ellipse(x+1,y,4,1,0,0,Math.PI*2);c.fill();
    const h=4+random()*5;
    for(let j=-2;j<=2;j++){
      const dx=j*(1.6+random()),dy=h-Math.abs(j)*1.3;
      c.beginPath();c.moveTo(x-1,y);c.lineTo(x+dx,y-dy);c.lineTo(x+1,y);
      c.fillStyle=['#437354','#69934c','#bdd565','#749b46','#385f45'][j+2];c.fill();
    }
    if(random()<.45){
      c.fillStyle='#fff5cd';c.fillRect(x-1,y-h,2,2);
      c.fillStyle='#ed9846';c.fillRect(x,y-h+1,1,1);
    }
  }
  c.restore();
}
