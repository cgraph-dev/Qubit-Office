import {expect,it} from 'vitest';
import {directions,walking} from './harbor';
import {harborSeats,harborDecks,harborTrails,slipways} from './soundPlan';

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
