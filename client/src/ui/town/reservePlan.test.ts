import {it,expect} from 'vitest';
import {directions,walking} from './harbor';
import {alpineTrails,deltaTrails,deltaSeats,deltaDecks} from './reservePlan';

it('connects each island lookout and the alpine circuit to existing sidewalks',()=>{
  for(const [x,y] of [...deltaSeats,[1880,-376],[2152,-196],[1776,-120]]){
    const end=[x*2,y*2];
    expect(directions(4960,2080,x*2,y*2).slice(-2),end.join(',')).toEqual(end);
  }
});
it('keeps the path anchors and bridge decks on the walk mesh',()=>{
  for(const route of [...deltaTrails,...alpineTrails]){
    for(let i=0;i<route.length;i+=2)expect(walking.walkable(route[i]/4,route[i+1]/4),route.slice(i,i+2).join(',')).toBe(true);
  }
  for(const [x,y,u,v] of deltaDecks){
    for(let a=x;a<=u;a+=4)for(let b=y;b<=v;b+=4)expect(walking.walkable(a/4,b/4)).toBe(true);
  }
});
