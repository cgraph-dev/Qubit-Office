import { it, expect } from 'vitest';
import { departure, errands, intention, prepare, restDraw } from './errands';
import { lots, directions } from './harbor';
import { connectedWalk } from './journeys';
it('connects each of the fifty distinct scenes to an actual walk and cancels on reroute', () => {
  expect(new Set(errands.map(([a,b]) => a+'/'+b)).size).toBe(50);
  for (const [a,b,item,first,last,line] of errands) {
    const [x,y] = lots[a], [tx,ty] = lots[b];
    const route = connectedWalk(directions,x,y,tx,ty)!;
    expect(route?.length,a).toBeGreaterThan(0);
    prepare(route,a,b,1);
    expect(departure(route,1)).toMatchObject({pose:first,held:item});
    expect(departure(route,3)?.pose).toBe(last);
    expect(departure([...route],3)).toBeUndefined();
    expect(departure(route,5)).toBeUndefined();
    expect(line().length).toBeGreaterThan(0);
  }
});
it('changes plans with the hour and varies breaks across visits', () => {
  expect(intention('park',1,1,10)?.[1]).toBe('zoo');
  expect(intention('park',1,1,18)?.[1]).toBe('cinema');
  expect(new Set(Array.from({length:10},(_,i)=>restDraw(7,i))).size).toBe(10);
});

import { dispatchResidents } from './residentTrips';
it('waits for a third gate before sending a pair straight back, with a bounded wait', () => {
  const people = ['a','b'].map((target,i)=>({target,recent:['a','b'],person:{
    x:i,y:1,visits:2,seed:i,pause:0,inside:'',outside:'',route:[] as number[],
  }}));
  const move = (clock:number) => dispatchResidents(people,{a:[0,1],b:[1,1]},(_x,_y,x,y)=>[x,y],clock,new Set());
  move(7);
  expect(people.map(p=>p.target)).toEqual(['a','b']);
  move(13);
  expect(people.map(p=>p.target)).toEqual(['b','a']);
});

import { companions } from './companions';
it('rotates seated friends and never reserves an unavailable partner', () => {
  const ties = companions();
  ties.completed('a','b');
  ties.completed('a','b');
  ties.completed('a','c');
  expect(ties.invite('a',()=>true)).toBe('b');
  ties.seated('a','b');
  expect(ties.invite('a',()=>true)).toBe('c');
  expect(ties.invite('a',x=>x!=='c')).toBe('b');
  ties.seated('a','c');
  expect(ties.invite('a',()=>true)).toBe('b');
});
