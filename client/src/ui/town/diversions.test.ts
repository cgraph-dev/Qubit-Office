import { expect, it } from 'vitest';
import { streetFleet } from './harbor';
import { roads } from './geography';
import { traceStreet } from './pavement';

it('routes moving cars around the fire approach without hopping lanes or leaving the road', () => {
  const { vehicles, paths } = streetFleet();
  const cars = vehicles.fleets[2];
  const pose = (car: typeof cars[number]) => car.lane.points[Math.floor(car.position)];
  const cells = new Set<number>();
  for (const road of roads) traceStreet(road, (x,y) => {
    if (x < 980 || x > 1170 || y < 430) return;
    for (let i=-16;i<=16;i++) for (let j=-16;j<=16;j++)
      if (i*i+j*j <= 256) cells.add((Math.round(y)+j)*4096+Math.round(x)+i);
  });
  const visits = [0,0,0];
  let maxStep = 0;
  let gap = Infinity;
  for (let frame=0;frame<5400;frame++) {
    const phase = Math.floor(frame/1800);
    const before = cars.map(pose);
    vehicles.advance(.05, [], [], undefined, phase === 1);
    for (const [j,car] of cars.entries()) {
      const {x,y} = pose(car);
      maxStep = Math.max(maxStep,Math.hypot(x-before[j].x,y-before[j].y));
      if (x>1080 && y>500 && frame%1800>600) visits[phase]++;
      if (x>1020 && y>500) expect(cells.has(Math.round(y)*4096+Math.round(x))).toBe(true);
      for (let k=0;k<j;k++) gap = Math.min(gap,Math.hypot(x-pose(cars[k]).x,y-pose(cars[k]).y));
    }
    if (phase===1 && frame%1800>1200) expect(cars.every(c=>c.lane.points===paths[2])).toBe(true);
  }
  expect(visits[0]).toBeGreaterThan(0);
  expect(visits[1]).toBe(0);
  expect(visits[2]).toBeGreaterThan(0);
  expect(maxStep).toBeLessThan(6);
  expect(gap).toBeGreaterThan(28);
});

it('retains the column north of the map origin on the stadium ring',async()=>{
  const {roadAt,streetRoute}=await import('./diversions');
  const a={x:3300,y:-2188},b={x:3440,y:-2188};
  expect(roadAt(a)).toEqual(a);
  const route=streetRoute(a,b,[]);
  expect(route?.at(-1)).toEqual(b);
  expect(route?.every(p=>p.y===a.y && p.x>=a.x && p.x<=b.x)).toBe(true);
});

it('connects the airport parking loop to both sides of the new stadium road',async()=>{
  const {streetRoute}=await import('./diversions');
  const start={x:4036,y:144},end={x:3424,y:-2188};
  const direct=streetRoute(start,end,[]);
  expect(direct?.at(-1)).toEqual(end);
  const closed={x:4412,y:-1560};
  expect(direct?.some(p=>p.x===closed.x && p.y===closed.y)).toBe(true);
  const detour=streetRoute(start,end,[closed]);
  expect(detour?.at(-1)).toEqual(end);
  expect(detour?.some(p=>p.x===2436 && p.y===closed.y)).toBe(true);
});
