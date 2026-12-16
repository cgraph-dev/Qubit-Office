import {it, expect} from 'vitest';
import {WalkGrid,FREE,SEAT,BLOCKED} from '../path/grid';
import {TILE} from '../constants';
import {stepFree} from './visitor';

it.each([BLOCKED,SEAT])('does not jump over a single occupied tile at low FPS (%i)', tile => {
  const grid = new WalkGrid(10,10);
  grid.cells.fill(FREE);
  grid.set(4,4,tile);
  const x = 2*TILE, y = 4.5*TILE;
  const result = stepFree(grid,{x,y,dir:'right'}, {dx:1,dy:0,run:true},5*TILE);
  expect(result.x).toBeGreaterThan(x);
  expect(result.x).toBeLessThan(4*TILE);
});
