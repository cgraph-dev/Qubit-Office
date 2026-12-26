import { streetMechanism } from './automaticDoor';
import { bays, maintenanceLift, parkedDepth, serviceLots } from './serviceDoors';
import { groundPitch } from '../../art/town/projection';
import { it, expect } from 'vitest';
import { lines, timetable } from './journeys';
import { garageCrossingY, apronGuides, receivingBay, transferAt, serviceGate, motorShoulder, dispatchAt, fireControl, servicePeriod, serviceTraffic } from './dispatch';

it('opens each shutter, drives continuously, stays to work and returns before closing', () => {
  for (const site of ['fire', 'depot'] as const) {
    const parked = dispatchAt(site, 0);
    const duration = servicePeriod[site];
    let prev = parked;
    let stops = 0;
    for (let i = 1; i <= duration * 30; i++) {
      const p = dispatchAt(site, i / 30);
      if (p.progress === 1) expect(p.lift).toBe(0);
      if (p.progress && Math.hypot(p.x - parked.x, p.y - parked.y) <= 24) expect(p.lift).toBe(1);
      expect(Math.hypot(p.x - prev.x, p.y - prev.y)).toBeLessThan(1.2);
      if (p.progress === 1) stops++;
      prev = p;
    }
    expect(stops).toBeGreaterThanOrEqual(180);
    expect(prev).toEqual(parked);
  }
  expect(dispatchAt('fire', 13)).toMatchObject({ x: 1165, y: 605, call: 'motor' });
  expect(dispatchAt('fire', 49)).toMatchObject({ x: 1078, y: 605, call: 'hydrant' });
  expect(dispatchAt('depot', 9)).toMatchObject({ x: 275, y: 654 });
});
it('holds walkers at the service crossing only while it is occupied', () => {
  const p = { x: 420, y: 1248, route: [428, 1248] };
  expect(serviceTraffic(1)(p)).toBe(true);
  expect(serviceTraffic(1)({ ...p, x: 428, route: [436, 1248] })).toBe(false);
  expect(serviceTraffic(8)(p)).toBe(false);
});

it('fits each truck under the lintel and clears both jambs on the way out and back', () => {
  for (const id of ['fire', 'depot'] as const) {
    const [x, y, w, h] = serviceLots[id];
    const { width, height, offset } = bays[id];
    const lane = x + offset;
    expect(width).toBeLessThanOrEqual(17);
    expect(width).toBeGreaterThan(8.5);
    expect(height).toBeGreaterThan((parkedDepth + (48 * 0.86 + 36 * 0.68) / 4) * groundPitch);
    expect(height).toBeLessThanOrEqual(30);
    expect(dispatchAt(id, 0)).toMatchObject({ x: lane, y: y - parkedDepth, lift: 0 });
    for (let frame = 0; frame < servicePeriod[id] * 60; frame++) {
      const p = dispatchAt(id, frame / 60);
      if (p.y > y + 14 || p.y < y - h - 14) continue;
      for (const u of [-12, 12])
        for (const v of [-4.25, 4.25]) {
          const a = p.x + u * Math.cos(p.angle) - v * Math.sin(p.angle);
          const b = p.y + u * Math.sin(p.angle) + v * Math.cos(p.angle);
          if (b < y && b > y - h && Math.abs(a - x) < w / 2)
            expect(Math.abs(a - lane), id).toBeLessThan(width / 2);
        }
    }
  }
});

it('keeps both crosswalks clear during service and holds new arrivals on the approach', () => {
  for (const [x, stop] of [
    [1184, 13],
    [1100, 49],
  ]) {
    const waiting = { x: x * 2, y: 1184, route: [x * 2, 1192] };
    expect(serviceTraffic(stop - 3)(waiting)).toBe(true);
    expect(serviceTraffic(stop - 3)({ ...waiting, y: 1192 })).toBe(false);
    expect(serviceTraffic(stop)(waiting)).toBe(false);
    expect(Math.abs(dispatchAt('fire', stop).x - x)).toBeGreaterThan(12 + 6);
  }
});

it('stays parked without reports and can answer the same site twice', () => {
  const fire = fireControl(() => 1);
  const idle = fire.advance(13, [], []);
  expect(idle).toBeNull();
  expect(dispatchAt('fire', 13, idle)).toMatchObject({ progress: 0, lift: 0 });
  for (const t of [14, 65]) {
    fire.report('hydrant');
    const active = fire.advance(t, [], []);
    expect(dispatchAt('fire', t + 17, active)).toMatchObject({ x: 1078, call: 'hydrant' });
    expect(fire.advance(t + 41, [], [])).toBeNull();
  }
});

it('queues simultaneous local reports, deduplicates repeats and isolates each map', () => {
  const vehicles = Array.from({ length: 16 }, (_, i) => ({ x: 2278 + i, y: 1210 }));
  const people = Array.from({ length: 24 }, (_, i) => ({ x: 2104 + i, y: 1210 }));
  const fire = fireControl(() => 0.04);
  const other = fireControl(() => 0.04);
  expect(other.advance(1, [], [])).toBeNull();
  const first = fire.advance(1, people, vehicles);
  expect(first).toEqual({ call: 'motor', start: 1 });
  fire.report('motor');
  fire.report('hydrant');
  expect(fire.advance(32, [], [])).toEqual(first);
  expect(fire.advance(33, [], [])).toEqual({ call: 'hydrant', start: 33 });
  expect(fire.advance(73, [], [])).toBeNull();
});

it('holds the engine short of occupied stripes, then resumes without jumping', () => {
  const fire = fireControl(() => 1);
  fire.report('motor');
  const crossing = [{ x: 2368, y: 1210 }];
  let active = fire.advance(0, crossing, []);
  for (let frame = 1; frame <= 360; frame++) active = fire.advance(frame / 30, crossing, []);
  const held = dispatchAt('fire', 12, active);
  expect(held.x).toBeGreaterThanOrEqual(1184 + 20);
  expect(held.x).toBeLessThan(1184 + 22);
  expect(serviceTraffic(12, active)({ x: 2368, y: 1184, route: [2368, 1192] })).toBe(true);
  expect(serviceTraffic(12, active)({ x: 2368, y: 1210, route: [2368, 1218] })).toBe(false);
  active = fire.advance(12.05, [], []);
  const resumed = dispatchAt('fire', 12.05, active);
  expect(held.x - resumed.x).toBeGreaterThan(0);
  expect(held.x - resumed.x).toBeLessThan(2);
  expect(fire.advance(49, [], [])).toBeNull();
});

it('keeps the stalled car out of scheduled bus turns for the entire call', () => {
  for (const line of lines.keys()) {
    const gap = timetable(line).lane.reduce((min, p) =>
      Math.min(min, Math.hypot(p.x - motorShoulder.x, p.y - motorShoulder.y)), Infinity);
    expect(gap).toBeGreaterThan(20);
  }
});

it('opens restricted gates only for the assigned truck and clears both axles on return', () => {
  const fire = fireControl(() => 1);
  fire.report('prison');
  const incident = fire.advance(0, [], []);
  expect(dispatchAt('fire',26,incident)).toMatchObject({x:990,y:686});
  expect(fire.advance(58,[],[])).toBeNull();
  for(const id of ['fire','depot'] as const) {
    let count = 0;
    for(let frame=0;frame<58*30;frame++) {
      const t=frame/30;
      const truck = dispatchAt(id,t,incident);
      const gate = serviceGate(id,t,incident);
      if(Math.hypot(truck.x-gate.x,truck.y-gate.y)<19) {
        expect(gate.open).toBe(1);
        count++;
      }
      expect(serviceGate('fire',t,null).open).toBe(0);
    }
    expect(count).toBeGreaterThan(60);
  }
});

it('separates staff entrances from maintenance shutters and eases both stops', () => {
  for (const site of ['fire', 'depot']) expect(streetMechanism(site)).toBe('slide');
  const cycle = 2 * Math.PI / .63;
  expect(maintenanceLift(0)).toBe(1);
  expect(maintenanceLift(cycle / 2)).toBe(0);
  expect(maintenanceLift(cycle)).toBe(1);
  for (let frame = 1; frame <= 600; frame++) {
    const delta = maintenanceLift(frame / 60) - maintenanceLift((frame - 1) / 60);
    expect(Math.abs(delta)).toBeLessThan(.025);
  }
});

it('holds both T1 approaches before the road or track and lets walkers clear the deck',()=>{
  for(const time of [2,4,30,35.9]){
    const hold=serviceTraffic(time,null);
    expect(hold({x:216,y:584,route:[216,592]})).toBe(true);
    expect(hold({x:216,y:688,route:[216,680]})).toBe(true);
    expect(hold({x:216,y:624,route:[216,616]})).toBe(false);
    expect(hold({x:216,y:584,route:[224,584]})).toBe(false);
  }
  expect(serviceTraffic(14,null)({x:216,y:688,route:[216,680]})).toBe(false);
});

it('keeps the loading cart off both truck routes until the truck is parked',()=>{
  let loaded=false;
  for(let frame=0;frame<servicePeriod.depot*24;frame++){
    const t=frame/24;
    const cart=transferAt(t);
    for(const bypass of [true,false]){
      const truck=dispatchAt('depot',t,null,bypass);
      if(cart.x>224 || cart.loaded){
        expect(truck.x).toBe(receivingBay.x);
        expect(truck.y).toBe(receivingBay.stop);
        expect(cart.x+7).toBeLessThanOrEqual(truck.x-7);
        expect(serviceGate('depot',t,null,bypass).open).toBe(1);
      }
    }
    loaded ||= cart.loaded;
  }
  expect(loaded).toBe(true);
  expect(transferAt(6).x).toBe(224);
  expect(transferAt(9)).toMatchObject({x:261,loaded:true});
  expect(transferAt(12)).toEqual(transferAt(6));
});

it('stops cargo lane paint before the crossings, gate and bumper',()=>{
  for(const [[a,b],[x,y]] of apronGuides){
    if(a===x){
      expect(b).toBeGreaterThan(garageCrossingY+3);
      expect(y).toBeLessThan(621);
    }else{
      expect(a).toBeGreaterThan(229);
      expect(x).toBeLessThan(receivingBay.x-16);
    }
  }
  expect(receivingBay.bumper).toBeGreaterThan(receivingBay.stop+8);
});
