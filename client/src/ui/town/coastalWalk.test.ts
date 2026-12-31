import { coversCrane, cranes } from './quayPlan';
import { clearOfJoint, pierJoints } from './pierJoints';
import { expect, it } from 'vitest';
import { coveSeats, boardwalks, lighthouseBase, lighthouseSeat } from './geography';
import { benches, directions, lots, walking } from './harbor';
import { residences } from './residential';

const landing = [lighthouseBase[0] * 2, (lighthouseBase[1] + 20) * 2] as const;
const lookout = [lighthouseSeat[0] * 2, lighthouseSeat[1] * 2] as const;
const village = [968, -8] as const;
const wheel = [552, -24] as const;

it('connects both beach piers, the lighthouse, the village and the ferris wheel in both directions', () => {
  for (const seat of [lookout, village, wheel]) expect(benches).toContainEqual(seat);
  const cottage = residences.find((h) => h.district === 'suburb')!;
  const stops = [
    lots.beach,
    lots.marina,
    landing,
    lookout,
    [2 * cottage.x, 2 * cottage.y],
    village,
    wheel,
    lots.beach,
  ];
  for (const order of [stops, [...stops].reverse()]) {
    for (let i = 1; i < order.length; i++) {
      const [x, y] = order[i - 1],
        [u, v] = order[i];
      const route = directions(x, y, u, v);
      expect(route.slice(-2)).toEqual([u, v]);
      for (let j = 0; j < route.length; j += 2) {
        const a = route[j],
          b = route[j + 1];
        expect(walking.walkable(a / 8, b / 8)).toBe(true);
        expect(Math.abs(a - (route[j - 2] ?? x)) + Math.abs(b - (route[j - 1] ?? y))).toBe(8);
        if (a >= 750 && a <= 1480 && b > 1284)
          expect(
            boardwalks.some(
              ([p, q, r, s]) =>
                a / 2 >= Math.min(p, r) &&
                a / 2 <= Math.max(p, r) &&
                b / 2 >= Math.min(q, s) &&
                b / 2 <= Math.max(q, s),
            ),
          ).toBe(true);
      }
    }
  }
});

it('takes the direct ridge walk from the village to the rides without crossing the avenue', () => {
  const route = directions(...village, ...wheel);
  expect(route.slice(-2)).toEqual(wheel);
  expect(route.filter((_, i) => i % 2).every((y) => y < 0)).toBe(true);
});

it('uses the public passage between customs and the east shed in both directions',async()=>{
  const {quayPassage:gate,quayHeader,freightLanes,freightHalfWidth,cargoStacks}=await import('./quayPlan');
  const [x,y]=lots.port;
  const [u,v]=lots.tower;
  for(const path of [directions(u,v,x,y),directions(x,y,u,v)]){
    const steps=new Set<number>();
    for(let i=0;i<path.length;i+=2){
      const a=path[i]/2,b=path[i+1]/2;
      if(a>312 || b<660 || b>quayHeader)continue;
      if(b<760){
        expect(a).toBe(gate.x);
        steps.add(b);
      }
      for(const lane of freightLanes)expect(Math.abs(a-lane)).toBeGreaterThan(freightHalfWidth+gate.half);
      for(const [left,top] of cargoStacks)
        expect(a+gate.half>left && a-gate.half<left+26 && b>=top && b<top+14).toBe(false);
    }
    for(let row=660;row<=gate.landing;row+=4)expect(steps.has(row)).toBe(true);
  }
  expect(directions(u,v,x,y).slice(-2)).toEqual([x,y]);
  expect(directions(x,y,u,v).slice(-2)).toEqual([u,v]);
  for(const lane of freightLanes)expect(walking.walkable(lane/4,quayHeader/4)).toBe(false);
  expect(pierJoints.find(j=>j.x===gate.x && j.y===quayHeader)?.north).toBe(true);
});

it('crosses between the northern plots without walking over either terrace', () => {
  for (const [a, b] of [[888, 1072], [1072, 888]]) {
    const route = directions(a, a === 888 ? -208 : -224, b, b === 888 ? -208 : -224);
    expect(route.slice(-2)).toEqual([b, b === 888 ? -208 : -224]);
    const lane = [];
    for (let i = 0; i < route.length; i += 2)
      if (route[i] >= 944 && route[i] <= 1040) lane.push(route[i + 1]);
    expect(lane).toHaveLength(13);
    expect(new Set(lane)).toEqual(new Set([-216]));
  }
});

it('keeps rails and posts out of pier turns, through spans and side branches',()=>{
  expect(pierJoints).toContainEqual({x:508,y:700,west:true,east:true,north:true,south:false});
  expect(pierJoints).toContainEqual({x:400,y:780,west:true,east:true,north:true,south:false});
  expect(pierJoints).toContainEqual({x:716,y:712,west:true,east:true,north:true,south:false});
  expect(pierJoints).toContainEqual({x:736,y:712,west:true,east:false,north:true,south:true});
  expect(pierJoints).toContainEqual({x:872,y:816,west:true,east:true,north:false,south:false});
  for(const j of pierJoints){
    expect(clearOfJoint(j.x,j.y)).toBe(false);
    for(const [x,y,u,v] of boardwalks){
      if(j.x<Math.min(x,u)||j.x>Math.max(x,u)||j.y<Math.min(y,v)||j.y>Math.max(y,v))continue;
      if(x<j.x||u<j.x)expect(j.west).toBe(true);
      if(x>j.x||u>j.x)expect(j.east).toBe(true);
      if(y<j.y||v<j.y)expect(j.north).toBe(true);
      if(y>j.y||v>j.y)expect(j.south).toBe(true);
    }
  }
  expect(clearOfJoint(456,740)).toBe(true);
});

it('reserves the mirrored crane cabs and beams without clearing the whole verge',()=>{
  for(const {x,dir} of cranes){
    expect(coversCrane(x-dir*15,710,16,30)).toBe(true);
    expect(coversCrane(x+dir*27,690,12,24)).toBe(true);
    expect(coversCrane(x-dir*30,710,16,30)).toBe(false);
    expect(coversCrane(x,755,16,30)).toBe(false);
  }
});

it('separates the public quay loop from both moving crews and cart loads',async()=>{
  const {freightLanes,freightAt,quayWalks,quayHeader,quayEnd}=await import('./quayPlan');
  for(const [i,lane] of freightLanes.entries()){
    const x=quayWalks[i];
    for(let y=quayHeader+4;y<=quayEnd;y+=4){
      expect(walking.walkable(x/4,y/4)).toBe(true);
      expect(walking.walkable(lane/4,y/4)).toBe(false);
    }
    for(let n=0;n<840;n++){
      const load=freightAt(lane,n/60);
      expect(Math.abs(load.x-x)).toBeGreaterThan(7+6);
      expect(Math.abs(load.workerX-x)).toBeGreaterThan(5+6);
    }
    expect(directions(lots.port[0],lots.port[1],x*2,quayEnd*2).slice(-2)).toEqual([x*2,quayEnd*2]);
  }
});

it('keeps the bobbing quay markers clear of decks and the shore',async()=>{
  const {berthMarkers}=await import('./quayPlan');
  for(const [x,y] of berthMarkers){
    expect(y-9).toBeGreaterThan(773);
    for(const [a,b,u,v] of boardwalks){
      const dx=Math.max(0,Math.min(a,u)-x,x-Math.max(a,u));
      const dy=Math.max(0,Math.min(b,v)-y,y-Math.max(b,v));
      expect(Math.max(dx,dy)).toBeGreaterThan(17);
    }
  }
});

it('reserves the full lagoon and produce approaches for walkers',async()=>{
  const {deckOpening}=await import('./pierJoints');
  const {lightSites}=await import('./nightNetwork');
  const sites=lightSites(lots,benches);
  for(const [x,y,columns] of [[432,780,[428,432,436]],[872,816,[868,872]]] as const){
    const opening=deckOpening(x,y)!;
    expect(opening.through).toBe(y===816);
    expect(sites.filter(p=>Math.abs(p.y-y)<9&&p.x>=opening.left&&p.x<=opening.right)).toEqual([]);
    for(const u of columns){
      expect(Math.min(u-opening.left,opening.right-u)).toBeGreaterThanOrEqual(6);
      expect(clearOfJoint(u,y)).toBe(false);
      for(let v=y;v<=y+20;v+=4)expect(walking.walkable(u/4,v/4),[u,v].join()).toBe(true);
    }
  }
});

it('reserves the stripe between each loaded cart and porter and faces flags into the berth',async()=>{
  const {freightBays,quayWalks,berthSide}=await import('./quayPlan');
  for(const [i,{inward,cartX,workerX,stripe,divider}] of freightBays.entries()){
    expect(berthSide(quayWalks[i])).toBe(inward);
    expect((stripe-cartX)*inward-.75).toBeGreaterThanOrEqual(7);
    expect((workerX-stripe)*inward-.75).toBeGreaterThanOrEqual(5);
    expect((divider-workerX)*inward-1).toBeGreaterThan(5);
    expect((quayWalks[i]-divider)*inward-1).toBe(6);
  }
});

it('keeps mooring posts out of the marina lanterns and the east transit connection',async()=>{
  const {marinaExit,marinaLights,quayStops}=await import('./geography');
  const {freeMarinaEdge}=await import('./pierJoints');
  for(const [x,y] of marinaLights){
    for(const side of [-1,1])expect(freeMarinaEdge(x,y,side)).toBe(false);
  }
  const {x,y,end,half}=marinaExit;
  expect(end).toBe(quayStops[0][0]-18);
  for(let u=x;u<=end;u+=4)expect(walking.walkable(u/4,y/4)).toBe(true);
  for(let v=y-half;v<=y+half;v++)expect(freeMarinaEdge(x,v,1)).toBe(false);
  expect(freeMarinaEdge(x,y+half+4,1)).toBe(true);
});

it('links the produce counters directly to both piers without sending shoppers out to the farm',async()=>{
  const {marinaOpenings}=await import('./geography');
  const {freeMarinaEdge}=await import('./pierJoints');
  for(const g of marinaOpenings){
    const side=Math.sign(g.end-g.x);
    for(let d=-g.half;d<=g.half;d++)expect(freeMarinaEdge(g.x,g.y+d,side)).toBe(false);
  }
  for(const [x,y,target] of [[736,764,756],[1008,744,988]]){
    const path=directions(x*2,y*2,target*2,764*2);
    expect(path.slice(-2)).toEqual([target*2,764*2]);
    for(let i=0;i<path.length;i+=2){
      expect(path[i]).toBeGreaterThanOrEqual(2*Math.min(x,target));
      expect(path[i]).toBeLessThanOrEqual(2*Math.max(x,target));
      expect(path[i+1]).toBeGreaterThanOrEqual(2*y);
      expect(path[i+1]).toBeLessThanOrEqual(2*764);
    }
  }
});

it('keeps the waterfront loop open while each inset seat has an approach and return',()=>{
  for(const [x,y,lane] of coveSeats){
    expect(benches).toContainEqual([2*x,2*y]);
    for(const dx of [0,4])for(let v=y;v<=lane;v+=4)
      expect(walking.walkable((x+dx)/4,v/4)).toBe(true);
    expect(directions(2624,1216,x*2,y*2).slice(-2)).toEqual([x*2,y*2]);
    expect(directions(x*2,y*2,3152,1216).slice(-2)).toEqual([3152,1216]);
  }
});

it('supports the entire lighthouse bench and leaves the eastern entrance open',async()=>{
  const {lightDeck:d,lagoonPier}=await import('./geography');
  const [x,y]=lighthouseSeat;
  expect(x-d.left).toBeGreaterThanOrEqual(10);
  expect(d.right-x).toBeGreaterThanOrEqual(10);
  expect(Math.min(y-d.top,d.bottom-y)).toBeGreaterThanOrEqual(10);
  for(let u=x;u<=lagoonPier[0];u+=4)expect(walking.walkable(u/4,y/4)).toBe(true);
});

it('carries all three passing lanes past the last planks to the gravel fork',async()=>{
  const {lagoonPier:[x,y],lagoonFork,wetPosts,lagoonPosts}=await import('./geography');
  for(let v=y;v<=lagoonFork;v+=4)for(const d of [-4,0,4])
    expect(walking.walkable((x+d)/4,v/4),[x+d,v].join()).toBe(true);
  for(const v of wetPosts){
    expect(lagoonPosts).toContain(v);
    expect((v-y)%16).toBe(0);
  }
});

it('lands fair visitors on the promenade clear of the wheel bench',async()=>{
  const {fairGate}=await import('./ridge');
  expect(benches).not.toContainEqual(fairGate);
  expect(Math.hypot(wheel[0]-fairGate[0],wheel[1]-fairGate[1])).toBeGreaterThanOrEqual(24);
  for(const stop of [village,wheel]){
    expect(directions(stop[0],stop[1],...fairGate).slice(-2)).toEqual(fairGate);
    expect(directions(...fairGate,stop[0],stop[1]).slice(-2)).toEqual(stop);
  }
});

it('crosses directly between the marina and market in both directions',async()=>{
  const {freeMarinaEdge}=await import('./pierJoints');
  for(let y=644;y<=712;y+=4){
    if(y<708)for(const x of [724,728])expect(walking.walkable(x/4,y/4)).toBe(false);
    expect(freeMarinaEdge(716,y,1)).toBe(false);
    expect(freeMarinaEdge(736,y,-1)).toBe(false);
  }
  for(const [x,y,a,b] of [[632,712,756,716],[756,716,632,712]]){
    const path=directions(x*2,y*2,a*2,b*2);
    expect(path.slice(-2)).toEqual([a*2,b*2]);
    for(let i=1;i<path.length;i+=2){
      expect(path[i]).toBeGreaterThanOrEqual(712*2);
      expect(path[i]).toBeLessThanOrEqual(716*2);
    }
  }
});

it('keeps the lower market aisle level to the east landing and clear of fittings',async()=>{
  const {eastQuay}=await import('./geography');
  const {quayMarkers,freeMarinaEdge}=await import('./pierJoints');
  const {x,lower,lip}=eastQuay;
  for(const [a,b] of [[988,x],[x,988]]){
    const path=directions(a*2,lower*2,b*2,lower*2);
    expect(path.slice(-2)).toEqual([b*2,lower*2]);
    for(let i=1;i<path.length;i+=2)expect(path[i]).toBe(lower*2);
  }
  for(let y=728;y<=lip+8;y+=4)expect(walking.walkable(x/4,y/4)).toBe(true);
  for(const side of [-1,1])expect(freeMarinaEdge(x,lip+4,side)).toBe(false);
  for(const m of quayMarkers){
    for(const n of quayMarkers)if(n!==m)expect(Math.hypot(n.x-m.x,n.y-m.y)).toBeGreaterThan(12);
    if(m.x===x-7 || m.x===x+7)expect(m.y).toBeGreaterThan(lower+4);
    else expect(Math.min(Math.abs(m.x-868),Math.abs(m.x-872))).toBeGreaterThan(7);
  }
});
