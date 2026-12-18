import {expect,it} from 'vitest';
import {department,activeMember,localAssignment,professions} from './city-dispatch';
import catalog from '../scripts/city-skills.lock.json';
import type {TeamJob} from './city-team';
import {exhibits} from '../client/src/world/layout/venue';
it('assigns every venue a real installed specialty',()=>{
  expect(Object.keys(professions).sort()).toEqual(Object.keys(exhibits).sort());
  for(const key of Object.values(professions))expect(Object.hasOwn(catalog,key),key).toBe(true);
});
it('routes technical work to the real destination and separates shared work from DMs',()=>{
  expect(department('star/fix-failing-ci','Build a software release checklist')).toBe('tech');
  expect(department('omc/operations','Customer support checklist')).toBe('hotel');
  const members=['island','tech'].map((office,i)=>({name:office,office,id:'resident/'+i,role:'Developer',skills:['omc/operations']}));
  const job:TeamJob={id:'j',brief:'Test',channel:'room/island',state:'working',at:10,outputs:[],members,
    goal:{steps:[{skill:'omc/operations',task:'Build',member:members[1].id}],
      dispatch:[{key:'ceo',role:'CEO',member:members[0].id,office:'island',skill:'omc/strategy'}]}};
  expect(activeMember(job)).toEqual(members[0]);
  job.goal!.dispatch![0].receipt='done';
  expect(activeMember(job)).toEqual(members[1]);
  expect(localAssignment(job,'tech')?.members).toEqual([members[1]]);
  expect(localAssignment(job,'bank')).toBeUndefined();
  expect(localAssignment({...job,channel:'dm/Lee'},'tech')).toBeUndefined();
  expect(activeMember({...job,state:'ready'})).toBeUndefined();
});
