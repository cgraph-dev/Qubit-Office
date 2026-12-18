import {describe,it,expect} from 'vitest';
import {staffOffice,type Member} from '../shared/city-team';
import {inspectOffice} from './city-worker';

const visitor:Member={name:'Lee',role:'Reviewer',id:'resident/Lee',skills:['omc/reviews']};
describe('city staffing',()=>{
  it('prefers the incumbent over an available visitor',()=>{
    const hire={...visitor,name:'Kim',id:'resident/Kim',office:'school'};
    expect(staffOffice([visitor,hire],'school','omc/reviews','Review')).toEqual(hire);
  });
  it('does not reassign another office or a live session',()=>{
    expect(staffOffice([{...visitor,office:'bank'},{...visitor,id:'codex'}],'school','omc/reviews','Review')).toBeUndefined();
  });
  it('adds a specialty without losing the previous one',()=>{
    expect(staffOffice([visitor],'school','star/flashcards','Flashcards')).toMatchObject({
      office:'school',skills:['star/flashcards','omc/reviews'],role:'Flashcards'
    });
    expect(visitor.skills).toEqual(['omc/reviews']);
  });
  it('rejects arbitrary inspection commands',async()=>{
    await expect(inspectOffice('status;touch marker' as never)).rejects.toThrow('Unknown inspection');
  });
});

import {CityTeam} from './city-team';
import {CityAccess,inbox} from './city-access';
import {mkdtemp,rm,mkdir,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {randomUUID} from 'node:crypto';
import type {TeamJob} from '../shared/city-team';

it('links a guest once, isolates private threads and protects automation',async()=>{
  const path=await mkdtemp(join(tmpdir(),'office-access-'));
  try{
    const owner=randomUUID(),access=new CityAccess(path);
    const {code}=await access.invite(owner);
    const guest=await access.join(code);
    expect(await access.join(code)).toBeUndefined();
    const actor=await access.resolve(guest!.token);
    expect(actor.owner).toBe(owner);
    expect(actor.reader).not.toBe('owner');
    const jobs=[{channel:'dm/Lee'},{channel:'dm/Lee',reader:actor.reader},{channel:'room/studio'}] as TeamJob[];
    const t={members:[],version:0,jobs};
    expect(inbox(t,actor.reader).jobs).toEqual(jobs.slice(1));
    expect(inbox(t,'owner').jobs).toEqual([jobs[0],jobs[2]]);
    const team=new CityTeam(join(path,owner));
    expect(await team.update(0,{kind:'mirror',enabled:true},actor.reader)).toBeUndefined();
    await team.update(0,{kind:'routine',brief:'Review local plans',skill:'omc/reviews',office:'school',minutes:10});
    await team.update(1,{kind:'pause',paused:true});
    const restored=new CityTeam(join(path,owner));
    await restored.tick();
    expect((await restored.read()).routines?.[0].enabled).toBe(false);
    await restored.update(2,{kind:'routine',brief:'Prepare options',skill:'omc/reviews',office:'studio',minutes:15});
    expect((await restored.read()).routines?.map(r=>[r.office,r.enabled])).toEqual([['studio',true],['school',false]]);
    expect((await restored.read()).jobs).toHaveLength(0);
  }finally{await rm(path,{recursive:true,force:true});}
});

it('respects the Mansion pause across restarts without pausing another workspace',async()=>{
  const path=await mkdtemp(join(tmpdir(),'office-schedule-'));
  const id=randomUUID(),paused=join(path,'mansion',id);
  const action={kind:'routine' as const,brief:'Review local plans',skill:'omc/reviews',office:'school',minutes:10};
  try{
    await mkdir(paused,{recursive:true});
    await writeFile(join(paused,'clock.paused'),'');
    const team=new CityTeam(join(path,id));
    expect(await team.update(0,action)).toBeUndefined();
    expect((await new CityTeam(join(path,randomUUID())).update(0,action))?.version).toBe(1);
    await rm(join(paused,'clock.paused'));
    expect((await new CityTeam(join(path,id)).update(0,action))?.version).toBe(1);
  }finally{await rm(path,{recursive:true,force:true});}
});

it('requires a current owner review and prevents reuse after withdrawal',async()=>{
  const path=await mkdtemp(join(tmpdir(),'office-expiry-'));
  try{
    const team=new CityTeam(path);
    const job:TeamJob={id:'one',at:1,state:'ready',brief:'Example',channel:'room/studio',members:[visitor],outputs:[],reviewUntil:1};
    await writeFile(join(path,'team.json'),JSON.stringify({jobs:[job],version:0,members:[visitor]}));
    const review={kind:'review',id:job.id,review:'Reviewed',accepted:true} as const;
    const renew={kind:'renew-review',id:job.id} as const;
    expect(await team.update(0,review)).toBeUndefined();
    expect(await team.update(0,renew,'guest')).toBeUndefined();
    expect((await team.update(0,renew))?.jobs[0].reviewUntil).toBeGreaterThan(Date.now());
    expect(await team.update(0,review)).toBeUndefined();
    expect(await team.update(1,review,'guest')).toBeUndefined();
    expect((await team.update(1,review))?.jobs[0].state).toBe('accepted');
    expect((await team.update(2,{kind:'withdraw',id:job.id}))?.jobs[0].withdrawnAt).toBeTruthy();
    expect(await team.update(3,{kind:'run',channel:job.channel,parent:job.id,brief:'Reuse',members:[visitor],approved:true})).toBeUndefined();
    expect(await team.update(3,{kind:'sync',id:job.id})).toBeUndefined();
  }finally{await rm(path,{recursive:true,force:true})}
});
