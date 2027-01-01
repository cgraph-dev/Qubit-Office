import {wet} from './wetPixels';
import { beachPier, beachShore, fishingBay } from './geography';
import { tools } from '../../world/render/drawingTools';

type C=CanvasRenderingContext2D;
const ink='#152640',brass='#ffca76',cream='#fff0c1';
const {west,east,north,south}=fishingBay;
const span=east-west;

// Timber belongs to the coast cache and stays when the resident is hired.
export function fishingPlatform(c:C){
  const {box,oval}=tools(c);
  box(west-2,north+2,span+2,south-north+2,'#0d385f77');
  box(west,north,span+1,south-north+1,ink);
  for(let y=north;y<south;y+=4){
    box(west+1,y,span,3.8,y%8===2?'#b7683b':'#bd7f50');
    box(west+1,y,span,.8,'#ffd391');
    box(west+3,y+2,span-6,.5,'#935134');
    for(const x of [west+1,east-2])box(x,y+1,.75,.75,ink);
  }
  for(const y of [north,south]){
    box(west,y-1,span,2,ink);box(west,y-1,span,.9,brass);
    for(const x of [west,east-2]){
      box(x-1,y-2,3,5,ink);box(x-.5,y-2,2,3,'#9b5834');box(x-.5,y-2,2,1,cream);
    }
  }
  // The boardwalk lighting pass owns the lamp at the approach.
  oval(east-5,south-4,4,1.5,'#261e3e70');
  box(east-7,south-8,5,4,ink);box(east-6,south-8,3,3,'#569cb6');
  oval(east-4.5,south-8,3,1.5,'#b3deec');oval(east-4.5,south-8,2,1,ink);
}

export function fishingWater(c:C,t:number){
  c.save();
  for(const y of [north,south]){
    const f=(t*.58+y*.23)%1;
    c.beginPath();c.ellipse(west,y+2,2+6*f,1+3*f,0,1.6,4.6);
    c.lineWidth=.65;c.strokeStyle='#c2ffff';c.globalAlpha=.7*(1-f);c.stroke();
  }
  for(let j=0;j<11;j++){
    c.fillStyle=j%3?'#542f36':'#e5af78';c.globalAlpha=.4-j*.03;
    c.fillRect(west+Math.sin(t*4+j)*1.5,south+3+j,span,.9);
  }
  c.restore();
}

// The eastern buoy and the curved corners of the two tidal pools
// bound the two shoals. Neither crosses the dry farm approach.
export const shoals=[{x:790,span:29,speed:.39},{x:938,span:24,speed:.32}] as const;
export function shoalPoint(pool:typeof shoals[number],i:number,t:number){
  // Arc-length spacing keeps the tails separated around both bends.
  const radius=5,straight=2*(pool.span-radius),half=straight+Math.PI*radius;
  const distance=(t*pool.speed*half/Math.PI+i*16+pool.x)%(half*2);
  const u=distance%half,side=distance<half?1:-1;
  const turn=Math.max(0,u-straight)/radius;
  return {x:pool.x+side*(Math.min(straight,u)-straight/2+radius*Math.sin(turn)),
    y:(beachPier+beachShore)/2-side*radius*Math.cos(turn),
    angle:turn+(side<0?Math.PI:0)};
}

export const poolLights=shoals.flatMap(pool=>[-22,22].map(dx=>({x:pool.x+dx,y:beachShore+6})));

export function poolLedges(c:C){
  const {box}=tools(c);
  c.save();
  const y=beachShore;
  for(const {x} of shoals){
    const shade=c.createLinearGradient(0,y+4,0,y+17);
    shade.addColorStop(0,'#0d385bad');shade.addColorStop(1,'#0d385b00');
    c.fillStyle=shade;c.fillRect(x-34,y+4,68,13);
    box(x-35,y-1,70,6,ink);
    for(let d=-35;d<35;d+=7){
      box(x+d+.4,y,6.6,4,'#88624d');
      box(x+d+.4,y,6.6,2,'#bc946a');
      box(x+d,y-2,6.7,2.5,'#e1ba86');
      box(x+d,y-2,6.7,.7,cream);
    }
    for(const d of [-33,0,33]){
      box(x+d-1.5,y,3,6,ink);
      box(x+d-1,y,2,4,'#518095');
      box(x+d-1,y,2,1,brass);
    }
  }
  for(const {x,y} of poolLights){
    box(x-2,y-6,4,6,ink);box(x-1,y-6,2,5,'#658392');
    box(x-3,y-2,6,3,ink);box(x-2,y-1,4,1.4,'#beffff');
    box(x-2,y-2,4,.7,brass);
  }
  c.restore();
}

export function marketPools(c:C,t:number,night=0){
  const {oval,box}=tools(c);
  c.save();
  for(const pool of shoals){
    for(let i=0;i<5;i++){
      const {x,y,angle}=shoalPoint(pool,i,t);
      if(i===0||i===3){
        const trail=shoalPoint(pool,i,t-.4);
        wet(c,'bubbles',trail.x,trail.y,t+i*.7+pool.x*.03,.2,.79);
      }
      c.save();c.translate(x,y);c.rotate(angle);
      oval(0,1,3.8,1.3,'#0a466b88');
      const tail=Math.sin(9*t+i)*.76;
      oval(-3,tail,1.2,1.1,'#ffeeae');
      oval(0,0,2.7,1.18,i%2?'#feb863':'#73e8de');
      box(-1,-1,.7,1.9,'#fffae4');box(1.2,-.55,.65,.65,ink);
      c.restore();
    }
    for(let i=0;i<14;i++){
      const f=(t*.36+i*.73)%1;
      const x=pool.x+pool.span*Math.cos(4*i)+f*5,y=(beachPier+beachShore)/2+6*Math.sin(7*i);
      box(x,y,1+5*f,.6,'rgba(199,255,255,'+(.55*Math.sin(f*Math.PI))+')');
    }
  }
  for(const {x,y} of poolLights){
    const phase=(t*.55+x*.13)%1;
    if(night>.02){
      c.save();
      c.globalCompositeOperation='screen';
      // Reflections begin below the coping, well inside each basin.
      for(let j=0;j<10;j++){
        const drift=Math.sin(x+j*2.7+t*3);
        const width=2+(1+drift)*1.6;
        c.globalAlpha=night*(1-j/10)*.84;
        box(x+drift-width/2,y+2+j*1.35,width,.83,j%3?'#49e4ee':'#dbfff9');
      }
      c.restore();
    }
    c.globalAlpha=.6*(1-phase);
    c.beginPath();c.ellipse(x,y+1,3+phase*5,1+phase*2,0,0,Math.PI);
    c.lineWidth=.6;c.strokeStyle='#c2fbff';c.stroke();
  }
  c.restore();
}
