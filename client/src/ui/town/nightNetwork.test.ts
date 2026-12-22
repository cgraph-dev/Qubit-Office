import { pierEntrances } from './landingLights';
import { it, expect } from 'vitest';
import { lightSites } from './nightNetwork';
import { vehicleLanes } from './geography';
import { track } from './streetTrack';
import { shuttleRoad } from './expansion';

it('keeps poles out of traffic and serves the campus and central streets',()=>{
  const sites=lightSites();
  const lanes=[...vehicleLanes.map(lane=>lane.path),shuttleRoad].flatMap(track);
  expect(sites.some(s=>s.x>3000&&s.path)).toBe(true);
  expect(sites.some(s=>s.x<900&&!s.path)).toBe(true);
  for(const [i,s] of sites.entries()){
    expect(sites.slice(i+1).every(p=>Math.hypot(s.x-p.x,s.y-p.y)>=44)).toBe(true);
    expect(lanes.every(p=>(p.x-s.x)**2+(p.y-s.y)**2>64)).toBe(true);
  }
});

it('reserves the pier mouths for their own navigation lamps',()=>{
  const poles=lightSites().filter(site=>site.path);
  for(const [x,y] of pierEntrances) {
    expect(poles.every(p=>Math.hypot(p.x-x,p.y-y)>=20)).toBe(true);
  }
});
