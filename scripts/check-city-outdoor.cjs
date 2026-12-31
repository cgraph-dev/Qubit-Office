// Exercise search, camera follow and resident selection without a supervisor.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const launch=require('./city-browser.cjs');
const out=process.env.CITY_FRAMES||'/tmp/city-outdoor';
(async()=>{
  fs.mkdirSync(out,{recursive:true});
  const vite=await import('vite');
  const server=await vite.createServer({server:{host:'127.0.0.1',port:0,hmr:false},logLevel:'error'});
  await server.listen();
  const b=await launch();
  try{
    const p=await b.newPage({viewport:{width:1440,height:910},serviceWorkers:'block'});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    await p.route('**/api/**',r=>r.abort());
    await p.goto(server.resolvedUrls.local[0]+'?mock=1&city=demo&speed=0.001&sessions='+Number(process.env.CITY_SESSIONS||24)+'&lang=en&seed=2&hora=13');
    await p.locator('.ui-splash').waitFor({state:'detached',timeout:90000});
    if(!await p.locator('.town-map:visible').count())await p.getByRole('button',{name:'Map',exact:true}).click();
    const follow=p.locator('.town-follow');
    await p.waitForFunction(()=>document.querySelectorAll('.town-follow option[value^="resident/"]').length>=65);
    const names=await follow.locator('option[value^="resident/"]').evaluateAll(list=>list.map(o=>o.value.slice(9)));
    assert.equal(new Set(names).size,names.length);
    for(const name of ["Luna","Nova","Rio","Leo","Skye"])assert(names.includes(name));
    const requested=process.env.CITY_NAMES?.split(',');
    // School teams rotate while the permanent roster is being inspected.
    // Read each optional match slot from the current directory before selection.
    for(const name of requested??names.slice(Number(process.env.CITY_START_INDEX||0))){
      if(requested)await follow.locator('option[value="resident/'+name+'"]').waitFor({state:'attached'});
      else if(names.indexOf(name)>=60&&!await follow.locator('option[value="resident/'+name+'"]').count())continue;
      await p.evaluate(()=>{
        const tools=document.querySelector('.town-portraits').closest('[popover]');
        if(!tools.matches(':popover-open'))tools.showPopover();
      });
      const search=p.locator('.town-portraits').locator('..').locator('input[type=search]');
      await search.fill(name);
      await p.locator('.town-portraits button:visible[aria-label="Follow · Visitor · '+name+'"]').click();
      const pin=p.locator('.town-resident[title$=" · '+name+'"]');
      await pin.waitFor({state:'visible',timeout:5000});
      // A previous profile can still be sliding when the next Follow starts.
      // Require two centred frames in the uncovered map before testing the hit.
      const delta=await pin.evaluate(async el=>{
        const until=performance.now()+3000;
        let error=Infinity,centred=0;
        do {
          await new Promise(resolve=>requestAnimationFrame(resolve));
          const a=el.getBoundingClientRect(),m=el.closest('.town-map').getBoundingClientRect();
          const right=document.querySelector('.crew-sheet:not([hidden])')?.getBoundingClientRect().left??m.right;
          error=Math.hypot(a.x+a.width/2-(m.left+Math.min(right,m.right))/2,a.y+a.height/2-m.y-m.height/2);
          centred=a.width && error<90 ? centred+1 : 0;
          if(centred===2)return error;
        } while(performance.now()<until);
        throw Error('Follow did not settle on '+el.title+' (last error '+error+')');
      });
      console.log(name,Math.round(delta));
      assert(delta<90);
      assert.equal(await follow.inputValue(),'resident/'+name);
      await p.screenshot({path:out+'/'+name+'.png'});
      if(requested||names.indexOf(name)>=12||['Liora','Nils','Petra','Dax'].includes(name)||name==='Bruno'||name==='Tess'||name===names[0]){
        await pin.evaluate(el=>{
          const r=el.getBoundingClientRect();
          if(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)!==el)throw Error('covered '+el.title);
          el.click();
        });
        await p.locator('.crew-sheet:visible').getByText(name,{exact:true}).first().waitFor({timeout:5000});
        await p.waitForTimeout(800);
        await p.screenshot({path:out+'/'+name+'-profile.png'});
        assert(await pin.evaluate(el=>{
          const r=el.getBoundingClientRect();
          return r.right<document.querySelector('.crew-sheet').getBoundingClientRect().left;
        }));
      }
    }
    assert.deepEqual(errors,[]);
  }finally{await b.close();await server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
