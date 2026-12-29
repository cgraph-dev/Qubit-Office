import {expect,it} from 'vitest';
import {bankPlantings} from './lakeVerge';
import {lakeGate,lakeSpine,lakeCrossings,lakeAxis} from './stadiumPlan';

it('keeps shadows and crowns off all five walks and out of adjacent planting slots',()=>{
  const trees=bankPlantings(()=>true);
  expect(trees).toHaveLength(20);
  trees.forEach(({x,y,k},i)=>{
    expect(y-49*k).toBeGreaterThan(lakeGate+20);
    expect(y+3*k).toBeLessThan(lakeSpine[3]-20);
    for(const gate of [...lakeCrossings,lakeAxis])expect(Math.abs(x-gate)-18*k).toBeGreaterThan(26);
    for(const other of trees.slice(i+1)){
      if(Math.abs(y-other.y)<60)expect(Math.abs(x-other.x)).toBeGreaterThan(18*(k+other.k));
    }
  });
});

it('steps down to one shrub per narrow opening and leaves blocked shore empty',()=>{
  const shrubs=bankPlantings((x,_y,width)=>x>lakeAxis && width<10);
  expect(shrubs).toHaveLength(10);
  expect(shrubs.every(p=>p.variant===3)).toBe(true);
  expect(bankPlantings(()=>false)).toEqual([]);
});
