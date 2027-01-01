import { expect,it } from 'vitest';
import {actionTarget,paintedFeet} from './actionTarget';

it('locks the visible pose on input and keeps explicit aim separate from auto-targeting',()=>{
  const people=['desk','roaming','hidden','leaving'].map(id=>({id,leaving:id==='leaving'}));
  const heads=new Map(people.map(({id},i)=>[id,{visible:id!=='hidden',x:[48,25,5,4][i],feetY:17}]));
  const origin={x:0,y:17};
  expect(actionTarget(origin,people,heads)?.id).toBe('roaming');
  expect(actionTarget(origin,people,heads,{})).toBeUndefined();
  const hit=actionTarget(origin,people,heads,{id:'desk'});
  heads.get('desk')!.x++;
  expect(hit).toEqual({id:'desk',point:{x:48,y:17}});
  expect(actionTarget(origin,people,heads,{id:'desk'})).toBeUndefined();
  expect(paintedFeet(heads.get('hidden'))).toBeUndefined();
});
