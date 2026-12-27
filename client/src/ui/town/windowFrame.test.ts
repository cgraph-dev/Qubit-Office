import {expect, it} from 'vitest';
import {frameGrid,frameProfile,windowFrame} from './windowFrame';

it.each(['tower','tech','exchange','homes','suburb','hospital','police','station'])(
  'keeps the %s frame and clear opening inside each surveyed bay',id=>{
    for(const [w,h] of [[4,7],[8,24],[32,19],[90,30]]){
      const draws:number[][]=[];
      const c={fillRect:(...r:number[])=>draws.push(r),clearRect(){} } as unknown as CanvasRenderingContext2D;
      const pane=windowFrame(c,id,10,20,w,h);
      expect(pane.x).toBeGreaterThan(10);
      expect(pane.y).toBeGreaterThan(20);
      expect(pane.x+pane.w).toBeLessThan(10+w);
      expect(pane.y+pane.h).toBeLessThan(20+h);
      expect(pane.w*pane.h).toBeGreaterThan(w*h*.5);
      for(const [x,y,a,b] of draws){
        expect(x).toBeGreaterThanOrEqual(10);
        expect(y).toBeGreaterThanOrEqual(20);
        expect(x+a).toBeLessThanOrEqual(10+w+.0001);
        expect(y+b).toBeLessThanOrEqual(20+h+.0001);
      }
    }
  });

it('keeps rails aligned under uniform sprite scaling and omits splits in narrow lights',()=>{
  for(const id of ['tower','homes','police']){
    const profile=frameProfile(id);
    const small=frameGrid(profile,6,16),large=frameGrid(profile,24,64);
    expect(small.columns).toBe(1);
    expect(small.rail).toBe(large.rail);
    expect(large.edge).toBeCloseTo(small.edge*4);
    expect(frameGrid(profile,36,12).columns).toBe(3);
  }
});
