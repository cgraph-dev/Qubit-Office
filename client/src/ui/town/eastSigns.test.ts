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
