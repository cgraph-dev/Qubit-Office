import { annexOffset, annexPitch } from './expansion';
import { overlooks, bridgeY, boardwalkX } from './zooPath';
import { memorial } from './sanctuary';
import { expect, it } from 'vitest';
import {
  approach,
  approachTime,
  localVisit,
  outdoorDuration,
  excursion,
  frontageStop,
  hasExcursion,
} from './excursions';
import { lots, walking } from './harbor';
import { outdoors } from './outdoors';

it('gives every harbor destination an outdoor routine or a staffed sports or park scene', () => {
  const dedicated = new Set<string>([...outdoors, 'court', 'football', 'pingpong']);
  for (const [id, [x, y, w, h]] of Object.entries(lots)) {
    expect(hasExcursion(id), id).toBe(!dedicated.has(id));
    if (dedicated.has(id)) continue;
    expect(excursion(id, 4, 5)?.pose, id).not.toBe('walk');
    const end = excursion(id, 9, 0);
    expect(end, id).toMatchObject({ x: 0, y: 0 });
    const dx = frontageStop(id);
    if (dx) {
      expect(excursion(id, 4, 5)?.x, id).toBe(dx);
      for (let d = 0; d <= Math.abs(dx); d += 8)
        expect(walking.walkable((x + Math.sign(dx) * d) / 8, y / 8), id).toBe(true);
    }
    for (let i = 0; i <= 90; i++) {
      const pt = excursion(id, i / 10, 9 - i / 10)!;
      expect(Math.abs(pt.x) <= w / 2 && pt.y <= 0 && pt.y >= -h, id).toBe(true);
    }
  }
});
it('walks both ways between the public gate and the recessed building entrance', () => {
  for (const id of ['base', 'island', 'trailers', 'vice', 'cemetery', 'dungeon', 'port']) {
    const duration = approachTime(id);
    const [, , w, h] = lots[id];
    expect(approach(id, 0)).toMatchObject({ x: 0, y: 0 });
    const door = approach(id, duration)!;
    const enter = localVisit(id, outdoorDuration(id))!;
    expect(enter.x, id).toBeCloseTo(door.x);
    expect(enter.y, id).toBeCloseTo(door.y);
    let prev = localVisit(id, 0)!;
    for (let i = 1; i <= 100; i++) {
      const now = localVisit(id, (i / 100) * outdoorDuration(id))!;
      expect(Math.hypot(now.x - prev.x, now.y - prev.y), id).toBeLessThan(6);
      prev = now;
    }
    expect(approach(id, duration)!.y).toBeLessThan(-30);
    for (let i = 0; i <= 50; i++) {
      const time = (i / 50) * duration;
      const a = approach(id, time)!,
        b = approach(id, duration - time, true)!;
      expect(a.x, id).toBeCloseTo(b.x);
      expect(a.y, id).toBeCloseTo(b.y);
      expect(Math.abs(a.x) <= w / 2 && a.y <= 0 && a.y >= -h, id).toBe(true);
    }
  }
});

import { zooTour, gardenVisit, staysOutside, visitLength, returnToGate } from './excursions';
import { collapse, guardPose } from './incidents';

it('keeps walkers on both sides of each frontage and returns open air visitors without hiding', () => {
  for (const [id, [x, y, w, h]] of Object.entries(lots)) {
    if (!hasExcursion(id)) continue;
    const len = visitLength(id);
    let prev = gardenVisit(id, 0)!;
    for (let i = 1; i <= 1200; i++) {
      const pt = gardenVisit(id, (len * i) / 1200)!;
      expect(Math.hypot(pt.x - prev.x, pt.y - prev.y), id).toBeLessThan(10);
      if (id === 'zoo' && pt.x < -w / 2) {
        const u=(x+pt.x)/2-annexOffset[0], v=((y+pt.y)/2-annexOffset[1])/annexPitch;
        const bridge = Math.abs(v-bridgeY)<1e-6 && u>=boardwalkX;
        const spine = Math.abs(u-boardwalkX)<1e-6 && v>=overlooks[0][1] && v<=overlooks[3][1];
        const branch = overlooks.some(([a,b])=>Math.abs(v-b)<1e-6 && u>=a && u<=boardwalkX);
        expect(bridge || spine || branch, 'western habitat walk').toBe(true);
      } else if (id === 'cemetery' && pt.y > 0) {
        const center = 2 * memorial.x + memorial.w;
        const aisle = Math.abs(x + pt.x - center) < 1e-6;
        const crossing = pt.y === 80 && pt.x >= -44 && pt.x <= 44;
        const shrine = pt.x === -44 && pt.y >= 35 && pt.y <= 80;
        const flowers = pt.x === 44 && pt.y >= 60 && pt.y <= 80;
        expect(aisle || crossing || shrine || flowers, 'memorial paving').toBe(true);
        expect(y + pt.y).toBeLessThanOrEqual(2 * (memorial.y + memorial.h - 10));
      } else {
        expect(Math.abs(pt.x) <= w / 2 && pt.y <= 0 && pt.y >= -h, id).toBe(true);
      }
      if (frontageStop(id)) expect(walking.walkable(Math.round((x + pt.x) / 8), y / 8), id).toBe(true);
      prev = pt;
    }
    const stop = staysOutside(id) ? undefined : approach(id, 0, true);
    expect(prev.x, id).toBeCloseTo(stop?.x ?? 0);
    expect(prev.y, id).toBeCloseTo(stop?.y ?? 0);
  }
  expect(staysOutside('cemetery')).toBe(true);
  expect(gardenVisit('cemetery', visitLength('cemetery') - 6)).toMatchObject({ y: 152, pose: 'raise_hand' });
  expect(gardenVisit('cemetery', visitLength('cemetery'))!.y).toBeCloseTo(0);
  expect(gardenVisit('cemetery', 10)).toMatchObject({ pose: 'raise_hand', x: 40 });
});
it('times the recovery and skills to the encounter', () => {
  expect([0, 2.5, 4, 6, 8.5, 12].map(collapse)).toEqual([0, 0, 1, 1, 0, 0]);
  expect([3, 4, 4.7, 5.6].map(guardPose)).toEqual(['raise_hand', 'use', 'raise_hand', 'cheer']);
});

it('takes a zoo photo at the pond and feeds the animals from the opposite path', () => {
  expect(gardenVisit('zoo', 4)).toMatchObject({ pose: 'use', dir: 'up', x: 106, y: -104 });
  expect(gardenVisit('zoo', 13)).toMatchObject({ pose: 'raise_hand', dir: 'up', x: -124, y: -104 });
  expect(gardenVisit('zoo', visitLength('zoo'))).toMatchObject({ x: 0, y: 0 });
});

it('keeps the island visitor out of the planters and water, and the camper clear of the fire', () => {
  for (const id of ['island', 'trailers']) {
    const [, , w, h] = lots[id];
    for (let tick = 0; tick <= 500; tick++) {
      const pt = gardenVisit(id, (visitLength(id) * tick) / 500)!;
      // Reverse the exterior art projection to compare feet with fixture bounds.
      const island = id === 'island';
      const x = (pt.x / w + 0.5) * (island ? 224 : 148);
      const y = (pt.y / h + 1) * (island ? 108 : 128);
      if (island) {
        expect(x >= 86 && x < 142).toBe(true);
        for (const u of [90, 129]) expect(x >= u && x < u + 6 && y >= 80 && y < 88).toBe(false);
      } else {
        expect((x > 53 && x < 98) || y < 86).toBe(true);
      }
    }
  }
  expect(gardenVisit('trailers', 9)).toMatchObject({ dir: 'left', pose: 'raise_hand', held: 'coffee' });
  expect(gardenVisit('island', 12)).toMatchObject({ dir: 'left', pose: 'drink', held: 'water' });
});

import { eastLots, yardCart } from './eastLots';

it('matches entry and exit feet to all seven painted eastern thresholds', () => {
  for (const [
    site,
    {
      art: [width, height],
      door: [u, v],
    },
  ] of Object.entries(eastLots)) {
    const [, , w, h] = lots[site];
    const enter = gardenVisit(site, visitLength(site))!;
    const exit = approach(site, 0, true)!;
    for (const point of [enter, exit]) {
      expect((point.x / w + 0.5) * width, site).toBeCloseTo(u);
      expect((point.y / h + 1) * height, site).toBeCloseTo(v);
    }
    expect(approach(site, approachTime(site), true)).toMatchObject({ x: 0, y: 0 });
  }
});

it('keeps the moving yard cart clear of the second garden stop', () => {
  const {
    art: [width],
  } = eastLots.base;
  const [, , w] = lots.base;
  const feet = gardenVisit('base', 9)!;
  for (let i = 0; i <= 360; i++) {
    expect(yardCart(i / 60) - 9).toBeGreaterThan((feet.x / w + 0.5) * width + 6);
    expect(yardCart(i / 60) + 11).toBeLessThan(131); // First crate on the east edge
  }
});

it('redirects visitors from every phase of all forty yards to the street without jumping', () => {
  const yards = Object.keys(lots).filter(hasExcursion);
  expect(yards).toHaveLength(40);
  for (const site of yards) {
    for (let i=0;i<=80;i++) {
      const elapsed=visitLength(site)*i/80;
      const pos=gardenVisit(site,elapsed)!;
      const back=returnToGate(site,elapsed);
      if (Math.hypot(pos.x,pos.y)<1e-6) {
        expect(back).toBeUndefined();
        continue;
      }
      expect(back, site+' at '+elapsed).toBeDefined();
      const {duration,at}=back!;
      const start=at(0);
      // Changing destination twice reverses the travelled portion only.
      const outward = at(duration * 0.6);
      const inward = at(duration * 0.4, true);
      expect(Math.hypot(outward.x - inward.x, outward.y - inward.y), site).toBeLessThan(1e-6);
      const resume = gardenVisit(site, back!.resumeAge)!;
      const rejoined = at(duration, true);
      expect(Math.hypot(resume.x - rejoined.x, resume.y - rejoined.y), site).toBeLessThan(1e-6);
      expect(Math.hypot(start.x-pos.x,start.y-pos.y), site).toBeLessThan(1e-6);
      const end=at(duration);
      expect(Math.hypot(end.x,end.y),site).toBeLessThan(1e-6);
      let prev=start;
      for(let j=1;j<=20;j++){
        const next=at(duration*j/20);
        if(Math.hypot(next.x-prev.x,next.y-prev.y)>43*duration/20+1e-6) throw Error('Jump at '+site);
        prev=next;
      }
    }
  }
});

it('studies the western altar and activates the eastern one before walking through the arch', () => {
  expect(gardenVisit('dungeon', 4)).toMatchObject({ held: 'book', x: -52, y: -64 });
  expect(gardenVisit('dungeon', 10)).toMatchObject({ pose: 'raise_hand', x: 52, y: -64 });
  expect(gardenVisit('dungeon', visitLength('dungeon'))!.y).toBeCloseTo(-132);
});

it('reaches all four feeding rails on one automatic visit and returns via the bridge', () => {
  const stops = new Set<number>();
  for (let t=0;t<visitLength('zoo');t+=0.1) {
    const stop=zooTour(t);
    if(stop?.index === undefined) continue;
    const [x,y]=overlooks[stop.index];
    expect(stop.feet).toMatchObject({x:(x+annexOffset[0])*2-lots.zoo[0],y:expect.closeTo((y*annexPitch+annexOffset[1])*2-lots.zoo[1],9),pose:'raise_hand'});
    stops.add(stop.index);
  }
  expect([...stops]).toEqual([0,1,2,3]);
});

import { stopLine } from './yardBreak';

it('gives each courtyard a second stop with its own local line and releases the pose on departure', () => {
  for (const site of Object.keys(lots).filter(hasExcursion)) {
    expect(stopLine(site), site).toBeTruthy();
    let reached = false;
    for (let t = 6.2; t < visitLength(site); t += 0.2) {
      const pose = gardenVisit(site, t);
      if (pose && 'pauseAge' in pose && typeof pose.pauseAge === 'number' && pose.pauseAge > 1) {
        reached = true;
        break;
      }
    }
    expect(reached, site).toBe(true);
    expect(gardenVisit(site, visitLength(site))?.pose, site).toBe('walk');
  }
  expect(new Set(overlooks.map((_, i) => stopLine('zoo', i))).size).toBe(4);
});

it('keeps visitors in the marked walkways between the caravan and parade yard fixtures',()=>{
  for(const id of ['base','trailers']){
    const {art:[width,height],door:[door,sill]}=eastLots[id];
    const [,,w,h]=lots[id];
    for(let i=0;i<=500;i++){
      const point=gardenVisit(id,visitLength(id)*i/500)!;
      const x=(point.x/w+.5)*width, y=(point.y/h+1)*height;
      const main=Math.abs(x-74)<.01;
      const side=id==='base'
        ? Math.abs(y-123)<.01 && x>=48 && x<=85
        : (Math.abs(y-99)<.01 && x>=57 && x<=92) ||
          (Math.abs(y-81)<.01 && x>=73 && x<=108) ||
          (Math.abs(x-door)<.01 && y<=81.01);
      expect(y>=sill-.01 && (main||side),id).toBe(true);
    }
  }
});

it('leaves room for staff steps, bench and fixture between service driveways', async () => {
  const { bays } = await import('./serviceDoors');
  for (const id of ['fire', 'depot'] as const) {
    const stop = Math.abs(frontageStop(id));
    const { offset, width } = bays[id];
    expect(stop - 10).toBeGreaterThanOrEqual(2 * (13 + 2));
    expect(stop + 14 + 10).toBeLessThan(2 * (offset - width / 2 - 2));
  }
});
