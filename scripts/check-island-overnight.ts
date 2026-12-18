// Run with tsx. The simulated clock, workers, project folders and server records are all isolated.
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, rm, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { build } from 'esbuild';
import { chromium } from 'playwright-core';
import { CompanyStore } from '../server/model/companies';
import { projectSearch } from '../server/island-project';
import { blankCompany } from '../shared/companies';
import { totals } from '../shared/island-operations';
import type { MaintenanceBridge } from '../server/model/island-dispatch';

async function main(){
  const root=await mkdtemp(join(tmpdir(),'office-pilot-'));
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
  const prior=process.env.QUBIT_OFFICE_ISLAND_PROJECTS;
  const {outputFiles}=await build({bundle:true,write:false,outdir:'out',stdin:{
    resolveDir:process.cwd(),
    contents:`
      import {openIsland} from './client/src/ui/town/island-hq';
      const city=document.body.appendChild(document.createElement('dialog'));
      city.className='town native-view';city.show();
      window.mount=agents=>openIsland({dismissed:new Set(),select(){},store:{
        mock:false,connection:'open',snapshot:{agents}
      }},city,{request:(path,init)=>window.read(path,init?.body),close(){}},new Map(),()=>{});
    `,
  }});
  try {
    const tenants=['North','South'];
    const mappings:Record<string,unknown>={};
    const labels=['Harbor-781','Orchard-932'];
    const ids:string[]=[];
    const calls:string[]=[];
    const seats=(i:number)=>[0,1].map(n=>({name:labels[i]+'-'+n,account:'isolated',kind:'main',provider:'qubit',
      id:'qubit:test:'+(2*i+n),sessionId:'s'+(2*i+n),status:n?'idle':'waiting'}));
    const token=(i:number,n:number)=>{const a=seats(i)[n];return JSON.stringify([a.provider,a.account,a.id,a.sessionId]);};
    const store=(i:number)=>new CompanyStore(join(root,tenants[i]));
    const night=Date.parse('2026-12-19T02:00:00Z');
    process.env.QUBIT_OFFICE_ISLAND_PROJECTS=join(root,'map.json');
    for(const [i,name] of tenants.entries()){
      const draft={...blankCompany(),name,owner:'Owner',workspace:'Pilot',goal:labels[i]};
      draft.departments[0].enabled=true;
      const initial=await store(i).save(draft);
      if(typeof initial==='string') throw Error(initial);
      ids.push(initial.id);
      await store(i).save(draft,{...initial,assignments:{assistant:token(i,0),alley:token(i,1)}});
      const folder=join(root,'project-'+name);
      await mkdir(folder);
      await writeFile(join(folder,'policy.md'),'policy · '+labels[i]);
      mappings[initial.id]={root:folder,workspace:'Pilot',folders:{alley:'.'}};
    }
    await writeFile(process.env.QUBIT_OFFICE_ISLAND_PROJECTS,JSON.stringify(mappings));
    const open=async(i:number)=>{
      const p=await browser.newPage({locale:'en-US',viewport:{width:1280,height:850},reducedMotion:'reduce'});
      p.setDefaultTimeout(5000);
      await p.route('**/*',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><body></body>'}));
      await p.goto('http://127.0.0.1/');
      await p.exposeFunction('read',async(path:string,body?:string)=>{
        const id=ids[i], db=store(i);
        if(!path) return db.list();
        if(path==='/'+id) return db.get(id);
        if(path==='/'+id+'/project') return projectSearch((await db.get(id))!,JSON.parse(body!).query);
        if(path==='/'+id+'/work'){
          if(!body) return db.work(id);
          const {version,action}=JSON.parse(body);
          const updated=await db.updateWork(id,version,action);
          if(!updated) throw Error('rejected');
          return updated;
        }
        throw Error('unexpected path');
      });
      for(const f of outputFiles) {
        if(f.path.endsWith('.css')) await p.addStyleTag({content:f.text});
        else await p.addScriptTag({content:f.text});
      }
      await p.evaluate(people=>(window as any).mount(people),seats(i));
      await p.locator('.island-tabs').waitFor();
      return p;
    };
    for(const [i,id] of ids.entries()){
      const db=store(i);
      await db.updateWork(id,0,{kind:'budget',cents:100});
      await db.updateWork(id,1,{kind:'schedule',schedule:{cadence:'daily',hour:2,weekday:1,zone:'UTC',
        quietFrom:3,quietTo:7,goal:labels[i],reviewer:'assistant',cents:100}});
      const p=await open(i);
      await p.getByText('Maintenance',{exact:true}).click();
      const section=p.locator('.island-tools > details[open]');
      await section.locator('textarea').fill('Review '+labels[i]);
      p.once('dialog',d=>d.accept());
      await section.getByText('Authorize next run only').click();
      await section.getByText('Withdraw approval').waitFor();
      await p.close();
      assert.equal(browser.contexts().length,0);
      const start=Math.max(night,(await db.work(id))!.schedule!.next);
      const worker=():MaintenanceBridge=>({
        connected:t=>t===token(i,1),async send(agent,payload){
          assert.equal(agent,seats(i)[1].id);
          assert.ok(payload.text.includes(labels[i]) && !payload.text.includes(labels[1-i]));
          if(!payload.confirmation_id) return {status:409,data:{confirmation_id:'one-use'}};
          calls.push(id);
          return {status:201,data:{ok:true,status:'delivered',id:'receipt-'+labels[i],task_id:10+i}};
        },
      });
      await store(i).maintenance(start+60000,worker());
      await store(i).maintenance(start+120000,worker());
      assert.equal(calls.filter(c=>c===id).length,1);
      const work=(await db.work(id))!,task=work.tasks[0];
      assert.equal(work.tasks.length,1);
      assert.equal(task.receipt,'receipt-'+labels[i]);
      assert.equal(totals(work.tasks).reserved,100);
      const synced=await db.recordRun(id,work.version,task.id,task.token,[
        {id:500,status:'accepted',run_id:labels[1-i]},{id:10+i,status:'review',run_id:'run-'+labels[i],run_result:'OK'}]);
      const settled=await db.updateWork(id,synced!.version,{kind:'cost',id:task.id,cents:31+i,evidence:task.receipt!});
      assert.deepEqual(totals(settled!.tasks),{reserved:0,spent:31+i,unknown:0});
      assert.equal(await store(1-i).get(id),undefined);
    }
    for(const [i,id] of ids.entries()){
      const p=await open(i);
      const tools=p.locator('.island-tools');
      await tools.getByText('Morning report',{exact:true}).click();
      const report=tools.locator('details[open] pre');
      const text=await report.innerText();
      assert.ok(text.includes('run-'+labels[i]) && text.includes('receipt-'+labels[i]));
      assert.ok(text.includes('USD 0.'+(31+i)) && !text.includes(labels[1-i]));
      assert.ok((await p.locator('.island-alerts').innerText()).includes(labels[i]));
      await tools.locator('details[open]').getByText('Add to memory').click();
      await tools.getByText('Library and decisions',{exact:true}).click();
      await tools.getByLabel('Search Markdown').fill('policy');
      await tools.getByRole('button',{name:'Search Markdown'}).click();
      await tools.getByText('policy · '+labels[i],{exact:false}).first().waitFor();
      assert.ok(!(await p.locator('body').textContent())!.includes(labels[1-i]));
      await p.locator('.island-tabs button').last().click();
      for(const name of ['Download Markdown','Download Canvas']){
        const [file]=await Promise.all([p.waitForEvent('download'),p.getByRole('button',{name}).click()]);
        const contents=await readFile(await file.path(),'utf8');
        assert.ok(!contents.includes(labels[1-i]));
        if(name==='Download Markdown') assert.ok(contents.includes(id) && contents.includes('receipt-'+labels[i]));
        else assert.ok(JSON.parse(contents).nodes.length);
      }
      await p.close();
    }
    console.log('Overnight pilot passed · two closed tabs, two isolated restarts, two receipts, no live jobs');
  } finally {
    await browser.close();
    if(prior===undefined) delete process.env.QUBIT_OFFICE_ISLAND_PROJECTS;
    else process.env.QUBIT_OFFICE_ISLAND_PROJECTS=prior;
    await rm(root,{recursive:true,force:true});
  }
}
void main();
