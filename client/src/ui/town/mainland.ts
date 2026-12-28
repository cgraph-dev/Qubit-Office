import { mulberry32 } from '../../../../shared/hash';
import { meadowMaterial } from './mapTerrainDetails';
import { streetProp } from './streetProps';
import { groundTiles } from './groundTiles';

type C=CanvasRenderingContext2D;
// Open ends lie inland. Only exposed banks get surf, so an old shore
// cannot leave a pair of sand stripes running through the new woodland.
const northBank='M2100 -1284 C2216 -1124 2340 -1220 2448 -1220 Q2504 -1224 2540 -1340';
const inletBank='Q2456 -24 2428 -76 Q2396 -132 2320 -112';
const westBank='M2892 1192 Q2864 1092 2928 1036';
const eastBank='C3052 1112 3104 1076 3148 1176';
const beachBank='M3956 1200 Q4096 1136 4176 982';
const pointBank='Q4244 1108 4288 1248';
export const landJoins=[
  northBank+' L2560 -1000 L2560 -344 L2512 -148 '+inletBank+
    ' Q2184 -148 2148 -364 L2032 -476 Q1860 -532 1820 -664 L1932 -808 Q2056 -860 2020 -1112Z',
  westBank+' L3010 1020 '+eastBank+' L3016 1220Z',
  beachBank+' L4240 976 '+pointBank+' Q4136 1236 3980 1174Z',
];
export const ridgeLinks=[
  [1960,-940,2112,-932,2272,-1048,2412,-960,2456,-808,2520,-680,2520,-468],
  [2180,-288,2272,-336,2296,-492,2232,-688,2456,-808],
];
const joinTiles=[
  {x:1780,y:-1380,w:1080,h:1368,edges:[northBank,'M2512 -148 '+inletBank],paths:ridgeLinks},
  {x:2840,y:972,w:352,h:288,edges:[westBank,'M3010 1020 '+eastBank],paths:[[3008,1080,3008,1224]]},
  {x:3940,y:940,w:384,h:360,edges:[beachBank,'M4240 976 '+pointBank],paths:[[4144,1080,4144,1224]]},
];

export function* buildMainland(){
  const paints:((c:C)=>void)[]=[];
  for(const [index,{x,y,w,h,edges,paths}] of joinTiles.entries()){
    const source=document.createElement('canvas');
    source.width=w*2;source.height=h*2;
    const c=source.getContext('2d',{willReadFrequently:true})!;
    c.scale(2,2);c.translate(-x,-y);
    const land=new Path2D(landJoins[index]),shore=new Path2D(edges.join(' '));
    const trail=new Path2D();
    for(const [u,v,...rest] of paths){
      trail.moveTo(u,v);
      for(let j=0;j<rest.length;j+=2)trail.lineTo(rest[j],rest[j+1]);
    }
    if(index===0){
      // Cross the last strip of woodland to meet the west zebra.
      trail.moveTo(2520,-468);trail.lineTo(2568,-468);
      trail.moveTo(2180,-288);trail.lineTo(2168,-288);
    }
    const stroke=(p:Path2D,width:number,color:string)=>{
      c.lineWidth=width;c.strokeStyle=color;c.stroke(p);
    };
    stroke(shore,30,'#a4eee0');stroke(shore,24,'#c58651');stroke(shore,20,'#ffe19f');
    meadowMaterial(c,land);
    c.lineJoin='round';
    stroke(trail,19,'#705a42');stroke(trail,16,'#ffe3aa');stroke(trail,13,'#d7aa6e');
    const random=mulberry32(191+x);
    for(let b=y+14;b<y+h;b+=12){
      for(let a=x+8;a<x+w;a+=14){
        const u=Math.floor(a+random()*11),v=Math.floor(b+random()*10);
        const px=2*(u-x),py=2*(v-y);
        if(!c.isPointInPath(land,px,py))continue;
        c.lineWidth=46;
        if(c.isPointInStroke(trail,px,py)||c.isPointInStroke(trail,px,py-40)||
           c.isPointInStroke(shore,px,py))continue;
        if(index===0 && (u<2020&&v< -710 || u<2210&&v> -420 || u>2652&&v> -530))continue;
        if(random()<.18+.28*Math.sin(u/42+v/75)+.2*Math.cos(v/31))continue;
        const k=.62+.52*random();
        const s=streetProp(random()<(index===0?.48:.12)?'pine':'tree',u,v,0,true);
        c.drawImage(s.canvas,u-s.ax*k,v-s.ay*k,s.width*k,s.height*k);
      }
      if((b-y-14)%240===0)yield;
    }
    const paint=yield* groundTiles(source,2);
    paints.push(ctx=>{ctx.save();ctx.translate(x*2,y*2);paint(ctx);ctx.restore()});
  }
  return (ctx:C)=>{for(const paint of paints)paint(ctx)};
}
