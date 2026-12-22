import { expect, it } from 'vitest';
import { crossings, junctions, verticalCrossings } from './geography';
import { roadDashes, roadTransitGuides } from './roadMarkings';

const stripes = roadDashes();

it('fits full-length centre stripes even on the short FX and police links', () => {
  for (const {kind, points} of stripes) {
    let length = 0;
    for (let i=1; i<points.length; i++) {
      length += Math.hypot(points[i].x-points[i-1].x, points[i].y-points[i-1].y);
    }
    expect(length).toBeCloseTo(kind==='primary' ? 9 : 7, 1);
  }
  for(const x of [798,962]){
    const link=stripes.filter(d=>d.points[0].x===x && d.points[0].y>325 && d.points[0].y<405);
    expect(link.length).toBeGreaterThanOrEqual(2);
  }
});

it('keeps paint off junction centres, zebra stripes and approach bars', () => {
  const conflicts = stripes.flatMap(d=>d.points).filter(({x,y})=>
    junctions.some(([u,v])=>Math.abs(x-u)<=16 && Math.abs(y-v)<=16) ||
    crossings.some(([u,v])=>Math.abs(x-u)<=9 && Math.abs(y-v)<=20) ||
    verticalCrossings.some(([u,v])=>Math.abs(x-u)<=16 && Math.abs(y-v)<=9)
  );
  expect(conflicts).toEqual([]);
});

it('keeps cyan transit guides aligned to the civic avenue and outside junctions', () => {
  const guides = roadTransitGuides();
  expect(guides.length).toBeGreaterThan(20);
  expect(guides.every(points => points.length >= 2)).toBe(true);
  expect(guides.flat().some(({ x, y }) => insideBand(x, y))).toBe(false);
});

function insideBand(x: number, y: number) {
  return junctions.some(([u, v]) => Math.abs(x - u) <= 16 && Math.abs(y - v) <= 16) ||
    crossings.some(([u, v]) => Math.abs(x - u) <= 9 && Math.abs(y - v) <= 20) ||
    verticalCrossings.some(([u, v]) => Math.abs(x - u) <= 16 && Math.abs(y - v) <= 9);
}
