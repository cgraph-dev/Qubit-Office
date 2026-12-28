import { expressY } from './terminalPlan';
import { resortCrossings, terminalExpress } from './expansion';
import { lines, timetable, vehicleAt } from './journeys';

import { it, expect } from 'vitest';
import { walking, streetFleet } from './harbor';
import { advanceWalker, traffic, zebras } from './yielding';

it('connects each painted crossing to both curbs', () => {
  for (const { x, y, verticalRoad: v } of zebras)
    for (let i = -3; i <= 3; i++)
      expect(walking.walkable(Math.round(x / 4) + (v ? i : 0), Math.round(y / 4) + (v ? 0 : i))).toBe(true);
});

const lane = Array.from({ length: 800 }, (_, x) => ({ x, y: 618 }));
const walker = { x: 1000, y: 1204, route: [1000, 1212] };
it('queues cars behind the stop line and releases them after the crossing clears', () => {
  const {
    advance,
    fleets: [cars],
  } = traffic([lane], [4], []);
  for (let i = 0; i < 450; i++) advance(1 / 30, [walker]);
  expect(cars[2].position).toBeCloseTo(475);
  expect(cars[2].position - cars[1].position).toBeGreaterThanOrEqual(42);
  advance(1 / 30, []);
  expect(cars[2].position).toBeGreaterThan(475);
});
it('lets a car already crossing clear before a walker steps out', () => {
  const {
    advance,
    fleets: [cars],
  } = traffic([lane], [4], []);
  cars[2].position = 490;
  expect(advance(0, [walker]).has(walker)).toBe(true);
  for (let i = 0; i < 60; i++) advance(1 / 30, [walker]);
  expect(advance(0, [walker]).has(walker)).toBe(false);
});
it('stops reverse traffic at the opposite curb', () => {
  const { advance, fleets } = traffic([[], [], [], lane], [0, 0, 0, 2], lane);
  const car = fleets[3][1];
  car.position = 260;
  for (let i = 0; i < 180; i++) advance(1 / 30, [walker]);
  expect(car.position).toBeCloseTo(276);
});

it('shows clearance before walk, then releases traffic after the pedestrian leaves', () => {
  const sim = traffic([lane], [1], []);
  const zebra = zebras.findIndex((z) => z.x === 500 && z.y === 618);
  expect(sim.served.has(zebra)).toBe(true);
  expect(sim.phase(zebra)).toBe('drive');
  const car = sim.fleets[0][0];
  car.position = 490;
  sim.advance(0, [walker]);
  expect(sim.phase(zebra)).toBe('clear');
  car.position = 530;
  expect(sim.advance(0, [walker]).has(walker)).toBe(false);
  expect(sim.phase(zebra)).toBe('walk');
  sim.advance(0, []);
  expect(sim.phase(zebra)).toBe('drive');
});

it('holds a late approach at an occupied crossing and lets the walker finish', () => {
  const sim = traffic([lane], [1], []);
  const car = sim.fleets[0][0];
  car.position = 478;
  const crossing = { x: 1000, y: 1236, route: [1000, 1244] };
  expect(sim.advance(0.08, [crossing], [{ x: 1000, y: 1236 }]).has(crossing)).toBe(false);
  expect(car.position).toBe(478);
});

it('checks incoming scheduled vehicles before a walker steps off the curb', () => {
  const sim = traffic([lane], [1], []);
  const forecast = (dt: number) => [{ x: 880 + 72 * dt, y: 1224 }];
  expect(sim.advance(0, [walker], [], forecast).has(walker)).toBe(true);
  expect(sim.advance(0, [walker]).has(walker)).toBe(false);
});

it('takes the distributor at the shared seam and rejoins the normal loop next lap', () => {
  const shortcut = lane.slice(0, 600);
  const sim = traffic([[], [], [], [], lane], [0, 0, 0, 0, 1], [], shortcut);
  const car = sim.fleets[4][0];
  car.position = 799;
  sim.advance(0.08, [], [{ x: 4500, y: 736 }]);
  expect(car.lane.points).toBe(shortcut);
  expect(car.position).toBeCloseTo(0.92);
  car.position = 599;
  sim.advance(0.08, []);
  expect(car.lane.points).toBe(lane);
});

it('keeps the zebra clear behind a queue even before a pedestrian arrives', () => {
  const sim = traffic([lane], [2], []);
  const [approach, leader] = sim.fleets[0];
  approach.position = 475;
  leader.position = 540;
  sim.advance(0.08, []);
  expect(approach.position).toBe(475);
  leader.position = 580;
  sim.advance(0.08, []);
  expect(approach.position).toBeGreaterThan(475);
});

it('advances wheel distance continuously over a lap and freezes on pause', () => {
  const sim = traffic([lane], [1], []);
  const car = sim.fleets[0][0];
  car.position = 799;
  sim.advance(0.08, []);
  sim.advance(0, []);
  expect(car.position).toBeCloseTo(0.92);
  expect(car.distance).toBeCloseTo(1.92);
  expect(sim.elapsed).toBeCloseTo(0.08);
});

it('holds both queues at a blocked crossing and drains them after the bus departs', () => {
  const opposite = lane.map(p => ({ ...p, y: 610 }));
  const sim = traffic([[], [], [], lane], [0, 0, 0, 16], opposite);
  const cars = sim.fleets[3];
  for (let j = 0; j < cars.length; j += 2) cars[j].position = (cars[j].position + 750) % 800;
  const bus = { x: 1080, y: 1236, angle: 0 };
  const occupied = { x: 1000, y: 1236, route: [] };
  for (let tick = 0; tick < 1800; tick++) {
    sim.advance(1 / 30, tick < 900 ? [occupied] : [], [bus]);
  }
  // With the exit still blocked by the bus, only the reverse lane drains.
  expect(cars[10].position).toBeCloseTo(475);
  expect(cars[9].speed).toBe(24);
  for (let j = 0; j < cars.length; j += 2) {
    const gap = (cars[(j + 2) % cars.length].position - cars[j].position + 800) % 800;
    expect(gap).toBeGreaterThanOrEqual(42 - 1e-6);
  }
  const before = cars.map(car => car.distance);
  for (let tick = 0; tick < 1800; tick++) sim.advance(1 / 30, []);
  for (const [j, car] of cars.entries()) expect(car.distance - before[j]).toBeGreaterThan(lane.length);
});

it('queues behind a stopped service on the reverse lane and ignores oncoming traffic', () => {
  const sim = traffic([[], [], [], lane], [0, 0, 0, 2], lane);
  const [forward, reverse] = sim.fleets[3];
  const bus = { x: 600, y: 1236, angle: Math.PI };
  for (let tick = 0; tick < 450; tick++) sim.advance(1 / 30, [], [bus]);
  expect(reverse.position).toBeCloseTo(457);
  expect(forward.position).toBeCloseTo(360);
});

it('reserves the eastern return for the main lane on a tie, then releases the bypass', () => {
  const shortcut = lane.slice(0, 600);
  const sim = traffic([[], [], [], [], lane], [0, 0, 0, 0, 2], [], shortcut);
  const [main, bypass] = sim.fleets[4];
  main.position = 340;
  bypass.position = 799;
  sim.advance(0.08, [], [{ x: 4500, y: 736 }]);
  main.position = 340;
  bypass.position = 140;
  let smallestGap = Infinity;
  for (let tick = 0; tick < 450; tick++) {
    sim.advance(1 / 30, []);
    const remaining = bypass.lane.length - bypass.position;
    if (remaining < 425) smallestGap = Math.min(smallestGap, remaining - (main.lane.length - main.position));
  }
  expect(bypass.lane.points).toBe(shortcut);
  expect(bypass.position).toBeGreaterThan(400);
  expect(smallestGap).toBeGreaterThanOrEqual(42 - 1e-6);
  expect(smallestGap).toBeLessThan(60);
});

it('keeps the civic turn open for the other arm when a stopped bus blocks the exit', () => {
  // A single circuit visits the junction twice, first eastbound, then southbound.
  const path = Array.from({ length: 800 }, (_, i) =>
    i < 400 ? { x: 528 + i, y: 301 } : { x: 728, y: i - 299 });
  const sim = traffic([[], path], [0, 2], []);
  const [east, south] = sim.fleets[1];
  east.position = 150;
  south.position = 538;
  const bus = { x: 2 * (728 + 52), y: 602, angle: 0 };
  for (let frame = 0; frame < 180; frame++) {
    sim.advance(1 / 30, [], [bus]);
    expect(east.position).toBeLessThanOrEqual(168);
  }
  expect(south.position).toBeGreaterThan(640);
  for (let frame = 0; frame < 120; frame++) sim.advance(1 / 30, []);
  expect(east.position).toBeGreaterThan(240);
});

it('smooths the last short stride without exceeding the speed limit after a turn', () => {
  const p = { x: 0, y: 0, route: [8, 0, 8, 8, 16, 8] };
  advanceWalker(p, 1 / 30, true);
  advanceWalker(p, 1 / 30, true);
  expect(p.x).toBeCloseTo(5.6);
  advanceWalker(p, 1 / 30, true);
  expect([p.x, p.y]).toEqual([8, 0]);
  advanceWalker(p, 1 / 30, true);
  expect(p.y).toBeCloseTo(3.2);
});

it('brakes identically through a delayed frame and five regular frames', () => {
  const a = traffic([lane], [4], []);
  const b = traffic([lane], [4], []);
  a.advance(0.25, [walker]);
  for(let i=0;i<5;i++) b.advance(0.05, [walker]);
  a.fleets[0].forEach((car,i) => expect(car.position).toBeCloseTo(b.fleets[0][i].position,7));
});

it.each([15, 25, 30, 60])('keeps straight-line walking speed at %i fps without skipping gates', fps => {
  for (const controlled of [true, false]) {
    const route = Array.from({length: 300}, (_, i) => [(i + 1) * 8, 0]).flat();
    const p = { x: 0, y: 0, route };
    for (let i = 0; i < fps * 20; i++) {
      const before = p.x, count = route.length;
      advanceWalker(p, 1 / fps, controlled);
      expect(count - route.length).toBeLessThanOrEqual(2);
      expect(p.x - before).toBeLessThanOrEqual((controlled ? 96 : 39) / fps + 1e-8);
    }
    expect(Math.abs(p.x - 20 * (controlled ? 96 : 39))).toBeLessThan(8);
  }
});

it('recovers after a missed refresh without spending time while paused', () => {
  const p = { x: 0, y: 0, route: Array.from({length: 300}, (_, i) => [(i + 1) * 8, 0]).flat() };
  for (let i = 0; i < 100; i++) {
    for (const ticks of [2, 2, 2, 4, 1, 1]) {
      advanceWalker(p, ticks / 60, true);
      const x = p.x;
      advanceWalker(p, 0, true);
      expect(p.x).toBe(x);
    }
  }
  expect(Math.abs(p.x - 20 * 96)).toBeLessThan(8);
});

it('stops at a new zebra or closed service driveway before spending a partial stride', () => {
  const z = zebras.find(z => !z.verticalRoad)!;
  const x = z.x * 2, y = z.y * 2 - 28;
  const p = { x, y: y - 1, route: [x, y, x, y + 8] };
  advanceWalker(p, 1 / 30);
  expect(p.y).toBe(y);
  const q = {x: 7, y: 0, route: [8, 0, 16, 0]};
  advanceWalker(q, 1 / 30, true, walker => walker.route[0] === 16);
  expect(q.x).toBe(8);
});

it.each([4, 5, 10, 11])('keeps walkers on time at %i fps on clear paths', fps => {
  for (const controlled of [true, false]) {
    const p = { x: 0, y: 0, route: Array.from({length: 150}, (_, i) => [(i + 1) * 8, 0]).flat() };
    for (let i = 0; i < fps * 10; i++) advanceWalker(p, 1 / fps, controlled);
    expect(p.x).toBeCloseTo((controlled ? 96 : 39) * 10);
  }
});

it('rechecks driveways and yields before an unrequested crossing on delayed frames', () => {
  const z = zebras.find(z => !z.verticalRoad)!;
  const x = z.x * 2, y = z.y * 2 - 28;
  const p = { x, y: y - 8, route: [x, y, x, y + 8, x, y + 16] };
  advanceWalker(p, .25, true);
  expect(p.y).toBe(y);
  const q = { x: 0, y: 0, route: [8, 0, 16, 0, 24, 0] };
  advanceWalker(q, .25, true, walker => walker.route[0] === 16);
  expect(q.x).toBe(8);
  advanceWalker(q, .25, true);
  expect(q.x).toBe(24);
  expect(q.route).toEqual([]);
});

it('protects both approaches of each eastern zebra and releases after transit clears', () => {
  const sim = traffic([], [], []);
  expect(resortCrossings).toHaveLength(20);
  expect(resortCrossings.filter(z=>z.y===expressY).map(z=>z.x)).toEqual([2992,3284,3568]);
  for (const {x,y,verticalRoad,reach} of resortCrossings) {
    for(const sign of [-1,1]){
      const center = verticalRoad ? x : y;
      const curb = sign * 4 * (Math.floor((sign*center+reach)/4)+1);
      const point = (n:number) => verticalRoad ? [n*2,y*2] : [x*2,n*2];
      const [u,v] = point(curb);
      const pedestrian = {x:u,y:v,route:point(curb-sign*4)};
      const label = [x,y,sign].join('/');
      expect(walking.walkable(u/8,v/8),label).toBe(true);
      expect(sim.advance(0,[pedestrian],[{x:x*2,y:y*2}]).has(pedestrian),label).toBe(true);
      expect(sim.advance(0,[pedestrian]).has(pedestrian),label).toBe(false);
    }
  }
});

it('reserves the campus crossing before the real express shuttle arrives', () => {
  const sim = traffic([], [], []);
  const line = lines.findIndex(service => service.path===terminalExpress);
  const {period} = timetable(line);
  const p = {x:3284*2,y:388*2,route:[3284*2,384*2]};
  let arrivals = 0;
  for(let t=0;t<period;t+=.25){
    const bus=vehicleAt(line,t,0);
    const later=vehicleAt(line,t+1,0);
    if(Math.abs(later.y/2-368)>12 || Math.abs(later.x/2-3284)>6 || Math.abs(bus.x/2-3284)<=24)continue;
    expect(sim.advance(0,[p],[bus],dt=>[vehicleAt(line,t+dt,0)]).has(p)).toBe(true);
    arrivals++;
  }
  expect(arrivals).toBeGreaterThan(0);
});

it('reserves sparse diversion segments at their crossing, excluding the open route reset', () => {
  const index = zebras.findIndex(z => z.x === 500 && z.y === 618);
  const served = (points: {x:number;y:number}[]) => traffic([points], [1], []).served.has(index);
  expect(served([{x:494,y:604},{x:506,y:632}])).toBe(true);
  expect(served([{x:494,y:600},{x:506,y:604}])).toBe(false);
  expect(served([{x:460,y:618},{x:500,y:560},{x:540,y:618}])).toBe(false);
  const sim = traffic([Array.from({length:100}, (_,i) => ({x:300+4*i,y:618}))], [1], []);
  for (let i=0;i<100;i++) sim.advance(.05,[walker]);
  expect(sim.fleets[0][0].position).toBeCloseTo(25);
});

it('holds the curb when a diverted service crosses between half-second forecasts', () => {
  const sim = traffic([], [], []);
  const forecast = (dt:number) => [{x:1000+240*(dt-.25),y:1236}];
  expect(sim.advance(0,[walker],forecast(0),forecast).has(walker)).toBe(true);
  expect(sim.advance(0,[walker],forecast(1),dt=>forecast(1+dt)).has(walker)).toBe(false);
});

it('stops a diverted north-road car before the 1712 crossing and releases it', () => {
  const { vehicles, paths } = streetFleet();
  const car = vehicles.fleets[3][0];
  const normal = car.lane;
  // Same mainland closure as before the Hillside extension, in plan coordinates.
  const closure=paths[3].find(p=>Math.abs(p.x-1398)<.51 && Math.abs(p.y-176.5)<1);
  expect(closure).toBeDefined();
  vehicles.planClosures([closure!])!();
  vehicles.advance(0, []);
  expect(car.lane).not.toBe(normal);
  const k = car.lane.points.findIndex((p,i,lane) => p.x < 1712 && lane[i+1]?.x >= 1712 && Math.abs(p.y-165)<12);
  expect(k).toBeGreaterThan(40);
  car.position = k - 40;
  const person = {x:3424,y:300,route:[3424,308]};
  for (let i=0;i<100;i++) vehicles.advance(.05,[person]);
  expect(car.position).toBeCloseTo(k-24);
  vehicles.advance(.05,[]);
  expect(car.position).toBeGreaterThan(k-24);
});

it('paints every resort crossing from curb to curb with stripes parallel to traffic',()=>{
  for(const {x,y,verticalRoad,reach,stripes} of resortCrossings){
    const center=verticalRoad?x:y;
    let end=center-reach;
    for(const [u,v,w,h] of stripes){
      const start=verticalRoad?u:v;
      expect(verticalRoad?h:w).toBeGreaterThanOrEqual(12);
      expect(verticalRoad?v+h/2:u+w/2).toBe(verticalRoad?y:x);
      expect(start-end).toBeGreaterThan(0);
      expect(start-end).toBeLessThan(2);
      end=start+(verticalRoad?w:h);
    }
    expect(center+reach-end).toBeGreaterThan(0);
    expect(center+reach-end).toBeLessThan(1);
  }
});

it('separates the two directions of the farm express and protects its three crossings',()=>{
  const line=lines.findIndex(service=>service.path===terminalExpress);
  const {lane}=timetable(line);
  const sim=traffic([],[],[]);
  const crossings=resortCrossings.filter(z=>z.x>=4072);
  expect(crossings).toHaveLength(3);
  for(const z of crossings){
    const passes=lane.filter(p=>Math.abs(z.verticalRoad?p.y-z.y:p.x-z.x)<1 &&
      Math.abs(z.verticalRoad?p.x-z.x:p.y-z.y)<22);
    const offsets=new Set(passes.map(p=>Math.round(z.verticalRoad?p.x-z.x:p.y-z.y)));
    expect([...offsets].sort((a,b)=>a-b)).toEqual([-10,10]);
    for(const p of passes){
      const curb=z.verticalRoad?[4096,z.y]:[z.x,348];
      const walker={x:2*curb[0],y:2*curb[1],route:[2*curb[0]+(z.verticalRoad?8:0),2*curb[1]+(z.verticalRoad?0:8)]};
      expect(sim.advance(0,[walker],[{x:p.x*2,y:p.y*2}]).has(walker)).toBe(true);
    }
  }
  for(const [i,p] of lane.entries()){
    if(p.x<4048)continue;
    expect(Math.cos(p.angle-lane[(i+1)%lane.length].angle)).toBeGreaterThan(.95);
  }
});

it('waits for the express then walks both directions across each widened approach',()=>{
  const line=lines.findIndex(service=>service.path===terminalExpress);
  const {period,count}=timetable(line);
  const sim=traffic([],[],[]);
  const fleet=(t:number)=>Array.from({length:count},(_,i)=>vehicleAt(line,t,i));
  for(const z of resortCrossings.filter(z=>z.x>=4072)){
    let arrival=0;
    while(arrival<period){
      const bus=vehicleAt(line,arrival,0);
      if(Math.hypot(bus.x/2-z.x,bus.y/2-z.y)<11)break;
      arrival+=.05;
    }
    expect(arrival).toBeLessThan(period);
    for(const sign of [-1,1]){
      const curb=z.verticalRoad?22:20;
      const point=(d:number)=>z.verticalRoad?[2*(z.x+d),2*z.y]:[2*z.x,2*(z.y+d)];
      const [x,y]=point(sign*curb);
      const route:number[]=[];
      for(let d=curb-4;d>=-curb;d-=4)route.push(...point(sign*d));
      const p={x,y,route};
      let waits=0;
      for(let step=0;p.route.length && step<180;step++){
        const t=arrival-1+step*.05;
        const buses=fleet(t);
        const held=sim.advance(.05,[p],buses,dt=>fleet(Math.round((t+dt)*4)/4));
        if(held.has(p))waits++;
        else advanceWalker(p,.05);
        for(const bus of buses){
          const dx=Math.abs(bus.x-p.x)/2,dy=Math.abs(bus.y-p.y)/2;
          if((z.verticalRoad?dx:dy)<8 && (z.verticalRoad?dy:dx)<18)
            throw Error('Express overlap at '+[z.x,z.y,sign,t]);
        }
      }
      expect(waits).toBeGreaterThan(0);
      expect([p.x,p.y]).toEqual(point(-sign*curb));
    }
  }
});
