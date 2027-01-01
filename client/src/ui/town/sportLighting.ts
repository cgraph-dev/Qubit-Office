import { skyLight } from '../../world/render/skyLight';
import { currentWeather } from '../../world/climate';
import { castVector } from './streetOptics';
import { groundPitch } from '../../art/town/projection';
import { volleyCourts, volleyLayout, volleySize } from './southBeachPlan';
import { laneCentres } from './swimHeat';
import { fieldWidth, fieldHeight, floodColumns, floodFeet, bulbRise } from './sportGeometry';
import { tennisCentres, tennisGround, tennisLights } from './stadiumPlan';

type C=CanvasRenderingContext2D;
type Light={x:number;y:number};
export const courtBanks=floodColumns.flatMap(x=>floodFeet.map(y=>({x,y:y-bulbRise})));
export const courtBulbs=courtBanks.flatMap(p=>[-8,0,8].flatMap(dx=>[-4,4].map(dy=>({x:p.x+dx,y:p.y+dy}))));
export const basin={x:30,y:59,w:324,h:138};
export const underwater=[36,346].flatMap(x=>[76,110,144,178].map(y=>({x,y})));
const {north,south,half}=tennisGround;
export const tennisBanks=tennisCentres.map(cx=>tennisLights.filter(([x])=>Math.abs(x-cx)<half)
  .map(([x,y])=>({x:x-cx,y:y-12-(south+north)/2})));

export function playingAreas(lots:Record<string,number[]>){
  const areas=tennisCentres.map(x=>({x:2*(x-half+2),y:2*(north+2),w:4*(half-2),h:2*(south-north-4)}));
  for(const id of ['pool','football','court']){
    if(!lots[id])continue;
    const [x,y,w,h]=lots[id];
    const edge=id==='football'?106:83;
    const r=id==='pool'?basin:{x:edge,y:26,w:fieldWidth-2*edge,h:252};
    const sx=w/fieldWidth,sy=h/(id==='pool'?224:fieldHeight);
    areas.push({x:x-w/2+r.x*sx,y:y-h+r.y*sy,w:r.w*sx,h:r.h*sy});
  }
  for(const x of volleyCourts)areas.push({
    x:2*x-volleySize.w,y:2*volleyLayout.y-volleySize.h,w:2*volleySize.w,h:2*volleySize.h,
  });
  return areas;
}

export const board={x:29,y:30,scale:.86};
export const tennisBoard={x:-29,y:(north-south)/2-10,w:58,h:10};
export function displayAreas(lots:Record<string,number[]>){
  const areas=tennisCentres.map(x=>({
    x:2*(x+tennisBoard.x),y:north+south+2*tennisBoard.y,w:2*tennisBoard.w,h:2*tennisBoard.h,
  }));
  for(const id of ['court','football']){
    if(!lots[id])continue;
    const [x,y,w,h]=lots[id];
    const scale=w/fieldWidth*board.scale;
    areas.push({x:x-w/2+w*board.x/fieldWidth-24*scale,y:y-h+h*board.y/fieldHeight-10*scale/groundPitch,
      w:48*scale,h:20*scale/groundPitch});
  }
  const {boardX,boardY,originX,originY,scaleX,y}=volleyLayout;
  for(const x of volleyCourts)areas.push({
    x:2*(x+(boardX-originX)*scaleX-12),y:2*(y+boardY-originY-6),w:48,h:24,
  });
  if(lots.pool){
    const [x,y,w,h]=lots.pool;
    for(const lane of laneCentres)areas.push({x:x-w/2+w/384,y:y-h+h*(lane-7)/224,w:w*29/384,h:h*13/224});
  }
  return areas;
}

// Build masks lazily so loading the map does not require a canvas.
export function sportExposure(lots:Record<string,number[]>){
  const areas=[...playingAreas(lots),...displayAreas(lots)];
  let mask:Path2D|undefined;
  return (c:C,stadium?:Path2D)=>{
    const m=c.getTransform();
    if(!areas.some(({x,y,w,h})=>x*m.a+m.e<c.canvas.width && (x+w)*m.a+m.e>0 &&
      y*m.d+m.f<c.canvas.height && (y+h)*m.d+m.f>0))return stadium;
    if(!mask){
      mask=new Path2D();
      for(const {x,y,w,h} of areas)mask.rect(x,y,w,h);
    }
    if(!stadium)return mask;
    const combined=new Path2D(stadium);
    combined.addPath(mask);
    return combined;
  };
}

// Compute once per venue. Size is the local scale of a 30-unit city actor.
export function sportSun(hour:number){
  const weather=currentWeather();
  const sky=skyLight(hour,weather);
  const [dx,dy]=castVector(sky,30);
  return {dx,dy,power:sky.power,wet:weather==='rain'};
}
type Sun=ReturnType<typeof sportSun>;

export function courtWash(c:C,banks:Light[],night:number,wet:boolean,
  x:number,y:number,w:number,h:number,t:number){
  if(night<.01&&!wet)return;
  c.save();
  c.beginPath();c.rect(x,y,w,h);c.clip();
  c.globalCompositeOperation='screen';
  const radius=Math.min(w*.74,h*.54);
  for(const light of banks){
    const u=light.x+(x+w/2-light.x)*.46;
    const v=light.y+(y+h/2-light.y)*.4;
    const beam=c.createRadialGradient(u,v,0,u,v,radius);
    beam.addColorStop(0,'#dbffff');beam.addColorStop(.52,'#75cde6');beam.addColorStop(1,'#4689ce00');
    c.globalAlpha=night*.19+(wet?.055:0);
    c.fillStyle=beam;c.fillRect(u-radius,v-radius,radius*2,radius*2);
    if(!wet)continue;
    const stride=w/80;
    c.fillStyle='#bcf6ff';
    for(let i=0;i<16;i++){
      const q=i/16;
      const dx=Math.sin(i*11+light.x+t*3)*stride;
      c.globalAlpha=(.16+.38*night)*(1-q);
      c.fillRect(light.x+(u-light.x)*q+dx-stride,light.y+(v-light.y)*q,2*stride,stride*.55);
    }
  }
  c.restore();
}

export function courtMirror(c:C,sprite:{canvas:HTMLCanvasElement;ax:number;ay:number},
  x:number,y:number,size:number,pitch:number,jump=0){
  c.save();
  c.translate(x,y+jump*.32);c.scale(size,-size*.32/pitch);
  c.globalAlpha*=.24;
  c.drawImage(sprite.canvas,-sprite.ax,-sprite.ay);
  c.restore();
}

export function playerShadows(c:C,lights:Light[],night:number,x:number,y:number,size:number,reach=400,sun?:Sun){
  if(sun && sun.power>.01){
    const {dx,dy}=sun;
    const angle=Math.atan2(dy,dx);
    const length=Math.hypot(dx,dy);
    c.save();c.translate(x,y);c.rotate(angle);c.scale(size,size);
    c.globalAlpha*=.33*sun.power;
    c.fillStyle='#122139';
    c.beginPath();
    c.ellipse(length*.39,0,length*.53,4.2,0,0,Math.PI*2);
    c.moveTo(length+3.8,0);
    c.ellipse(length,0,3.8,3.6,0,0,Math.PI*2);
    c.fill();c.restore();
  }
  if(night<=.01)return;
  c.save();
  const opacity=c.globalAlpha;
  c.fillStyle='#061d34';
  for(const light of lights){
    const dx=x-light.x,dy=y-light.y,d=Math.hypot(dx,dy);
    if(d<1)continue;
    const length=8*size+d*.022;
    c.globalAlpha=opacity*night*Math.max(0,.24-.17*d/reach);
    c.beginPath();
    c.ellipse(x+dx/d*length*.45,y+dy/d*length*.45,length*.61,4*size,Math.atan2(dy,dx),0,Math.PI*2);
    c.fill();
  }
  c.restore();
}

// Pool illumination sits under lane markers, ropes, swimmers and timing gear.
export function poolReflections(c:C,t:number,night:number,hour=12){
  c.save();
  c.beginPath();c.rect(basin.x,basin.y,basin.w,basin.h);c.clip();
  c.globalCompositeOperation='screen';
  const sun=sportSun(hour);
  // Project the two ladder rails onto the submerged tiles. Refraction
  // displaces successive strips while the tops stay on the coping.
  c.globalCompositeOperation='source-over';
  c.fillStyle='#123750';
  for(const x of [64,320])for(const side of [-6,6]){
    for(let i=0;i<12;i++){
      c.globalAlpha=(.14+sun.power*.32)*(1-i/15);
      c.fillRect(x+side-2+i*sun.dx*.045+Math.sin(t*3+i)*i*.09,59+i*1.6,4,1.8);
    }
  }
  c.globalCompositeOperation='screen';
  c.fillStyle='#cbffff';
  for(let i=0;i<52;i++){
    const u=basin.x+((i*71+t*4)%basin.w);
    const v=basin.y+((i*41)%basin.h);
    c.globalAlpha=(.09+.23*sun.power+.14*night)*(.5+.5*Math.sin(t*2+i));
    for(let j=0;j<5;j++)c.fillRect(u+2*j,v+1.6*Math.sin(t*2+i+j*.73),2.2,1.1);
  }
  for(const {x,y} of underwater){
    const dir=x<192?1:-1;
    c.save();c.translate(x,y);c.scale(dir,1);
    c.save();c.scale(4,1);
    const beam=c.createRadialGradient(0,0,1,0,0,19);
    beam.addColorStop(0,'#e1ffffda');beam.addColorStop(.24,'#7dfaff80');beam.addColorStop(1,'#26c8fd00');
    c.globalAlpha=night;c.fillStyle=beam;c.fillRect(-2,-19,21,38);c.restore();
    c.globalAlpha=night;c.fillStyle='#e2ffff';c.fillRect(-1,-2,2,4);
    for(let i=0;i<18;i++){
      const phase=t*1.7+i*2.7+y*.1;
      const u=4+i*8+3*Math.sin(phase*.6);
      c.globalAlpha=(.1+night*.22)*(.65+.35*Math.sin(phase));
      c.fillStyle='#c9fff5';
      for(let j=0;j<4;j++)c.fillRect(u+j*2,y%3-1+9*Math.sin(phase+j*.2),2.2,1.3);
    }
    c.restore();
  }
  c.restore();
}
