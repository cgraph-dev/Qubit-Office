import { expect, it } from 'vitest';
import { cityScale, elevationTarget, metres } from '../../art/town/cityScale';
import { groundPitch } from '../../art/town/projection';
import { streetJoin } from "./blockDepth";
import { marketRoof, displayFront, storefronts, workshops, shutterLift, tugPosition, yardCart, apronShuttle, terminalLips, terminalWings, terminalPlaza, terminalHands, terminalEntry, eastThreshold, eastLots, serviceBay, easternPorch } from './eastLots';
import { docks, pierCenters } from './marinaPlan';
import { pierEntrances } from './landingLights';

it('keeps HQ above the hotel in the skyline and the airport door at pedestrian scale', () => {
  expect(elevationTarget('tower')).toBeGreaterThan(2 * elevationTarget('hotel')!);
  const {lot: [,,w,h], art: [width,height], door: [x,,half,rise]} = eastLots.airport;
  expect(x).toBe(width / 2);
  const doorHeight = rise * h / height * groundPitch * cityScale.plan;
  expect(doorHeight).toBeGreaterThan(cityScale.standingHeight);
  expect(doorHeight).toBeCloseTo(cityScale.doorHeight);
  expect(2 * half * w / width * cityScale.plan).toBeCloseTo(cityScale.doorWidth);
});

it('keeps the airport berths clear of the headwall, walking path and adjacent hulls', () => {
  expect(new Set(pierCenters).size).toBe(pierCenters.length);
  for (const {piers,end} of docks) {
    for (const [i,x] of piers.entries()) {
      expect(pierEntrances.filter(([u,v]) => u === x && v === 181)).toHaveLength(1);
      // The hull is 22 units forward of its anchor with one unit of heave.
      expect(end - 16 - 23).toBeGreaterThan(188);
      expect(end + 8).toBeLessThan(302);
      if (i) expect(x - piers[i-1] - 2 * (19 + 10)).toBeGreaterThan(30);
    }
  }
});

it('keeps the airport canopy and sidelights outside the moving door', () => {
  const [x,y,half,rise] = eastLots.airport.door;
  const { canopy, jambs, sidelight } = terminalEntry();
  expect(canopy + 3).toBeLessThan(y - rise);
  expect(sidelight).toBeGreaterThan(0);
  expect(jambs[0] + sidelight).toBeLessThan(x - half);
  expect(jambs[1]).toBeGreaterThan(x + half);
  expect(jambs[1] + sidelight).toBeLessThan(284);
});

it('keeps the shuttle between the western taxiway and tower throughout a cycle', () => {
  for (let i=0; i<=360; i++) {
    const x=apronShuttle(i*Math.PI/180/.55);
    expect(x-12).toBeGreaterThan(54);
    expect(x+12).toBeLessThan(119);
  }
});

it('projects all eastern entrances at HQ scale',()=>{
  for(const id of Object.keys(eastLots)){
    const {lot:[,,w,h],art:[width,height],door:[,,half,rise]}=eastLots[id];
    expect(2*half*w/width*cityScale.plan).toBeCloseTo(id==='trailers'?cityScale.homeOpening:cityScale.doorWidth);
    expect(rise*h/height*cityScale.plan*groundPitch).toBeCloseTo(cityScale.doorHeight);
  }
});

it('projects maintenance bays at the same vehicle scale across both art grids',()=>{
  for(const id of ['base','airport'] as const){
    const {width,height}=serviceBay(id);
    const {lot:[,,w,h],art:[aw,ah]}=eastLots[id];
    expect(width*w*cityScale.plan/aw).toBeCloseTo(metres(3.6));
    expect(height*h*cityScale.plan*groundPitch/ah).toBeCloseTo(metres(3.1));
    expect(width*34/28).toBeLessThan(id==='airport'?18:38);
  }
});

it('keeps eastern surrounds clear of the moving doors',()=>{
  for(const id of ['vice','island','borough','redstreet'] as const){
    const {x,left,right,lintel}=easternPorch(id);
    expect(left+2).toBeCloseTo(x-eastLots[id].door[2]);
    expect(right-2).toBeCloseTo(x+eastLots[id].door[2]);
    expect(lintel).toBeGreaterThan((id==='vice'?58:id==='island'?41:115)+4);
  }
});

it('raises each shutter completely and returns it smoothly to the sill',()=>{
  for(const bay of [...workshops.airport,...workshops.base]){
    const samples=Array.from({length:1921},(_,i)=>shutterLift(bay,i/60));
    expect(Math.max(...samples)).toBe(1);
    expect(Math.min(...samples)).toBe(0);
    expect(samples.some((v,i)=>i>0 && v>samples[i-1])).toBe(true);
    expect(samples.some((v,i)=>i>0 && v<samples[i-1])).toBe(true);
    expect(samples.every((v,i)=>!i || Math.abs(v-samples[i-1])<.06)).toBe(true);
  }
});

it('holds the loading bays open when the cart or a trailer is aligned',()=>{
  const [front,rear,freight]=workshops.airport;
  const [drill,patrol]=workshops.base;
  for(let i=0;i<960;i++){
    const t=i/60;
    if(Math.abs(tugPosition(t)-14.5-28.5)<5) expect(shutterLift(front,t)).toBe(1);
    if(Math.abs(tugPosition(t)-27.5-75.5)<5) expect(shutterLift(rear,t)).toBe(1);
    if(Math.abs(yardCart(t)-118)<1) expect(shutterLift(patrol,t)).toBe(1);
  }
  expect(shutterLift(drill,6)).toBe(1);
  expect(shutterLift(freight,9)).toBe(1);
});

it('aligns all six promenade doors with the HQ scale, gate grid and clear lanterns', async()=>{
  const {shopEntry,shops}=await import('./resortLayout');
  const {expanded,beachGates}=await import('./expansion');
  const {sill,height,half,lamp}=shopEntry;
  expect(2*half*cityScale.plan).toBeCloseTo(cityScale.doorWidth);
  expect(height*cityScale.plan*groundPitch).toBeCloseTo(cityScale.doorHeight);
  expect(sill-height).toBeGreaterThan(56);
  expect(lamp-3).toBeGreaterThan(half);
  expect(lamp+3).toBeLessThan(20);
  const [x,y,w,h]=expanded.beach;
  expect(beachGates).toHaveLength(6);
  for(const [i,gate] of beachGates.entries()){
    expect(gate.x+gate.dx/cityScale.plan).toBe(x-w/2+shops[i]);
    expect(gate.y).toBe(y-h+sill+2);
  }
});

it('reserves a continuous airport curb walk and a clear route to the recessed doors', () => {
  const {centre,sill,edge,clearHalf,bays}=terminalPlaza();
  const {lot:[,,w,h],art:[width,height]}=eastLots.airport;
  const [dx,dy]=eastThreshold('airport');
  expect(dx).toBe(0);
  expect(dy).toBeCloseTo((sill-edge)*h*cityScale.plan/height);
  expect(-dy).toBeGreaterThan(2*cityScale.standingHeight);
  expect((edge-126)*h*cityScale.plan/height).toBeGreaterThanOrEqual(24);
  expect(clearHalf*2*w*cityScale.plan/width).toBeGreaterThan(cityScale.doorWidth);
  for(const {seat,lantern,flowers} of bays){
    for(const [x,r] of [[seat,8],[lantern,2],[flowers,4]]){
      expect(Math.abs(x-centre)-r).toBeGreaterThan(clearHalf);
      expect(Math.abs(x-centre)+r).toBeLessThan(46);
    }
  }
});

it('anchors winter trim to the airport halls and leaves the clock vault clear',()=>{
  const strips=terminalLips.slice().sort(([a],[b])=>a-b);
  expect(strips.length).toBe(workshops.airport.length+terminalWings.length+3);
  for(const [i,[x,y,w]] of strips.entries()){
    expect(x).toBeGreaterThanOrEqual(i ? strips[i-1][0]+strips[i-1][2] : 0);
    expect(x+w).toBeLessThanOrEqual(eastLots.airport.art[0]);
    expect(y).toBeGreaterThan(49);
    expect(x+w<=244 || x>=300).toBe(true);
  }
  for(const {x,width,sill} of workshops.airport)
    expect(strips).toContainEqual([x,sill-36,width]);
});

it('keeps airport reveals clear of the rolling shutters and cab landings',async()=>{
  const {hangarBays,controlCab,liftWindows,terminalDisplays}=await import('./eastLots');
  const half=serviceBay('airport').width*17/28;
  for(const bay of workshops.airport){
    const mid=bay.x+bay.width/2;
    const {workshops:[left,right],operations}=hangarBays(bay);
    expect(left.x+left.width+.48).toBeLessThan(mid-half);
    expect(right.x-.48).toBeGreaterThan(mid+half);
    expect(left.width).toBeCloseTo(right.width);
    expect(operations[0].x).toBeGreaterThan(bay.x+5);
  }
  for(const [head,sill] of liftWindows)for(const y of [92,108]){
    expect(sill+.48<y-3||head-.48>y+2).toBe(true);
  }
  for(const row of [controlCab,terminalDisplays]){
    for(const [i,pane] of row.entries()){
      if(i)expect(pane.x-row[i-1].x-row[i-1].width).toBeGreaterThan(.96);
      expect(pane.x+row[row.length-1-i].x+pane.width).toBeCloseTo(row===controlCab?290:544);
    }
  }
});

it('keeps eastern shop reveals inside the canopy, posts and sill',()=>{
  for(const left of storefronts) for(const neon of [true,false]){
    const {panes,posts,top,height}=displayFront(left,neon);
    expect(top-.6).toBeGreaterThan(neon?128:129.5);
    expect(top+height+.6).toBeLessThan(140);
    expect(panes[0].x-.6).toBeGreaterThan(left+(neon?3:2));
    expect(panes[2].x+panes[2].width+.6).toBeLessThan(left+(neon?36:37));
    posts.forEach((post,i)=>{
      expect(panes[i].x+panes[i].width+.6).toBeLessThan(post-.6);
      expect(panes[i+1].x-.6).toBeGreaterThan(post+.6);
    });
  }
});

it('fits both condenser casings on the market roof clear of the sign and gallery',()=>{
  const {centers,fanWidth,fanRun,fanHeight,eave,run,gallery}=marketRoof;
  expect(fanRun).toBeLessThanOrEqual(run);
  for(const [i,x] of centers.entries()){
    const left=x-fanWidth/2;
    const edge=left+fanWidth;
    const cap=streetJoin(left,edge,edge+fanRun,eave-fanHeight,eave);
    expect(eave-fanHeight-cap.lift).toBeGreaterThan(0);
    expect(left).toBeGreaterThan(gallery[i][0]);
    expect(edge+fanRun).toBeLessThan(gallery[i][1]);
    expect(eave+.4).toBeLessThan(14-.4);
  }
});

it('tracks the supplied civil hour, including fractional hour hand travel', () => {
  expect(terminalHands(12)).toEqual({short:0,long:0});
  expect(terminalHands(22.25)).toEqual(terminalHands(10.25));
  expect(terminalHands(10.25).long).toBeCloseTo(Math.PI/2);
  expect(terminalHands(10.25).short).toBeCloseTo(10.25*Math.PI/6);
});
