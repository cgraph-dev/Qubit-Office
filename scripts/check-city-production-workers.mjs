import {randomUUID} from 'node:crypto';
import assert from 'node:assert/strict';
const origin='http://127.0.0.1:4747';
const headers={Origin:origin,'Content-Type':'application/json','X-City-Workspace':randomUUID(),'X-City-Mode':'live'};
let team;
async function sync(action){
  const res=await fetch(origin+'/api/city-team',{headers,method:action?'POST':'GET',body:action?JSON.stringify({version:team.version,action}):undefined});
  assert.equal(res.status,200,action?.kind);
  team=await res.json();
  return team.jobs[0];
}
async function wait(){
  const until=Date.now()+240000;
  do{
    const j=await sync();
    if(j.state!=='working'){
      return j;
    }
    await new Promise(resolve=>setTimeout(resolve,1500));
  }while(Date.now()<until);
  throw Error('Timed out waiting for local Strata');
}
await sync();
assert.equal(team.jobs.length,0);
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {mkdtempSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
const tasks=[
  ['Mika','net','subtract costs b from revenue a','star/code-wiki'],
  ['Theo','gross','multiply units a by price b','omc/reviews']
];
const root=mkdtempSync(join(tmpdir(),'city-proof-'));
const git=(cwd,...args)=>execFileSync('git',['-c','core.hooksPath=/dev/null','-c','commit.gpgSign=false',...args],{cwd,encoding:'utf8',stdio:'pipe',env:{PATH:process.env.PATH,HOME:root,GIT_CONFIG_NOSYSTEM:'1'}}).trim();
const sessions=new Set();
const records=[];
try{
  git(root,'init','-q');
  writeFileSync(join(root,'rules.txt'),'Return a single pure arithmetic expression over a and b. No side effects.\n');
  git(root,'add','rules.txt');
  git(root,'-c','user.name=City','-c','user.email=city@localhost','commit','-qm','Shared instructions');
  const revision=git(root,'rev-parse','HEAD');
  for(const [name,fn,task,skill] of tasks){
    const cwd=join(root,fn);
    git(root,'worktree','add','-q','--detach',cwd,revision);
    const parent=records.at(-1)?.id;
    const brief=(parent?'Use your output as the first argument of the accepted net function. ':'')+'Implement '+fn+' to '+task+'. Return ONLY the JavaScript expression using a and b and one binary operator, no backticks, no explanation.';
    await sync({kind:'run',parent,channel:'room/studio',worker:true,approved:true,brief,members:[{id:'resident/'+name,name,role:'Developer',skills:[skill],office:'studio'}]});
    const job=await wait();
    assert.equal(job.state,'ready');
    assert.equal(job.parent,parent);
    const [out]=job.outputs;
    assert.equal(out.member,'resident/'+name);
    assert.ok(out.usage.session && out.usage.calls>0 && out.usage.cost===0);
    assert.ok(!sessions.has(out.usage.session));
    sessions.add(out.usage.session);
    assert.equal(createHash('sha256').update(out.file.text).digest('hex'),out.file.sha256);
    const expr=out.answer.trim();
    assert.match(expr,/^a *[-+*/] *b$/);
    const path=fn+'.mjs';
    writeFileSync(join(cwd,path),'export const '+fn+' = (a,b) => '+expr+';\n',{flag:'wx'});
    git(cwd,'add','--',path);
    assert.equal(git(cwd,'diff','--cached','--name-only'),path);
    const patch=git(cwd,'diff','--cached');
    const diff=join(root,fn+'.diff');
    writeFileSync(diff,patch+'\n');
    git(root,'apply','--index',diff);
    assert.throws(()=>git(root,'apply','--check',diff));
    const operation=(await import(join(cwd,path)))[fn];
    assert.equal(operation(8,3),fn==='net'?5:24);
    assert.equal(operation(0,4),fn==='net'?-4:0);
    const result=await sync({kind:'review',id:job.id,accepted:true,review:'Automated fixture review. Both arithmetic cases and file scope passed.'});
    assert.equal(result.state,'accepted');
    records.push({id:job.id,parent,member:out.member,skill,receipt:out.receipt,usage:out.usage,sha256:out.file.sha256,patch});
  }
  const {net}=await import(join(root,'net.mjs'));
  const {gross}=await import(join(root,'gross.mjs'));
  assert.equal(net(gross(7,11),19),58);
  assert.equal(net(gross(0,20),9),-9);
  const audit={kind:'run',channel:'room/studio',parent:records.at(-1).id,worker:'codex',approved:true,
    members:[{id:'resident/Nadia',name:'Nadia',role:'QA reviewer',skills:['star/receiving-code-review'],office:'studio'}],
    brief:'Read both previous answers. The first is net(a,b), the second is gross(a,b). Evaluate net(gross(7,11),19). Return only the integer.'};
  const denied=await fetch(origin+'/api/city-team',{headers,method:'POST',body:JSON.stringify({version:team.version,action:{...audit,channel:'room/school'}})});
  assert.ok([400,403,409,422].includes(denied.status));
  await sync(audit);
  const review=await wait();
  assert.equal(review.state,'ready');
  const [qa]=review.outputs;
  assert.equal(qa.answer.trim(),'58');
  assert.ok(qa.usage.session && !sessions.has(qa.usage.session) && qa.usage.calls>0 && qa.usage.cost===0);
  records.push({id:review.id,parent:review.parent,member:qa.member,model:qa.model,usage:qa.usage,receipt:qa.receipt,answer:qa.answer});
  console.log(JSON.stringify({workspace:headers['X-City-Workspace'],revision,records,checks:2}));
}finally{rmSync(root,{recursive:true,force:true})}
