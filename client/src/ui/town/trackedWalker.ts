import { paneMask } from './windows';
import type { Sprite } from '../../art';
import { groundPitch } from '../../art/town/projection';
import { cityScale } from '../../art/town/cityScale';

// World X and projected world Y, before camera translation and zoom.
export type Occluder = {
  source: HTMLCanvasElement;
  animatedSource?:(time:number)=>HTMLCanvasElement;
  // Projected horizontal displacement per vertical pixel about the root.
  sway?:{pivot:number;shear:(time:number)=>number};
  left: number;
  top: number;
  width: number;
  height: number;
};

// Use the very same extent for camera culling and the followed pose.
// Extents are unprojected world units, measured from the sorting point.
// Upright sprites cancel pitch in their renderer, so convert their heights
// back to ground units once here. Keep lazy canvases lazy until overlap.
export function streetCover(x:number,y:number,width:number,above:number,below:number,
  source:()=>HTMLCanvasElement,upright=false){
  const pitch=upright?1:groundPitch;
  return {
    extent:{halfWidth:width/2,above:above*pitch/groundPitch,below:below*pitch/groundPitch},
    occluder:{
      get source(){return source();},
      left:x-width/2,top:y*groundPitch-above*pitch,width,height:(above+below)*pitch,
    },
  };
}

// Keep a building at its actual height as the followed walker passes behind.
// Only the intersection of solid facade pixels and the current pose gets ink.
export function walkerTrace() {
  let mask: CanvasRenderingContext2D | undefined;
  let pose: Sprite | undefined;
  let left = 0, top = 0, alpha = 0, covered = false;
  const size = cityScale.person;
  function reset(){
    pose = undefined;
    covered = false;
  }
  function follow(sprite: Sprite, x: number, y: number, opacity: number, lift = 0){
    pose = sprite;
    left = x - size*sprite.ax;
    top = y*groundPitch - size*(sprite.ay+lift);
    alpha = opacity;
    covered = false;
  }
  function behind(wall: Occluder,time=0){
    if (!pose || alpha <= 0) return;
    const { width, height } = pose.canvas;
    const dx = wall.left-left, dy = wall.top-top;
    if(dy>=height*size || dy+wall.height<=0)return;
    const shear=wall.sway?.shear(time)??0;
    const reach=Math.abs(shear)*wall.height;
    if(dx-reach>=width*size || dx+wall.width+reach<=0)return;
    const g = mask ??= document.createElement('canvas').getContext('2d')!;
    if (!covered) {
      if (g.canvas.width !== width) g.canvas.width = width;
      if (g.canvas.height !== height) g.canvas.height = height;
      g.clearRect(0,0,width,height);
      g.imageSmoothingEnabled = false;
      covered = true;
    }
    const source=wall.animatedSource?.(time)??wall.source;
    if(wall.sway){
      g.save();
      g.transform(1,0,shear,1,-shear*(dy+wall.sway.pivot)/size,0);
    }
    const glass = paneMask(source);
    if (glass) {
      g.save();
      g.translate(dx/size,dy/size);
      g.scale(wall.width/(size*source.width),wall.height/(size*source.height));
      g.fill(glass);
      g.restore();
    }
    g.drawImage(source,dx/size,dy/size,wall.width/size,wall.height/size);
    if(wall.sway)g.restore();
  }
  function paint(c: CanvasRenderingContext2D){
    if (!covered || !mask || !pose) return;
    const { width, height } = pose.canvas;
    mask.save();
    mask.globalCompositeOperation = 'source-in';
    mask.drawImage(pose.canvas,0,0);
    mask.globalCompositeOperation = 'source-atop';
    mask.fillStyle = '#6defff51';
    mask.fillRect(0,0,width,height);
    mask.restore();
    c.save();
    c.globalAlpha *= alpha*.9;
    c.imageSmoothingEnabled = c.getTransform().a < 1;
    c.drawImage(mask.canvas,left,top/groundPitch,width*size,height*size/groundPitch);
    c.restore();
  }
  return { reset, follow, behind, paint };
}
