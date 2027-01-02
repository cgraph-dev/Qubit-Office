import { streetSeat, shoulder, streetRibbon, streetReaction } from './streetReaction';
import { it, expect } from 'vitest';
import { nearbyTarget, swingPoint } from '../../art/town/gesture';
it('requires a close idle sprite under the pointer and resolves overlapping targets', () => {
  const feet = new Map([
    ['near', { x: 3, y: 0 }],
    ['next', { x: 8, y: 0 }],
    ['far', { x: 49, y: 0 }],
  ]);
  const choose = (x: number, y: number, idle = true) =>
    nearbyTarget({ x: 0, y: 0 }, feet, { x, y }, 0.86, () => idle);
  expect(choose(7, -14)).toBe('next');
  expect(choose(3, -14, false)).toBeUndefined();
  expect(choose(49, -14)).toBeUndefined();
  expect(choose(7, -42)).toBeUndefined();
});

it('lands at the clicked facade in projected coordinates and limits long swings',()=>{
  const from={x:100,y:140};
  const pitch=.8;
  expect(swingPoint(from,{x:115,y:110},pitch)).toEqual({x:115,y:130});
  expect(swingPoint(from,{x:500,y:120},pitch)).toEqual({x:148,y:140});
});

import { reaction } from '../../art/town/gesture';
it('keeps task-specific dialogue off visitors and idle agents with no completed tasks', () => {
  expect(reaction(undefined,0).call).toBe('');
  expect(reaction({status:'idle',recent:[]},1).call).toBe('');
  for (const status of ['working','shell','done'] as const) {
    expect(reaction({status,recent:[]},2).call).toBeTruthy();
  }
});

it('starts at contact, wipes once and recovers before the reply ends',()=>{
  expect(streetReaction(-.001,false)).toBeUndefined();
  expect(streetReaction(0,false)).toEqual({pose:'sulk',frame:0,impact:0});
  expect(streetReaction(.18,false)?.frame).toBe(1);
  expect(streetReaction(.64,false)?.frame).toBe(0);
  expect(streetReaction(.94,false)).toBeUndefined();
});

it('does not layer a second impact over spells',()=>{
  expect(streetReaction(0,true)).toEqual({pose:'sulk',frame:1,impact:undefined});
  expect(streetReaction(.17,true)?.frame).toBe(0);
  expect(streetReaction(.37,true)).toBeUndefined();
});

it('lands the ribbon exactly at the sprite burst through movement, pitch and seating',()=>{
  const from={x:120,y:84};
  for(const pitch of [1,.86])for(const seated of [false,true])for(const x of [92,96,144]){
    let tip:number[]=[];
    const c={
      save(){},restore(){},translate(){},scale(){},beginPath(){},moveTo(){},stroke(){},
      bezierCurveTo(...points:number[]){tip=points.slice(-2)},
    } as unknown as CanvasRenderingContext2D;
    streetRibbon(c,from,x,90,seated,pitch,.18,'#ff4895');
    const hit=shoulder(x,90,from.x,seated,1);
    expect(from.x+tip[0]).toBe(hit.x);
    expect(tip[1]).toBeCloseTo((90-from.y)*pitch+hit.y-90);
    expect(hit.y).toBe(seated?79:75);
    // No arc or pixel clip methods on this context. A second strike throws.
    streetRibbon(c,from,x,90,seated,pitch,.24,'#ff4895');
  }
});

it('retains the bench during a secondary activity and rejects empty space above the head',()=>{
  for(const pose of ['drink','read','talk','sulk'] as const){
    expect(streetSeat({pose,seated:true})).toBe(true);
    expect(streetSeat({pose})).toBe(false);
  }
  expect(streetSeat({pose:'sit'})).toBe(true);
  expect(streetSeat({pose:'walk',seated:true})).toBe(false);
  const feet=new Map([['bench',{x:0,y:0,onBench:true}]]);
  const pick=(height:number)=>nearbyTarget({x:12,y:0},feet,{x:0,y:-height/.8},.8,()=>true);
  expect(pick(28)).toBeUndefined();
  expect(pick(11)).toBe('bench');
  feet.set('standing',{x:0,y:0,onBench:false});
  expect(pick(15)).toBe('standing');
  expect(pick(11)).toBe('bench');
});

import { impactPose } from '../../art/town/gesture';
it('reacts on the first contact, varies the next hits and recovers without moving seats',()=>{
  expect(new Set(Array.from({length:30},(_,i)=>reaction(undefined,i).reply)).size).toBe(30);
  expect(impactPose(-.01,0,false)).toBeUndefined();
  expect(impactPose(.3,0,false)!.angle).toBeGreaterThan(1.4);
  expect(impactPose(.15,1,false)!.lift).toBeGreaterThan(7);
  expect(impactPose(.3,2,false)!.lift).toBeLessThan(0);
  expect(impactPose(.15,0,true)!.lift).toBe(0);
  expect(impactPose(1.12,0,false)).toBeUndefined();
});

it('picks the nearest paddler around their vest and ignores empty water above the boat',()=>{
  const feet=new Map([['port',{x:1,y:0,overhead:true}],['starboard',{x:7,y:0,overhead:true}]]);
  const pick=(x:number,y:number)=>nearbyTarget({x:0,y:0},feet,{x,y},.8,()=>true);
  expect(pick(6,4)).toBe('starboard');
  expect(pick(2,-4)).toBe('port');
  expect(pick(1,-22)).toBeUndefined();
});
