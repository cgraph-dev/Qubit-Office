import { it, expect } from 'vitest';
import { paintedLights } from './windowFrame';
import { swingDeck, swingPose, exposedBulbs, wheelCars, fairgroundAt, carouselAt, tossAt } from '../../art/town/rides';

it('keeps six distinct local visitors on one continuous loop', () => {
  for (let t = 0; t < 48; t += 0.125) {
    const { cabins, swings, walkers } = fairgroundAt(t);
    const seeds = [...cabins, ...swings, ...walkers].map(v => v.seed).filter(s => s !== undefined);
    expect(seeds).toHaveLength(6);
    expect(new Set(seeds).size).toBe(6);
  }
  expect(fairgroundAt(48)).toEqual(fairgroundAt(0));
});

it('boards a stopped cabin, circles, exits, swings and walks back to the same loading point', () => {
  const seed = fairgroundAt(0).cabins[0].seed;
  expect(seed).toBeDefined();
  const walker = (t: number) => fairgroundAt(t).walkers.find(v => v.seed === seed);
  expect(fairgroundAt(0).cabins[0].y).toBe(32);
  expect(fairgroundAt(8).cabins[0]).toMatchObject({ y: -32, seed });
  expect(fairgroundAt(14.9).cabins[0]).toMatchObject({ y: 32, seed });
  expect(walker(15)).toMatchObject({ x: 281, y: -36 });
  expect(walker(23)).toMatchObject({ x: 365, dir: 'up' });
  expect(fairgroundAt(24).swings[0]).toMatchObject({ seed, angle: 0 });
  expect(Math.abs(fairgroundAt(26).swings[0].angle)).toBeGreaterThan(0.6);
  expect(fairgroundAt(37.99).swings[0].angle).toBeCloseTo(0);
  expect(walker(38)).toMatchObject({ x: 365, y: swingDeck.rest });
  expect(walker(47.999)?.x).toBeCloseTo(281, 1);
  expect(walker(47.999)?.y).toBeCloseTo(-36, 1);
});

it('holds the carousel at the platform and keeps the riders in depth order', () => {
  expect(carouselAt(10)).toEqual(carouselAt(11.9));
  for (let t=0;t<24;t+=.25) {
    const horses = carouselAt(t);
    expect(horses.filter(h=>h.seed)).toHaveLength(3);
    expect(horses.every((h,i)=>!i || horses[i-1].z<=h.z)).toBe(true);
  }
});
it('alternates throwers and lands on all three pegs', () => {
  expect([2,5,8].map(t=>tossAt(t).x)).toEqual([0,10,-10]);
  expect(tossAt(0).player).not.toBe(tossAt(3).player);
  expect(tossAt(.6).y).toBeLessThan(-5);
});

it('keeps the moving rim lamps outside the observation glass for a full turn',()=>{
  expect(paintedLights('wheelCabin',13,8)).toHaveLength(1);
  for(let step=0;step<16*30;step++){
    const cars=wheelCars(fairgroundAt(step/30).cabins);
    const lights=exposedBulbs(cars);
    expect(lights.length).toBeGreaterThan(0);
    expect(lights.every(light=>cars.every(car=>
      Math.abs(light.x-car.x)>7 || light.y<car.y-5 || light.y>car.y+8))).toBe(true);
  }
});

it('separates the ride transfers from the public walk and each other for an entire circuit',async()=>{
  const {midway}=await import('../../art/town/rides');
  const {groundPitch}=await import('../../art/town/projection');
  const {cityScale}=await import('../../art/town/cityScale');
  const rise=cityScale.standingHeight/(cityScale.plan*groundPitch);
  for(let frame=0;frame<48*30;frame++){
    const {walkers}=fairgroundAt(frame/30);
    for(const [i,walker] of walkers.entries()){
      if(walker.x>=midway.west && walker.x<=midway.east){
        expect(midway.walk-walker.y).toBeGreaterThan(rise);
      }
      for(const other of walkers.slice(i+1)){
        expect(Math.hypot(walker.x-other.x,walker.y-other.y)).toBeGreaterThan(7);
      }
    }
  }
});

it('keeps arrivals and departures clear of occupied swing seats through both handovers',()=>{
  for(let frame=0;frame<48*30;frame++){
    const {swings,walkers}=fairgroundAt(frame/30);
    for(const seat of swings){
      if(seat.seed===undefined)continue;
      const rider=swingPose(seat.x,seat.angle);
      for(const person of walkers){
        if(Math.abs(rider.x-person.x)<8)expect(Math.abs(person.y-rider.y)).toBeGreaterThan(17.5);
      }
    }
  }
});

it('sorts the return lane behind the support posts and keeps feet clear over 48 seconds',async()=>{
  const {strings,walkerLayer}=await import('../../art/town/greenway');
  const {fairParts}=await import('./headlands');
  const layers=new Map(fairParts.map(([name,,feet])=>[name,feet]));
  for(let frame=0;frame<48*30;frame++){
    for(const {x,y} of fairgroundAt(frame/30).walkers){
      const depth=layers.get(walkerLayer(x,y))!;
      for(const [left,right,base] of strings)for(const post of [left,right]){
        if(Math.abs(x-post)>6)continue;
        expect(Math.hypot(x-post,y-base)).toBeGreaterThan(5);
        expect(depth<base).toBe(y<base);
      }
    }
  }
});

it('keeps the ride cast attached through every handoff and substitutes after hiring',async()=>{
  const {fairNames}=await import('../../../../shared/residents');
  const {fairSlots,fairPositions}=await import('../../art/town/rides');
  const {fairLook,registerFairResidents}=await import('./fairResidents');
  const {localVisits}=await import('./localVisits');
  const roster=localVisits();
  roster.sync(new Set(),false);
  const feet=new Map<string,{x:number;y:number}>();
  const ids=fairNames.map(name=>'resident/'+name);
  for(let n=0;n<=48*30;n++){
    const t=n/30;
    const prev=new Map(feet);
    feet.clear();
    registerFairResidents(t,roster.outdoor,feet,ids[0]);
    if(feet.size!==11)throw Error('missing fair visitor at '+t);
    for(const id of ids){
      const p=feet.get(id)!,last=prev.get(id);
      if(last && Math.hypot(p.x-last.x,p.y-last.y)>5)throw Error(id+' jumped at '+t);
    }
  }
  expect(fairPositions(0)).toEqual(fairPositions(48));
  expect(registerFairResidents(2,roster.outdoor,feet,ids[9])).toBe('1 – 0');
  roster.sync(new Set([fairNames[0]]),false);
  feet.clear();
  registerFairResidents(0,roster.outdoor,feet,'');
  expect(feet.has(ids[0])).toBe(false);
  expect(fairLook(fairSlots[0],roster.outdoor)).toBeUndefined();
  expect(fairLook(fairSlots[1],roster.outdoor)).toBeDefined();
  roster.sync(new Set(),true);
  feet.clear();
  registerFairResidents(0,roster.outdoor,feet,'');
  expect(feet.size).toBe(0);
});

it('counts only landed rings and starts the next eight throws level',async()=>{
  const {midwayGame}=await import('../../art/town/rides');
  const results=new Set<string>();
  for(let n=0;n<64;n++){
    const before=midwayGame(3*n+1),after=midwayGame(3*n+2);
    if(n%8===0)expect(before.score).toEqual([0,0]);
    const score=[...before.score];
    if(after.hit)score[n%2]++;
    expect(after.score).toEqual(score);
    expect(after.settled).toBe(true);
    results.add(after.player+'-'+after.hit);
  }
  expect(results.size).toBe(4);
});

it('keeps the sliding carousel poles under the roof across the complete ride',async()=>{
  const {saddle,poleSpan,carouselEave}=await import('../../art/town/rides');
  for(let i=0;i<24*30;i++)for(const horse of carouselAt(i/30)){
    const {y}=saddle(horse.x,horse.y);
    const {top,length}=poleSpan(y);
    if(y-1+top!==carouselEave || top+length!==4 || length<=0)
      throw Error('Detached pole at '+i/30);
  }
});

it('lights only the winning peg between a hit and the next throw',async()=>{
  const {midwayGame,prizePulse}=await import('../../art/town/rides');
  let wins=0,misses=0;
  for(let i=0;i<32;i++){
    const t=i*3;
    expect(prizePulse(t+1,midwayGame(t+1))).toBe(0);
    const shot=midwayGame(t+2);
    const pulse=prizePulse(t+2,shot);
    if(shot.hit){
      wins++;
      expect([-10,0,10]).toContain(shot.x);
      expect(pulse).toBeGreaterThan(.8);
    }else{
      misses++;
      expect(pulse).toBe(0);
    }
    expect(prizePulse(t+3,midwayGame(t+3))).toBe(0);
  }
  expect(Math.min(wins,misses)).toBeGreaterThan(0);
});
