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
  return spans.map(([x,y,u])=>{
    const start=path.findIndex(p=>p.x>=x && p.x<=u && p.y>=y);
    return path.slice(start+19,start+44);
  });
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
  for(const [x,y,u] of spans)c.rect(x-2,y-11,u-x+8,25);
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
  const opacity=c.globalAlpha;
  // Follow the moving water below each crossing, even at the sharp turn.
  wakes??=bridgeWakes();
  for(const wake of wakes){
    for(let i=0;i<32;i++){
      const f=(i*.618+t*(.4+i%4*.07))%1;
      const {x,y,angle}=wake[Math.floor(f*wake.length)];
      const offset=Math.sin(i*2.7+f*.42)*15;
      c.globalAlpha=opacity*.72*Math.sin(Math.PI*f);
      c.fillStyle=i%3?'#a1f2eb':'#ffffff';
      c.fillRect(x+Math.sin(angle)*offset,y-Math.cos(angle)*offset,1+i%5,.7+i%2*.5);
    }
  }
  c.restore();
}
