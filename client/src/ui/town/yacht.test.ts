import { ferryDecks, estateWalk } from './quayPlan';
import { expect, it } from 'vitest';
import { doorStep, islandTrip, journeyPhase, onward, platform, reserveDeparture, ridingPose } from './journeys';
import { hull, berths, shuttle, project, gangway } from './yacht';
import { benches, directions, lots, walking } from './harbor';
import { boardwalks } from './geography';

it('rests alongside each berth, reverses and returns without flipping the cabin', () => {
  for (const [t, i] of [
    [0, 0],
    [12, 1],
    [15, 1],
    [28, 0],
    [32, 0],
  ]) {
    const p = shuttle(t);
    expect([p.x, p.y]).toEqual(berths[i]);
    expect(p.speed).toBeCloseTo(0);
  }
  for (let frame = 1; frame <= 320; frame++) {
    const now = shuttle(frame / 10),
      prev = shuttle((frame - 1) / 10);
    expect(Math.hypot(now.x - prev.x, now.y - prev.y)).toBeLessThan(4);
    expect(project(now, 0, 0, 20)[1]).toBeLessThan(now.y);
    expect(Math.cos(now.angle - prev.angle)).toBeGreaterThan(0.98);
  }
});
it('connects each end of every public deck to HQ on the same grid as its artwork', () => {
  const [x, y] = lots.tower;
  for (const [a, b, u, v] of boardwalks)
    for (const [i, j] of [
      [a, b],
      [u, v],
    ]) {
      const end = [2 * i, 2 * j];
      expect(directions(x, y, end[0], end[1]).slice(-2), end.join(',')).toEqual(end);
    }
});

it('boards two distinct deck positions in both directions and walks to the actual door', () => {
  for (const [start, end] of [['tower', 'island'], ['island', 'garden']]) {
    const [x,y] = lots[start];
    const ride = islandTrip(x, y, end, lots, directions)!;
    expect(ride.route.slice(-2)).toEqual(platform(ride.plan));
    const first = ride.plan;
    const second = { ...first }, third = { ...first };
    reserveDeparture(first, 22, []);
    reserveDeparture(second, 22, [first]);
    reserveDeparture(third, 22, [first, second]);
    expect(second.departure).toBe(first.departure);
    expect(third.departure).toBe(first.departure! + 32);
    expect(ridingPose(first, first.departure! + 6).x).not.toBe(ridingPose(second, second.departure! + 6).x);
    for (const j of [first, second]) {
      const t = j.departure!;
      expect(journeyPhase(j, t - 1)).toBe('waiting');
      expect(journeyPhase(j, t + 6)).toBe('riding');
      expect(journeyPhase(j, t + 13)).toBe('arrived');
      for (let frame = -60; frame <= 780; frame++) {
        const now = t + frame / 60;
        const phase = journeyPhase(j, now);
        if (phase !== 'boarding' && phase !== 'alighting') continue;
        const exit = phase === 'alighting';
        expect(gangway(now)?.x).toBe(platform(j, exit)[0] / 2);
        expect(shuttle(now).speed).toBeCloseTo(0);
        expect(doorStep(j, now, exit).alpha).toBe(1);
      }
      const finish = doorStep(j, t + 13, true);
      expect([finish.x, finish.y]).toEqual(platform(j, true));
      expect(onward(j, lots, directions).route.slice(-2)).toEqual(lots[end].slice(0, 2));
    }
    // A work recall drops the first rider's reservation before boarding.
    const replacement = { ...ride.plan };
    reserveDeparture(replacement, 22, [second, third]);
    expect([replacement.departure, replacement.seat]).toEqual([first.departure, first.seat]);
  }
});

it('keeps walkers on land for local trips and inaccessible docks', () => {
  const [x, y] = lots.tower;
  expect(islandTrip(x, y, 'garden', lots, directions)).toBeUndefined();
  expect(islandTrip(x, y, 'island', lots, () => [])).toBeUndefined();
  expect(gangway(14)).toBeUndefined();
  expect(gangway(30)).toBeUndefined();
});

it('lands at the deck edge through both turns, without a gap above the waterline',()=>{
  for(const time of [12,12.75,15,15.95,28,28.75,31,31.95]){
    const p=shuttle(time), ramp=gangway(time)!;
    const side=Math.sign((ramp.y-p.y)*Math.cos(p.angle));
    const [x,y]=project(p,0,side*7,7);
    expect(Math.abs(x-ramp.x)).toBeLessThan(1);
    expect(ramp.end).toBeCloseTo(y+Math.sin(time*2.7)*.55);
  }
});

it('sails past both footbridges into open sea and returns without a jump',async()=>{
  const {coastalPose,coastalLeg}=await import('./yacht');
  const {tideBridges}=await import('./reservePlan');
  const crossings=tideBridges.map(()=>0);
  let prev=coastalPose(0);
  for(let frame=1;frame<=60*coastalLeg;frame++){
    const p=coastalPose(frame/30);
    expect(Math.hypot(p.x-prev.x,p.y-prev.y)).toBeLessThan(2);
    expect(Math.cos(p.angle-prev.angle)).toBeGreaterThan(.99);
    tideBridges.forEach(([left,y,right],index)=>{
      if((prev.y<y)!==(p.y<y)){
        crossings[index]++;
        expect(p.x).toBeGreaterThan(left+20);
        expect(p.x).toBeLessThan(right-20);
      }
    });
    prev=p;
  }
  expect(crossings).toEqual([2,2]);
  expect(coastalPose(coastalLeg).y).toBeGreaterThan(1550);
  expect(prev).toEqual(coastalPose(0));
});

it('opens both leaves before either passage and lets pedestrians leave',async()=>{
  const {spans,liftState,tideTraffic}=await import('./tideGates');
  const {coastalPose,coastalLeg}=await import('./yacht');
  for(const span of spans){
    const {mid,y}=span;
    for(let frame=0;frame<60*coastalLeg;frame++){
      const t=frame/30,p=coastalPose(t);
      const state=liftState(span,t);
      if(p.y>y-46 && p.y<y+52 && Math.abs(p.x-mid)<60)expect(state.lift).toBe(1);
      if(state.lift>0)expect(state.closed).toBe(true);
    }
    for(const side of [-1,1]){
      const hold=tideTraffic(span.windows[0][0]);
      const at=(d:number)=>2*(mid+side*d);
      expect(hold({x:at(44),y:y*2,route:[at(40),y*2]})).toBe(true);
      expect(hold({x:at(40),y:y*2,route:[at(44),y*2]})).toBe(false);
    }
  }
});

it('leaves foam on the previous stern line in both directions and settles in port',async()=>{
  const {coastalPose,coastalLeg,trailingWake,voyage}=await import('./yacht');
  for(const [pose,leg] of [[shuttle,voyage],[coastalPose,coastalLeg]] as const){
    for(let i=0;i<2*leg*4;i++){
      const t=i/4,f=(i%13)/13;
      const {left,right,strength}=trailingWake(pose,t,f);
      const stern=project(pose(t-f*1.6),-25,0);
      for(const d of [0,1])expect((left[d]+right[d])/2).toBeCloseTo(stern[d],6);
      expect(strength).toBeGreaterThanOrEqual(0);
      expect(strength).toBeLessThanOrEqual(1-f);
    }
    for(const f of [0,.5,1])expect(trailingWake(pose,leg-.1,f).strength).toBeCloseTo(0);
  }
});

it('keeps the channel and lift signals in phase across clock wrap',async()=>{
  const {coastalPose,coastalLeg}=await import('./yacht');
  const {spans,liftState}=await import('./tideGates');
  for(const span of spans)for(const [start,end] of span.windows){
    const t=(start+end)/2,prev=t-2*coastalLeg;
    expect(liftState(span,prev)).toEqual(liftState(span,t));
    expect(coastalPose(prev).y).toBeCloseTo(coastalPose(t).y,6);
  }
});

it('keeps both passing lanes on the walk grid and clears the hull through each turn', () => {
  for (const deck of ferryDecks) {
    expect(boardwalks).toContainEqual(deck.span);
    for(const [x,y] of benches){
      if(Math.abs(y/2-deck.shore)<16) expect(Math.abs(x/2-deck.x)).toBeGreaterThan(deck.half+6);
    }
    for (let v=0; v<=deck.length; v+=4) {
      for (const dx of [-4,0,4]) {
        expect(walking.walkable((deck.x+dx)/4,(deck.shore+deck.dir*v)/4)).toBe(true);
      }
    }
    for (let i=0;i<320;i++) {
      const vessel=shuttle(i/10);
      if(Math.abs(vessel.x-deck.x)>64) continue;
      for(const [u,v] of hull){
        const [,y]=project(vessel,u,v);
        expect((y-deck.y)*deck.dir).toBeGreaterThan(3);
      }
    }
  }
  expect(estateWalk.slice(0,2)).toEqual([ferryDecks[1].x,ferryDecks[1].shore]);
});

it('keeps the channel buoy outside the turning envelope of both yachts', async()=>{
  const {buoys}=await import('./seaLife');
  const {coastalPose,coastalLeg,voyage}=await import('./yacht');
  // Maximum projected bow radius plus the marker, drift and reflection.
  for(const [pose,leg] of [[shuttle,voyage],[coastalPose,coastalLeg]] as const){
    let margin=Infinity;
    for(let i=0;i<60*leg;i++){
      const {x,y}=pose(i/30);
      for(const [u,v] of buoys)margin=Math.min(margin,Math.hypot((x-u)/61,(y-v)/39));
    }
    expect(margin).toBeGreaterThan(1);
  }
});

it('tracks both flybridges through turns, heave and bridge passages without taking a passenger seat',async()=>{
  const {yachtCrew,registerYachtResidents,coastalLeg}=await import('./yacht');
  const {localVisits}=await import('./localVisits');
  const roster=localVisits();
  roster.sync(new Set(),false);
  const feet=new Map<string,{x:number;y:number}>();
  expect(yachtCrew).toHaveLength(2);
  let largest=0;
  for(const person of yachtCrew){
    expect(person.rider).toBeGreaterThanOrEqual(0);
    let last;
    for(let n=0;n<=2*coastalLeg*30;n++){
      const time=n/30;
      registerYachtResidents(time,roster.outdoor,feet);
      const target=feet.get(person.id)!;
      const boat=person.course(time);
      const [x,y]=project(boat,-1,0,22);
      if(Math.abs(target.x/2-x)>.001||Math.abs(target.y/2-y)>.551)throw Error(person.id);
      if(last)largest=Math.max(largest,Math.hypot(target.x-last.x,target.y-last.y));
      last=target;
    }
  }
  expect(largest).toBeLessThan(4);
  expect(feet.size).toBe(2);
  roster.sync(new Set(['Nela']),false);
  feet.clear();
  registerYachtResidents(12,roster.outdoor,feet);
  expect([...feet.keys()]).toEqual(['resident/Boris']);
  roster.sync(new Set(),true);
  feet.clear();
  registerYachtResidents(12,roster.outdoor,feet);
  expect(feet.size).toBe(0);
});
