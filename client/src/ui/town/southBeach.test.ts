import { track } from './streetTrack';
import { expect, it } from 'vitest';
import { directions, height, lots, network } from './harbor';
import { duneWalk, dunePalms, duneShades, parkBend, parkTurn, crossings, marketSites, pierAxis, pierEnd, sandGates, southSeats, southWalks, surfY } from './southBeachPlan';

it('keeps new beach routes on the grid, with stalls clear of entrances',()=>{
  for(const path of southWalks)for(const value of path)expect(value%4).toBe(0);
  for(const x of marketSites)for(const gate of sandGates)expect(Math.abs(x-gate)).toBeGreaterThan(92);
  for(const x of crossings)for(let y=740;y<=1184;y+=4)expect(network.walkable(x/4,y/4)).toBe(true);
  for(let x=4760;x<=5640;x+=4)expect(surfY(x)).toBeGreaterThan(1210);
  expect(pierEnd).toBeGreaterThan(surfY(pierAxis));
  expect(2*(pierEnd+16)).toBeLessThan(height);
});
it('connects the original beach, stadium and every new public seat',()=>{
  for(const [x,y] of [...southSeats,[pierAxis,740],[4464,804]]){
    const path=directions(x*2,y*2,pierAxis*2,pierEnd*2);
    expect(path.slice(-2)).toEqual([pierAxis*2,pierEnd*2]);
  }
  expect(directions(lots.beach[0],lots.beach[1],pierAxis*2,pierEnd*2).slice(-2)).toEqual([pierAxis*2,pierEnd*2]);
});

it('reserves the entire parkway sidewalk under the eastern dune bend',()=>{
  const road=track(`M${parkBend.east} 176${parkTurn}`);
  const crowns=dunePalms.map(({x,y,h})=>({x,y,r:Math.ceil(h*.72)}));
  const seats=duneShades.map(({x,y})=>({x,y:y-4,r:25}));
  const assets=[...crowns,...seats];
  for(const [i,p] of assets.entries()){
    const clearance=Math.min(...road.map(q=>Math.hypot(p.x-q.x,p.y-q.y)));
    expect(clearance-p.r).toBeGreaterThan(26);
    for(const q of assets.slice(i+1))
      expect(Math.hypot(p.x-q.x,p.y-q.y)).toBeGreaterThan(p.r+q.r);
  }
});

it('links the lookout crossing directly to the market outside the parkway',()=>{
  const road=track(`M${parkBend.east} 176${parkTurn}`);
  for(let i=0;i<duneWalk.length;i+=2){
    const x=duneWalk[i],y=duneWalk[i+1];
    expect(network.walkable(x/4,y/4),[x,y].join(',')).toBe(true);
    expect(Math.min(...road.map(p=>Math.hypot(p.x-x,p.y-y)))).toBeGreaterThan(25);
  }
  const route=directions(5912*2,192*2,5640*2,1016*2);
  expect(route.slice(-2)).toEqual([11280,2032]);
  expect(route.some((x,i)=>i%2===0 && x>5868*2 && route[i+1]>340*2)).toBe(true);
});
