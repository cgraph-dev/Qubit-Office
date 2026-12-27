import {expect,it} from 'vitest';
import {planMetres} from '../../art/town/cityScale';
import {arena,onOval} from './nationalStadium';
import {directions,lots} from './harbor';

it('retains the school sports lots and provides a separate full-size pitch',()=>{
  expect(lots.football).toEqual([7528,1336,392,240]);
  expect(lots.court).toEqual([7112,1344,320,256]);
  expect(arena.length).toBe(planMetres(105));
  expect(arena.width).toBe(planMetres(68));
  expect(Math.hypot((arena.length-arena.straight)/2,arena.width/2)).toBeLessThan(arena.radius);
  expect((2*arena.straight+2*Math.PI*(arena.radius+planMetres(.3)))/planMetres(1)).toBeCloseTo(400,1);
});
it('keeps runners on their own lanes across bends and the lap join',()=>{
  for(let i=0;i<8;i++){
    const r=arena.radius+(i+.5)*arena.lane;
    const lap=2*(arena.straight+Math.PI*r);
    for(let d=0;d<lap;d+=3){
      const a=onOval(d,r),b=onOval(d+3,r);
      expect(Math.hypot(a.x-b.x,a.y-b.y)).toBeCloseTo(3,3);
    }
  }
});
it('routes from the terminal to the stadium entrance and the new jetty',()=>{
  for(const [x,y] of [[5520,740],[4384,1076],[6452,192]]){
    const path=directions(lots.airport[0],lots.airport[1],x*2,y*2);
    expect(path.slice(-2)).toEqual([x*2,y*2]);
  }
});
