import { expect, it } from 'vitest';
import { councilBoard, planPass } from './council';

it('holds seats across focus changes and cancels instead of replacing a speaker', () => {
  const board = councilBoard();
  const lookup = (id: string) => ({ entered: id.charCodeAt(0) - 97, pause: 24 });
  expect(board(3, ['b','a'], lookup)?.speakers).toEqual(['a','b']);
  expect(board(4, ['c','a','b'], lookup)?.start).toBe(3);
  expect(board(5, ['c','b'], lookup)).toBeUndefined();
  expect(board(6, ['b','c','d'], lookup)?.speakers).toEqual(['c','d']);
  expect(board(14, ['c','d'], lookup)).toBeUndefined();
  expect(board(17, ['e','f'], lookup)).toBeUndefined();
});

it('passes the plan once even across skipped frames, roster changes and repeated ticks', () => {
  const deliveries: string[][] = [];
  const board = councilBoard((a,b) => deliveries.push([a,b]));
  const lookup = () => ({entered:0, pause:30});
  expect(board(0,['a','a'],lookup)).toBeUndefined();
  board(1,['a','b'],lookup);
  board(4.99,['b','a','c'],lookup);
  expect(deliveries).toEqual([]);
  for (const tick of [5.1,5.1,6,7]) board(tick,['b','a','c'],lookup);
  expect(deliveries).toEqual([['a','b']]);
  expect(board(7.5,['a','c'],lookup)).toBeUndefined();
  expect(board(8,['a','c','d'],lookup)?.speakers).toEqual(['c','d']);
  board(17,['a','c','d'],lookup);
  expect(deliveries).toEqual([['a','b'],['c','d']]);
});

it('cancels both reservations when a visitor is recalled before contact', () => {
  const board = councilBoard(() => { throw Error('unexpected handoff'); });
  const lookup = (id: string) => ({entered:0, pause:id === 'a' ? 5 : 20});
  board(0,['a','b'],() => ({entered:0,pause:20}));
  expect(board(4,['a','b'],lookup)).toBeUndefined();
  expect(board(5,['b','c','d'],lookup)?.speakers).toEqual(['c','d']);
});

it('brings both hands to one contact point without overlapping the actors', () => {
  expect(planPass(4).hand).toBe(0);
  let previous = -Infinity;
  for (let frame=0; frame<=480; frame++) {
    const { gap, hand } = planPass(frame / 60);
    expect(gap).toBeGreaterThanOrEqual(13);
    expect(hand).toBeGreaterThanOrEqual(previous);
    previous = hand;
  }
});
