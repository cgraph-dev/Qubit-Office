import { expect,it } from 'vitest';
import { vehicleRoutes } from './geography';
import { track } from './streetTrack';
import { drivingLine } from './driving';
import { timetable } from './journeys';
import { circle } from './precinctCircle';

it('keeps the largest body off the precinct island on both circuits',()=>{
  for(const path of [drivingLine(track(vehicleRoutes[1]),1),timetable(1).lane]){
    let passes=0, near=false;
    for(const [i,p] of path.entries()){
      const x=circle.x-p.x,y=circle.y-p.y;
      if(Math.hypot(x,y)>30){near=false;continue;}
      if(!near)passes++;
      near=true;
      const c=Math.cos(p.angle),s=Math.sin(p.angle);
      const dx=Math.max(0,Math.abs(x*c+y*s)-18.75);
      const dy=Math.max(0,Math.abs(x*s-y*c)-7.5);
      expect(Math.hypot(dx,dy),JSON.stringify(p)).toBeGreaterThan(circle.island+.5);
      const next=path[(i+1)%path.length];
      expect(Math.hypot(next.x-p.x,next.y-p.y)).toBeLessThan(2);
    }
    expect(passes).toBe(2);
  }
});

import { entertainmentCircle, terminalCircle } from './precinctCircle';
import { plantingSpace } from './planting';
import { laneArrows, insideJunction } from './roadMarkings';

it('keeps straight cars and scheduled buses clear of both new islands without jumps',()=>{
  for(const [site,lane] of [
    [entertainmentCircle,drivingLine(track(vehicleRoutes[4]),4)],
    [entertainmentCircle,timetable(4).lane],
    [terminalCircle,timetable(5).lane],
  ] as const){
    let visits=0;
    for(const [i,p] of lane.entries()){
      const x=site.x-p.x,y=site.y-p.y;
      if(Math.hypot(x,y)>55)continue;
      visits++;
      const c=Math.cos(p.angle),s=Math.sin(p.angle);
      const dx=Math.max(0,Math.abs(x*c+y*s)-18.75);
      const dy=Math.max(0,Math.abs(y*c-x*s)-7.5);
      expect(Math.hypot(dx,dy),JSON.stringify(p)).toBeGreaterThan(site.island+.5);
      const q=lane[i+1];
      expect(Math.hypot(p.x-q.x,p.y-q.y)).toBeLessThan(2);
    }
    expect(visits).toBeGreaterThan(60);
  }
});

it('reserves the full crown across cell boundaries without reserving rejected beds',()=>{
  const put=plantingSpace();
  expect(put({left:29,right:51,top:25,bottom:40})).toBe(true);
  expect(put({left:50,right:66,top:38,bottom:60})).toBe(false);
  expect(put({left:51,right:66,top:38,bottom:60})).toBe(true);
});

it('pairs lane arrows in opposite directions away from junctions',()=>{
  const marks=laneArrows();
  expect(marks.length).toBeGreaterThan(20);
  for(let i=0;i<marks.length;i+=2){
    const a=marks[i],b=marks[i+1];
    expect(Math.hypot(a.x-b.x,a.y-b.y)).toBeCloseTo(16);
    expect(Math.cos(a.angle-b.angle)).toBeCloseTo(-1);
    expect(insideJunction(a.x,a.y)||insideJunction(b.x,b.y)).toBe(false);
  }
});

it('protects the full union of overlapping surveyed gardens before adding volunteer trees',()=>{
  const put=plantingSpace([
    {left:16,right:39,top:15,bottom:29},
    {left:33,right:71,top:22,bottom:45},
  ]);
  expect(put({left:65,right:78,top:40,bottom:51})).toBe(false);
  expect(put({left:15,right:21,top:13,bottom:16})).toBe(false);
  expect(put({left:71,right:78,top:40,bottom:51})).toBe(true);
});
