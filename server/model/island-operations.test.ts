import { it, expect } from 'vitest';
import { mkdir, writeFile, symlink } from 'node:fs/promises';
import { join } from 'node:path';
import { blankCompany, type Company } from '../../shared/companies';
import { nextRun, totals, type Schedule } from '../../shared/island-operations';
import { emptyWork, transition } from '../../shared/island-work';
import { tempDir } from '../test/fixtures';
import { CompanyStore } from './companies';
import { projectSearch, writableTarget } from '../island-project';

const token=(i:number)=>JSON.stringify(['qubit','local','qubit:test:'+i,'s'+i]);
const draft={...blankCompany(),name:'North',workspace:'Studio',owner:'Test'};
draft.departments[0].enabled=true;
const company:Company={...draft,id:'test',revision:2,assignments:{assistant:token(0)}};
const schedule:Schedule={cadence:'daily',hour:9,zone:'Europe/Bucharest',weekday:1,quietFrom:22,quietTo:7,
  reviewer:'assistant',goal:'Synthetic overnight',cents:100};

it('recovers a missed local review once after restart and never runs a job',async()=>{
  const tmp=tempDir();
  try {
    const store=new CompanyStore(tmp.dir);
    const created=await store.save(draft);
    if(typeof created==='string') throw Error();
    const id=created.id;
    await store.save(draft,{...created,assignments:company.assignments});
    const scheduled=await store.updateWork(id,0,{kind:'schedule',schedule});
    const when=scheduled!.schedule!.next;
    const restart=new CompanyStore(tmp.dir);
    await restart.maintenance(when+60000);
    await restart.maintenance(when+120000);
    const result=await restart.work(id);
    expect(result?.checks).toHaveLength(1);
    expect(result?.tasks).toEqual([]);
    expect(result?.checks?.[0].cents).toBe(100);
    await restart.updateWork(id,2,{kind:'pause'});
    await restart.updateWork(id,3,{kind:'finishCheck',id:result!.checks![0].id});
    await restart.maintenance(result!.schedule!.next);
    expect((await restart.work(id))?.checks).toHaveLength(1);
    expect(nextRun({...schedule,hour:23},when)).toBeUndefined();
    expect(nextRun({...schedule,zone:'invalid'},when)).toBeUndefined();
    expect(nextRun({...schedule,cadence:'weekly'},Date.parse('2026-03-28T12:00Z'))).toBe(Date.parse('2026-03-30T06:00Z'));
  } finally {tmp.cleanup();}
});

it('limits reservations, records actual cost once and requires four distinct opinions',()=>{
  const initial=transition(company,emptyWork(),{kind:'budget',cents:50},'base')!;
  const brief={seat:'assistant' as const,token:token(0),recipient:'Demo',goal:'Review',message:'Check',dependency:'',correction:''};
  const action={kind:'reserve' as const,brief,revision:2};
  expect(transition(company,initial,action,'id')).toBeUndefined();
  expect(transition(company,initial,{...action,brief:{...brief,cap:51}},'id')).toBeUndefined();
  const reserved=transition(company,initial,{...action,brief:{...brief,cap:50}},'id')!;
  expect(totals(reserved.tasks)).toEqual({reserved:50,spent:0,unknown:0});
  const sent=transition(company,reserved,{kind:'queued',id:'id',note:'r1',taskId:12},'x')!;
  const cost={kind:'cost' as const,id:'id',evidence:'receipt r1',cents:43};
  const paid=transition(company,sent,cost,'x')!;
  expect(totals(paid.tasks)).toEqual({reserved:0,spent:43,unknown:0});
  expect(transition(company,paid,cost,'x')).toBeUndefined();
  const meeting={kind:'meeting' as const,goal:'FAQ',members:[0,1,2,3].map(token)};
  expect(transition(company,paid,{...meeting,members:[0,0,2,3].map(token)},'m')).toBeUndefined();
  let w=transition(company,paid,meeting,'m')!;
  const rec={kind:'recommend' as const,id:'m',decision:'Add policy source'};
  expect(transition(company,w,rec,'x')).toBeUndefined();
  for(const token of meeting.members) w=transition(company,w,{kind:'opinion',id:'m',
    entry:{token,option:'Draft',risk:'Policy gap',cents:10}},'x')!;
  expect(transition(company,w,rec,'x')?.meetings?.[0].decision).toBe(rec.decision);
});

it('reads cited Markdown only inside the mapped company folder and rejects escaping paths',async()=>{
  const tmp=tempDir();
  const prior=process.env.QUBIT_OFFICE_ISLAND_PROJECTS;
  try {
    const root=join(tmp.dir,'north'), other=join(tmp.dir,'south');
    await mkdir(root);await mkdir(other);
    await writeFile(join(root,'notes.md'),'heading\nsynthetic North');
    await writeFile(join(other,'notes.md'),'synthetic South');
    await symlink(other,join(root,'outside'));
    const path=join(tmp.dir,'map.json');
    process.env.QUBIT_OFFICE_ISLAND_PROJECTS=path;
    const configure=(part:string)=>writeFile(path,JSON.stringify({test:{root,workspace:'Studio',folders:{assistant:part}}}));
    await configure('.');
    const result=await projectSearch(company,'synthetic');
    expect(result.hits).toHaveLength(1);
    expect(result.hits[0]).toMatchObject({line:2,text:'synthetic North'});
    expect((await projectSearch({...company,id:'other'},'synthetic')).hits).toEqual([]);
    for(const dir of ['../south','outside']) {
      await configure(dir);
      await expect(projectSearch(company,'synthetic')).rejects.toThrow();
    }
    expect(await writableTarget(root,'notes.md')).toBe(false);
    expect(await writableTarget(root,'../south/notes.md')).toBe(false);
  } finally {
    if(prior===undefined) delete process.env.QUBIT_OFFICE_ISLAND_PROJECTS;
    else process.env.QUBIT_OFFICE_ISLAND_PROJECTS=prior;
    tmp.cleanup();
  }
});
