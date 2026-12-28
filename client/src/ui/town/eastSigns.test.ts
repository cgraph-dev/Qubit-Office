import { expect, it } from 'vitest';
import { eastSignBounds, eastLots } from './eastLots';
import { groundPitch } from '../../art/town/projection';

it.each([['borough',2],['redstreet',2],['vice',1],['base',2],['airport',8]] as const)(
  'projects the %s sign panels inside the painted lot', (id,count)=>{
    const [x,y,w,h]=eastLots[id].lot;
    const signs=eastSignBounds(id);
    expect(signs).toHaveLength(count);
    for(const sign of signs){
      expect(sign.width).toBeGreaterThan(0);
      expect(sign.height).toBeGreaterThan(0);
      expect(sign.x).toBeGreaterThanOrEqual(2*x-w);
      expect(sign.x+sign.width).toBeLessThanOrEqual(2*x+w);
      expect(sign.y).toBeGreaterThanOrEqual(2*(y-h)*groundPitch);
      expect(sign.y+sign.height).toBeLessThanOrEqual(2*y*groundPitch);
    }
    if(id==='borough'||id==='redstreet'){
      expect(signs[0].x+signs[0].width).toBeLessThan(2*x);
      expect(signs[1].x).toBeGreaterThan(2*x);
    }
  });

it('separates the eastern side gardens from public routes',async()=>{
  const {eastYards,eastBacks}=await import('./eastLots');
  const {walking}=await import('./harbor');
  for(const {left,right,top,bottom} of [...eastYards,...eastBacks]){
    for(let i=Math.ceil(left/4);i<=right/4;i++)for(let j=Math.ceil(top/4);j<=bottom/4;j++)
      expect(walking.walkable(i,j),[i*4,j*4].join(',')).toBe(false);
  }
});

it('keeps layered crowns inside their planted boundaries and in depth order',async()=>{
  const {groveTrees}=await import('./gardenStreets');
  const {eastYards,eastBacks}=await import('./eastLots');
  for(const {left,top,right,bottom} of [...eastYards,...eastBacks]){
    if(right-left<8)continue;
    const trees=groveTrees(left,top,right,bottom);
    expect(trees.length).toBeGreaterThan(1);
    let last=top;
    for(const {x,y,k} of trees){
      expect(x-18*k).toBeGreaterThanOrEqual(left);
      expect(x+18*k).toBeLessThanOrEqual(right);
      expect(y-45*k).toBeGreaterThanOrEqual(top);
      expect(y+3*k).toBeLessThanOrEqual(bottom);
      expect(y).toBeGreaterThanOrEqual(last);
      last=y;
    }
  }
});
