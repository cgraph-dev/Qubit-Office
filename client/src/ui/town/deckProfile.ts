import { cityScale } from '../../art/town/cityScale';
import { groundPitch } from '../../art/town/projection';

// Side-on walkers need one upright sprite plus space for the foot shadow.
// The pathfinder still sees the same four-unit lanes on either side.
export const laneRise=Math.ceil((cityScale.standingHeight+4)/(2*groundPitch));
export const deckRadius=(vertical:boolean)=>vertical?10:Math.ceil(laneRise/cityScale.plan)+6;

// Both the painted threshold and projected foot lanes narrow beyond the
// end post. Keep the final course inside the adjoining gravel shoulder.
export const apronLength=8;
export const landingRun=(vertical:boolean)=>vertical?6:apronLength;

// Horizontal spans carry two projected foot lanes. The rails and post
// caps extend beyond the boards, while the landings extend along the axis.
export function deckBounds([x,y,u,v]:readonly number[],margin=0){
  const vertical=x===u,side=deckRadius(vertical)+2+margin,end=landingRun(vertical)+margin;
  const dx=vertical?side:end,dy=vertical?end:side;
  return [Math.min(x,u)-dx,Math.min(y,v)-dy,Math.abs(u-x)+2*dx,Math.abs(v-y)+2*dy] as const;
}

export function deckMask(spans:readonly (readonly number[])[]){
  const mask=new Path2D();
  for(const span of spans)mask.rect(...deckBounds(span));
  return mask;
}

export function landingSpread(outside:number){
  return Math.max(0,Math.min(1,1-outside/apronLength));
}

export function deckLandings(c:CanvasRenderingContext2D,length:number,vertical:boolean,creek=false){
  const w=deckRadius(vertical);
  for(const end of [0,length]){
    c.save();
    c.translate(end,0);
    if(!end)c.scale(-1,1);
    const run=landingRun(vertical);
    const stone=creek && vertical && !end;
    for(let i=0;i<run;i+=2){
      const half=vertical?w-i/2:8+(w-8)*landingSpread(i);
      c.fillStyle='#594237';
      c.fillRect(i,-half,2,2*half);
      c.fillStyle=stone?'#dec49a':creek?'#c48c5c':'#bb9166';
      c.fillRect(i,-half+.6,1.7,2*half-1.2);
      c.fillStyle='#ffe0a2';
      c.fillRect(i,-half+.6,.5,2*half-1.2);
      if(!vertical)for(const edge of [-1,1]){
        c.fillStyle='#744630';
        c.fillRect(i+.5,edge*(half-2)-.4,.85,.8);
      }
    }
    c.restore();
  }
}
