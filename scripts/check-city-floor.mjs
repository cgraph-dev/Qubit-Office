import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
const p=await browser.newPage({viewport:{width:1840,height:910},locale:'en-US'});
const errors=[];
p.on('pageerror',e=>errors.push(e.message));
p.on('console',m=>{if(m.type()==='error'&&/snapshot|renderer|TypeError/.test(m.text()))errors.push(m.text().slice(0,100))});
p.setDefaultTimeout(30000);
try{
  await p.route('**/api/access',r=>r.fulfill({json:{local:true,remote:false,messages:true,permissions:true,terminal:true}}));
    await p.addInitScript(() => {
      const listen = EventSource.prototype.addEventListener;
      EventSource.prototype.addEventListener = function(type, fn, options) {
        if (type !== 'snapshot') return listen.call(this,type,fn,options);
        return listen.call(this,type,event => {
          const snap = JSON.parse(event.data);
          const now = Date.now();
          snap.meta.terminal = snap.meta.messages = true;
          snap.agents = ['Ana','Max','Ray'].map((name,i) => ({
            name, canMessage:true, id:'qubit:test:'+i, provider:'qubit', kind:'main', account:'local', status:'idle',
            role:i?'Assistant':'CEO', sessionId:'test-'+i, seed:i+1, look:'m',
            roomId:snap.rooms[0]?.id ?? 'test', recent:[], tasks:[],
            startedAt:now, lastEventAt:now, statusSince:now,
            stats:{toolCalls:0,tokensIn:0,tokensOut:0,subagents:0}
          }));
          fn(new MessageEvent(type,{data:JSON.stringify(snap)}));
        },options);
      };
    });
  await p.goto('http://127.0.0.1:4748/?city=1&lang=en');
  const native=p.locator('canvas.town-native');
  const left=p.locator('.crew-left');
  const tab=name=>p.locator('.city-team>.crew-tabs').getByRole('button',{name,exact:true}).click();
  await p.locator('button[data-place=island]').press('Enter');
  await left.locator('[data-room$="/scene"]').waitFor();
  await p.waitForTimeout(1400);
  await p.screenshot({path:'/tmp/island-floor.png'});
  const n=await p.locator('[data-island-seat]').count();
  assert.ok(n>0);
  assert.ok(await left.locator('.crew-person').count()>=n);
  assert.equal(await p.locator('.town-play:visible').count(),0);
  await left.locator('[data-room$="/scene"]').click();
  await p.waitForFunction(()=>document.querySelector('canvas.town-native').dataset.inside==='venue/island/scene',null,{timeout:45000});
  await p.screenshot({path:'/tmp/island-zoom.png'});
  await left.getByText('Floor plan',{exact:true}).click();
  await tab('Settings');
  await p.getByLabel('Owner name',{exact:true}).fill('Test owner');
  await p.getByRole('button',{name:'Save workspace'}).click();
  await p.getByText('Saved · revision 1').waitFor();
  await tab('Buildings');
  await p.getByRole('button',{name:'Walk to Bank',exact:true}).click();
  await p.locator('.town.overview[open]').waitFor();
  await p.getByText('Walking to Bank',{exact:true}).waitFor();
  const ids=await p.locator('.crew-buildings [data-building]').evaluateAll(list=>list.map(b=>b.dataset.building));
  const checked=[],staged=[];
  for(const id of ids){
    if(['city','classic','harbor'].includes(id))continue;
    await p.locator('.crew-buildings [data-building="'+id+'"]').click();
    if(await p.locator('.town-advisory[open]').count()){await p.keyboard.press('Escape');continue;}
    await p.waitForTimeout(140);
    if(!await native.isVisible()||await native.getAttribute('data-venue')!==id){console.log('Separate destination',id);continue;}
    assert.equal(await p.locator('.venue-world .crew-case[data-site="'+id+'"]:visible').count(),1,id);
    assert.equal(await p.locator('.case-launch').count(),0);
    assert.equal(await p.locator('[data-venue-guide],[data-island-door],.island-terrace,.island-guide').count(),0,id);
    if(id==='exchange'){
      await p.locator('.crew-directory').getByRole('button',{name:'Work desks',exact:true}).click();
      await p.locator('.close-work-desks').waitFor();
      assert.ok(await native.isVisible());
      assert.equal(await native.getAttribute('data-venue'),id);
      await p.locator('.close-work-desks').click();
    }
    checked.push(id);
    const count=await left.locator('.crew-route button').count();
    assert.ok(count>=4,id);
    if(await native.evaluate(c=>c.closest('dialog').classList.contains('has-performance'))){
      assert.ok(await left.locator('[data-room$="/scene"]').count(),id);
      staged.push(id);
    }
    assert.equal(await p.locator('.town-play:visible').count(),0);
  }
  assert.ok(checked.includes('fair')&&checked.includes('island'));
  assert.equal(checked.length,staged.length);
  console.log(checked.length,'floors',staged.length,'integrated stages',n,'island workers');
  assert.deepEqual(errors,[]);
}finally{if(errors.length)console.log(errors.slice(0,3));await browser.close();}
