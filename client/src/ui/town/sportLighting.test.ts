import {expect,it} from 'vitest';
import {basin,courtBanks,courtBulbs,displayAreas,playingAreas,tennisBanks,underwater} from './sportLighting';
import {tennisCentres,tennisGround,tennisLights} from './stadiumPlan';
import {lots} from './harbor';

it('keeps the light masks separate across the ten outdoor playing surfaces',()=>{
  const areas=playingAreas(lots);
  expect(areas).toHaveLength(10);
  for(const [i,a] of areas.entries()){
    for(const b of areas.slice(i+1)){
      expect(a.x+a.w<b.x||b.x+b.w<a.x||a.y+a.h<b.y||b.y+b.h<a.y).toBe(true);
    }
    if(i<3||i>=6)continue;
    const [x,y,w,h]=lots[['pool','football','court'][i-3]];
    expect(a.x+a.w/2).toBeCloseTo(x);
    expect(a.y).toBeGreaterThan(y-h);
    expect(a.y+a.h).toBeLessThan(y);
    expect(a.w).toBeLessThan(w);
  }
});

it('pairs each lane with two submerged sources inside the timing pads',()=>{
  expect(underwater).toHaveLength(8);
  for(const mid of [76,110,144,178]){
    const [west,east]=underwater.filter(p=>p.y===mid);
    expect(west.x).toBeGreaterThan(basin.x+2);
    expect(east.x).toBeLessThan(basin.x+basin.w-4);
  }
});

it('matches individual court bulbs and tennis light banks to the painted fixtures',()=>{
  expect(courtBulbs).toHaveLength(24);
  for(const bank of courtBanks){
    expect(courtBulbs.filter(p=>Math.abs(p.x-bank.x)<=8 && Math.abs(p.y-bank.y)===4)).toHaveLength(6);
  }
  for(const [i,group] of tennisBanks.entries()){
    expect(group).toHaveLength(4);
    for(const lamp of group)expect(tennisLights).toContainEqual([
      tennisCentres[i]+lamp.x,(tennisGround.north+tennisGround.south)/2+lamp.y+12]);
  }
});

it('keeps eleven illuminated score and timing panels outside the play masks',()=>{
  const boards=displayAreas(lots);
  expect(boards).toHaveLength(11);
  for(const a of boards)for(const b of playingAreas(lots)){
    expect(a.x+a.w<=b.x||b.x+b.w<=a.x||a.y+a.h<=b.y||b.y+b.h<=a.y).toBe(true);
  }
});

it('centres each beach exposure on its net and keeps fixtures clear of the runners',async()=>{
  const {volleyLayout,volleySessions,volleyBanks,loungerRows}=await import('./southBeachPlan');
  const areas=playingAreas(lots),boards=displayAreas(lots);
  const {y,boardX,boardY,originX,originY,scaleX}=volleyLayout;
  expect(new Set(volleySessions.map(s=>s.pace)).size).toBe(4);
  for(const {x} of volleySessions){
    expect(areas.some(a=>a.x+a.w/2===2*x && a.y+a.h/2===2*y)).toBe(true);
    expect(boards.some(b=>b.x+b.w/2===2*(x+(boardX-originX)*scaleX)
      && b.y+b.h/2===2*(y+boardY-originY))).toBe(true);
    for(const bank of volleyBanks)for(const {lane} of loungerRows){
      // Five units each for the lamp housing and the mat, plus daylight.
      expect(Math.abs(x+bank.x-lane)).toBeGreaterThan(11);
    }
  }
});

it('projects from planted feet and fades the solar shadow after sunset',async()=>{
  const {sportSun,playerShadows}=await import('./sportLighting');
  const feet:number[][]=[],angles:number[]=[];
  const noop=()=>{};
  const ctx={save:noop,restore:noop,translate:(...args:number[])=>feet.push(args),
    rotate:(angle:number)=>angles.push(angle),scale:noop,beginPath:noop,
    ellipse:noop,moveTo:noop,fill:noop,globalAlpha:1};
  for(const hour of [8,16,22]){
    playerShadows(ctx as unknown as CanvasRenderingContext2D,[],0,32,49,.5,150,sportSun(hour));
  }
  expect(feet).toEqual([[32,49],[32,49]]);
  expect(Math.cos(angles[0])).toBeGreaterThan(0);
  expect(Math.cos(angles[1])).toBeLessThan(0);
});

it('compresses the wet reflection below the foot pivot and separates it on a jump',async()=>{
  const {courtMirror}=await import('./sportLighting');
  const operations:number[][]=[];
  const record=(...args:number[])=>operations.push(args);
  const c={save(){},restore(){},translate:record,scale:record,globalAlpha:1,
    drawImage:(_canvas:unknown,...args:number[])=>record(...args)};
  courtMirror(c as unknown as CanvasRenderingContext2D,{canvas:{} as HTMLCanvasElement,ax:7,ay:28},4,80,.5,.8,10);
  expect(operations).toEqual([[4,83.2],[.5,expect.closeTo(-.2,12)],[-7,-28]]);
});
