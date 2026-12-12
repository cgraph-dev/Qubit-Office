import { it, expect } from 'vitest';
import { begin, turn, damage } from './encounter';
it.each([true, false])('telegraphs attacks and resolves each encounter once (%s)', (dragon) => {
  let s = begin(dragon);
  for (let i = 0; i < 10 && s.boss; i++) s = turn(s, damage(s) === 12 ? 'guard' : 'strike');
  expect(s.boss).toBe(0);
  expect(s.hp).toBeGreaterThan(0);
  expect(turn(s, 'strike')).toBe(s);
});
it('limits potions and makes ignoring the heavy blow costly', () => {
  let s = turn(begin(true), 'potion');
  expect(turn(s, 'potion')).toBe(s);
  s = begin(true);
  for (let i = 0; i < 3; i++) s = turn(s, 'strike');
  expect(s.hp).toBe(0);
  expect(turn(s, 'potion')).toBe(s);
});
