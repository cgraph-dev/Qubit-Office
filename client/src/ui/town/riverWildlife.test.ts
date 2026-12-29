import { expect, it } from 'vitest';
import { phaseOf } from '../../world/render/daylight';
import { wildlifeAt } from './riverWildlife';

it('uses the city lighting schedule including dawn, dusk and overnight', () => {
  for (const [hour, kind] of [
    [4.99, 'owl'],
    [5, 'fox'],
    [7, 'otter'],
    [17, 'fox'],
    [19, 'owl'],
    [24, 'owl'],
  ] as const)
    expect(wildlifeAt(phaseOf(hour), 0).kind).toBe(kind);
});

it('stays on the river centerline and clear of the campfire over multiple cycles', () => {
  for (let frame = 0; frame < 900; frame++) {
    const t = frame / 30;
    const fox = wildlifeAt('amanhecer', t);
    expect(Math.hypot(fox.x - 133, fox.y - 146)).toBeGreaterThan(10);
    const otter = wildlifeAt('dia', t);
    const u = (Math.sqrt(48 * 48 + 100 * (otter.y - 77)) - 48) / 50;
    expect(u).toBeGreaterThan(0);
    expect(u).toBeLessThan(1);
    expect(otter.x).toBeCloseTo(98 * (1 - u) ** 2 + 232 * u * (1 - u) + 61 * u * u);
  }
});

import { channel, streamPoint, shelves } from './fireflyRiver';
it('joins the cascade and lower pool without moving the navigation survey', () => {
  expect(channel).toBe('M78 -20 Q43 52 98 77 Q116 101 61 150 Q18 218 51 228');
  expect(streamPoint(0, 1)).toEqual(streamPoint(1, 0));
  expect(streamPoint(1, 1)).toEqual(streamPoint(2, 0));
  for (const shelf of shelves)
    for (const [i, x] of shelf.x.entries()) {
      const y = shelf.y + i;
      let u = 0;
      while (u < 1 && streamPoint(0, u).y < y) u += 0.001;
      expect(Math.abs(x - streamPoint(0, u).x)).toBeLessThan(0.65);
    }
});

it('joins the two rock shelves without any scanline crossing the road railing',async()=>{
  const {shelfEdges,cascadeBanks,fallsAt}=await import('./fireflyRiver');
  const {riverBridge}=await import('./geography');
  const rail=riverBridge[1]+20+4.2;
  const painted=new Set<number>();
  const c={save(){},restore(){},fillRect(_x:number,y:number){painted.add(y)}};
  cascadeBanks(c as unknown as CanvasRenderingContext2D);
  expect([...painted]).toEqual(shelfEdges.map(p=>p.y));
  expect(shelfEdges[0].y).toBeGreaterThan(rail);
  expect(shelfEdges.at(-1)?.y).toBe(streamPoint(0,1).y);
  for(const [i,p] of shelfEdges.entries()){
    expect(p.y).toBe(shelves[0].y+i);
    expect(Math.abs(p.centre-fallsAt(p.y))).toBeLessThanOrEqual(.5);
    expect(p.width).toBeLessThan(13);
  }
});
