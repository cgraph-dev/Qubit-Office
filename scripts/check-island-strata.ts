// Explicit opt-in local inference. No provider credentials or existing company records.
import {createServer} from 'node:http';
import type {AddressInfo} from 'node:net';
import {chromium} from 'playwright-core';
import {build} from 'esbuild';
import {createApiHandler,type ApiDeps} from '../server/http/app';
import assert from 'node:assert/strict';
import {mkdtemp,rm} from 'node:fs/promises';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {setTimeout as delay} from 'node:timers/promises';
import {CompanyStore} from '../server/model/companies';
import {blankCompany} from '../shared/companies';

async function main(){
  const dir=await mkdtemp(join(tmpdir(),'office-local-'));
  try {
    const store=new CompanyStore(dir);
    const draft=blankCompany();
    draft.departments[0].enabled=true;
    const company=await store.save({...draft,name:'Harbor',workspace:'Training',owner:'Test reviewer'});
    assert(typeof company!=='string');
    const text='Write one short English support reply for fictional delivery ticket HQ-718. Include HQ-718 and ask for the tracking number. Do not promise a refund.';
    const api=createApiHandler({companies:store} as ApiDeps);
    const path='/api/companies/'+company.id+'/work';
    const server=createServer((req,res)=>{
      if(req.url===path) api(req,res,new URL(path,'http://localhost'));
      else res.writeHead(200,{'Content-Type':'text/html'}).end('<!doctype html><body></body>');
    });
    const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
    try {
      await new Promise<void>(ok=>server.listen(0,'127.0.0.1',ok));
      const page=await browser.newPage({locale:'en-US'});
      await page.goto('http://127.0.0.1:'+(server.address() as AddressInfo).port);
      const bundle=await build({bundle:true,write:false,stdin:{resolveDir:process.cwd(),contents:`
        import {localWriter} from './client/src/ui/town/island-strata';
        const writer=localWriter(async action=>{
          const response=await fetch('${path}',{method:'POST',headers:{'Content-Type':'application/json'},
            body:JSON.stringify({version:0,action})});
          const work=await response.json();
          if(work.localDrafts?.[0].state==='running') document.title='queued';
        });
        document.body.append(writer.panel);
      `}});
      await page.addScriptTag({content:bundle.outputFiles[0].text});
      await page.locator('summary').click();
      await page.locator('textarea').fill(text);
      page.once('dialog',dialog=>dialog.accept());
      await page.locator('button').click();
      await page.waitForFunction(()=>document.title==='queued',null,{timeout:4000});
    } finally {await browser.close();server.close();}
    assert.equal((await store.work(company.id))?.localDrafts?.[0].state,'running');
    const reader=new CompanyStore(dir);
    for(let i=0;i<130;i++){
      await delay(1000);
      const work=await reader.work(company.id);
      const job=work?.localDrafts?.[0];
      if(!work || !job || job.state==='running') continue;
      assert.equal(job.state,'ready');
      assert(job.result);
      assert.match(job.result.answer,/HQ-718/i);
      assert.match(job.result.answer,/tracking/i);
      const saved=await store.updateWork(company.id,work.version,{kind:'strataReview',id:job.id,accepted:true,note:'Synthetic ID and tracking request present'});
      assert.equal(saved?.localDrafts?.[0].review?.owner,company.owner);
      console.log(job.result.model,job.result.receipt.slice(0,14)+'…',job.result.answer.slice(0,175));
      if(process.argv.includes('--meeting')){
        let version=saved!.version;
        const receipts=new Set([job.result.receipt]);
        for(const role of ['Lead','Support specialist','Shipping specialist','Critic']){
          const request=role+' · Propose one next step for fictional missing delivery HQ-718 and name one risk. Use 30 words or fewer. Include HQ-718.';
          const run=await store.updateWork(company.id,version,{kind:'strata',text:request,confirmed:true});
          assert(run);
          for(let n=0;n<130;n++){
            await delay(1000);
            const update=await reader.work(company.id);
            const proposal=update?.localDrafts?.[0];
            if(!update || !proposal || proposal.state==='running') continue;
            assert.equal(proposal.state,'ready');
            assert(proposal.result);
            assert.match(proposal.result.answer,/HQ-718/i);
            assert(!receipts.has(proposal.result.receipt));
            receipts.add(proposal.result.receipt);
            console.log(role,proposal.result.receipt.slice(0,14)+'…',proposal.result.answer.replace(/\s+/g,' ').slice(0,170));
            version=update.version;
            break;
          }
        }
        assert.equal(receipts.size,5);
      }
      return;
    }
    throw Error('Local inference timed out');
  } finally {await rm(dir,{recursive:true,force:true});}
}
void main();
