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
