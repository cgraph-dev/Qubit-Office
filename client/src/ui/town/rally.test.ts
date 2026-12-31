import { expect, it } from 'vitest';
import { rallyAt } from './rally';
import { setAt, volleyAt } from './volleyball';

it('awards each wide return once, alternating service across a seven-point game', () => {
  expect(rallyAt(4399).score).toEqual([0, 0]);
  expect(rallyAt(4400).score).toEqual([0, 1]);
  expect(rallyAt(5000).score).toEqual([0, 1]);
  expect(rallyAt(9400).score).toEqual([1, 1]);
  expect(rallyAt(34999).score).toEqual([3, 4]);
  expect(rallyAt(35000)).toEqual(rallyAt(0));
});

it('keeps the volleyball in view and continuous through each contact', () => {
  for (const height of [1, 3.2]) {
    let last = volleyAt(0, height);
    for (let i = 1; i <= 360; i++) {
      const current = volleyAt(i / 60, height);
      expect(current.y).toBeGreaterThan(3);
      expect(Math.hypot(current.x - last.x, current.y - last.y)).toBeLessThan(5);
      last = current;
    }
    expect(last).toMatchObject({ x: 83, y: 55 });
  }
});

it('continues the set after visitors go swimming and credits out balls to the far side', () => {
  expect(setAt(5).score).toEqual([1, 0]);
  expect(setAt(6).score).toEqual([1, 0]);
  expect(setAt(11).score).toEqual([1, 1]);
  expect(volleyAt(5, 1, setAt(11).long).x).toBeLessThan(44);
  expect(setAt(29).score).toEqual([3, 2]);
  expect(setAt(30).score).toEqual([3, 2]);
  expect(setAt(149).score).toEqual([13,12]);
  expect(setAt(150)).toEqual(setAt(0));
});

it('alternates volleyball placement while keeping all 25 rallies continuous', () => {
  const finishes = new Set<number>();
  for (let turn = 0; turn < 25; turn++) {
    const { pattern, long } = setAt(turn * 6);
    let last = volleyAt(0, 3.2, long, pattern);
    for (let i = 1; i <= 300; i++) {
      const next = volleyAt(i / 60, 3.2, long, pattern);
      expect(next.y).toBeGreaterThan(3);
      expect(Math.hypot(next.x - last.x, next.y - last.y)).toBeLessThan(5);
      last = next;
    }
    finishes.add(last.x);
  }
  expect(finishes.size).toBe(6);
});

it('runs continuous club games to eleven, changes service at deuce and keeps the score through the pause',async()=>{
  const {clubRallyAt}=await import('./rally');
  let prev=clubRallyAt(0),finals=0;
  const winners=new Set<number>(),speeds=new Set<number>();
  for(let t=10;t<=600000;t+=10){
    const frame=clubRallyAt(t);
    const total=frame.score[0]+frame.score[1];
    if(!frame.ended&&!prev.ended&&Math.abs(frame.x-prev.x)>2)throw Error('jump during rally');
    if(frame.ended&&!prev.ended){
      const winner=frame.direction>0?0:1;
      if(frame.score[winner]!==prev.score[winner]+1)throw Error('wrong point');
    }
    if(!frame.ended&&prev.ended){
      if(!total){
        expect(Math.max(...prev.score)).toBeGreaterThanOrEqual(11);
        expect(Math.abs(prev.score[0]-prev.score[1])).toBeGreaterThanOrEqual(2);
        winners.add(prev.score[0]>prev.score[1]?0:1);
        finals++;
      }else expect(frame.server).toBe(total>=20||total%2===0?1-prev.server:prev.server);
    }
    speeds.add(frame.duration);
    prev=frame;
  }
  expect(finals).toBeGreaterThanOrEqual(4);
  expect(winners.size).toBe(2);
  expect(speeds.size).toBeGreaterThan(3);
});
