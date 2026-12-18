import {it,expect,vi} from 'vitest';
import {mkdtemp,mkdir,writeFile,rm,readFile} from 'node:fs/promises';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {release,guestAllowed} from './city-release';

it('keeps demo local, checks approval and records exactly one dispatch per reviewed record and operation',async()=>{
  const home=await mkdtemp(join(tmpdir(),'city-release-'));
  try{
    await mkdir(join(home,'actions'),{mode:0o700});
    const config={kind:'workspace',name:'Lab',owner:'Local operator',access:'private',profileRevision:0,departments:['saas','store']};
    expect(await release(home,config,{})).toMatchObject({revision:1});
    expect(await guestAllowed(home)).toBe(false);
    expect(await release(home,config,{})).toMatchObject({errorCode:'invalid_workspace'});
    for(const operation of ['purchase','refund','publish','deploy','reply']){
      const adapter=join(home,'actions',operation);
      await writeFile(adapter,`#!${process.execPath}
const fs=require('node:fs'),r=JSON.parse(fs.readFileSync(0,'utf8'));
fs.appendFileSync('calls',r.operation+'\\n');
console.log(JSON.stringify({status:'confirmed',id:r.id,receipt:'TEST-'+r.operation}));`,{mode:0o700});
      const state={status:'accepted',passed:true,pilot:['reply','deploy'].includes(operation)?'saas':'store',revision:6,hash:'approved',project:'p',
        plan:{evidence:{imported:true,rows:[{sku:'X'}]}}};
      const fields={kind:'prepareAction',operation,record:'X',revision:6,hash:'approved',content:'Testing',target:'local',cents:100,currency:'EUR',mode:'live'};
      expect(await release(home,fields,{...state,stopped:true})).toMatchObject({errorCode:'review_required'});
      expect(await release(home,{...fields,mode:'demo'},state)).toMatchObject({errorCode:'review_required'});
      const plan=await release(home,fields,state) as {token:string;ready:boolean};
      expect(plan.ready).toBe(true);
      const start={...fields,kind:'startAction',token:plan.token};
      expect(await release(home,{...start,target:'changed'},state)).toMatchObject({errorCode:'check_connection_and_owner'});
      expect(await release(home,start,state)).toMatchObject({status:'confirmed'});
      expect(await release(home,start,state)).toMatchObject({errorCode:'already_recorded'});
      const demoState={...state,project:'d',plan:{evidence:{rows:[{sku:'X'}]}}};
      const demo={...fields,mode:'demo'};
      const prepared=await release(home,demo,demoState) as {token:string};
      expect(await release(home,{...demo,kind:'startAction',token:prepared.token},demoState)).toMatchObject({status:'simulated'});
    }
    expect((await readFile(join(home,'actions','calls'),'utf8')).trim().split('\n')).toEqual(['purchase','refund','publish','deploy','reply']);
  }finally{await rm(home,{recursive:true,force:true});}
});

it('binds owner approval to the configured endpoint and never repeats an uncertain submission',async()=>{
  const home=await mkdtemp(join(tmpdir(),'city-http-'));
  const post=vi.fn(async()=>new Response('{"status":"queued"}'));
  vi.stubGlobal('fetch',post);
  try{
    await mkdir(join(home,'actions'),{mode:0o700});
    const config=join(home,'actions','reply.json');
    await writeFile(config,JSON.stringify({url:'https://example.invalid/reply',bearer:'test-only'}),{mode:0o600});
    await release(home,{kind:'workspace',owner:'Alice',name:'Test',access:'private',profileRevision:0,departments:['saas']},{});
    const state={status:'accepted',passed:true,pilot:'saas',revision:6,hash:'approved',project:'p',plan:{evidence:{imported:true,rows:[{ids:['001']}]}}};
    const fields={kind:'prepareAction',operation:'reply',record:'001',revision:6,hash:'approved',content:'Testing',target:'local',mode:'live'};
    const plan=await release(home,fields,state) as {token:string;ready:boolean};
    expect(plan.ready).toBe(true);
    expect(JSON.stringify(plan)).not.toContain('test-only');
    await writeFile(config,JSON.stringify({url:'https://example.invalid/new',bearer:'test-only'}));
    expect(await release(home,{...fields,kind:'startAction',token:plan.token},state)).toMatchObject({errorCode:'check_connection_and_owner'});
    expect(post).not.toHaveBeenCalled();
    const updated=await release(home,fields,state) as {token:string};
    const start={...fields,kind:'startAction',token:updated.token};
    expect(await release(home,start,state)).toMatchObject({errorCode:'unknown_check_provider_before_retry'});
    expect(await release(home,start,state)).toMatchObject({errorCode:'already_recorded'});
    expect(post).toHaveBeenCalledTimes(1);
  }finally{vi.unstubAllGlobals();await rm(home,{recursive:true,force:true});}
});
