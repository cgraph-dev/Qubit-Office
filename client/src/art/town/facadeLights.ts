import { districtStyle, finishes } from '../../world/layout/roomStyle';
import { lamp } from './lamp';

type C = CanvasRenderingContext2D;
type Source = { x:number; y:number; w:number; h:number; warm:boolean; roof:boolean; intensity:number };
type Elevation = {
  id:string;
  sources:Source[];
  visible?:Source[];
};
const elevations = new WeakMap<HTMLCanvasElement, Elevation>();
const passes = new WeakMap<C, { elevation:Elevation; matrix:DOMMatrix }[]>();

export function registerElevation(sprite: HTMLCanvasElement, id:string) {
  elevations.set(sprite, { id, sources:[] });
}

export function recordLight(c:C,x:number,y:number,w:number,h:number,warm:boolean,roof=false) {
  const elevation = elevations.get(c.canvas);
  if (!elevation) return;
  const m = c.getTransform();
  if (m.b || m.c || m.a <= 0 || m.d <= 0) return;
  // Keep light sources in facade-local coordinates. They are sampled against
  // the backing sprite and later painted under the saved facade transform.
  // Storing already-transformed screen coordinates caused a second transform
  // in backlight/illuminate, which made glows drift outside their windows.
  const source = {x,y,w,h,warm,roof,intensity:1};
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
  elevation.visible ??= unobstructed(sprite,elevation.sources);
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
      for(const {x,y,w,h,warm,roof,intensity} of elevation.visible!) {
        phase+=2.39996;
        if(intensity<.2)continue;
        const u=x+w/2,v=y+h/2;
        if(matrix.a*u+matrix.e < -32 || matrix.a*u+matrix.e > c.canvas.width+32 ||
           matrix.d*v+matrix.f < -32 || matrix.d*v+matrix.f > c.canvas.height+32)continue;
        const pulse = .5+.5*Math.sin(t*(roof?1.8:.62)+phase);
        c.globalAlpha=night*intensity*(roof ? .95 : .72)*(.76+.24*pulse);
        c.fillStyle=warm?brass:accent;
        if(roof)c.fillRect(x,y,w,h);
        else {
          for(const offset of [.08,.56]) c.fillRect(x+w*offset,y+h*.23,w*.34,h*.6);
        }
        if(w*matrix.a>1.3) {
          c.globalAlpha=night*intensity;
          lamp(c,u,v,roof?w*2.9:Math.min(w,h)*1.28,roof ? .46+.42*pulse : .46,warm?'amber':hue);
        }
      }
    }
  }
  c.restore();
  queue.length=0;
}
