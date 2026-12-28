import { theatreSeats } from './publicSquares';
import { districtJoin } from './districtRoofs';
import { setback } from "../../art/town/forecourt";
import { expect, it } from "vitest";
import { CHAR_AX, CHAR_AY, CHAR_W, CHAR_H } from "../../art/character/render";
import {
  cityScale,
  commercialSites,
  elevationTarget,
  entranceScale,
  facadeSignY,
} from "../../art/town/cityScale";
import { planBlocks } from "../../art/town/blocks";
import { facadeHeight } from "../../art/town/projection";
import { grid } from "../../art/town/worldStyle";
import type { Lot } from "../../world/town/catalog";
import { PathFinder } from "../../world/path/astar";
import { directions, walking, lots, network } from "./harbor";

const doors: Record<string, Lot> = Object.fromEntries(
  Object.entries(lots).map(([id, [x, y, w, h]]) => [
    id,
    [x / 2, y / 2, w / 2, h / 2],
  ]),
);
const blocks = planBlocks(doors);
const finder = new PathFinder(network);
function gate(id: string): [number, number] {
  const [x, y] = doors[id];
  return [x / grid.walkStep, y / grid.walkStep];
}
it("preserves Office feet and the native world tile", () => {
  expect([
    CHAR_W,
    CHAR_H,
    CHAR_AX,
    CHAR_AY,
    grid.tile * cityScale.plan,
  ]).toEqual([24, 34, 12, 31, 16]);
});
for (const id of commercialSites) {
  it(id + " has a clear opening and two-way gate route to HQ", () => {
    const { span, approach } = blocks.find((b) => b.id === id)!;
    const h = facadeHeight(id, doors);
    const { sx, sy } = entranceScale(span, h, id);
    expect(sx * span * 0.4).toBeCloseTo(
      cityScale.doorWidth,
    );
    expect(sy * h * 0.32).toBeCloseTo(38);
    expect(facadeSignY(span, h, 61, id) + 16).toBeLessThanOrEqual(97 - 17 * sy);
    expect(approach.right - approach.left).toBeGreaterThanOrEqual(
      2 * grid.tile,
    );
    for (const [from, to] of [
      ["tower", id],
      [id, "tower"],
    ]) {
      const path: number[] = [];
      expect(finder.find(...gate(from), ...gate(to), path)).toBe(true);
      expect(path.slice(-2)).toEqual(gate(to));
      for (let i = 0; i < path.length; i += 2)
        expect(network.walkable(path[i], path[i + 1])).toBe(true);
    }
  });
}

it("routes from HQ to every surveyed public gate and back without teleporting", () => {
  for (const { id } of blocks) {
    for (const [from, to] of [
      ["tower", id],
      [id, "tower"],
    ]) {
      if (from === to) continue;
      const path: number[] = [];
      const [x, y] = gate(from);
      const [u, v] = gate(to);
      path.push(...directions(x*8,y*8,u*8,v*8).map(n=>n/8));
      expect(path.length, from + " to " + to).toBeGreaterThan(0);
      expect(path.slice(-2), id).toEqual([u, v]);
      let prevX = x,
        prevY = y;
      for (let i = 0; i < path.length; i += 2) {
        const dx = path[i] - prevX,
          dy = path[i + 1] - prevY;
        if (
          !walking.walkable(path[i], path[i + 1]) ||
          Math.abs(dx) + Math.abs(dy) !== 1
        )
          throw Error(
            from + " to " + to + " invalid step at " + path.slice(i, i + 2),
          );
        prevX = path[i];
        prevY = path[i + 1];
      }
    }
  }
});

it('keeps projected office floors separate from the public sidewalk and reveal zone', async () => {
  const { commercialLots, commercialWalks } = await import('./commercialPlan');
  const { cityRise, behindUpperFloors } = await import('./metropolitan');
  const { groundPitch } = await import('../../art/town/projection');
  expect(cityRise('tower')).toBeGreaterThan(5 * cityScale.floor);
  for(const [id,[x,y,w]] of Object.entries(commercialLots)){
    const h=facadeHeight(id,doors);
    const base=y-setback(id);
    expect(commercialWalks.some(([u,v,a,b])=>u===x && v===y && a===x && b>y),id).toBe(true);
    expect(behindUpperFloors(id,x,base,w,h,{x:2*x,y:2*y}),id).toBe(false);
    expect(behindUpperFloors(id,x,base,w,h,{x:2*x,y:2*(base-h/groundPitch)}),id).toBe(true);
    expect(h-32,id).toBeGreaterThan(8);
  }
});

it('leaves the hospital entrance and precinct crossing clear of the trading hall', async()=>{
  const {tradingRow}=await import('./commercialPlan');
  const {groundPitch}=await import('../../art/town/projection');
  const {left,right,front,height}=tradingRow;
  expect(front-height/groundPitch).toBeGreaterThan(doors.hospital[1]+12);
  expect(right+16).toBeLessThanOrEqual(920);
  const path:number[]=[];
  expect(finder.find(820/4,376/4,920/4,376/4,path)).toBe(true);
  for(let i=0;i<path.length;i+=2){
    expect(path[i+1]*4).toBe(376);
  }
  expect(right-left).toBe(64);
});

it('preserves a clear gap between the three display annexes and their hosts', async()=>{
  const { passages } = await import('./passages');
  const { frontageWidth } = await import('../../art/town/projection');
  expect(passages).toHaveLength(3);
  for(const {x,w,site,y} of passages){
    const [center,gate,width]=doors[site];
    expect(y).toBe(gate-setback(site));
    expect(Math.abs(center-x)-(w+frontageWidth(site,width))/2,site).toBe(1);
  }
});

it('reveals only the obstructing tier and keeps the exchange clear of the north crossing',async()=>{
  const {cityRise,behindUpperFloors}=await import('./metropolitan');
  const {groundPitch}=await import('../../art/town/projection');
  const [x,y,w]=doors.tower;
  const base=y-setback('tower'), h=facadeHeight('tower',doors);
  const behind=(dx:number)=>behindUpperFloors('tower',x,base,w,h,
    {x:2*x+dx,y:2*(base-(h+90)/groundPitch)});
  expect(behind(0)).toBe(true);
  expect(behind(w*.85)).toBe(false);
  const roof=doors.exchange[1]-setback('exchange')-
    (facadeHeight('exchange',doors)+cityRise('exchange')+2)/groundPitch;
  expect(roof).toBeGreaterThan(424+20);
});

it('frames the full street elevation and approach without enlarging hit areas', async () => {
  const { commercialViews } = await import('./harbor');
  const { cityRise } = await import('./metropolitan');
  const { groundPitch } = await import('../../art/town/projection');
  expect(Object.keys(commercialViews).sort()).toEqual([
    'alley','arcade','bank','brokerage','cabaret','cafe','cinema','depot','exchange','fire',
    'hall','homes','hotel','market','police','school','station','studio','suburb','tech','theatre','tower'
  ]);
  for (const [id, view] of Object.entries(commercialViews)) {
    const [x,y,w] = lots[id];
    const peak = y - 2*setback(id) - 2*(facadeHeight(id,doors)+cityRise(id))/groundPitch;
    if(id==='tower'){
      const expandedTop=y-2*setback(id)-2*(elevationTarget(id)!+10)/groundPitch;
      expect(view.y-view.h/2).toBeLessThanOrEqual(expandedTop-48);
    }
    expect(view.x).toBe(x);
    expect(view.w).toBeGreaterThan(w);
    expect(view.y-view.h/2).toBeLessThan(peak-48);
    expect(view.y+view.h/2).toBeGreaterThan(y+48);
  }
});

it('steps back the west plaza towers from the tunnel and fountain approaches',async()=>{
  const {behindUpperFloors,cityRise}=await import('./metropolitan');
  const {groundPitch,frontageWidth}=await import('../../art/town/projection');
  for(const id of ['arcade','cafe']){
    const [x,y,width]=doors[id];
    const base=y-setback(id),w=frontageWidth(id,width),h=facadeHeight(id,doors);
    const rear=(u:number,v:number)=>behindUpperFloors(id,x,base,w,h,{x:u*2,y:v*2});
    expect(rear(x,base-(h+cityRise(id)/2)/groundPitch)).toBe(true);
    expect(rear(396,276)).toBe(false);
    expect(rear(480,340)).toBe(false);
    expect(rear(x,y)).toBe(false);
  }
});

it('keeps west arcade caps south of the connector and its near sidewalk even at full rise',async()=>{
  const {cityRise}=await import('./metropolitan');
  const {groundPitch}=await import('../../art/town/projection');
  for(const id of ['arcade','cafe']){
    const peak = doors[id][1]-setback(id)-(facadeHeight(id,doors)+cityRise(id))/groundPitch;
    // 319 is the through lane, 344 includes the curb and pedestrian strip.
    expect(peak,id).toBeGreaterThanOrEqual(344);
  }
});

it('casts longer opposing shadows at low sun and bounds the tallest tower',async()=>{
  const {castVector}=await import('./streetOptics');
  const dawn=castVector({progress:.15,elevation:.2},100);
  const noon=castVector({progress:.5,elevation:1},100);
  const dusk=castVector({progress:.85,elevation:.2},100);
  expect(dawn[0]).toBeGreaterThan(0);
  expect(dusk[0]).toBeCloseTo(-dawn[0]);
  expect(noon[0]).toBeCloseTo(0);
  expect(noon[1]).toBeLessThan(dawn[1]);
  expect(castVector({progress:0,elevation:0},550)[0]).toBe(56);
});

it('keeps the finance boulevard tangent and clear of the covered trading row', async()=>{
  const {financeLink,tradingRow}=await import('./commercialPlan');
  const {track}=await import('./streetTrack');
  const {roadspec}=await import('./roadProfiles');
  const {left,right,front,back}=tradingRow;
  const route=track('M790 424'+financeLink);
  for(const [i,p] of route.entries()){
    if(i) expect(p.x).toBeGreaterThanOrEqual(route[i-1].x);
    if(p.x>=left&&p.x<=right)
      expect(p.y-front).toBeGreaterThanOrEqual(roadspec.local.width/2+12);
  }
  for(let x=left;x<=right;x+=4){
    for(let y=back;y<=front;y+=4)expect(network.walkable(x/4,y/4)).toBe(false);
    expect(network.walkable(x/4,376/4)).toBe(true);
  }
  for(let y=376;y<=424;y+=4)expect(network.walkable(920/4,y/4)).toBe(true);
});

it('retains the stepped office elevations even where they project over traffic', async()=>{
  const {roofSection,cityRise}=await import('./metropolitan');
  const {groundPitch}=await import('../../art/town/projection');
  for(const [id,heights] of [['tower',[70,150,77]],['tech',[30,71,43]]] as const){
    expect(roofSection(id).map(section=>section[2])).toEqual(heights);
    const top=doors[id][1]-setback(id)-(facadeHeight(id,doors)+cityRise(id))/groundPitch;
    expect(top).toBeLessThan(292);
  }
});

it('reveals a tracked pedestrian behind the hall without fading for the front walk',async()=>{
  const {behindTradingHall}=await import('./passages');
  const at=(x:number,y:number)=>behindTradingHall({x:2*x,y:2*y});
  expect(at(856,328)).toBe(true);
  expect(at(856,376)).toBe(false);
  expect(at(920,328)).toBe(false);
  expect(at(856,268)).toBe(false);
});

it('keeps district wings ordered, clear of uphill doors and visible to pedestrian tracking', async () => {
  const { districts } = await import('./districtRoofs');
  const { behindUpperFloors } = await import('./metropolitan');
  const { frontageWidth, groundPitch } = await import('../../art/town/projection');
  for (const [id, section] of Object.entries(districts)) {
    const [x,y,width] = doors[id];
    const w=frontageWidth(id,width), base=y-setback(id), h=facadeHeight(id,doors);
    let previous=0;
    for(const [a,b,rise,bays] of section.wings){
      expect(a,id).toBeGreaterThanOrEqual(previous);
      expect(b,id).toBeLessThanOrEqual(100);
      expect((b-a)*w/100/bays,id).toBeGreaterThan(5);
      const left=x+w*(a-50)/100, right=x+w*(b-50)/100;
      for(const [other,[u,v]] of Object.entries(doors)){
        if(v>=y || u<left-8 || u>right+8)continue;
        expect(base-(h+rise+8)/groundPitch, id+' above '+other).toBeGreaterThan(v+6);
      }
      expect(behindUpperFloors(id,x,base,w,h,{x:left+right,y:2*(base-(h+rise/2)/groundPitch)}),id).toBe(true);
      previous=b;
    }
    expect(behindUpperFloors(id,x,base,w,h,{x:2*x,y:2*y}),id).toBe(false);
  }
});

it('fits the council dome and west arcade between the public walks', async()=>{
  const {districts}=await import('./districtRoofs');
  const {frontageWidth}=await import('../../art/town/projection');
  const edge=(id:string,side:number)=>doors[id][0]+side*frontageWidth(id,doors[id][2])/2;
  const [a,b]=districts.hall.wings[1];
  expect(a+b).toBe(100);
  expect((b-a)*frontageWidth('hall',doors.hall[2])/100).toBeGreaterThan(45);
  expect(edge('hotel',-1)-edge('hall',1)).toBeGreaterThanOrEqual(8);
  expect(edge('arcade',1)).toBeLessThanOrEqual(480-4);
  expect(edge('bank',-1)).toBeGreaterThan(920);
  expect(edge('restaurant',1)).toBeLessThanOrEqual(512-4);
  expect(edge('restaurant',-1)).toBeGreaterThan(400);
});

it('joins every district from the first outer pier to the last without missing bays', async () => {
  const { districts, podiums } = await import('./districtRoofs');
  expect(Object.keys(podiums).sort()).toEqual(Object.keys(districts).filter(id=>id!=='station').sort());
  for (const [id,{ wings }] of Object.entries(districts)) {
    expect(wings[0][0], id).toBeLessThanOrEqual(5);
    expect(wings[wings.length - 1][1], id).toBeGreaterThanOrEqual(95);
    for (let i=1;i<wings.length;i++) expect(wings[i][0],id).toBe(wings[i-1][1]);
    if (id === 'station') continue;
    const base=facadeHeight(id,doors)*podiums[id]/100;
    for (const [,,height] of wings) expect(base+height-7,id).toBeGreaterThan(5);
  }
});

it("connects the theatre kiosk to both walks and keeps the police crossing open", () => {
  const walk = (x:number,y:number) => network.walkable(x/4,y/4);
  for(let x=356;x<=388;x+=4) expect(walk(x,224)).toBe(true);
  for(let y=224;y<=236;y+=4) expect(walk(388,y)).toBe(true);
  for(let y=248;y<=304;y+=4) expect(walk(1064,y)).toBe(true);
  for(let x=1064;x<=1120;x+=4) expect(walk(x,248)).toBe(true);
  for(let x=372;x<=400;x+=4) expect(walk(x,212)).toBe(false);
  for(let x=1052;x<=1056;x+=4) {
    for(let y=236;y<=272;y+=4) expect(walk(x,y)).toBe(false);
  }
});

it('keeps the suite and station glass within each wing, including its side return',async()=>{
  const {districts,bayCuts}=await import('./districtRoofs');
  const {frontageWidth}=await import('../../art/town/projection');
  for(const id of ['hotel','police']){
    const {wings}=districts[id];
    const high=Math.max(...wings.map(t=>t[2]));
    for(const [i,[a,b,height,count]] of wings.entries()){
      const width=frontageWidth(id,doors[id][2]);
      const next=wings[i+1];
      const front=districtJoin(width,facadeHeight(id,doors),a,b,height,next?.[2]).face-3;
      const edges=bayCuts(id,count,height===high);
      expect(edges).toHaveLength(count+1);
      expect(edges[0]).toBe(0);
      expect(edges[count]).toBe(1);
      for(let j=1;j<=count;j++)expect((edges[j]-edges[j-1])*front).toBeGreaterThan(4);
      const centre=Math.floor(count/2);
      if(height===high)expect(edges[centre+1]-edges[centre]).toBeGreaterThan(edges[1]);
    }
  }
});

it('keeps entertainment roof profiles distinct and large enough for glazed bays',async()=>{
  const {districts}=await import('./districtRoofs');
  const {frontageWidth}=await import('../../art/town/projection');
  const profiles=new Set<string>();
  for(const id of ['studio','cinema','cabaret','alley']){
    const {wings}=districts[id];
    profiles.add(wings.map(([a,b,rise])=>[a,b,rise].join('/')).join(','));
    for(const [i,[a,b,height,bays]] of wings.entries()){
      const width=frontageWidth(id,doors[id][2]);
      const next=wings[i+1];
      expect((districtJoin(width,facadeHeight(id,doors),a,b,height,next?.[2]).face-3)/bays,id).toBeGreaterThan(5);
    }
  }
  expect(profiles.size).toBe(4);
});

it('links the T1 platforms along a clear aisle and joins the forest walk',()=>{
  for(let x=108;x<=256;x+=4)expect(network.walkable(x/4,73),String(x)).toBe(true);
  for(let x=92;x<=160;x+=4)expect(network.walkable(x/4,52),String(x)).toBe(true);
  for(let y=208;y<=292;y+=4)expect(network.walkable(40,y/4),String(y)).toBe(true);
  for(let x=380;x<=412;x+=4)expect(network.walkable(x/4,69)).toBe(false);
});

it('keeps the station deck and zebra connected on one continuous walking axis',()=>{
  for(let y=292;y<=344;y+=4)expect(network.walkable(108/4,y/4),String(y)).toBe(true);
});

it('connects both theatre garden entrances to the fountain without routing through the basin',()=>{
  const walk=(x:number,y:number)=>network.walkable(x/4,y/4);
  for(let x=272;x<=336;x+=4){
    expect(walk(x,52)).toBe(true);
    expect(walk(x,104)).toBe(true);
  }
  for(const x of [272,336])for(let y=52;y<=104;y+=4)expect(walk(x,y)).toBe(true);
  for(let y=104;y<=144;y+=4)expect(walk(172,y)).toBe(true);
  for(let y=60;y<=88;y+=4)for(let x=284;x<=324;x+=4){
    if(Math.hypot((x-304)/20,(y-73)/15)<1)expect(walk(x,y)).toBe(false);
  }
  for(const x of [172,420]){
    const path:number[]=[];
    expect(finder.find(x/4,144/4,304/4,52/4,path)).toBe(true);
    expect(path.slice(-2)).toEqual([76,13]);
  }
});

it('keeps the theatre seats clear of through routes',()=>{
  for(const centre of theatreSeats){
    for(let x=Math.ceil((centre-15)/4);x<=(centre+15)/4;x++){
      for(let y=116;y<=132;y+=4)expect(network.walkable(x,y/4),[x*4,y].join(',')).toBe(false);
    }
  }
});

it('routes both sides of the shopping garden and keeps planted strips off the walking grid', async()=>{
  const {cityBorders}=await import('./gardenStreets');
  for(const {x,top,bottom,width} of cityBorders){
    for(let u=Math.ceil((x-width/2)/4);u<=(x+width/2)/4;u++){
      for(let v=Math.ceil(top/4);v<=bottom/4;v++)
        expect(network.walkable(u,v),[u*4,v*4].join(',')).toBe(false);
    }
  }
  for(const x of [512,536]){
    for(let y=444;y<=524;y+=4)expect(network.walkable(x/4,y/4)).toBe(true);
  }
  for(const y of [444,524]){
    for(let x=512;x<=536;x+=4)expect(network.walkable(x/4,y/4)).toBe(true);
  }
});

it('keeps the theatre garden gates connected and the hedges clear',()=>{
  for(let y=224;y<=236;y+=4){
    for(const x of [356,388,412])expect(network.walkable(x/4,y/4)).toBe(true);
  }
  for(let y=248;y<=256;y+=4){
    for(const x of [372,400])expect(network.walkable(x/4,y/4),[x,y].join(",")).toBe(false);
  }
});

it('takes the finance promenade around both gardens to the quay crossing', async()=>{
  const {financeGardens}=await import('./commercialPlan');
  for(const {left,right,top,bottom} of financeGardens){
    for(let x=left;x<=right;x+=4)for(let y=top;y<=bottom;y+=4)
      expect(network.walkable(x/4,y/4),[x,y].join(',')).toBe(false);
  }
  for(let x=816;x<=968;x+=4)expect(network.walkable(x/4,147),String(x)).toBe(true);
});

it('reserves the civic groves while keeping both theatre walks open to the tram', async()=>{
  const {civicGardens,theatreBanks}=await import('./commercialPlan');
  for(const {left,right,top,bottom} of [...civicGardens,...theatreBanks]){
    expect(right-left).toBeGreaterThanOrEqual(12);
    for(let x=Math.ceil(left/4);x<=right/4;x++)
      for(let y=Math.ceil(top/4);y<=bottom/4;y++)
        expect(network.walkable(x,y),[x*4,y*4].join(',')).toBe(false);
  }
  for(let y=344;y<=472;y+=4)expect(network.walkable(184/4,y/4),String(y)).toBe(true);
  for(const x of [164,356])for(let y=144;y<=276;y+=4)
    expect(network.walkable(x/4,y/4),[x,y].join(',')).toBe(true);
});

it('connects both civic doors to the theatre crossing without cutting through the gardens',async()=>{
  const {civicLots,hallBeds}=await import('./commercialPlan');
  for(const [x,y] of [civicLots.hall,civicLots.hotel]){
    const path=directions(x*2,y*2,460*2,252*2);
    expect(path.slice(-2)).toEqual([920,504]);
    for(let i=1;i<path.length;i+=2)expect(path[i]).toBeLessThanOrEqual(520);
    for(let v=y;v<=260;v+=4)expect(network.walkable(x/4,v/4)).toBe(true);
  }
  for(const {left,right,top,bottom} of hallBeds)
    for(let x=Math.ceil(left/4)*4;x<=right;x+=4)for(let y=Math.ceil(top/4)*4;y<=bottom;y+=4)
      expect(network.walkable(x/4,y/4)).toBe(false);
});

it('keeps the Exchange and bank through walks clear of the planted returns',async()=>{
  const {financeBorders}=await import('./gardenStreets');
  const {frontageWidth}=await import("../../art/town/projection");
  const [fx,,span]=doors.brokerage;
  expect(financeBorders[1].walk-fx-frontageWidth("brokerage",span)/2).toBeGreaterThanOrEqual(4);
  for(const {walk,x,top,bottom,width,roots} of financeBorders){
    expect(x-width/2-walk).toBeGreaterThanOrEqual(3);
    for(const root of roots){
      expect(root-top).toBeGreaterThan(width*1.5);
      expect(bottom-root).toBeGreaterThan(5);
    }
    for(let y=top-4;y<=bottom+4;y+=4)
      expect(network.walkable(walk/4,y/4),[walk,y].join(',')).toBe(true);
  }
});
