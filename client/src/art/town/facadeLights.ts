import { districtStyle, finishes } from '../../world/layout/roomStyle';
import { lamp } from './lamp';

type C = CanvasRenderingContext2D;
type Tile = { left:number; top:number; width:number; height:number; u:number; v:number };
type Source = { tile?:Tile; meetingRail:number; railDepth:number; x:number; y:number; w:number; h:number; warm:boolean; roof:boolean; intensity:number };
type Elevation = {
  id:string;
  sources:Source[];
  visible?:Source[];
  glass?:HTMLCanvasElement;
};
const elevations = new WeakMap<HTMLCanvasElement, Elevation>();
const passes = new WeakMap<C, { elevation:Elevation; matrix:DOMMatrix }[]>();

export function registerElevation(sprite: HTMLCanvasElement, id:string) {
  elevations.set(sprite, { id, sources:[] });
}

export function recordLight(c:C,x:number,y:number,w:number,h:number,warm:boolean,roof=false,meetingRail=0,railDepth=0) {
  const elevation = elevations.get(c.canvas);
  if (!elevation) return;
  const m = c.getTransform();
  if (m.b || m.c || m.a <= 0 || m.d <= 0) return;
  // The occlusion probe samples backing pixels. backlight() also runs
  // under the sprite-to-world transform, so keep the same units as cutPane.
  const source = {x:m.e+x*m.a,y:m.f+y*m.d,w:w*m.a,h:h*m.d,warm,roof,meetingRail,railDepth,intensity:1};
  elevation.sources.push(source);
  return source;
}

// Recess alternating enamel and brass lenses in the actual fascia. Cut the
// glass before later balconies, signs and towers occlude it.
export function soffit(c:C,x:number,y:number,width:number) {
  const elevation = elevations.get(c.canvas);
  if (!elevation || width < 18) return;
  const [ink, enamel, brass] = finishes[districtStyle(elevation.id)];
  const count = Math.max(2,Math.floor(width / 9));
  c.save();
  c.fillStyle = ink;
  c.fillRect(x,y,width,2);
  c.fillStyle = enamel;
  c.fillRect(x+.5,y+.3,width-1,1.3);
  for (let i=0;i<count;i++) {
    const u = x + (i+.5)*width/count;
    c.fillStyle = brass;
    c.fillRect(u-1.6,y+.3,3.2,1.35);
    c.fillStyle=ink;
    c.fillRect(u-1.28,y+.35,2.56,1.25);
    c.fillStyle='#fff7cf';
    c.fillRect(u-1.6,y+.3,.3,1.2);
    c.clearRect(u-1,y+.45,2,1);
    recordLight(c,u-1,y+.45,2,1,i%3!==1,true);
  }
  c.restore();
}

// Resolve occlusion once against the finished backing. A tiny sample per
// aperture avoids reading the whole airport texture or reading every frame.
function unobstructed(sprite:HTMLCanvasElement,sources:Source[]) {
  if (!sources.length) return [];
  const probe = document.createElement('canvas');
  probe.width = 3;
  probe.height = 3*sources.length;
  const g = probe.getContext('2d')!;
  sources.forEach(({x,y,w,h},i)=>g.drawImage(sprite,x,y,w,h,0,3*i,3,3));
  const mask = g.getImageData(0,0,3,probe.height).data;
  return sources.filter((_,i)=>{
    let clear=0;
    for(let j=0;j<9;j++) if(mask[(i*9+j)*4+3]<128)clear++;
    return clear>=5;
  });
}

// Pack just the apertures, in backing pixels. The finished sprite is the
// negative mask, including anything installed after the glass was cut.
function cacheGlass(sprite:HTMLCanvasElement,elevation:Elevation) {
  let u=0,v=0,row=0,extent=0;
  for(const s of elevation.sources) {
    if(s.roof) continue;
    const left=Math.max(0,Math.ceil(s.x)),top=Math.max(0,Math.ceil(s.y));
    const width=Math.min(sprite.width,Math.floor(s.x+s.w))-left;
    const height=Math.min(sprite.height,Math.floor(s.y+s.h))-top;
    if(width<1 || height<1) continue;
    if(u && u+width>512) { v+=row+2; u=row=0; }
    s.tile={left,top,width,height,u,v};
    extent=Math.max(extent,u+width);
    u+=width+2;
    row=Math.max(row,height);
  }
  if(!extent) return;
  const atlas=document.createElement('canvas');
  atlas.width=extent;
  atlas.height=v+row;
  const g=atlas.getContext('2d')!;
  for(const s of elevation.sources) {
    if(!s.tile) continue;
    const {left,top,width,height,u,v}=s.tile;
    const glow=g.createLinearGradient(0,v,0,v+height);
    glow.addColorStop(0,s.warm?'#fff2c3ef':'#d9faffda');
    glow.addColorStop(.45,s.warm?'#ffcd79ba':'#99daffae');
    glow.addColorStop(1,s.warm?'#eb97335c':'#589bcc50');
    g.fillStyle=glow;
    g.fillRect(u,v,width,height);
    g.globalCompositeOperation='destination-out';
    g.drawImage(sprite,left,top,width,height,u,v,width,height);
    g.globalCompositeOperation='source-over';
    // Moving sashes live behind the sprite. A visitor disables emission
    // while lifting one, so only the closed position needs masking.
    if(s.meetingRail) {
      const rail=s.y+s.h*s.meetingRail-top;
      const start=Math.max(0,Math.floor(rail-s.railDepth/2));
      g.clearRect(u,v+start,width,Math.min(height,Math.ceil(rail+s.railDepth/2))-start);
    }
  }
  elevation.glass=atlas;
}

export function prepareLights(c:C) {
  const queue=passes.get(c);
  if (queue) queue.length=0;
  else passes.set(c,[]);
}

export function backlight(c:C,sprite:HTMLCanvasElement,night:number) {
  const elevation = elevations.get(sprite);
  if (!elevation) return;
  c.fillStyle = night > .15 ? '#fff1c1' : '#856347';
  for(const s of elevation.sources) if(s.roof)c.fillRect(s.x-.5,s.y-.5,s.w+1,s.h+1);
  const queue=passes.get(c);
  if(!queue || night<=.02) return;
  if(!elevation.visible) {
    cacheGlass(sprite,elevation);
    const lenses=new Set(unobstructed(sprite,elevation.sources.filter(s=>s.roof)));
    elevation.visible=elevation.sources.filter(s=>s.tile || lenses.has(s));
  }
  if(elevation.visible.length) queue.push({elevation,matrix:c.getTransform()});
}

// Emission belongs above ambient multiplication, below aircraft and weather.
// Use the original world transform even on pitched and inset elevations.
export function illuminate(c:C,t:number,night:number,streetMask?:Path2D) {
  const queue=passes.get(c);
  if(!queue?.length)return;
  c.save();
  c.globalCompositeOperation='screen';
  // Mask the background once, then light the inspected tower in front.
  if (streetMask) {
    c.save();
    c.clip(streetMask, 'evenodd');
  }
  for (const foreground of streetMask ? [false,true] : [false]) {
    if (foreground) c.restore();
    for(const {elevation,matrix} of queue) {
      if (streetMask && (elevation.id === 'tower') !== foreground) continue;
      const style=districtStyle(elevation.id);
      const [, ,brass,accent]=finishes[style];
      const hue=style==='theatre'?'rose':style==='grove'?'mint':'ice';
      c.setTransform(matrix);
      let phase=elevation.id.length;
      for(const {x,y,w,h,warm,roof,intensity,tile} of elevation.visible!) {
        phase+=2.39996;
        if(intensity<.2)continue;
        const u=x+w/2,v=y+h/2;
        // Window visibility already uses the full opening in paintWindows.
        // A centre test here would switch broad panes off at screen edges.
        if(roof && (matrix.a*u+matrix.e < -32 || matrix.a*u+matrix.e > c.canvas.width+32 ||
           matrix.d*v+matrix.f < -32 || matrix.d*v+matrix.f > c.canvas.height+32))continue;
        const pulse = .5+.5*Math.sin(t*(roof?1.8:.62)+phase);
        c.globalAlpha=night*intensity*.95*(.76+.24*pulse);
        if(tile) {
          const {left,top,width,height,u:tx,v:ty}=tile;
          c.drawImage(elevation.glass!,tx,ty,width,height,left,top,width,height);
          continue;
        }
        c.fillStyle=warm?brass:accent;
        c.fillRect(x,y,w,h);
        if(w*matrix.a>1.3) {
          c.globalAlpha=night*intensity;
          lamp(c,u,v,w*2.9,.46+.42*pulse,warm?'amber':hue);
        }
      }
    }
  }
  c.restore();
  queue.length=0;
}
