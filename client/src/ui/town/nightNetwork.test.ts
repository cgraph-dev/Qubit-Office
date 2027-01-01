import { lakeAxis, lakeReturns } from './stadiumPlan';
import { garageCrossingY, receivingBay } from './dispatch';
import { venueClearances } from './entertainmentBlock';
import { platforms } from './publicSigns';
import { clubDecks, quaySeats, quayFurniture } from './marinaPlan';
import { zebras } from './yielding';
import { pierEntrances } from './landingLights';
import { it, expect } from 'vitest';
import { lightSites } from './nightNetwork';
import { roads, railLanes, vehicleLanes } from './geography';
import { track } from './streetTrack';
import { campusTables, footbridges, expanded, beachRescue, terminalParking, farmRoad, shuttleRoad } from './expansion';

it('keeps poles out of traffic and serves the campus and central streets',()=>{
  const sites=lightSites();
  const lanes=[...vehicleLanes.map(lane=>lane.path),shuttleRoad,farmRoad,terminalParking,...beachRescue.split(/ (?=M)/)].flatMap(track);
  expect(sites.some(s=>s.x>3000&&s.path)).toBe(true);
  expect(sites.some(s=>s.x<900&&!s.path)).toBe(true);
  for(const [i,s] of sites.entries()){
    expect(sites.slice(i+1).every(p=>Math.hypot(s.x-p.x,s.y-p.y)>=44)).toBe(true);
    for(const [x,y] of campusTables)expect(Math.abs(s.x-x)>=18 || s.y+2<y-12 || s.y-(s.path?11:17)>y+2).toBe(true);
    expect(lanes.every(p=>(p.x-s.x)**2+(p.y-s.y)**2>64)).toBe(true);
  }
});

it('reserves the pier mouths for their own navigation lamps',()=>{
  const poles=lightSites().filter(site=>site.path);
  for(const [x,y] of pierEntrances) {
    expect(poles.every(p=>Math.hypot(p.x-x,p.y-y)>=20)).toBe(true);
  }
});

it('keeps lamp heads and poles clear of every pedestrian crossing', () => {
  const sites = lightSites();
  for (const {x, y, reach, verticalRoad} of zebras) {
    const halfWidth = verticalRoad ? reach : 5;
    const halfHeight = verticalRoad ? 5 : reach;
    expect(sites.filter(p => Math.abs(p.x-x) <= halfWidth+3 &&
      p.y >= y-halfHeight && p.y-(p.path ? 11 : 17) <= y+halfHeight), x+','+y).toEqual([]);
  }
});

it('leaves campus thresholds and study planters clear at night',()=>{
  const poles=lightSites().filter(p=>p.path);
  for(const [x,y] of [expanded.school,expanded.court,expanded.football,expanded.pool,expanded.park,expanded.farm])
    expect(poles.filter(p=>Math.abs(p.x-x)<12 && p.y>=y && p.y-11<=y+12)).toEqual([]);
  for(const x of [3388,3440]) for(const y of [564,672])
    expect(poles.filter(p=>Math.abs(p.x-x)<17 && p.y>=y-16 && p.y-11<=y)).toEqual([]);
});

it('does not light the back path through the seaside hotel and observatory',()=>{
  const poles=lightSites().filter(p=>p.path && p.y>=656 && p.y<=704);
  for(const x of [3458,4050]){
    expect(poles.filter(p=>Math.abs(p.x-x)<68)).toEqual([]);
  }
});

it('reserves the marina rooflines and the two approaches beside each counter',()=>{
  const north=lightSites().filter(p=>p.path && p.y>=156 && p.y<=236);
  for(const {x,aisle} of clubDecks)
    expect(north.filter(p=>Math.abs(p.x-x)<=aisle+4)).toEqual([]);
});

it('keeps street lamp hotspots outside platform badges',()=>{
  for(const pole of lightSites()){
    const y=pole.y-(pole.path?9:15);
    for(const {sign} of platforms.flat()){
      const dx=Math.max(0,sign.x-pole.x,pole.x-sign.x-sign.width);
      const dy=Math.max(0,sign.y-y,y-sign.y-sign.height);
      expect(Math.hypot(dx,dy)).toBeGreaterThan(10);
    }
  }
});

it('lights the entertainment streets without projecting a lamp through the roofs or stop glass',()=>{
  const poles=lightSites().filter(p=>p.x>2000&&p.x<2300&&p.y>90&&p.y<620);
  expect(poles.length).toBeGreaterThan(6);
  for(const area of venueClearances()){
    expect(poles.filter(({x,y,path})=>x>=area.left&&x<=area.right&&
      y>=area.top && y-(path?9:15)<=area.bottom)).toEqual([]);
  }
});

it('keeps projected light heads clear of both railway alignments',()=>{
  const rails=railLanes.flatMap(lane=>track(lane.path));
  for(const {x,y,path} of lightSites()){
    const top=y-(path?11:17);
    expect(rails.every(p=>Math.abs(p.x-x)>13 || p.y<top-10 || p.y>y+16)).toBe(true);
  }
});

it('keeps projected lamp heads clear of the garage crossing',()=>{
  expect(lightSites().filter(({x,y,path})=>Math.abs(x-receivingBay.x)<19 &&
    y-(path?11:17)<garageCrossingY+12 && y>garageCrossingY-11)).toEqual([]);
});

it('keeps the complete lamp silhouette outside opaque recreation stages',()=>{
  const poles=lightSites();
  for(const name of ['football','court','pool','park']){
    const [x,y,w,h]=expanded[name];
    expect(poles.filter(p=>Math.abs(p.x-x)<w/2+3 && p.y+2>y-h &&
      p.y-(p.path?11:17)<y),name).toEqual([]);
  }
  const [x,y,w]=expanded.football;
  expect(poles.some(p=>p.path && Math.abs(p.x-x)<w/2 && p.y>y+11 && p.y<y+32)).toBe(true);
});

it('keeps installed street fixtures clear of projected wings, seats and bus shelters',async()=>{
  const {lots,benches}=await import('./harbor');
  const {projectedWings}=await import('./metropolitan');
  const {cycleSections}=await import('./cycleways');
  const bikes=cycleSections();
  const {shelters,stopBounds}=await import('./transit');
  const {groundPitch}=await import('../../art/town/projection');
  const wings=projectedWings(Object.fromEntries(Object.entries(lots).map(
    ([id,[x,y,w,h]])=>[id,[x/2,y/2,w/2,h/2] as [number,number,number,number]])));
  const sites=lightSites(lots,benches);
  expect(sites.some(s=>!s.path && s.x<900)).toBe(true);
  expect(sites.some(s=>s.path && s.x>3000)).toBe(true);
  for(const {x,y,path} of sites){
    const cap=y-(path?11:17);
    if(y>=310 && y<=344 && x>=2540 && x<=4016){
      expect(quaySeats.every(([u])=>Math.abs(u-x)>=40)).toBe(true);
      expect(quayFurniture.every(slot=>Math.abs(slot.x-x)>=16)).toBe(true);
    }
    expect(bikes.some(b=>x>=b.left-4 && x<=b.right+4 && cap<=b.y+3 && y+2>=b.y-3)).toBe(false);
    expect(wings.some(b=>x>=b.left && x<=b.right && y+2>=b.top && cap<=b.bottom)).toBe(false);
    expect(benches.some(([u,v])=>Math.abs(x*2-u)<24 && y*2+4>=v && cap*2<=v+4)).toBe(false);
    for(const [u,v] of shelters){
      const [left,top,w,h]=stopBounds(u,v);
      const dx=2*(x-u);
      if(dx+6<left || dx-6>left+w)continue;
      expect((y+2-v)*2*groundPitch<top || (cap-v)*2*groundPitch>top+h).toBe(true);
    }
  }
});

it('reserves the stadium footbridge for its built-in rail lights',async()=>{
  const {lakeAxis}=await import('./stadiumPlan');
  const sites=lightSites();
  expect(sites.some(s=>Math.abs(s.x-lakeAxis)<12 && s.y>=420 && s.y<=668)).toBe(false);
  expect(sites.some(s=>Math.abs(s.x-lakeAxis)===18 && s.y>=360 && s.y<=410)).toBe(true);
});

it('keeps the entire lamp clear of both lake road crossings',()=>{
  const sites=lightSites();
  for(const x of [4532,5868]){
    expect(sites.filter(p=>Math.abs(p.x-x)<20 && p.y>=180 && p.y-(p.path?11:17)<=204)).toEqual([]);
  }
});

it('lights each outer lake path from the verge opposite the garden hedge',()=>{
  const sites=lightSites();
  for(const [x,y,,end] of lakeReturns){
    const lamps=sites.filter(p=>Math.abs(p.x-x)<=20 && p.y>y+24 && p.y<end-24);
    expect(lamps.length).toBeGreaterThan(0);
    for(const p of lamps)expect((p.x-x)*Math.sign(x-lakeAxis)).toBeGreaterThan(14);
  }
});

it('lights the transfer gate without blocking the reserve trail',()=>{
  const sites=lightSites();
  expect(sites.some(s=>Math.abs(s.x-2092)<11 && s.y>=0 && s.y<=146)).toBe(false);
  expect(sites.some(s=>s.x===2176 && s.y===124)).toBe(true);
});

it('keeps street lamps on dry ground at both Firefly bridge abutments',async()=>{
  const {riverBridge:[west,mid,east]}=await import('./geography');
  expect(lightSites().filter(({x,y})=>x>=west && x<=east && Math.abs(y-mid)<=24)).toEqual([]);
});

it('reserves both sound bridges for their integrated lanterns',()=>{
  const sites=lightSites();
  expect(sites.filter(p=>p.x>=2350 && p.x<=2460 && p.y>=50 && p.y<=120)).toEqual([]);
  for(const [a,b,y] of footbridges){
    expect(sites.filter(p=>p.x>=a-10 && p.x<=b+10 &&
      p.y>=y-10 && p.y-(p.path?11:17)<=y+10)).toEqual([]);
  }
});

it('keeps lamp bases off both timber boardwalks',()=>{
  const sites=lightSites();
  for(const [x,start] of [[3008,984],[4144,712]]){
    const along=sites.filter(s=>s.y>=start && s.y<=1072);
    expect(along.filter(s=>Math.abs(s.x-x)<13)).toEqual([]);
    expect(along.some(s=>Math.abs(s.x-x)<=16),String(x)).toBe(true);
  }
});

it('leaves the south pier and tram platform clear of projecting lamps',()=>{
  expect(lightSites().filter(({x,y})=>x>=2998 && x<=4154 && y>=1070 && y<=1105)).toEqual([]);
});

it('keeps projected lamp heads off the cove umbrellas and loungers',async()=>{
  const {coveSeats}=await import('./resortLayout');
  const sites=lightSites();
  for(const [x,y] of coveSeats){
    expect(sites.filter(p=>Math.abs(p.x-x)<21 && p.y>=y-29 &&
      p.y-(p.path?11:17)<=y+16)).toEqual([]);
  }
});

it('keeps the full lamp head and stem away from the seawall rescue rings',()=>{
  const poles=lightSites().filter(p=>p.path && Math.abs(p.x-730)<4 && p.y>700 && p.y<810);
  expect(poles.length).toBeGreaterThan(0);
  for(const p of poles)for(const ring of [740,804]){
    expect(p.y<ring-4 || p.y-11>ring+4).toBe(true);
  }
});

it('reserves the approach turns and signals at both lifting bridges',async()=>{
  const {tideBridges}=await import('./reservePlan');
  for(const [left,y,right] of tideBridges){
    expect(lightSites().filter(p=>p.x>=left-12 && p.x<=right+36 &&
      p.y>=y-10 && p.y-(p.path?11:17)<=y+10)).toEqual([]);
  }
});

it('lights both lake banks without poles on cottage fences or bench approaches',async()=>{
  const {lakeGardens}=await import('./stadiumPlan');
  const sites=lightSites();
  for(const {gate,side,turn,lights} of lakeGardens){
    const block=sites.filter(({x,y})=>(x-gate)*side>=-28 && (x-turn)*side<=28 &&
      y>=372 && y<=698);
    expect(block.map(p=>[p.x,p.y])).toEqual(lights);
    for(const {x} of block)expect(Math.min(Math.abs(x-gate),Math.abs(x-turn))).toBeGreaterThan(18);
  }
});

it('keeps projected lamp heads and shafts clear of the lake shelterbelts',async()=>{
  const {lakeVerges}=await import('./lakeVerge');
  const lamps=lightSites();
  for(const {edge,trees} of lakeVerges){
    const areas=[...edge.map(p=>({...p,r:8})),...trees.map(p=>({x:p.x,y:p.y-21*p.k,r:p.k*30}))];
    for(const {x,y,path} of lamps){
      const top=y-(path?11:17);
      expect(areas.some(p=>Math.hypot(p.x-x,p.y-Math.max(top,Math.min(p.y,y+2)))<=p.r+4)).toBe(false);
    }
  }
});

it('uses recessed lights along the fair walk instead of poles in the sightline',async()=>{
  const {midway}=await import('../../art/town/rides');
  for(const {x,y,path} of lightSites()){
    if(x<midway.west || x>midway.east)continue;
    expect(y<midway.walk-4 || y-(path?11:17)>midway.walk+5).toBe(true);
  }
});

it('anchors rain to the route samples and deduplicates opposing lanes',()=>{
  const drops:{x:number;y:number}[]=[];
  lightSites({},[],drops);
  expect(drops.length).toBeGreaterThan(100);
  const routes=new Set([...vehicleLanes.map(lane=>lane.path),shuttleRoad,
    ...roads.flatMap(line=>line.split(/(?=M)/).filter(Boolean))]
    .flatMap(segment=>track(segment.trim())).map(p=>p.x+','+p.y));
  for(const [i,p] of drops.entries()){
    expect(routes.has(p.x+','+p.y)).toBe(true);
    expect(drops.slice(i+1).every(q=>(q.x-p.x)**2+(q.y-p.y)**2>=24**2)).toBe(true);
  }
});
