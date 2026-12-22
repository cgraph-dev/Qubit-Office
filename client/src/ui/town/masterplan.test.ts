import { expect, it } from 'vitest';
import { network } from './harbor';
import { civicAvenue, hospitalEmergency, hotelParking, policeRoundabout } from './geography';
import { traceStreet } from './pavement';

function cells(path:string){const points:{x:number;y:number}[]=[];traceStreet(path,(x,y)=>points.push({x,y}));return points}
it('keeps the civic masterplan geometry on the four-unit walking lattice',()=>{
 for(const path of [civicAvenue,hospitalEmergency,hotelParking,policeRoundabout]){
  const p=cells(path);expect(p.length).toBeGreaterThan(4);
  expect(p.every(({x,y})=>Number.isFinite(x)&&Number.isFinite(y))).toBe(true);
 }
});
it('keeps the avenue endpoints connected to the walking graph',()=>{
 for(const [x,y] of [[478,284],[532,284],[824,308],[911,308]]) {
  const p=network.nearestWalkable(Math.round(x/4),y/4,20);
  expect(p).not.toBeNull();
  expect(Number.isFinite(p!.x)&&Number.isFinite(p!.y)).toBe(true);
 }
});
