import atlas from '../../assets/wet.json';

export type Effect = keyof typeof atlas.clips;
let sheet: HTMLImageElement | undefined;

export function wetFrame(effect:Effect, seconds:number) {
  const {start,count,ms,loop}=atlas.clips[effect];
  const elapsed=seconds*1000;
  if(!Number.isFinite(elapsed)||elapsed<0||(!loop&&elapsed>=ms))return -1;
  return start+Math.floor((elapsed%ms)*count/ms);
}

// Share the scene clock and opacity. A missing sheet never blocks first paint.
export function wet(c:CanvasRenderingContext2D,effect:Effect,x:number,y:number,
  seconds:number,scale=1,opacity=1){
  const frame=wetFrame(effect,seconds);
  if(frame<0||opacity<=0||typeof Image==='undefined')return false;
  if(!sheet){
    sheet=new Image();
    sheet.decoding='async';
    sheet.src=new URL('../../assets/wet.png',import.meta.url).href;
  }
  if(!sheet.complete||!sheet.naturalWidth)return false;
  const {size,cols,clips}=atlas;
  const span=size*scale;
  c.save();
  c.globalAlpha*=opacity;
  c.imageSmoothingEnabled=false;
  c.drawImage(sheet,frame%cols*size,Math.floor(frame/cols)*size,size,size,
    x-span/2,y-clips[effect].y*scale,span,span);
  c.restore();
  return true;
}

// One complete cue per action, regardless of the authored frame count.
export function reactionFx(c:CanvasRenderingContext2D,effect:Effect,x:number,y:number,
  age:number,duration:number,scale:number){
  if(age<0||age>=duration)return;
  const phase=age/duration;
  wet(c,effect,x,y,phase*atlas.clips[effect].ms/1000,scale,Math.min(.9,(1-phase)*5));
}
