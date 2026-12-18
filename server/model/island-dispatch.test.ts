import { createServer } from 'node:http';
import { once } from 'node:events';
import { QubitSource } from '../sources/qubit';
import type { Office } from './office';
import { it, expect } from 'vitest';
import { readFile,writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { blankCompany } from '../../shared/companies';
import { due, totals, type Schedule } from '../../shared/island-operations';
import type { Action, Work } from '../../shared/island-work';
import { tempDir } from '../test/fixtures';
import { CompanyStore } from './companies';
import type { MaintenanceBridge } from './island-dispatch';

const reviewer=JSON.stringify(['qubit','Qubit · test','qubit:test:0','session-r']);
const worker=JSON.stringify(['qubit','Qubit · test','qubit:test:1','session-w']);
const approval={kind:'approveNext',seat:'alley',token:worker,text:'Read synthetic records only',revision:2,scope:''} as const;
const schedule:Schedule={cadence:'daily',hour:10,zone:'UTC',weekday:1,quietFrom:22,quietTo:7,
  reviewer:'assistant',goal:'Morning report',cents:100};

async function fixture() {
  const tmp=tempDir();
  let store=new CompanyStore(tmp.dir);
  const draft={...blankCompany(),name:'North',workspace:'Synthetic',owner:'Test'};
  draft.departments[0].enabled=true;
  const created=await store.save(draft);
  if(typeof created==='string') throw Error();
  const id=created.id;
  const saved=await store.save(draft,{...created,assignments:{assistant:reviewer,alley:worker}});
  if(typeof saved==='string') throw Error();
  const read=async()=> (await store.work(id))!;
  const act=async(action:Action)=>store.updateWork(id,(await read()).version,action);
  await act({kind:'budget',cents:100});
  const scheduled=await act({kind:'schedule',schedule});
  const now=scheduled!.schedule!.next+60000;
  const file=join(tmp.dir,id+'.work');
  const restart=()=>{store=new CompanyStore(tmp.dir);};
  const crash=async(phase:'staging'|'confirming')=>{
    const w:Work=JSON.parse(await readFile(file,'utf8'));
    w.dispatch={...w.dispatch!,phase,attempt:'old',attempts:1,lease:now+30000};
    await writeFile(file,JSON.stringify(w));
    restart();
  };
  return {act,read,now,crash,restart,saved,cleanup:tmp.cleanup,
    tick:(bridge:MaintenanceBridge,at=now)=>store.maintenance(at,bridge)};
}

function fake() {
  const calls:unknown[]=[];
  const bridge:MaintenanceBridge={connected:t=>t===worker,async send(id,payload) {
    calls.push({id,...payload});
    return payload.confirmation_id ? {status:201,data:{ok:true,status:'delivered',id:'receipt-42',task_id:42}} :
      {status:409,data:{confirmation_id:'one-use'}};
  }};
  return {calls,bridge};
}

it('delivers exactly one approved missed run after restart and reconciles the receipt without a browser',async()=>{
  const f=await fixture();
  try {
    const {bridge,calls}=fake();
    expect(await f.act({...approval,seat:'assistant',token:reviewer})).toBeUndefined();
    await f.act(approval);
    expect(await f.act(approval)).toBeUndefined();
    expect(totals((await f.read()).tasks).reserved).toBe(100);
    f.restart();
    await Promise.all([f.tick(bridge),f.tick(bridge)]);
    f.restart();
    await f.tick(bridge,f.now+60000);
    expect(calls).toEqual([{id:'qubit:test:1',text:approval.text,run:true},
      {id:'qubit:test:1',text:approval.text,run:true,confirmation_id:'one-use'}]);
    const w=await f.read();
    expect(w.checks).toHaveLength(1);
    expect(w.tasks[0]).toMatchObject({state:'queued',taskId:42,receipt:'receipt-42',reviewers:[reviewer]});
    const id=w.tasks[0].id;
    expect(w.checks![0].task).toBe(id);
    expect(await f.act({kind:'finishCheck',id:w.checks![0].id})).toBeUndefined();
    await f.act({kind:'cost',id,cents:72,evidence:'receipt-42'});
    await f.act({kind:'accepted',id,note:'Reviewed synthetic summary'});
    await f.act({kind:'finishCheck',id:w.checks![0].id});
    await f.tick(bridge,w.schedule!.next);
    expect((await f.read()).checks).toHaveLength(2);
    expect(calls).toHaveLength(2);
    expect(totals((await f.read()).tasks)).toEqual({reserved:0,spent:72,unknown:0});
  } finally {f.cleanup();}
});

it('reclaims expired staging leases, never an ambiguous confirmation',async()=>{
  for(const phase of ['staging','confirming'] as const) {
    const f=await fixture();
    try {
      await f.act(approval);
      const {bridge,calls}=fake();
      await f.tick({...bridge,connected:()=>false});
      await f.crash(phase);
      await f.tick(bridge);
      expect(calls).toHaveLength(0);
      await f.tick(bridge,f.now+60000);
      expect(calls).toHaveLength(phase==='confirming'?0:2);
      if(phase==='confirming') expect(await f.read()).toMatchObject({paused:true,incident:{reason:'uncertain'}});
    } finally {f.cleanup();}
  }
});

it('limits stage retries and preserves the open review after failure',async()=>{
  const f=await fixture();
  try {
    await f.act(approval);
    let count=0;
    const broken:MaintenanceBridge={connected:()=>true,async send(){count++;throw Error('offline');}};
    for(let i=0;i<6;i++) await f.tick(broken,f.now+i*60000);
    expect(count).toBe(3);
    f.restart();
    const w=await f.read();
    expect(w).toMatchObject({paused:true,incident:{reason:'retry'}});
    expect(w.checks![0].done).toBeUndefined();
    expect(w.tasks[0].state).toBe('failed');
  } finally {f.cleanup();}
});

it('honors a pause during staging across restart and requires explicit resume',async()=>{
  const f=await fixture();
  try {
    const {bridge,calls}=fake();
    await f.act(approval);
    await f.tick({...bridge,async send(id,payload){
      await f.act({kind:'pause'});
      return bridge.send(id,payload);
    }});
    f.restart();
    await f.tick(bridge,f.now+120000);
    expect(calls).toHaveLength(1);
    expect((await f.read()).checks).toHaveLength(1);
    await f.act({kind:'resume'});
    await f.tick(bridge,f.now+180000);
    expect(calls).toHaveLength(3);
    expect((await f.read()).tasks[0].state).toBe('queued');
  } finally {f.cleanup();}
});

it('deduplicates accepted events and respects the reviewer concurrency limit and quiet hours',async()=>{
  const f=await fixture();
  try {
    const w=(await f.act({kind:'schedule',schedule:{...schedule,cadence:'event',concurrency:2}}))!;
    const day=Date.parse('2026-12-01T10:00Z');
    expect(due(f.saved,w,day+13*3600000,'evt-1')).toBeUndefined();
    const first=due(f.saved,w,day,'evt-1')!;
    expect(due(f.saved,first,day,'evt-1')).toBeUndefined();
    const second=due(f.saved,first,day,'evt-2')!;
    expect(second.checks).toHaveLength(2);
    expect(due(f.saved,second,day,'evt-3')).toBeUndefined();
  } finally {f.cleanup();}
});

it('uses the Office Qubit connector against an isolated loopback worker with no browser',async()=>{
  const f=await fixture();
  const calls:unknown[]=[];
  const token='synthetic-'.repeat(4);
  const api=createServer(async(req,res)=>{
    res.setHeader('content-type','application/json');
    if(req.headers['x-qubit-office-token']!==token){res.writeHead(401).end();return;}
    if(req.url==='/api/office/v1/snapshot?profile=test'){
      res.end(JSON.stringify({ok:true,profile:'test',rooms:[],agents:[{
        id:'1',roomId:'a',sessionId:'session-w',name:'Synthetic worker',kind:'main',status:'idle',
      }]}));
      return;
    }
    if(req.url!=='/api/office/v1/agents/1/message?profile=test' || req.method!=='POST'){
      res.writeHead(404).end();return;
    }
    let body='';
    for await(const chunk of req) body+=chunk;
    const message=JSON.parse(body);
    calls.push(message);
    if(!message.confirmation_id) res.writeHead(409).end(JSON.stringify({confirmation_id:'one-use'}));
    else res.writeHead(201).end(JSON.stringify({ok:true,status:'delivered',id:'local-42',task_id:42}));
  });
  api.listen(0,'127.0.0.1');
  await once(api,'listening');
  const address=api.address();
  if(!address || typeof address==='string') throw Error();
  let ready!:()=>void;
  const connected=new Promise<void>(resolve=>{ready=resolve;});
  let live='';
  const office:Pick<Office,'setQubitRoster'>={setQubitRoster(_rooms,agents){
    const a=agents[0];
    if(a?.canMessage) live=JSON.stringify([a.provider,a.account,a.id,a.sessionId]);
    ready();
  }};
  const source=new QubitSource(office as Office,()=>[{
    address:'http://127.0.0.1:'+address.port,profile:'test',token,
  }],true);
  try {
    source.start();
    await connected;
    expect(live).toBe(worker);
    await f.act(approval);
    f.restart();
    const bridge={connected:(id:string)=>id===live,send:source.send.bind(source)};
    await f.tick(bridge);
    f.restart();
    await f.tick(bridge,f.now+90000);
    expect(calls).toEqual([{text:approval.text,run:true},{text:approval.text,run:true,confirmation_id:'one-use'}]);
    expect((await f.read()).tasks[0]).toMatchObject({receipt:'local-42',taskId:42,state:'queued'});
  } finally {source.stop();api.close();api.closeAllConnections();f.cleanup();}
});
