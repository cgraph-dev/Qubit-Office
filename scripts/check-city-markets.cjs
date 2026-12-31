// Run against the demo map. Only the starting positions and camera are
// supplied by the harness. Route planning, animation and inputs are live.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const launch=require('./city-browser.cjs');
const out=process.env.CITY_FRAMES||'/tmp/city-markets';
const fixture=`
window.marketCheck??={
  aim(x,y,s){
    touring=false; browsing=true; follow.value='';
    frameDestination({x:x*2,y:y*2-24,w:200,h:130},48,s);
    return scale;
  },
  walk(x,y,u){
    Object.assign(me,walker(2*x,2*y,me.seed));
    const path=walkTo(me,2*u,2*y,1);
    if(!path)return false;
    me.route=path;
    return path;
  },
  pose(x,y){
    Object.assign(me,walker(2*x,2*y,me.seed));
    dirty=true;
  },
  bench(x,y){return benches.findIndex(([u,v])=>u===2*x&&v===2*y);},
  sitting(i){return seat?.bench===benches[i]&&!me.route.length;},
  state(){ return [me.x/2,me.y/2,me.route.length]; }
};
`;
(async()=>{
  fs.mkdirSync(out,{recursive:true});
  const {createServer}=await import('vite');
  const server=await createServer({server:{host:'127.0.0.1',port:0,hmr:false},plugins:[{
    name:'market-camera',enforce:'pre',transform(src,id){
      if(!id.endsWith('/ui/town/map.ts'))return;
      const at='if (draw && touring && clock >= nextStop)';
      assert(src.includes(at));
      return src.replace(at,fixture+at);
    }
  }]});
  await server.listen();
  const b=await launch();
  try{
    const p=await b.newPage({viewport:{width:1280,height:800},serviceWorkers:'block',hasTouch:true});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    await p.route('**/api/**',r=>r.abort());
    await p.goto(server.resolvedUrls.local[0]+'?mock=1&city=demo&sessions=24&lang=en&seed=2&hora=13');
    await p.locator('.ui-splash').waitFor({state:'detached',timeout:90000});
    if(!await p.locator('dialog.town[open]').count())await p.getByRole('button',{name:'Map',exact:true}).click();
    await p.waitForFunction(()=>window.marketCheck);
    const shot=name=>p.screenshot({path:out+'/'+name+'.png'});
    const aim=async(x,y,s)=>{
      const scale=await p.evaluate(args=>marketCheck.aim(...args),[x,y,s]);
      await p.waitForTimeout(300);
      return scale;
    };
    if(process.argv.includes('--fair')){
      for(const [name,x,y] of [
        ['wheel',281,-34],['gate',336,-45],['toss',418,-55],
        ['carousel',208,-60],['fence',708,-19],['terrace',1190,345],['crown',1234,346],
      ]){
        await aim(x,y,2.4);
        for(const [side,v] of [['behind',y-5],['front',y+6]]){
          await p.evaluate(([x,v])=>marketCheck.pose(x,v),[x,v]);
          await p.waitForTimeout(500);
          await shot(name+'-'+side);
        }
      }
      for(const [name,x,y,u] of [['fair',288,-16,392],['cottages',664,-12,712],['terraces',1144,328,1188]]){
        await aim((x+u)/2,y-8,2.4);
        assert(await p.evaluate(([x,y,u])=>marketCheck.walk(x,y,u),[x,y,u]));
        await p.waitForFunction(mid=>marketCheck.state()[0]>=mid,(x+u)/2);
        await shot('walk-'+name);
        if(name==='fair'){
          await p.waitForFunction(()=>marketCheck.state()[0]>=360);
          await shot('swing-crossing');
        }
        await p.waitForFunction(()=>!marketCheck.state()[2]);
        const state=await p.evaluate(()=>marketCheck.state());
        console.log(name,state);
        assert(Math.hypot(state[0]-u,state[1]-y)<2);
      }
      await aim(276,-20,2.4);
      const i=await p.evaluate(()=>{
        marketCheck.pose(276,-24);
        return marketCheck.bench(276,-12);
      });
      assert(i>=0);
      await p.locator('[data-bench="'+i+'"]').click({timeout:5000});
      await p.waitForFunction(i=>marketCheck.sitting(i),i,{timeout:10000});
      console.log('fair bench',i,await p.evaluate(()=>marketCheck.state()));
      await p.waitForTimeout(1000);
      await shot('fair-seat');
      assert.deepEqual(errors,[]);
      return;
    }
    if(process.argv.includes('--gardens')){
      for(const [name,x,y] of [['shelf',3388,622],['flower',3726,496],['tree',3676,493],['deck',2696,308]]){
        await aim(x,y,2.4);
        for(const [side,v] of [['behind',y-4],['front',y+6]]){
          await p.evaluate(([x,v])=>marketCheck.pose(x,v),[x,v]);
          await p.waitForTimeout(500);
          await shot(name+'-'+side);
        }
      }
      await aim(3388,611,2.4);
      assert(await p.evaluate(()=>marketCheck.walk(3368,604,3408)));
      await p.waitForFunction(()=>marketCheck.state()[0]>=3385);
      await shot('shelf-crossing');
      await p.waitForFunction(()=>!marketCheck.state()[2]);
      const state=await p.evaluate(()=>marketCheck.state());
      assert(Math.hypot(state[0]-3408,state[1]-604)<2);
      console.log('Reading walk',state);
      for(const [name,x,y,approach] of [['school',3388,628,644],['marina',2696,308,320],['island',3476,232,244]]){
        await aim(x,y,2.4);
        const i=await p.evaluate(([x,y,v])=>{
          marketCheck.pose(x,v);
          return marketCheck.bench(x,y);
        },[x,y,approach]);
        assert(i>=0);
        const button=p.locator('[data-bench="'+i+'"]');
        await button.click({timeout:5000});
        await p.waitForFunction(i=>marketCheck.sitting(i),i,{timeout:10000});
        const arrival=await p.evaluate(()=>marketCheck.state());
        assert(Math.hypot(arrival[0]-x,arrival[1]-y)<2);
        console.log(name,i,arrival);
        await p.waitForTimeout(1000);
        await shot('seated-'+name);
      }
      assert.deepEqual(errors,[]);
      return;
    }
    if(process.argv.includes('--courts')){
      for(const [name,x,y] of [
        ['table',3713,480],['cafe',3756,452],['bell',2871,524],['shelter',206,283],
        ['cottage',692,-28],['club',3048,232],['greenhouse',1480,484],['kiosk',1410,277],
      ]){
        await aim(x,y,2.4);
        for(const [side,v] of [['behind',y-7],['front',y+5]]){
          await p.evaluate(([x,v])=>marketCheck.pose(x,v),[x,v]);
          await p.waitForTimeout(500);
          await shot(name+'-'+side);
        }
      }
      await aim(3756,490,2.4);
      assert(await p.evaluate(()=>marketCheck.walk(3728,504,3784)));
      await p.waitForFunction(()=>marketCheck.state()[0]>=3754);
      await shot('campus-crossing');
      await p.waitForFunction(()=>!marketCheck.state()[2]);
      const state=await p.evaluate(()=>marketCheck.state());
      console.log('Courtyard arrival',state);
      assert(Math.hypot(state[0]-3784,state[1]-504)<2);
      assert.deepEqual(errors,[]);
      return;
    }
    assert.equal(await p.locator('[data-counter]').count(),28);
    // Controlled depth fixture. These points straddle the sill and are
    // deliberately independent of the public routes exercised below.
    await aim(808,757,2.4);
    for(const [side,y] of [['behind',750],['front',761]]){
      await p.evaluate(y=>marketCheck.pose(808,y),y);
      await p.waitForTimeout(500);
      await shot('sill-'+side);
    }
    assert.deepEqual(errors,[]);
    if(process.argv.includes('--depth-only'))return;
    for(const [name,x,y] of [['carrot',808,757],['farm-carrot',1081,1229],['beach-carrot',5304,1096]]){
      const button=p.locator('[data-counter="'+name+'"]');
      // The app's tooltip replaces the native title while hovered.
      const count=async n=>{
        assert((await button.getAttribute('aria-label')).includes(n+'/3'),name+' expected '+n);
        assert.equal(await button.locator('canvas').isVisible(),n!==0);
      };
      for(const s of [1.5,3.8]){
        const scale=await aim(x,y,s);
        const box=await button.boundingBox();
        const pitch=name.startsWith('beach')?1.13:1;
        assert(Math.abs(box.width-54*scale*pitch)<1,JSON.stringify({name,box,scale}));
        const click=async(i,touch=false)=>{
          const a=box.x+(i+.5)*box.width/3,b=box.y+box.height*.4;
          const hit=await p.evaluate(([a,b])=>document.elementFromPoint(a,b)?.closest('button')?.dataset.counter,[a,b]);
          assert.equal(hit,name);
          if(touch)await p.touchscreen.tap(a,b);else await p.mouse.click(a,b);
        };
        await count(0);
        await click(0);await count(1);
        await click(2,true);await count(2);
        await click(1);await count(3);
        const basket=await button.locator('canvas').boundingBox();
        assert(basket.y+basket.height<=box.y+.15*box.height);
        if(s>2)await shot(name+'-basket');
        await click(1);await count(2);
        await button.focus();
        await p.keyboard.press('Escape');
        await count(0);
        assert(await p.locator('dialog.town[open]').count());
        console.log(name,scale,'mouse, tap and reset');
      }
    }
    await p.keyboard.press('Tab');
    const focused=p.locator('button[data-counter]:focus');
    await focused.waitFor({state:'visible'});
    await p.keyboard.press('Enter');
    assert((await focused.getAttribute('aria-label')).includes('1/3'));
    await p.keyboard.press('Escape');
    for(const [name,x,y] of [['quay',808,716],['produce',808,764],['farm',1080,1240],['beach',5304,1112]]){
      await aim(x,y,2.4);
      const path=await p.evaluate(([x,y])=>marketCheck.walk(x-24,y,x+24),[x,y]);
      assert(path&&path.length,name+' missing route');
      await p.waitForFunction(x=>marketCheck.state()[0]>=x-5,x);
      await shot(name+'-walk');
      await p.waitForFunction(()=>marketCheck.state()[2]===0);
      const state=await p.evaluate(()=>marketCheck.state());
      assert.deepEqual(state,[x+24,y,0]);
      console.log(name,'walk arrived',state);
    }
    assert.deepEqual(errors,[]);
  }finally{await b.close();await server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
