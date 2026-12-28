import { expect, it } from 'vitest';
import { directions, height, lots, network } from './harbor';
import { crossings, marketSites, pierAxis, pierEnd, sandGates, southSeats, southWalks, surfY } from './southBeachPlan';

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
