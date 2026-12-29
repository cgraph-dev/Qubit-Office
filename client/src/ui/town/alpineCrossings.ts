import { paintWakes, wakeCourse } from './bridgeCurrent';
import { deckBounds, deckRadius } from './deckProfile';
import { summitBridges } from './summitPlan';
import { alpineBanks, alpineLake, valleyDecks, valleyOutflow } from './reservePlan';
import { track } from './streetTrack';
import { lamp } from '../../art/town/lamp';

type C=CanvasRenderingContext2D;
export const alpineDecks=[...summitBridges,...valleyDecks];

// Bench, then trail junction. Only the centreline is drawn in gravel.
export const lakeBays=[
  [1764,-368,1784,-352],[2176,-192,2152,-196],[1752,-124,1776,-120],
] as const;
export const lakeSpurs:number[][]=lakeBays.map(([x,y,u,v])=>[u,v,x,y]);
export const lakeReturns=lakeBays.map(([x,y,u,v])=>{
  const d=x<u?-4:4;
  return [x,y,x,y+d,u,v+d,u,v];
});

export function bridgeBeacons(c:C,night:number){
  if(night<.01)return;
  for(const [x,y,u,v] of alpineDecks){
    const dx=Math.sign(u-x),dy=Math.sign(v-y);
    const rail=deckRadius(x===u)-1;
    for(const d of [-rail,rail]){
      lamp(c,x-d*dy,y+d*dx,10,night*.78);
      lamp(c,u-d*dy,v+d*dx,10,night*.78);
    }
  }
}

// Follow the normal to the channel instead of sliding a copy up the screen.
// Smooth the tangent on either side of the change from cubic to quadratic.
export function outletLines(){
  const points=track(valleyOutflow);
  return [-6,0,6].map(offset=>points.map(({x,y},i)=>{
    const a=points[Math.max(0,i-3)],b=points[Math.min(points.length-1,i+3)];
    const dx=b.x-a.x,dy=b.y-a.y;
    const k=offset/Math.hypot(dx,dy);
    return {x:x-dy*k,y:y+dx*k};
  }));
}

const outletSpans=valleyDecks.slice(1);
export function outletWakes(){
  const course=track(valleyOutflow);
  return outletSpans.map(span=>wakeCourse(course,span,16));
}
let wakes:ReturnType<typeof outletWakes>|undefined;
let current:Path2D[]|undefined;
export function outletLight(c:C,t:number,night:number){
  current??=outletLines().map(points=>{
    const line=new Path2D();
    for(const {x,y} of points)line.lineTo(x,y);
    return line;
  });
  c.save();
  c.beginPath();c.rect(1880,-242,560,230);c.clip();
  for(const span of outletSpans)c.rect(...deckBounds(span));
  c.clip('evenodd');
  c.lineCap='round';
  c.globalAlpha*=1-night*.55;
  for(const [i,path] of current.entries()){
    c.setLineDash([3+i,15+i,1,11,2,19]);
    c.lineDashOffset=-t*(i===1?16:12)-i*13;
    c.lineWidth=i===1?1:.75;
    c.strokeStyle=i===1?'#c2fff5aa':'#9de9ed80';
    c.stroke(path);
  }
  wakes??=outletWakes();
  paintWakes(c,wakes,t,5);
  c.restore();
}

// Sample only open bank segments. A closed lake path would plant a row of
// reeds across the inlet and the outlet. The pool mask selects the land side.
export function lakeMargins(c:C,trail:Path2D){
  plantWaterMargin(c,trail,new Path2D(alpineLake),alpineBanks.split(/ (?=M)/),true);
}

export function plantWaterMargin(c:C,trail:Path2D,pool:Path2D,parts:string[],lake=false){
  c.save();
  const m=c.getTransform();
  c.lineWidth=28;
  c.lineJoin=c.lineCap='round';
  const keepClear=alpineDecks.map(span=>deckBounds(span,3));
  for(const part of parts){
    const bank=track(part);
    for(let i=12;i<bank.length-13;i+=3){
      if(Math.sin(i*.08)+Math.cos(i*.17)<.22)continue;
      const {x,y,angle}=bank[i];
      if(lake&&x<1858&&y>-270)continue;
      const nx=Math.sin(angle),ny=-Math.cos(angle);
      const test=new DOMPoint(x+nx*4,y+ny*4).matrixTransform(m);
      const side=c.isPointInPath(pool,test.x,test.y)?-1:1;
      const offset=side*(7+Math.sin(i)*1.5);
      const u=x+offset*nx,v=y+offset*ny;
      if(keepClear.some(([a,b,w,h])=>u>=a&&u<=a+w&&v>=b&&v<=b+h+2))continue;
      const point=new DOMPoint(u,v).matrixTransform(m);
      if(c.isPointInStroke(trail,point.x,point.y))continue;
      c.fillStyle='#213c4559';
      c.beginPath();c.ellipse(u,v,2.8,1.3,0,0,Math.PI*2);c.fill();
      if(i%5===0){
        c.fillStyle='#505e65';c.fillRect(u-2,v-2,4,2.5);
        c.fillStyle='#a1a79a';c.fillRect(u-1.6,v-3,3,1.5);
        c.fillStyle='#eee0b0';c.fillRect(u-1.4,v-3,1.6,.6);
      }else{
        for(let j=-1;j<=1;j++){
          const h=3+Math.sin(i+j)*2;
          c.fillStyle='#265846';c.fillRect(u+j*1.25,v-h,1.1,h);
          c.fillStyle=j===0?'#dca455':'#8aba60';c.fillRect(u+j*1.25,v-h,.9,1.5);
        }
      }
      c.save();c.clip(pool);
      c.fillStyle='#183f5944';
      // The inlet contour runs on the outer soil edge, the lake contour
      // through the middle of its bank. Reflect only on the water side.
      const inset=lake?4:9;
      c.fillRect(x-side*nx*inset-1.5,y-side*ny*inset,3,1.3);
      c.restore();
    }
  }
  c.restore();
}
