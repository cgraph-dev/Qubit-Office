import { it, expect } from 'vitest';
import { windowCall } from './prisonWindows';

it('alternates speakers between actual barred windows, with a pause after each reply', () => {
  expect(windowCall(1)).toMatchObject({ x:12, turn:0 });
  expect(windowCall(3.75)).toBeUndefined();
  expect(windowCall(4)).toMatchObject({ x:88, turn:1 });
  expect(windowCall(8)).toBeUndefined();
  expect(windowCall(32)?.x).toBe(88);
  expect(windowCall(64)?.second).toBe(true);
});
