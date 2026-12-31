import { deckBounds } from './deckProfile';
import { paintWakes, wakeCourse } from './bridgeCurrent';
import { track } from './streetTrack';
import { meltwater, summitBridges } from './summitPlan';
import { valleyDecks } from './reservePlan';

type C=CanvasRenderingContext2D;

// Both terrain caches repaint the saddle. Use the same centreline and
// world-space fade on either side, with the last stop under the lake bridge.
export function streamBed(c:C){
  c.save();
  const path=new Path2D(meltwater);
  for(const [width,color] of [[43,'#58d8ca55'],[36,'#17658855'],[26,'#12457577'],[14,'#123b602d']] as const){
    const depth=c.createLinearGradient(0,-968,0,valleyDecks[0][1]);
    depth.addColorStop(0,'transparent');
    depth.addColorStop(.24,color);
    depth.addColorStop(.89,color);
    depth.addColorStop(1,'transparent');
    c.strokeStyle=depth;c.lineWidth=width;c.stroke(path);
  }
  c.restore();
}

// Offset each filament across the channel, including eastbound reaches.
// The smooth cubic in the map is written explicitly so track and Path2D
// agree on its reflected first control point.
export function currentLines(){
  const samples=track(meltwater).filter((_,i)=>i%3===0);
  return [-15,-7,0,7,15].map(offset=>samples.map(({x,y},i)=>{
    const a=samples[Math.max(0,i-2)],b=samples[Math.min(samples.length-1,i+2)];
    const dx=b.x-a.x,dy=b.y-a.y,scale=offset/Math.hypot(dx,dy);
    return {x:x+dy*scale,y:y-dx*scale};
  }));
}

const spans=[...summitBridges,valleyDecks[0]];
export function bridgeWakes(){
  const path=track(meltwater);
  return spans.map(span=>wakeCourse(path,span,24));
}
let wakes:ReturnType<typeof bridgeWakes>|undefined;
let currents:Path2D[]|undefined;
export function riverLight(c:C,t:number,night:number){
  currents??=currentLines().map(points=>{
    const line=new Path2D();
    for(const {x,y} of points)line.lineTo(x,y);
    return line;
  });
  c.save();
  c.globalAlpha*=1-night*.54;
  c.beginPath();
  c.rect(1170,-980,820,670);
  for(const span of spans)c.rect(...deckBounds(span));
  c.clip('evenodd');
  c.lineCap='round';
  for(const [i,line] of currents.entries()){
    c.setLineDash([2+i,19+i*2,1,13+i]);
    c.lineDashOffset=-t*(10+i*2)-i*9;
    c.lineWidth=i%2?.85:1.35;
    const shimmer=c.createLinearGradient(0,-980,0,-310);
    const hue=i===0||i===4?'#b9ffdf':'#bdeeff';
    shimmer.addColorStop(0,hue+'00');shimmer.addColorStop(.12,hue+'81');
    shimmer.addColorStop(.92,hue+'61');shimmer.addColorStop(1,hue+'00');
    c.strokeStyle=shimmer;c.stroke(line);
  }
  wakes??=bridgeWakes();
  // Broken reflections of the lower beam follow the water around bends.
  for(const wake of wakes){
    for(let i=0;i<13;i+=2){
      const {x,y}=wake[i];
      const sway=1.6*Math.sin(t*3+i*1.7+x);
      c.fillStyle=i<6?'#142b4661':'#19365330';
      c.fillRect(x-13+sway,y,26,1.5);
      c.fillStyle='#ffcb8466';
      c.fillRect(x-9+sway*2,y,4,.65);
      c.fillRect(x+6-sway,y,2,.65);
    }
  }
  paintWakes(c,wakes,t,15);
  c.restore();
}
