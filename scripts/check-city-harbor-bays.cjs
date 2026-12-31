// Local demo only. Stage one or two idle colleagues per trail junction, then let
// normal reservation, routing, seating timers and departures run unmodified.
const launch=require('./city-browser.cjs');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const out=process.env.CITY_FRAMES||'/tmp/harbor-bays';
const touch=process.argv.includes('--touch');
const drawer=touch||process.argv.includes('--drawer');
const delta=process.argv.includes('--delta');
const count=delta?20:drawer||process.argv.includes('--pairs')?12:6;
const probe=`
if(!window.bayTrial && idle.size>=${count}){
  const ids=[...idle.keys()].filter(id=>!rides.passengers.has(id)&&!returning(id)).slice(0,${count});
  if(ids.length===${count}){
    touring=false;
    browsing=true;
    follow.value='';
    const group=ids.map((id,i)=>{
      let [x,y,u,v]=harborBays[i%harborBays.length];
      const p=crowd.get(id);
      const target=benches.find(b=>b[0]===2*x&&b[1]===2*y);
      const lead=${delta?0:16}*(i<harborBays.length?1:0);
      if(${delta})u+=i<harborBays.length?-4:4;
      Object.assign(p,walker(2*u+lead*Math.sign(x-u),2*v+lead*Math.sign(y-v),p.seed));
      p.visits=1; // Normal break eligibility before reserve increments the visit count.
      if(!target||!reserve(p,[target])||!p.route.length)throw Error('Missing bench route '+i);
      return {id,p,target,landing:p.route.slice(-2)};
    });
    window.bayTrial={
      holdDelta:${delta},
      rebook(i){
        this.tracking=false;
        this.holdDelta=true;
        const g=group[i];
        // After the second visit the next automatic trip is transit. Cancel
        // the staged walk to the stop before requesting another break.
        const trip=rides.passengers.get(g.id);
        if(trip&&journeyPhase(trip,clock)!=='walking')throw Error('Already boarded');
        rides.passengers.delete(g.id);
        if(!reserve(g.p,[g.target]))throw Error('Rejected empty seat '+i);
        g.landing=g.p.route.slice(-2);
        return benches.indexOf(g.target);
      },
      release(){this.holdDelta=false;this.tracking=true;for(const {p} of group)p.pause=0},
      extend(){if(this.holdDelta)for(const {p} of group)if(p.seated)p.pause=clock+30},
      painted:new Map(),
      gaps:harborBays.map(()=>({min:Infinity,frames:0})),
      measure(){
        if(!this.tracking)return;
        for(let i=0;i<harborBays.length;i++){
          const a=group[i],b=group[i+harborBays.length];
          const p=this.painted.get(a.id),q=this.painted.get(b.id);
          if(!p||!q||a.p.seated&&b.p.seated)continue;
          if([a,b].every(g=>Math.hypot(g.p.x-g.target[0],g.p.y-g.target[1])>=48))continue;
          const gap=this.gaps[i];
          gap.min=Math.min(gap.min,Math.hypot(p.x-q.x,p.y-q.y));
          gap.frames++;
        }
      },
      inspect(i){
        return {name:ctx.agent(group[i].id)?.name,id:ctx.selection()?.id,camera:[cx,cy,zoom],open:parent.open};
      },
      hold(){for(const {p} of group)p.pause=clock+120},
      point(i){
        const feet=visible.get(group[i].id),bounds=world.getBoundingClientRect();
        this.picked=null;
        return [bounds.left+feet.x*scale,bounds.top+feet.y*groundY-12*scale];
      },
      aim(i){
        const [x,y]=group[i].target;
        frameDestination({x,y:y-14,w:180,h:130},48);
      },
      state(){
        return group.map(({id,p,target,landing})=>({
          available:seats[benches.indexOf(target)].dataset.available,
          id,side:p.reservation?.side,feet:visible.get(id),active:crowd.get(id)===p,
          arrived:p.seated&&p.reservation?.bench===target&&!p.route.length&&p.x===landing[0]&&p.y===landing[1],
          left:p.reservation?.bench!==target&&Math.hypot(p.x-target[0],p.y-target[1])>=48,
          x:p.x,y:p.y
        }));
      }
    };
    window.bayTrial.aim(0);
  }
}
window.bayTrial?.extend();
`;
(async()=>{
  fs.mkdirSync(out,{recursive:true});
  const {createServer}=await import('vite');
  const server=await createServer({server:{host:'127.0.0.1',port:0,open:false},plugins:[{
    name:'harbor-seating',enforce:'pre',transform(src,id){
      if(!id.endsWith('/ui/town/map.ts'))return;
      const marker='const rosterChanged =';
      assert(src.includes(marker));
      const source=delta?"import {deltaBays} from './reservePlan';const harborBays=deltaBays.map(({x,y,lane})=>[x,y,x,lane]);\n":"import {harborBays} from './soundPlan';\n";
      const draw=/c\.drawImage\(sprite\.canvas,\s*x\s*-\s*sprite\.ax,\s*y\s*-\s*sprite\.ay\);/;
      assert(draw.test(src),'Missing seated sprite draw call');
      return source+src.replace(marker,probe+marker)
        .replace(draw,"window.bayTrial?.painted.set(id,{x,y});$&")
        .replace("visible.clear();","visible.clear();window.bayTrial?.painted.clear();")
        .replace("publishVisitors(idle);","if(draw)window.bayTrial?.measure();publishVisitors(idle);")
        // Isolate timed departure measurements from the separate drawer run.
        .replace("ctx.select({ type: 'agent', id: selected }, { focus: !inspectSeat });",drawer?"$&":"window.bayTrial.picked=selected;");
    }
  }]});
  let browser;
  try{
    await server.listen();
    browser=await launch();
    const page=await browser.newPage({viewport:touch?{width:390,height:844}:{width:1360,height:840},hasTouch:touch,isMobile:touch,deviceScaleFactor:touch?2:1,serviceWorkers:'block'});
    const errors=[];
    page.on('pageerror',err=>{errors.push(err.message);console.error(err.message)});
    await page.goto(server.resolvedUrls.local[0]+'?mock=1&city=demo&speed=0.001&sessions=48&lang=en&seed=2&hora=21');
    await page.locator('.ui-splash').waitFor({state:'detached'});
    if(!await page.locator('dialog.town[open]').count())await page.getByRole('button',{name:'Map',exact:true}).click();
    const snapshot=async phase=>{
      const state=await page.evaluate(()=>window.bayTrial?.state());
      console.log(phase,JSON.stringify(state));
      return state;
    };
    try{
      await page.waitForFunction(()=>window.bayTrial?.state().every(p=>p.active&&p.arrived&&p.feet));
      const seated=await snapshot('seated');
      assert.equal(new Set(seated.map(p=>p.id)).size,count);
      if(delta){
        const pairs=count/2;
        for(let i=0;i<pairs;i++){
          const a=seated[i],b=seated[i+pairs];
          assert.equal(a.available,'none');
          assert.equal(b.x-a.x,16);
          assert.equal(a.y,b.y);
          assert.equal(b.feet.x-a.feet.x,16);
          await page.evaluate(n=>window.bayTrial.aim(n),i);
          await page.waitForTimeout(180);
          await page.locator('.town-map').screenshot({path:out+'/bay-'+i+'.png'});
        }
        await page.evaluate(()=>window.bayTrial.release());
        await page.waitForFunction(()=>window.bayTrial.state().every(p=>p.left&&p.active&&!p.available));
        await snapshot('free');
        const gaps=await page.evaluate(()=>window.bayTrial.gaps);
        console.log('departure gaps',JSON.stringify(gaps));
        for(const gap of gaps)assert(gap.frames>0&&gap.min>=16);
        // Reverse the first pair to catch stale side ownership after release.
        const index=await page.evaluate(second=>{
          window.bayTrial.aim(0);
          return window.bayTrial.rebook(second);
        },pairs);
        const button=page.locator('[data-bench="'+index+'"]');
        await page.waitForFunction(second=>window.bayTrial.state()[second].arrived,pairs);
        assert.equal(await button.getAttribute('data-available'),'right');
        await button.hover();
        assert(await button.evaluate(b=>parseFloat(getComputedStyle(b,"::after").left)>b.clientWidth/2));
        await page.locator('.town-map').screenshot({path:out+'/right-open.png'});
        // Move off the map and return by keyboard, so hover can't mask a
        // missing focus indicator or keep the camera over the first bay.
        await page.mouse.move(0,0);
        await button.focus();
        await page.keyboard.press('ArrowRight');
        await page.keyboard.press('ArrowLeft');
        assert(await button.evaluate(b=>{
          const rect=b.getBoundingClientRect();
          return b.matches(':focus-visible') && rect.bottom<document.querySelector('#ui-feed').getBoundingClientRect().top &&
            parseFloat(getComputedStyle(b,'::after').left)>b.clientWidth/2;
        }));
        await page.locator('.town-map').screenshot({path:out+'/keyboard-open.png'});
        await page.evaluate(()=>window.bayTrial.rebook(0));
        await page.waitForFunction(()=>window.bayTrial.state()[0].arrived);
        const again=await snapshot('rebooked');
        assert.equal(again[0].side,1);
        assert.equal(again[pairs].side,-1);
        assert.equal(await button.getAttribute('aria-disabled'),'true');
        await page.locator('.town-map').screenshot({path:out+'/full.png'});
        assert.deepEqual(errors,[]);
        return;
      }
      if(drawer){
        await page.evaluate(()=>window.bayTrial.hold());
        const panel=page.locator('.ui-drawer.is-open');
        const hero=panel.locator('.ui-agent-view .ui-hero__name');
        const inspect=i=>page.evaluate(n=>window.bayTrial.inspect(n),i);
        // Recomputing the view rectangle can introduce sub-nanounit rounding.
        const stable=([x,y,z],[a,b,c])=>{
          assert.equal(z,c);
          assert(Math.hypot(x-a,y-b)<1e-8,JSON.stringify({x,y,a,b}));
        };
        const capture=name=>page.screenshot({path:out+'/'+name+'.png'});
        for(let i=0;i<6;i++){
          await page.evaluate(n=>window.bayTrial.aim(n),i);
          await page.waitForTimeout(300);
          const before=await inspect(i);
          for(const j of [i,i+6]){
            const [x,y]=await page.evaluate(n=>window.bayTrial.point(n),j);
            if(touch)await page.touchscreen.tap(x,y);
            else await page.mouse.click(x,y);
            await hero.waitFor({timeout:4000});
            await page.waitForTimeout(300);
            const current=await inspect(j);
            console.log('opened',j,current);
            await capture('open-'+j);
            assert.equal(current.id,seated[j].id);
            assert.equal(await hero.innerText(),current.name);
            assert(current.open);
            stable(current.camera,before.camera);
            const close=panel.locator('.ui-drawer__bar button');
            if(touch)await close.tap({timeout:3000});
            else await close.click({timeout:3000});
            await panel.waitFor({state:'hidden',timeout:3000});
            await page.waitForTimeout(300);
            const after=await inspect(j);
            assert.equal(after.id,undefined);
            assert(after.open);
            stable(after.camera,before.camera);
            console.log('closed',j);
          }
          await capture('return-'+i);
        }
        const [x,y]=await page.evaluate(()=>window.bayTrial.point(11));
        if(touch)await page.touchscreen.tap(x,y);
        else await page.mouse.click(x,y);
        const follow=panel.locator('.ui-status__actions button[aria-pressed]').first();
        if(touch)await follow.tap({timeout:4000});
        else await follow.click({timeout:4000});
        await page.waitForTimeout(850);
        const tracked=await inspect(11);
        console.log('follow',tracked,seated[11].feet);
        await capture('follow');
        assert.equal(tracked.id,seated[11].id);
        assert.equal(await follow.getAttribute('aria-pressed'),'true');
        assert(Math.abs(tracked.camera[0]-seated[11].feet.x)<1);
        const [px,py]=await page.evaluate(()=>window.bayTrial.point(11));
        const box=await panel.boundingBox();
        console.log('followed sprite',px,py,'drawer',box);
        assert(touch ? py+20<box.y : px+20<box.x);
        assert(py>100);
        assert.deepEqual(errors,[]);
        return;
      }
      if(count===12)await page.evaluate(()=>window.bayTrial.tracking=true);
      for(let i=0;i<6;i++){
        if(count===12){
          const a=seated[i],b=seated[i+6];
          assert.equal(a.side,-b.side);
          assert.equal(a.feet.y,b.feet.y);
          assert.equal(b.feet.x-a.feet.x,20);
        }
        await page.evaluate(n=>window.bayTrial.aim(n),i);
        await page.waitForTimeout(300);
        await page.locator('.town-map').screenshot({path:out+'/occupied-'+i+'.png'});
        for(const j of count===12?[i,i+6]:[i]){
          const [x,y]=await page.evaluate(n=>window.bayTrial.point(n),j);
          await page.mouse.click(x,y);
          const picked=await page.evaluate(()=>window.bayTrial.picked);
          assert.equal(picked,seated[j].id);
          console.log('picked',j,picked);
        }
        assert(await page.evaluate(n=>window.bayTrial.state().every((p,j)=>j%6!==n||p.arrived),i));
      }
      const left=new Set();
      const deadline=Date.now()+90000;
      while(left.size<count && Date.now()<deadline){
        const group=await page.evaluate(()=>window.bayTrial.state());
        for(const p of group)if(p.left&&p.active&&!left.has(p.id)){
          left.add(p.id);
          console.log('released',p.id,p.x,p.y);
        }
        if(left.size<count)await page.waitForTimeout(300);
      }
      assert.equal(left.size,count);
      await snapshot('departed');
      if(count===12){
        const gaps=await page.evaluate(()=>window.bayTrial.gaps);
        console.log('departure gaps',JSON.stringify(gaps));
        for(const g of gaps)assert(g.frames>=8&&g.min>=16);
      }
      assert.deepEqual(errors,[]);
    }catch(error){await page.screenshot({path:out+'/failure.png'});await snapshot('failure');throw error}
  }finally{await browser?.close();await server.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
