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
