import {expect,it} from 'vitest';
import {actionAt} from './venueActions';
import type {AreaLayout} from './types';
import {TILE} from '../../art/api';
it('routes only the selected object footprint and leaves stage taps and walkways alone',()=>{
  const area={id:'venue/bank',wallItems:[],furniture:[{kind:'meeting_table',variant:'venue:gold',tx:2,ty:3}]} as unknown as AreaLayout;
  expect(actionAt(area,TILE*2,TILE*3)).toBe('reports');
  expect(actionAt(area,TILE*5,TILE*3)).toBeUndefined();
  area.id+='/job/abc/0';
  expect(actionAt(area,TILE*2,TILE*3)).toBe('tasks');
  area.id='venue/bank/scene';
  expect(actionAt(area,TILE*2,TILE*3)).toBeUndefined();
});
