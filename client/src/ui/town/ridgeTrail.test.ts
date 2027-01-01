import { expect,it } from 'vitest';
import { stoneMouths,traceBends,trailEnds } from './ridgeTrail';
import { summitTrails } from './summitPlan';
import { alpineTrails,deltaTrails } from './reservePlan';

it('rounds switchbacks without displacing the walking line by more than a grid cell',()=>{
  let acute=0;
  for(const path of [...summitTrails,...alpineTrails,...deltaTrails]){
    let x=path[0],y=path[1];
    traceBends(path,(u,v)=>{x=u;y=v},(a,b,u,v)=>{
      if((a-x)*(u-a)+(b-y)*(v-b)<0)acute++;
      expect(Math.hypot(x+u-2*a,y+v-2*b)/4).toBeLessThanOrEqual(4.00001);
      x=u;y=v;
    });
    expect([x,y]).toEqual(path.slice(-2));
  }
  expect(acute).toBeGreaterThan(0);
});

it('preserves short gate thresholds and exact reversals',()=>{
  const points:number[][]=[];
  traceBends([0,0,4,0,4,0,0,0],(...p)=>points.push(p),()=>{throw Error('rounded reversal')});
  expect(points).toEqual([[4,0],[4,0],[0,0]]);
});

it('keeps the high saddle junction centred on the arriving branch',()=>{
  const through=[1800,-756,1960,-640,1712,-608];
  const branch=[1960,-640,2112,-720];
  const points:number[][]=[];
  traceBends(through,(...p)=>points.push(p),()=>{throw Error('missed branch')},trailEnds([through,branch]));
  expect(points[0]).toEqual(branch.slice(0,2));
});

it('carries paving through both legs of a bend and a mid-block junction',()=>{
  const mouths=stoneMouths([[0,0,100,0]],[[20,-30,20,0,50,40],[100,0,120,0],[120,0,120,50]]);
  expect(mouths).toHaveLength(3);
  expect(mouths[0]).toEqual([20,0,20,-11]);
  expect(mouths[1][2]).toBeCloseTo(26.6);
  expect(mouths[1][3]).toBeCloseTo(8.8);
  expect(mouths[2]).toEqual([100,0,111,0]);
});

it('pins bends shared by two through routes without flattening unrelated bends',()=>{
  const ends=trailEnds([[0,0,50,0,50,50,100,50],[12,24,50,0,80,-50]]);
  expect(ends.has('50,0')).toBe(true);
  expect(ends.has('50,50')).toBe(false);
});
