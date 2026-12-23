import { TILE } from '../constants';
import { finishes, roomStyle, type Finish } from '../layout/roomStyle';
import type { AreaLayout } from '../layout/types';

export const FACADE_EXTENSION = TILE;
export function southExtension(area: AreaLayout) {
  return area.wallItems.some(item => item.on === 'south' && item.kind === 'window') ? FACADE_EXTENSION : 0;
}

const FRONT_HEIGHT = 21;

// Both the ambient light map and the final shadow must stop at the same masonry.
// The lintel projects above the cutaway wall. Split the last strip around it.
export function fillInterior(c: CanvasRenderingContext2D, a: AreaLayout,
  r: {x:number,y:number,w:number,h:number}) {
  const d = a.door;
  const front = d && d.y > a.rect.y;
  const edge = (a.rect.y + a.rect.h - 1) * TILE;
  const bottom = front || southExtension(a) ? Math.min(edge, r.y + r.h) : r.y + r.h;
  if (!front) {
    c.fillRect(r.x,r.y,r.w,bottom-r.y);
    return;
  }
  const lintel = Math.min(bottom, (d.y+d.h)*TILE - FRONT_HEIGHT - 1);
  c.fillRect(r.x,r.y,r.w,lintel-r.y);
  const right = (d.x+d.w)*TILE+2;
  c.fillRect(r.x,lintel,d.x*TILE-2-r.x,bottom-lintel);
  c.fillRect(right,lintel,r.x+r.w-right,bottom-lintel);
}

export type Mechanism = 'slide' | 'swing' | 'drape' | 'shutter' | 'gate';
export function doorStyle(a: AreaLayout, place?: string): Mechanism {
  const d = a.department;
  if (a.kind === 'restroom' || d === 'suite' || d === 'library' || d === 'office') return 'swing';
  if (d === 'beds' || d === 'stage' || d === 'velvet' || d === 'vanity') return 'drape';
  if (d === 'supply' || d === 'tools' || d === 'bags' || d === 'vault') return 'shutter';
  if (d === 'clinic' || d === 'data' || d === 'checkin' || d === 'guard') return 'slide';
  switch (roomStyle(a, place)) {
    case 'theatre': return 'drape';
    case 'grove': return 'gate';
    case 'transit': case 'studio': case 'coast': return 'slide';
    case 'crystal': return 'shutter';
    default: return a.kind === 'reception' ? 'slide' : 'swing';
  }
}

type Person = {x:number; y:number; gone:boolean; inside:unknown; alpha:number; hiddenUntil:number};
export function approaching(a:AreaLayout, people:Iterable<Person>, now:number) {
  const d = a.door;
  if (!d) return false;
  const left = d.x*TILE, right = left+d.w*TILE;
  const y = (d.y+d.h/2)*TILE;
  for (const p of people) {
    if (p.gone || p.inside || p.alpha <= .01 || now < p.hiddenUntil) continue;
    if (p.x >= left-3 && p.x <= right+3 && Math.abs(p.y-y) <= 27) return true;
  }
  return false;
}

export class DoorMotion {
  private last = -Infinity;
  private hold = -Infinity;
  private progress = 0;
  moving = false;
  started = false;
  step(now:number, near:boolean, still:boolean) {
    this.started = near && now > this.hold && now-this.last < 500 && this.progress === 0;
    if (near) this.hold = now + 340;
    const target = now <= this.hold ? 1 : 0;
    const elapsed = Math.max(0, now-this.last);
    this.last = now;
    if (still || elapsed > 500) this.progress = target;
    else if (target) this.progress = Math.min(1,this.progress+elapsed/190);
    else this.progress = Math.max(0,this.progress-elapsed/320);
    this.moving = this.progress !== target || (!near && target === 1);
    return this.progress*this.progress*(3-2*this.progress);
  }
}

// South-facing windows sit entirely outside the walkable floor. Continue the
// masonry below the old sill, including the corner posts and a drip edge.
export function facade(c:CanvasRenderingContext2D,a:AreaLayout,place?:string) {
  const extra = southExtension(a);
  if (!extra) return;
  const [stone,trim,gold]=finishes[roomStyle(a,place)];
  const x=a.rect.x*TILE,y=(a.rect.y+a.rect.h-1)*TILE,w=a.rect.w*TILE,h=TILE+extra;
  const rect=(u:number,v:number,b:number,k:number,color:string)=>{
    c.fillStyle=color;c.fillRect(x+u,y+v,b,k);
  };
  rect(0,0,w,h,'#151828');
  rect(3,1,w-6,h-4,stone);
  for(let j=0;j<3;j++){
    rect(4,4+j*9,w-8,1,trim);
    for(let i=12+(j%2)*12;i<w-6;i+=24)rect(i,5+j*9,1,8,'#11192d77');
  }
  rect(3,1,w-6,1,gold);
  rect(3,h-4,w-6,2,trim);
  for(const u of [1,w-8]){
    rect(u,0,7,h-1,'#191931');rect(u+1,0,5,h-3,trim);
    rect(u+2,1,1,h-6,gold);rect(u+1,h-8,5,2,gold);
  }
}

export function paintDoor(c:CanvasRenderingContext2D,a:AreaLayout,place:string|undefined,open:number) {
  const d=a.door;
  if (!d) return;
  const north=d.y>a.rect.y;
  const h=north?FRONT_HEIGHT:30, w=d.w*TILE;

  c.save();
  c.translate(d.x*TILE,(d.y+d.h)*TILE-h-1);
  doorLeaves(c,w,h,roomStyle(a,place),doorStyle(a,place),open);
  c.restore();
}

// One leaf mechanism for room thresholds and street elevations. The caller
// owns the jamb transform and the space visible behind the opening.
export function doorLeaves(c:CanvasRenderingContext2D,w:number,h:number,style:Finish,kind:Mechanism,open:number,street=false) {
  const [base,trim,gold,light]=finishes[style];
  c.save();
  const r=(x:number,y:number,b:number,k:number,color:string)=>{
    if (b>0 && k>0) {c.fillStyle=color;c.fillRect(x,y,b,k);}
  };
  const dark='#151627';
  r(-2,0,w+4,2,dark);r(-1,1,w+2,1,gold);
  r(0,h-1,w,1,gold);
  if(kind==='shutter'){
    const n=Math.round((h-3)*(1-open));
    r(0,2,w,n,base);
    for(let j=n-1;j>1;j-=4){r(0,j,w,1,trim);r(0,j+1,w,1,dark);}
    if(n){r(0,n+1,w,1,gold);r(w/2-4,n,8,1,light);}
  } else for(let side=0;side<2;side++){
    c.save();
    if(side){c.translate(w,0);c.scale(-1,1);}
    const span=w/2;
    const n=Math.round(span*(kind==='swing'||kind==='gate'?Math.cos(open*Math.PI/2):1-open));
    if(kind==='drape'){
      const width=Math.max(2,n), drop=h-4;
      for(let x=0;x<width;x++){
        const end=drop-Math.round(open*4*Math.sin(Math.PI*x/width));
        r(x,2,1,end,[dark,base,trim,base][Math.floor(x*16/width)%4]);
        r(x,end+1,1,1,gold);
      }
      r(0,4,width,1,gold);
    } else if(n>0 && kind==='slide'){
      c.beginPath();c.rect(0,2,n,h-3);c.clip();
      const u=n-span;
      r(u,2,span,h-3,dark);r(u+1,3,span-2,h-5,trim);
      r(u+2,4,span-4,h-10,'#234060');r(u+3,4,2,h-10,'#80e5ef');
      if(street) {
        r(u+5,4,span-8,h-12,'#599ab3');
        r(u+5,4,span-8,2,'#b3eced');
        r(u+2,h-6,span-4,1,base);
      }
      r(u+2,h-8,span-4,1,gold);r(n-2,5,1,3,light);
    } else if(n>0){
      const offset=Math.round(5*Math.sin(open*Math.PI/2));
      c.transform(1,offset/(n+1),0,1,0,-offset);
      if(kind==='gate'){
        for(let x=0;x<n;x+=4)r(x,7,Math.min(n-x,3),h-9,trim);
        for(const y of [9,h-6])r(0,y,n,2,gold);
      }else{
        r(0,2,n,h-3,dark);r(1,3,n-2,h-5,trim);
        r(2,4,n-4,h-7,base);r(3,5,n-6,1,gold);
        r(2,h-7,n-4,1,trim);
        if(street && n>7){
          r(3,6,n-6,8,'#5087a4');r(3,6,n-6,2,'#aae5e5');
          r(4,6,1,8,'#eeffff');
          r(3,14,n-6,1,gold);r(3,17,n-6,4,trim);
        }
      }
      if(n>4)r(n-4,Math.floor(h*.62),2,2,gold);
    }
    c.restore();
  }
  c.restore();
}
