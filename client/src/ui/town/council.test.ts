import { expect, it } from 'vitest';
import { councilBoard } from './council';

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
