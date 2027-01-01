import type { SurfaceLight } from '../../art/town/surfaceLight';
import { wind } from '../../art/town/wind';
import type { forestBounds, ForestStamp } from './forestBounds';

type Sprite=HTMLCanvasElement|ImageBitmap;
const profiles=new WeakMap<Sprite,Path2D>();

// Trace each atlas variant once at logical resolution. Ignore translucent
// baked contact shadows and stop at the root rather than the canvas bottom.
function profile(canvas:Sprite,ax:number,ay:number){
  const cached=profiles.get(canvas);
  if(cached)return cached;
  const {width,height}=canvas;
  const source='getContext' in canvas ? canvas.getContext('2d')! :
    new OffscreenCanvas(width,height).getContext('2d',{willReadFrequently:true})!;
  if(!('getContext' in canvas))source.drawImage(canvas,0,0);
  const pixels=source.getImageData(0,0,width,height).data;
  const shape=new Path2D();
  const right:number[]=[];
  const step=Math.max(1,Math.round(height/48));
  for(let row=0;row<ay;row+=step){
    let l=width,r=-1;
    for(let i=0;i<width;i++){
      if(pixels[(row*width+i)*4+3]<160)continue;
      l=Math.min(l,i);r=i;
    }
    if(r<0)continue;
    shape.lineTo(l-ax,ay-row);
    right.push(r+1-ax,ay-row);
  }
  shape.lineTo(0,0);
  for(let i=right.length-2;i>=0;i-=2)shape.lineTo(right[i],right[i+1]);
  shape.closePath();
  profiles.set(canvas,shape);
  return shape;
}

// Both camera paths consume the same foot-sorted stamps. Shadows are a
// single silhouette so a dense grove never stacks dozens of alpha layers.
export function paintForest(
  c:CanvasRenderingContext2D|OffscreenCanvasRenderingContext2D,
  trees:readonly (ForestStamp & {canvas:Sprite})[],
  {x0,y0,x1,y1}:ReturnType<typeof forestBounds>,
  {a,d,e,f}:Pick<DOMMatrix,'a'|'d'|'e'|'f'>,
  t:number,sun:SurfaceLight,
){
  let lo=0,hi=trees.length;
  while(lo<hi){
    const mid=(lo+hi)>>>1;
    if(trees[mid].y<y0)lo=mid+1;
    else hi=mid;
  }
  c.save();
  const strength=sun.power*Math.min(1,(a-.48)/.32);
  if(strength>0){
    c.setTransform(a,0,0,a,e,f);
    const shade=new Path2D();
    for(let i=lo;i<trees.length&&trees[i].y<=y1;i++){
      const {x,y,ax,ay,k,canvas}=trees[i];
      if(x<x0||x>x1)continue;
      shade.addPath(profile(canvas,ax,ay),{
        a:k,b:0,c:k*(sun.x*.74-wind(x,y,t)),d:k*sun.y*.84,e:x,f:y*d/a,
      });
    }
    const alpha=c.globalAlpha;
    c.globalAlpha=alpha*.27*strength;
    c.fillStyle='#132843';
    c.fill(shade);
    c.globalAlpha=alpha;
  }
  c.imageSmoothingEnabled=a<3;
  for(let i=lo;i<trees.length&&trees[i].y<=y1;i++){
    const {x,y,k,ax,ay,canvas}=trees[i];
    if(x<x0||x>x1)continue;
    c.setTransform(a*k,0,a*k*wind(x,y,t),a*k,e+x*a,f+y*d);
    c.drawImage(canvas,-ax,-ay);
  }
  c.restore();
}
