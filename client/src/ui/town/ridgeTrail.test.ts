import { expect,it } from 'vitest';
import { traceBends,trailEnds } from './ridgeTrail';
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
