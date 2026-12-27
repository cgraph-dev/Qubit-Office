import { doorLeaves, type Mechanism } from '../../world/render/threshold';
import { districtStyle } from '../../world/layout/roomStyle';
import { TILE } from '../../art/api';
import { streetRoom } from './streetRooms';
import { thresholdSeconds } from './gateQueue';

// Start a fraction of a stride before arrival and hold while crossing.
export function apertureAt(delta: number) {
  const p = Math.min(1, Math.max(0, (Math.abs(delta) - thresholdSeconds * 0.55) / 0.34));
  return 1 - p * p * (3 - 2 * p);
}
export function openAt(doors: Map<string, number>, id: string, delta: number) {
  const value = apertureAt(delta);
  if (value > (doors.get(id) ?? 0)) doors.set(id, value);
}

export function streetMechanism(id:string): Mechanism {
  switch(id) {
    // The rolling shutters serve vehicles only. Staff use the central lobby.
    case 'depot': case 'fire': return 'slide';
    case 'base': case 'prison': return 'gate';
    case 'hall': case 'school': case 'theatre': case 'cafe': case 'restaurant':
    case 'island': case 'homes': case 'suburb': case 'trailers': case 'castle': return 'swing';
    default: return 'slide';
  }
}

// Fit the HQ double threshold inside the existing elevation's aperture.
// The closed pose is baked into the building. Only moving doors repaint.
export function streetDoor(c: CanvasRenderingContext2D,id:string,x:number,y:number,
  half:number,height:number,open:number,night=0) {
  const style=districtStyle(id);
  const w=TILE*2,h=30;
  c.save();
  c.translate(x-half,y-height);
  c.scale(2*half/w,height/h);
  c.beginPath();
  c.rect(0,0,w,h);
  c.clip();
  c.imageSmoothingEnabled=false;
  c.drawImage(streetRoom(id,'door'),0,0,w,h);
  const kind=streetMechanism(id);
  doorLeaves(c,w,h,style,kind,open,true);
  reflectEntrance(c,w,h,kind,open,night);
  c.restore();
}

const swingGlass={inset:3,top:6,depth:8};
function warmGlass(c:CanvasRenderingContext2D,width:number,night:number){
  const {inset,top,depth}=swingGlass;
  c.save();
  c.globalAlpha*=night*.56;
  c.fillStyle='#ffba61';
  c.fillRect(inset,top,width-2*inset,depth);
  c.fillStyle='#fff0b4';
  c.fillRect(inset,top,width-2*inset,depth*.34);
  c.restore();
}

// A closed door is already in the sprite. Only tint its two glass inserts.
export function closedSwingLight(c:CanvasRenderingContext2D,x:number,y:number,half:number,height:number,night:number){
  c.save();
  c.translate(x-half,y-height);
  c.scale(half/TILE,height/30);
  warmGlass(c,TILE,night);
  c.translate(TILE,0);
  warmGlass(c,TILE,night);
  c.restore();
}

// Work in the same leaf coordinates as doorLeaves. The revealed room must
// stay untouched, even when only a sliver of the moving leaf remains.
function reflectEntrance(c:CanvasRenderingContext2D,w:number,h:number,kind:Mechanism,open:number,night:number) {
  const slide=kind==='slide', span=w/2;
  const n=Math.round(span*(slide ? 1-open : Math.cos(open*Math.PI/2)));
  if(n<=0)return;
  const box=(x:number,y:number,b:number,k:number,color:string)=>{
    c.fillStyle=color;
    c.fillRect(x,y,b,k);
  };
  for(const side of [0,1]){
    c.save();
    if(side){c.translate(w,0);c.scale(-1,1);}
    if(slide){
      c.beginPath();
      c.rect(0,2,n,h-3);
      c.clip();
      c.translate(n-span,0);
    }else{
      const lift=Math.round(5*Math.sin(open*Math.PI/2));
      c.transform(1,lift/(n+1),0,1,0,-lift);
    }
    if(kind==='gate'){
      for(let x=0;x<n;x+=4)box(x,7,1,h-9,'#b9e8ff99');
      for(const y of [9,h-6])box(0,y,n,.65,'#fff6ca');
    }else if(slide||n>7){
      const width=slide?span:n, y=slide?4:swingGlass.top, depth=slide?h-12:swingGlass.depth;
      const glass=c.createLinearGradient(0,y,0,y+depth);
      glass.addColorStop(0,'#defaff');
      glass.addColorStop(.15,'#77c1db');
      glass.addColorStop(.65,'#416c94');
      glass.addColorStop(1,'#213e62');
      c.fillStyle=glass;
      c.fillRect(3,y,width-6,depth);
      // A stepped skyline below the sky reflection and paired highlights.
      for(let i=3;i<width-3;i++){
        const size=1+(i*3+side)%Math.floor(depth/2);
        box(i,y+depth-size,1,size,'#13274688');
        if(size>3 && i%2)box(i,y+depth-2,.6,1,'#ffd899');
        const t=(side?width-4-i:i-3)/(width-6);
        box(i,y+depth*(.68-t*.63),1,depth*.16,'#e1ffff8c');
        box(i,y+depth*(.9-t*.63),1,.6,'#fffefa99');
      }
      if(!slide && night>0)warmGlass(c,width,night);
      box(3,y,.7,depth,'#d4faff');
      box(width-3,y,1,depth,'#122438');
      if(slide){
        box(width-4,13,1.6,7,'#10203e');
        box(width-4,13,.85,6,'#ffdf95');
        box(width-4,13,1.5,1,'#fff8df');
      }
    }
    c.restore();
  }
}
