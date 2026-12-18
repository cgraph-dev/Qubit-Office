import { expect, it } from 'vitest';
import { writeFileSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { blankCompany, backupCompany, restoreCompany, parseCompany } from '../../shared/companies';
import { tempDir } from '../test/fixtures';
import { CompanyStore } from './companies';

function example(name: string) {
  const d = blankCompany();
  d.name = name;
  d.owner = 'Sam';
  d.workspace = 'Shared label';
  d.goal = 'Review draft';
  d.departments[1].enabled = true;
  d.departments[1].plan = 'Private ' + name;
  return d;
}
it('keeps independent records for the same building and workspace after restart', async () => {
  const tmp = tempDir();
  try {
    const store = new CompanyStore(tmp.dir);
    const a = await store.save(example('North')),
      b = await store.save(example('South'));
    if (typeof a === 'string' || typeof b === 'string') throw Error('save');
    expect(a.id).not.toBe(b.id);
    const copy = new CompanyStore(tmp.dir);
    expect(await copy.get(a.id)).toEqual(a);
    expect(JSON.stringify(await copy.list())).not.toContain('Private');
    const attempts = await Promise.all([copy.save(example('Revised'), a), copy.save(example('Stale'), a)]);
    expect(attempts[1]).toBe('conflict');
    expect((await copy.get(a.id))?.revision).toBe(2);
    expect(await copy.get(b.id)).toEqual(b);
    const backup = backupCompany(a);
    expect(backup).not.toContain(a.id);
    const restored = await copy.save(restoreCompany(backup)!);
    expect(restored).toMatchObject(example('North'));
    expect(await copy.list()).toHaveLength(3);
  } finally {
    tmp.cleanup();
  }
});
it('does not overwrite damaged records', async () => {
  const tmp = tempDir();
  try {
    const store = new CompanyStore(tmp.dir);
    const a = await store.save(example('Original'));
    if (typeof a === 'string') throw Error('save');
    const path = join(tmp.dir, a.id + '.json');
    writeFileSync(path, '{');
    await expect(store.save(example('New'), a)).rejects.toThrow();
    expect(readFileSync(path, 'utf8')).toBe('{');
  } finally {
    tmp.cleanup();
  }
});
it('validates required fields, department identities and backup versions', () => {
  const a = example('North');
  expect(parseCompany({ ...a, name: ' ' })).toBeUndefined();
  expect(parseCompany({ ...a, goal: 'x'.repeat(1001) })).toBeUndefined();
  expect(
    parseCompany({ ...a, departments: a.departments.map((d) => ({ ...d, enabled: false })) }),
  ).toBeUndefined();
  expect(restoreCompany(backupCompany(a).replace('.v1', '.v0'))).toBeUndefined();
  expect(parseCompany({ ...a, fees: 1, id: 'other' })).toEqual(a);
  a.departments[3] = a.departments[1];
  expect(parseCompany(a)).toBeUndefined();
});

it('keeps session preferences scoped, revision checked and out of backups', async () => {
  const tmp = tempDir();
  try {
    const store = new CompanyStore(tmp.dir);
    const draft = example('Pier');
    const original = await store.save(draft);
    if (typeof original === 'string') throw Error('save');
    const assistant = JSON.stringify(['qubit', 'local', 'qubit:test:0', 'a']);
    const cinema = JSON.stringify(['qubit', 'local', 'qubit:test:1', 'b']);
    const assignments = { assistant, cinema };
    for (const invalid of [{ studio: cinema }, { assistant: 'demo:1' }, { cinema: '[]' }]) {
      expect(await store.save(draft, { ...original, assignments: invalid })).toBe('invalid');
    }
    const saved = await store.save(draft, { ...original, assignments });
    if (typeof saved === 'string') throw Error('save');
    expect(await store.save(draft, original)).toBe('conflict');
    expect((await new CompanyStore(tmp.dir).get(saved.id))?.assignments).toEqual(assignments);
    expect(backupCompany(saved)).not.toContain('qubit:test');
    expect(JSON.stringify(await store.list())).not.toContain('qubit:test');
    expect(await store.save(restoreCompany(backupCompany(saved))!)).not.toHaveProperty('assignments');
    draft.departments[0].enabled = true;
    expect(await store.save(draft, { ...saved, assignments: { cinema, alley: cinema } })).toBe('invalid');
    draft.departments[1].enabled = false;
    expect(await store.save(draft, { id: saved.id, revision: saved.revision })).toMatchObject({ assignments: { assistant } });
    expect((await store.get(saved.id))?.assignments).toEqual({ assistant });
  } finally {
    tmp.cleanup();
  }
});

it('records one reservation across retries, restart, pause and owner review', async () => {
  const tmp = tempDir();
  try {
    let store = new CompanyStore(tmp.dir);
    const draft = example('Studio');
    const company = await store.save(draft);
    const other = await store.save(example('South'));
    if (typeof company === 'string' || typeof other === 'string') throw Error('save');
    const {id} = company;
    const token = (i: number) => JSON.stringify(['qubit','local','qubit:test:'+i,'session-'+i]);
    const assignments = { cinema:token(1), assistant:token(2) };
    const saved = await store.save(draft, { ...company, assignments });
    if (typeof saved === 'string') throw Error('save');
    const brief = { seat:'cinema', token:token(0), recipient:'QA', message:'Check refund policy',
      goal:'Store pilot', dependency:'', correction:'' } as const;
    const reserve = { kind:'reserve', revision:saved.revision, brief } as const;
    const update = (version: number, action: Parameters<CompanyStore['updateWork']>[2]) =>
      store.updateWork(id,version,action);
    expect(await update(0,{...reserve, revision:1})).toBeUndefined();
    const [first, repeated] = await Promise.all([update(0,reserve), update(0,reserve)]);
    expect(repeated).toBeUndefined();
    const original = first!.tasks[0];
    expect(original.reviewers).toEqual([token(1),token(2)]);
    store = new CompanyStore(tmp.dir);
    expect(await store.work(id)).toEqual(first);
    expect((await store.work(other.id))?.tasks).toEqual([]);
    expect(await update(1,reserve)).toBeUndefined();
    expect(await update(1,{kind:'accepted',id:original.id,note:'premature'})).toBeUndefined();
    await update(1,{kind:'queued',id:original.id,note:'receipt-1'});
    const next = {...reserve,brief:{...brief,dependency:original.id,message:'Draft FAQ'}};
    expect(await update(2,next)).toBeUndefined();
    await update(2,{kind:'returned',id:original.id,note:'Missing policy evidence'});
    const correction = {...reserve,brief:{...brief,correction:original.id,message:'Check revised policy'}};
    expect(await update(3,{...correction,brief:{...correction.brief,token:token(1)}})).toBeUndefined();
    const fixed = (await update(3,correction))!.tasks[0];
    expect(await update(4,{kind:'queued',id:fixed.id,note:'receipt-1'})).toBeUndefined();
    await update(4,{kind:'queued',id:fixed.id,note:'receipt-2'});
    await update(5,{kind:'accepted',id:fixed.id,note:'Policy section 4, test passed'});
    const approved = {...next,brief:{...next.brief,dependency:fixed.id,token:token(1)}};
    await update(6,{kind:'pause'});
    expect(await update(7,approved)).toBeUndefined();
    await update(7,{kind:'resume'});
    const final = await update(8,approved);
    expect(final?.tasks[0].reviewers).toEqual([token(2)]);
    expect(final?.tasks.map(t => t.state)).toEqual(['pending','accepted','returned']);
    expect(final?.tasks[2].events.at(-1)?.note).toBe('Missing policy evidence');
    expect(JSON.stringify(await store.list())).not.toContain('Store pilot');
  } finally { tmp.cleanup(); }
});

it('rejects reporting cycles and drops links to departments when they close', async () => {
  const tmp = tempDir();
  try {
    const store = new CompanyStore(tmp.dir);
    const draft = example('Studio');
    draft.departments[0].enabled = true;
    const company = await store.save(draft);
    if (typeof company === 'string') throw Error('save');
    const assignments = { cinema: JSON.stringify(['qubit','local','qubit:test:0','s0']),
      alley: JSON.stringify(['qubit','local','qubit:test:1','s1']) };
    for (const supervisors of [{cinema:'alley',alley:'cinema'}, {cinema:'cinema'}, {cinema:'studio'}])
      expect(await store.save(draft,{...company,assignments,supervisors})).toBe('invalid');
    const saved = await store.save(draft,{...company,assignments,supervisors:{cinema:'alley'}});
    if (typeof saved === 'string') throw Error('save');
    expect((await store.get(saved.id))?.supervisors).toEqual({cinema:'alley'});
    draft.departments[0].enabled = false;
    await store.save(draft, {id:saved.id, revision:saved.revision});
    expect((await store.get(saved.id))?.supervisors).toEqual({});
  } finally { tmp.cleanup(); }
});

it('binds exact run evidence and routes conflicts to the owner without self review', async () => {
  const tmp=tempDir();
  try {
    const store=new CompanyStore(tmp.dir), draft=example('Pier');
    draft.departments[0].enabled=true;
    const c=await store.save(draft);
    if(typeof c==='string') throw Error('save');
    const token=(i:number)=>JSON.stringify(['qubit','local','qubit:test:'+i,'s'+i]);
    const assignments={cinema:token(1),alley:token(2),assistant:token(3)};
    const stored=await store.save(draft,{...c,assignments,supervisors:{cinema:'alley'}});
    if(typeof stored==='string') throw Error('save');
    const action=async(a:Parameters<CompanyStore['updateWork']>[2])=>
      store.updateWork(c.id,(await store.work(c.id))!.version,a);
    const brief={seat:'cinema',token:token(0),recipient:'Worker',message:'Review FAQ',goal:'Store',
      dependency:'',correction:''} as const;
    const reserved=await action({kind:'reserve',brief,revision:stored.revision});
    const {id,reviewers}=reserved!.tasks[0];
    expect(reviewers).toEqual([token(2),token(1),token(3)]);
    await action({kind:'threadNote',id,text:'Company discussion'});
    const queued=await action({kind:'queued',id,note:'job-5',taskId:5});
    const sync=(rows:unknown)=>store.recordRun(c.id,queued!.version,id,token(0),rows);
    expect(await sync([{id:6,run_id:'latest',status:'review'}])).toBeUndefined();
    const row={id:5,run_id:'r-5',status:'review',run_result:'OK'};
    expect(await sync([row,row])).toBeUndefined();
    const synced=await sync([{id:6,run_id:'latest'},row]);
    expect(synced?.tasks[0].runs?.[0]).toMatchObject({runId:'r-5',result:'OK'});
    const vote=(i:number,verdict:'pass'|'reject'|'missing')=>action({kind:'review',id,reviewer:token(i),verdict,evidence:'Proof '+i});
    expect(await vote(0,'pass')).toBeUndefined();
    expect(await vote(3,'pass')).toBeUndefined();
    expect(await vote(2,'pass')).toBeDefined();
    expect(await vote(1,'reject')).toBeDefined();
    expect(await vote(3,'pass')).toBeUndefined();
    await action({kind:'returned',id,note:'Missing policy reference'});
    const revised=await action({kind:'reserve',brief:{...brief,correction:id,message:'Review revision 2'},revision:stored.revision});
    expect(revised?.tasks[0].thread).toBe(id);
    expect(revised?.tasks[0].reviewers).toEqual(reviewers);
    expect(revised?.tasks[1].decidedBy).toBe(draft.owner);
    expect(revised?.tasks[1].reviews?.map(r=>r.reviewer)).toEqual([token(2),token(1)]);
    expect((await new CompanyStore(tmp.dir).work(c.id))?.notes?.[0].text).toBe('Company discussion');
    const fixed=revised!.tasks[0].id;
    await action({kind:'queued',id:fixed,note:'job-6',taskId:6});
    await action({kind:'review',id:fixed,reviewer:token(2),verdict:'missing',evidence:'Disconnected'});
    expect(await action({kind:'review',id:fixed,reviewer:token(1),verdict:'pass',evidence:'Skip'})).toBeUndefined();
  } finally {tmp.cleanup();}
});

it('keeps the saved seat profile and substitute private to the assigned company',async()=>{
  const tmp=tempDir();
  try {
    const store=new CompanyStore(tmp.dir), draft=example('Pier');
    const north=await store.save(draft),south=await store.save({...draft,name:'South'});
    if(typeof north==='string'||typeof south==='string') throw Error('save');
    const token=(i:number)=>JSON.stringify(['qubit','local','qubit:test:'+i,'s'+i]);
    await store.save(draft,{...north,assignments:{cinema:token(0)}});
    const policy={role:'QA',model:'test-only',tools:'reader',alternate:token(1),cents:100};
    const save={kind:'policy' as const,seat:'cinema' as const,policy};
    expect(await store.updateWork(south.id,0,save)).toBeUndefined();
    expect(await store.updateWork(north.id,0,{...save,policy:{...policy,alternate:token(0)}})).toBeUndefined();
    await store.updateWork(north.id,0,save);
    const restart=new CompanyStore(tmp.dir);
    expect((await restart.work(north.id))?.policies?.cinema).toEqual(policy);
    expect((await restart.work(south.id))?.policies).toBeUndefined();
    expect(backupCompany(north)).not.toContain('test-only');
  } finally {tmp.cleanup();}
});
