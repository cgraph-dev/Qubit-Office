// Stage demo spectators at the gate. Click actual rendered seat positions.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const launch=require('./city-browser.cjs');
const out=process.env.CITY_FRAMES||'output/playwright/spectator';
const phone=!!process.env.PHONE;
const walk=!!process.env.DOWNTOWN;
const fixture=`
  window.bowl={
    ready:()=>crowd.size>=2,
    stage(walk){
      touring=false;
      Object.assign(me,{x:walk?homeX:stadiumEntrance[0],y:walk?homeY:stadiumEntrance[1],route:[]});
      showDistrict('stadium');
      dirty=true;
    },
    position:()=>({x:me.x,y:me.y,left:me.route.length,gate:stadiumEntrance}),
    play(){
      for(const id of crowd.keys()){
        if(ctx.agent(id)?.status==='idle')stadium.join(id,clock-14);
        if(stadium.seats.size===2)break;
      }
      dirty=true;
    },
    miniature(n){
      const r=document.querySelector('.stadium-picker canvas').getBoundingClientRect();
      const {x,y}=grandstand[n-1];
      return [r.left+(150+.165*x)*r.width/300,r.top+(91+.165*y)*r.height/182];
    },
    target(n){
      const r=world.getBoundingClientRect();
      const [x,y]=grandstand[n-1].bench;
      return [r.left+x*scale,r.top+y*groundY];
    },
    selected:()=>viewedSeat?.stadium,
    players:()=>stadium.seats.size,
    strikers(){
      const r=world.getBoundingClientRect();
      return [...stadium.seats.keys()].map(id=>{
        const feet=activeFeet.get(id);
        const player=stadium.current(clock).players.find(p=>p.side===stadium.seats.get(id));
        if(!feet||Math.hypot(feet.x-player.x,feet.y-player.y)>2)return null;
        return {id,clientX:r.left+feet.x*scale,clientY:r.top+(feet.y-9)*groundY};
      });
    }
  };
`;
(async()=>{
  fs.mkdirSync(out,{recursive:true});
  const vite=await import('vite');
  const server=await vite.createServer({server:{host:'127.0.0.1',port:0,hmr:false},logLevel:'error',plugins:[{
    name:'spectator-check',enforce:'pre',transform(code,id){
      if(!id.endsWith('/ui/town/map.ts'))return;
      if(walk)code=code.replace('const dt = Math.min(quiet.checked','const dt = me.route.length ? .25 : Math.min(quiet.checked');
      return code.replace('  let closures:StreetPoint[]=[];',fixture+'  let closures:StreetPoint[]=[];');
    }
  }]});
  await server.listen();
  const b=await launch();
  try{
    const p=await b.newPage({viewport:phone?{width:390,height:844}:{width:1440,height:910},isMobile:phone,hasTouch:phone,serviceWorkers:'block'});
    const errors=[];
    p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
    await p.route('**/api/**',r=>r.abort());
    await p.goto(server.resolvedUrls.local[0]+'?mock=1&city=demo&speed=0.001&sessions=24&seed=2&hora=13');
    await p.locator('.ui-splash').waitFor({state:'detached',timeout:90000});
    if(!await p.locator('.town-map:visible').count())await p.getByRole('button',{name:'Map',exact:true}).click();
    await p.waitForFunction(()=>window.bowl?.ready(),null,{timeout:90000});
    await p.evaluate(w=>window.bowl.stage(w),walk);
    if(!walk)await p.evaluate(()=>window.bowl.play());
    await p.waitForTimeout(700);
    if(!phone){
      const team=await p.locator('.city-team:visible').first().boundingBox();
      const map=await p.locator('.town-map:visible').first().boundingBox();
      assert(map.x+map.width<=team.x,'team panel overlaps the city');
    }
    if(!phone&&!walk){
      await p.keyboard.down('Shift');
      await p.mouse.click(...await p.evaluate(()=>window.bowl.target(1)));
      await p.keyboard.up('Shift');
      const picker=p.locator('.stadium-picker');
      await picker.locator('output').getByText(/–/).waitFor({timeout:5000});
      await p.keyboard.press('ArrowLeft');
      assert.equal(await picker.locator('button:focus').textContent(),'1000');
      await p.keyboard.press('PageDown');
      assert.equal(await picker.locator('button:focus').textContent(),'25');
      for(const n of [782,119,25]){
        await p.mouse.click(...await p.evaluate(n=>window.bowl.miniature(n),n));
        assert.equal(await picker.locator('button:focus').textContent(),String(n));
      }
      await p.screenshot({path:out+'/keyboard.png'});
      await p.keyboard.press('Escape');
    }
    for(const n of [1,326,750,1000,null]){
      const target=await p.evaluate(n=>window.bowl.target(n??1000),n);
      if(phone){
        await p.touchscreen.tap(...target);
        const picker=p.locator('.stadium-picker');
        await picker.waitFor({timeout:5000});
        if(n===1){
          await p.touchscreen.tap(...await p.evaluate(()=>window.bowl.miniature(782)));
          assert.equal(await picker.locator('button.aim').textContent(),'782');
          await p.touchscreen.tap(...await p.evaluate(()=>window.bowl.miniature(1)));
          assert.equal(await picker.locator('button.aim').textContent(),'1');
          await picker.locator('button').first().tap();
          await picker.getByText('1000',{exact:true}).waitFor();
          await picker.locator('button').nth(1).tap();
        }
        const chair=picker.getByText(String(n??1000),{exact:true});
        const rect=await chair.boundingBox();
        assert(rect.width>=44&&rect.height>=44);
        await p.screenshot({path:out+'/section-'+n+'.png'});
        await chair.tap();
      }else await p.mouse.click(...target);
      if(walk && n===1){
        const position=()=>p.evaluate(()=>window.bowl.position());
        const start=await position();
        console.log('HQ departure',start);
        assert(start.left>100);
        await p.waitForFunction(len=>window.bowl.position().left<len,start.left/2,{timeout:180000});
        await p.screenshot({path:out+'/approach.png'});
        await p.waitForFunction(()=>!window.bowl.position().left,null,{timeout:180000});
        const end=await position();
        console.log('gate arrival',end);
        assert.deepEqual([end.x,end.y],end.gate);
        await p.evaluate(()=>window.bowl.play());
      }
      await p.waitForFunction(n=>(window.bowl.selected()??null)===n,n,{timeout:8000});
      await p.waitForTimeout(300);
      const selected=await p.evaluate(()=>window.bowl.selected());
      console.log({n,target,selected});
      assert.equal(selected,n??undefined);
      await p.screenshot({path:out+'/chair-'+(n??"exit")+'.png'});
    }
    assert.equal(await p.evaluate(()=>window.bowl.players()),2);
    if(!phone&&!walk){
      for(const side of [0,1]){
        await p.waitForFunction(()=>window.bowl.strikers().every(Boolean));
        const picked=await p.evaluate(i=>{
          const {id,clientX,clientY}=window.bowl.strikers()[i];
          const target=document.elementFromPoint(clientX,clientY);
          target.dispatchEvent(new MouseEvent('click',{bubbles:true,detail:1,clientX,clientY}));
          return {id,selected:document.querySelector('.town-follow').value};
        },side);
        console.log('striker',picked);
        assert.equal(picked.selected,picked.id);
        await p.waitForTimeout(300);
        await p.screenshot({path:out+'/striker-'+side+'.png'});
        await p.evaluate(()=>window.bowl.stage(false));
        await p.waitForTimeout(600);
      }
    }
    if(!walk){
      await p.evaluate(()=>window.bowl.stage(false));
      await p.waitForTimeout(600);
      const point=await p.evaluate(()=>window.bowl.target(326));
      if(phone){
        await p.touchscreen.tap(...point);
        await p.locator('.stadium-picker').getByText('326',{exact:true}).tap();
      }else await p.mouse.click(...point);
      await p.waitForFunction(()=>window.bowl.selected()===326);
      await p.reload();
      await p.waitForFunction(()=>window.bowl?.selected()===326,null,{timeout:90000});
      await p.screenshot({path:out+'/resumed.png'});
    }
    assert.deepEqual(errors,[]);
  }finally{await b.close();await server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
