import {expect,it} from 'vitest';
import {directions,walking} from './harbor';
import {harborSeats,harborDecks,harborTrails,slipways,harborApproaches,fingerEnd,fingers} from './soundPlan';

it('connects both boardwalk ends to the lighthouse, yacht club, seats and four fingers',()=>{
  for(const [x,y] of [...harborSeats,[3104,1340],[4032,1476],...slipways.map(x=>[x,1368])]){
    for(const start of [3008,4144]){
      expect(directions(start*2,2160,x*2,y*2).slice(-2),[start,x,y].join(',')).toEqual([x*2,y*2]);
    }
  }
});

it('keeps walkers on deck at every approach and across the harbor',()=>{
  for(const [x,y,u,v] of harborDecks){
    for(let i=x;i<=u;i+=4)for(let j=y;j<=v;j+=4)expect(walking.walkable(i/4,j/4)).toBe(true);
  }
  for(const path of harborTrails)for(let i=0;i<path.length;i+=2){
    expect(walking.walkable(path[i]/4,path[i+1]/4)).toBe(true);
  }
});

it('reaches the yacht club directly from the gardens across the joined coast',()=>{
  const path=directions(2768*2,1256*2,3008*2,1224*2);
  expect(path.slice(-2)).toEqual([6016,2448]);
  for(let i=1;i<path.length;i+=2)expect(path[i]/2).toBeGreaterThanOrEqual(1224);
  for(let x=3008;x<=4144;x+=4)expect(walking.walkable(x/4,1144/4)).toBe(true);
});

it('keeps both walking columns clear of each pier rail and dirt off the deck',()=>{
  const [west,y,east]=harborDecks[0];
  for(const path of harborApproaches){
    const xs=path.filter((_,i)=>i%2===0);
    expect(Math.max(...xs)<=west || Math.min(...xs)>=east).toBe(true);
  }
  expect(fingers).toHaveLength(4);
  for(const [i,pier] of fingers.entries()){
    for(const x of [slipways[i],slipways[i]+4]){
      expect(Math.min(x-pier.left,pier.right-x)).toBeGreaterThanOrEqual(8);
      for(let v=y;v<=fingerEnd-8;v+=4)expect(walking.walkable(x/4,v/4)).toBe(true);
    }
  }
});
