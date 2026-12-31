import { promenadeBenches, resortTargets } from './resortAccess';
import { shoreActivity } from './expansion';
import { hotelCrossingX } from "./geography";
import { it, expect } from 'vitest';
import { queueEntrances, queueWalkers } from './yielding';
import { lots, network, directions } from './streets';
import { chooseBench, landmarks } from './map';
it('connects every entrance to the original office on walkable paths', () => {
  expect(
    landmarks()
      .map(([k]) => k)
      .sort(),
  ).toEqual(Object.keys(lots).sort());
  for (const [id, [x, y]] of Object.entries(lots)) {
    expect(network.walkable(x / 8, y / 8), id).toBe(true);
    if (id === 'tower') continue;
    const path = directions(x, y, 640, 528);
    expect(path.slice(-2), id).toEqual([640, 528]);
    for (let i = 0; i < path.length; i += 2)
      expect(network.walkable(path[i] / 8, path[i + 1] / 8)).toBe(true);
  }
});

import * as bay from './harbor';
import {groundPitch} from '../../art/town/projection';

it('keeps the refuge bench clear of the projected fire lookout and both crossings',()=>{
  const {x,y,h}=bay.commercialViews.fire;
  const refuge=bay.benches.filter(([u,v])=>u>2*1184 && u<2*1216 && v>2*556 && v<2*592);
  expect(refuge).toHaveLength(1);
  const [u,v]=refuge[0];
  expect(u-15).toBeGreaterThan(2*1184+8);
  expect(u+15).toBeLessThan(x-8);
  // Inspection bounds add 72 units of camera breathing room at the top.
  const crown=y-h/2+72;
  expect((crown-v)*groundPitch).toBeGreaterThan(2);
  const [door,base]=bay.lots.fire;
  expect(bay.directions(u,v,door,base).slice(-2)).toEqual([door,base]);
});
it('connects each harbor entrance to the tower with no overlapping central click targets', () => {
  const entries = Object.entries(bay.lots);
  expect(entries.map(([id]) => id).sort()).toEqual(
    landmarks()
      .map(([id]) => id)
      .sort(),
  );
  const [tx, ty] = bay.lots.tower;
  for (const [id, [x, y, , h]] of entries) {
    expect(bay.walking.walkable(x / 8, y / 8), id).toBe(true);
    if (id !== 'tower') expect(bay.directions(x, y, tx, ty).slice(-2), id).toEqual([tx, ty]);
    for (const [other, [u, v, a, b]] of entries)
      if (id !== other)
        expect(Math.abs(x - u) < a / 2 && y - h / 2 < v && y - h / 2 > v - b, id + ' ' + other).toBe(false);
  }
});
it('keeps all pedestrians outside venue footprints except the public zoo and customs walks', () => {
  for (const [id, [x, y, w, h]] of Object.entries(bay.lots)) {
    for (let u = Math.ceil((x - w / 2) / 8); u <= (x + w / 2) / 8; u++)
      for (let v = Math.ceil((y - h) / 8); v < y / 8; v++)
        if ((v<0 ? bay.walking : bay.network).walkable(u, v)) {
          // The east-west timber crossing and gate stem are public. Keep
          // this independent of the path definitions to catch shifted routes.
          if (id === 'zoo' && (v*4 === 544 || (u*4 === 3228 && v*4 > 544))) continue;
          // Only the center of the fenced gap between customs and the east shed is public.
          if (id === 'port' && u*4 === 196 && v*4 >= 656 && v*4 <= 756) continue;
          throw new Error(id + ' overlaps pavement at ' + u + ',' + v);
        }
  }
});

it('keeps the complete harbor lot rectangles separated, including corners', () => {
  const entries = Object.entries(bay.lots);
  for (const [i, [id, [x, y, w, h]]] of entries.entries())
    for (const [other, [u, v, a, b]] of entries.slice(i + 1))
      expect(
        Math.abs(x - u) >= (w + a) / 2 || Math.min(y, v) <= Math.max(y - h, v - b),
        id + ' / ' + other,
      ).toBe(true);
});

it('routes from HQ to every bench and over the marina pier', () => {
  const [x, y] = bay.lots.tower;
  for (const [u, v] of [...bay.benches, bay.lots.marina]) {
    expect(bay.directions(x, y, u, v).slice(-2)).toEqual([u, v]);
  }
  const route = bay.directions(x, y, bay.lots.marina[0], bay.lots.marina[1]);
  for (let i = 0; i < route.length; i += 2) {
    const u = route[i] / 2,
      v = route[i + 1] / 2;
    if (v > 606 && v < 630) expect(u).toBe(736);
    // Either pier reaches the marina now. The planted divider is never walkable.
    if (v > 636 && v < 712) expect([716, 736]).toContain(u);
  }
});

it('crosses below Hotel on the straight and connects the new eastern trails', () => {
  const [x, y] = bay.lots.hotel;
  const [u, v] = bay.lots.exchange;
  const route = bay.directions(x, y, u, v);
  const crossing = [];
  for (let i = 0; i < route.length; i += 2) if (route[i + 1] === 616) crossing.push(route[i]);
  expect(hotelCrossingX).toBe(688);
  expect(crossing).toEqual([2 * hotelCrossingX]);
  const lookouts = bay.benches.filter(([a]) => a > 2400);
  expect(lookouts.filter(([a]) => a < 2704)).toHaveLength(4);
  const eastSeats=lookouts.filter(([a]) => a >= 2704 && a < 3500);
  expect(eastSeats.filter(([,b])=>b>=0)).toHaveLength(4);
  expect(eastSeats.filter(([,b])=>b<0)).toEqual([[3104,-320],[3200,-320]]);
  const wetland=lookouts.filter(([a]) => a >= 3500 && a < 4900);
  expect(wetland).toHaveLength(10);
  expect(wetland).toContainEqual([4160,2312]);
  for (const [a, b] of lookouts) expect(bay.directions(x, y, a, b).slice(-2)).toEqual([a, b]);
});

it('keeps the mountain zebra connected to the new market arcade', () => {
  // Test the same zebra from the lodge approach after the cave moved uphill.
  const [x, y] = [2248,216];
  const [u, v] = [2928,704];
  const route = bay.directions(x, y, u, v);
  expect(route.slice(-2)).toEqual([u, v]);
  const lane: number[] = [];
  for (let i = 0; i < route.length; i += 2)
    if (route[i] > 2648 && Math.abs(route[i + 1] - 330) < 22) lane.push(route[i]);
  expect([...new Set(lane)]).toEqual([2728]);
});

it('keeps greenway and plaza bench fronts outside venue click targets', () => {
  expect(bay.benches.filter(([x, y]) => y === 568 && x < 700)).toEqual([
    [392,568], [432,568], [608,568], [648,568],
  ]);
  expect(bay.benches.filter(([x, y]) => y === 1200 && x >= 1152 && x <= 1296)).toHaveLength(4);
  const beach=shoreActivity(bay.lots.beach);
  for (const bench of bay.benches){
    const [x,y]=bench;
    const target=resortTargets.get(bench);
    for (const [site, [u, v, w, h]] of Object.entries(bay.lots)){
      if(site==='beach' && target){
        // Promenade seating stays north of the court. The lounger
        // banks on either side must clear its full width.
        if(promenadeBenches.some(b=>b===bench))
          expect(y+target.below).toBeLessThan(beach[1]-beach[3]);
        else expect(Math.abs(x-beach[0])).toBeGreaterThan(beach[2]/2+target.half);
        expect(target.layer).toBe(2);
        for(const [other,rect] of resortTargets)if(other!==bench){
          const dx=Math.abs(x-other[0]);
          expect(dx>=target.half+rect.half || y+target.below<=other[1]-rect.above ||
            y-target.above>=other[1]+rect.below).toBe(true);
        }
        continue;
      }
      expect(Math.abs(x - u) >= w / 2 + 15 || y <= v - h || y - 16 >= v, site + ' / ' + [x, y]).toBe(true);
    }
  }
});

it('pairs idle walkers on opposite seats and releases a spot when a walker leaves', () => {
  const benches = [
    [80, 80],
    [160, 80],
    [240, 80],
  ] as const;
  const first = chooseBench(benches, [], benches[0], 0)!;
  expect(first).toEqual({ bench: benches[1], side: -1 });
  const second = chooseBench(benches, [first], benches[0], 2)!;
  expect(second).toEqual({ bench: first.bench, side: 1 });
  const third = chooseBench(benches, [first, second], benches[0], 0)!;
  expect(third.bench).toBe(benches[2]);
  expect(chooseBench(benches, [second, third], benches[0], 1)).toEqual(first);
  expect(chooseBench([first.bench], [first, second], undefined, 0)).toBeUndefined();
});

import { stopBenches } from './transit';
it('connects each transit shelter to the pedestrian network without crossing a building', () => {
  const [tx, ty] = bay.lots.tower;
  for (const [x, y] of stopBenches) {
    const u = Math.round(x / 8) * 8;
    expect(bay.directions(tx, ty, u, y).slice(-2)).toEqual([u, y]);
    for (const [id, [a, b, w, h]] of Object.entries(bay.lots)) {
      expect(Math.abs(x - a) > w / 2 + 21 || y < b - h || y - 24 >= b, id).toBe(true);
    }
  }
});

it('reserves the plaza perimeter and the new boulevard crossings for pedestrians', () => {
  const [, , w, h] = bay.lots.square;
  expect(w * h).toBeGreaterThan(94 * 79 * 4 * 1.6);
  for (const [u, v] of [
    [480, 420],
    [600, 420],
    [600, 316],
    [532, 304],
    [480, 304],
    [540, 420],
    [2020, 165],
    [2260, 165],
    [2148, 344],
    [2148, 576],
    [2032, 368],
    [2260, 368],
    [1352, 396],
    [1464, 396],
    [1576, 396],
  ]) {
    expect(bay.network.walkable(Math.round(u / 4), Math.round(v / 4)), u + ',' + v).toBe(true);
  }
  expect(bay.lots.airport[0]-bay.lots.airport[2]/2).toBeGreaterThan(bay.lots.cinema[0]+bay.lots.cinema[2]/2);
  expect(bay.lots.cabaret[0]).toBeGreaterThan(bay.lots.redstreet[0]);
});

it('allows a return walk from every ridge seat and keeps walkers on the bridge', () => {
  const [x, y] = bay.lots.tower;
  for (const [u, v] of bay.benches.filter(([, v]) => v < 0)) {
    expect(bay.walking.nearestWalkable(u / 8, v / 8)).toEqual({ x: u / 8, y: v / 8 });
    const route = bay.directions(u, v, x, y);
    expect(route.slice(-2)).toEqual([x, y]);
    for (let i = 0; i < route.length; i += 2)
      expect(bay.walking.walkable(route[i] / 8, route[i + 1] / 8)).toBe(true);
  }
  // Three rows fit between the rails. Neither shoulder nor the water
  // immediately beyond the rail belongs to the walking surface.
  for(let row=-14;row<=-8;row++)
    expect(bay.walking.walkable(16,row)).toBe(Math.abs(row+11)<=1);
});

it('spaces agents through bends without blocking opposite traffic or the last seat', () => {
  const a = { x: 0, y: 0, route: [8, 0, 8, 8, 8, 16, 8, 24] };
  const b = { ...a };
  const toward = { x: 8, y: 24, route: [8, 16, 8, 8, 8, 0, 0, 0] };
  expect([...queueWalkers([a, b, toward])]).toEqual([b]);
  b.x = 8;
  b.route = [8, 8, 8, 16, 8, 24];
  expect([...queueWalkers([a, b])]).toEqual([a]);
  b.route = [8, 24];
  expect(queueWalkers([a, b]).size).toBe(0);
});

import { birdSeats, courtyards } from './courtyards';
it('sets seats back from the entrance and connects both sides of each courtyard', () => {
  for (const {
    site,
    seat: [x, y],
    walk,
  } of courtyards) {
    const [door, base] = bay.lots[site];
    expect(y - 16).toBeGreaterThanOrEqual(base);
    expect(Math.abs(x - door)).toBeGreaterThan(24);
    for (let j = y; j <= 2 * walk; j += 8) expect(bay.walking.walkable(x / 8, j / 8)).toBe(true);
    expect(bay.directions(x, y, door, base).slice(-2)).toEqual([door, base]);
  }
  const first = chooseBench(birdSeats, [], undefined, 0)!;
  const second = chooseBench(birdSeats, [first], undefined, 2)!;
  expect(second.bench).toBe(first.bench);
  expect(second.side).toBe(-first.side);
});

it('reserves private gates before arrival and releases them on recall without blocking doubles', () => {
  const walker = (x: number, destination = 'island') => ({ x, y: 0, route: [8, 0, 16, 0], destination });
  const a = walker(6),
    b = walker(0),
    c = walker(2);
  const group = [b, a, c, walker(2, 'court'), walker(3, 'court'), walker(0, 'castle')];
  const held = new Set<typeof a>();
  queueEntrances(group, new Set(['island']), ['court'], held);
  expect([...held]).toEqual([a, c, b]);
  held.clear();
  queueEntrances(group, new Set(), ['court'], held);
  expect([...held]).toEqual([c, b]);
  held.clear();
  c.destination = 'trailers';
  queueEntrances(
    group.filter((p) => p !== a),
    new Set(),
    ['court'],
    held,
  );
  expect(held.size).toBe(0);
});

it('stacks separate waiting positions at every single-user entrance and advances after recall', () => {
  for (const site of Object.keys(bay.lots)) {
    const line = [24, 46, 68, 90].map((distance) => ({
      destination: site,
      x: -distance,
      y: 0,
      route: Array.from({ length: Math.ceil(distance / 8) }, (_, i) => [
        -8 * (Math.ceil(distance / 8) - i - 1),
        0,
      ]).flat(),
    }));
    const held = new Set<(typeof line)[number]>();
    queueEntrances([...line].reverse(), new Set([site]), [], held);
    expect([...held], site).toEqual(line);
    held.clear();
    queueEntrances(line.slice(1), new Set([site]), [], held);
    expect(held.size, site).toBe(0);
    queueEntrances(line, new Set([site]), [site], held);
    expect(held.size, site).toBe(0);
  }
});

import { cafeSeats, cafeFacing, singleFacing } from './southBeachPlan';
it('centres one guest per café chair and keeps the opposite chair available',()=>{
  for(const [i,chair] of cafeSeats.entries()){
    const guest=chooseBench([chair],[],undefined,0)!;
    expect(guest).toEqual({bench:chair,side:0});
    expect(chooseBench([chair],[guest],undefined,0)).toBeUndefined();
    expect(chooseBench([chair],[],guest,0)).toBeUndefined();
    const other=cafeSeats[i^1];
    expect(chooseBench([chair,other],[guest],undefined,0)?.bench).toBe(other);
    expect(cafeFacing.get(chair)).toBe(chair[0]<other[0]?'right':'left');
  }
});

it('fills both places per bench and one per chair or lounger without double booking', () => {
  const all = [...bay.benches, ...stopBenches];
  const occupied: NonNullable<ReturnType<typeof chooseBench>>[] = [];
  for (let i = 0; i < all.length * 2 - singleFacing.size; i++) {
    const seat = chooseBench(all, occupied, undefined, i)!;
    expect(seat).toBeDefined();
    expect(occupied).not.toContainEqual(seat);
    occupied.push(seat);
  }
  expect(chooseBench(all, occupied, undefined, 0)).toBeUndefined();
  const free = occupied.splice(3, 1)[0];
  expect(chooseBench(all, occupied, undefined, 0)).toEqual(free);
});

it('keeps both garden crossings open from curb to curb without a mountain detour', () => {
  for (const [a, b, maxSteps, crossX, crossY] of [
    ['tower', 'garden', 760, 2360, 556],
    ['tower', 'park', 1100, 4116, 636],
    ['tower', 'farm', 520, 868, 912],
    ['garden', 'borough', 480, 2360, 556],
  ] as const) {
    for (const [from, to] of [[a, b], [b, a]]) {
      const [x, y] = bay.lots[from];
      const [tx, ty] = bay.lots[to];
      const path = bay.directions(x, y, tx, ty);
      const trip = from + ' → ' + to;
      expect(path.slice(-2), trip).toEqual([tx, ty]);
      expect(path.length / 2, trip).toBeLessThanOrEqual(maxSteps);
      expect(path.some((v, i) => i % 2 === 0 && v === crossX * 2 && path[i + 1] === crossY * 2), trip).toBe(true);
    }
  }
});

it('separates the plaza entrance, crossing and bench seats from the through walk', () => {
  const row = bay.benches.filter(([x, y]) => y === 1200 && x >= 1152 && x <= 1336);
  expect(row.length).toBe(5);
  for (const [x] of row) {
    expect(Math.abs(x - bay.lots.pingpong[0])).toBeGreaterThanOrEqual(24);
    expect(Math.abs(x - 1232)).toBeGreaterThanOrEqual(24);
    const path = bay.directions(x, 1200, 1232, 1264);
    expect(path.slice(0, 2)).toEqual([x, 1208]);
    expect(path.slice(-2)).toEqual([1232, 1264]);
  }
  for (const [from, to] of [[1120, 1368], [1368, 1120]]) {
    const path = bay.directions(from, 1200, to, 1200);
    expect(path.slice(-2)).toEqual([to, 1200]);
    for (let i = 0; i < path.length; i += 2)
      if (path[i] > 1120 && path[i] < 1368) expect(path[i + 1]).toBe(1208);
  }
});

it('reserves only the occupied half of the observer bench and leaves the other side for a guest', () => {
  const bench = [80, 120] as const;
  const observer = {bench, side: 1};
  const guest = chooseBench([bench], [], observer, 0)!;
  expect(guest).toEqual({bench, side: -1});
  expect(chooseBench([bench], [guest], observer, 0)).toBeUndefined();
  expect(chooseBench([bench], [guest], undefined, 0)).toEqual(observer);
});

import { ridgeBenches, creekSeats } from './ridge';
import { birdSeat } from './courtyards';
it('connects each side trail to HQ and gives every overlook two reservable places', () => {
  const [x,y] = bay.lots.tower;
  for (const seat of ridgeBenches) {
    const [u,v] = seat;
    expect(bay.directions(x,y,u,v).slice(-2)).toEqual([u,v]);
    expect(bay.directions(u,v,x,y).slice(-2)).toEqual([x,y]);
    const a = chooseBench([seat], [], undefined, 0)!;
    const b = chooseBench([seat], [a], undefined, 1)!;
    expect(a.side).toBe(-b.side);
    expect(chooseBench([seat], [a,b], undefined, 2)).toBeFalsy();
  }
  expect(creekSeats.every(birdSeat)).toBe(true);
});

it('routes theatre pedestrians behind the west tunnel and keeps the bend clear', () => {
  const way = bay.directions(512, 504, 920, 504);
  expect(way.slice(-2)).toEqual([920,504]);
  for (let x=380;x<=412;x+=4) for(let y=248;y<=304;y+=4)
    expect(bay.network.walkable(x/4,y/4), x+','+y).toBe(false);
});
