import {expect,it} from 'vitest';
import {marinaBenches,harborBays} from './soundPlan';
import {marinaDeparture} from './marinaDeparture';

for(const [i,bench] of marinaBenches.entries()){
  it('lets the near seat clear the marina exit '+i,()=>{
    const [x,y,u,v]=harborBays[i];
    const exit=marinaDeparture();
    const pair=[-1,1].map(side=>({x:x*2,y:y*2,seated:true,pause:1,reservation:{bench,side}}));
    expect(exit.prepare(pair,0).size).toBe(0);
    const held=exit.prepare(pair,1);
    expect(held.size).toBe(1);
    const first=pair.find(p=>!held.has(p))!;
    const last=pair.find(p=>held.has(p))!;
    if(x!==u)expect(first.reservation.side).toBe(Math.sign(u-x));
    first.seated=false;
    const clearance=2*Math.hypot(u-x,v-y)+24;
    for(let d=0;d<=clearance;d++){
      first.x=x*2+Math.sign(u-x)*d;
      first.y=y*2+Math.sign(v-y)*d;
      expect(exit.prepare(pair,1+d/39).has(last)).toBe(d<clearance);
      expect(Math.hypot(first.x+exit.offset(first)-last.x-exit.offset(last),first.y-last.y)).toBeGreaterThan(18);
    }
    expect(exit.offset(first)).toBe(0);
  });
}
it('releases the second walker on a recall or stalled departure',()=>{
  const bench=marinaBenches[0];
  const pair=[-1,1].map(side=>({x:bench[0],y:bench[1],seated:true,pause:1,reservation:{bench,side}}));
  const exit=marinaDeparture();
  expect(exit.prepare(pair,1).size).toBe(1);
  expect(exit.prepare([pair[0]],1.1).size).toBe(0);
  expect(exit.prepare(pair,2).size).toBe(1);
  expect(exit.prepare(pair,6).size).toBe(0);
});
