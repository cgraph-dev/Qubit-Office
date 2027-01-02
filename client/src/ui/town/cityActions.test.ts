import {expect,it,vi} from 'vitest';
import {cityActions} from './cityActions';

it('schedules the first swing from the equipped slot without changing a spell in flight',()=>{
  let index=0;
  const bag={selected:()=>({index}),recall:(slot:number)=>{index=slot;return true}};
  const actions=cityActions(bag as Parameters<typeof cityActions>[0],{} as Parameters<typeof cityActions>[1],
    {citySound:vi.fn()} as unknown as Parameters<typeof cityActions>[2]);
  actions.gear(1,false);
  expect(actions.equippedMagic).toBe(true);
  actions.play(8,0);
  const duration=actions.duration;
  actions.gear(0,false);
  expect(actions.equippedMagic).toBe(false);
  expect(actions.magic).toBe(true);
  expect(actions.duration).toBe(duration);
  actions.play(5,2);
  expect(actions.magic).toBe(false);
});
