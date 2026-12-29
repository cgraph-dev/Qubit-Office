// Stage two demo journeys in an isolated Vite transform. Pointer handling,
// camera updates, transfers and the canvas are the application's own.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const launch=require('./city-browser.cjs');
const out=process.env.CITY_FRAMES||'output/playwright/tram-follow';
const fixture=`
  let testTime;
  const demoIds=[];
  window.beachTest={
    ready:()=>[...crowd.keys()].filter(id=>ctx.agent(id)?.status==='idle').length>=2,
    stage(){
      touring=false;
      for(const [id,p] of crowd){
        if(ctx.agent(id)?.status!=='idle')continue;
        const to=demoIds.length?0:3;
        const j={line:throughTramLine,service:'tram',from:2,to,destination:to?'beach':'station'};
        if(to)j.next={line:throughTramLine,service:'tram',from:3,to:0,destination:'station'};
        reserveDeparture(j,0,rides.passengers.values());
        rides.passengers.set(id,j);
        Object.assign(p,walker(7152,2194,p.seed),{leaveAt:0});
        demoIds.push(id);
        if(demoIds.length===2)break;
      }
      testTime=throughTramCalls[3].departure-2.25;
      focusAt(7152,2194);dirty=true;
      return demoIds;
    },
    set(t){testTime=throughTramCalls[3].departure+t;dirty=true;},
    read(){
      const r=world.getBoundingClientRect();
      return demoIds.map(id=>{
        const p=crowd.get(id),j=rides.passengers.get(id);
        return {id,phase:j&&journeyPhase(j,clock),from:j?.from,seat:j?.seat,
          x:r.left+p.x*scale,y:r.top+(p.y-4)*groundY,scale,cx,cy,clock};
      });
    }
  };
`;
(async()=>{
  fs.mkdirSync(out,{recursive:true});
  const vite=await import('vite');
  const server=await vite.createServer({server:{host:'127.0.0.1',port:0,hmr:false},logLevel:'error',plugins:[{
    name:'beach-transfer-check',enforce:'pre',transform(code,id){
      if(!id.endsWith('/ui/town/map.ts'))return;
      return "import {throughTramCalls} from './throughTram';\n"+code
        .replace('  let closures:StreetPoint[]=[];',fixture+'  let closures:StreetPoint[]=[];')
        .replace('if (!quiet.checked) clock += dt;', 'if(testTime!==undefined)clock=testTime;else if(!quiet.checked)clock+=dt;');
    }
  }]});
  await server.listen();
  const b=await launch();
  try{
    const p=await b.newPage({viewport:{width:1440,height:910},serviceWorkers:'block'});
    const errors=[];
    p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
    await p.route('**/api/**',r=>r.abort());
    await p.goto(server.resolvedUrls.local[0]+'?mock=1&city=demo&speed=0.001&sessions=24&seed=2&hora=13');
    await p.waitForFunction(()=>window.beachTest?.ready(),null,{timeout:90000});
    const ids=await p.evaluate(()=>{
      window.qubitOffice.world.setOptions({followSelected:true});
      return window.beachTest.stage();
    });
    const map=p.locator('.town-map'),follow=p.locator('.town-follow');
    const settle=()=>p.evaluate(async()=>{for(let i=0;i<5;i++)await new Promise(requestAnimationFrame)});
    const read=()=>p.evaluate(()=>window.beachTest.read());
    await settle();
    const box=await map.boundingBox();
    for(const i of [1,0]){
      const a=(await read())[i];
      console.log('click',a);
      assert.equal(a.phase,'riding');
      await p.mouse.click(a.x,a.y);
      await settle();
      await map.screenshot({path:out+'/select-'+i+'.png'});
      assert.equal(await follow.inputValue(),ids[i]);
    }
    for(const [name,time,phase] of [['exit',-1.74,'alighting'],['transfer',-1.4,'waiting'],['entry',-.72,'boarding'],['aboard',-.15,'riding'],['moving',1.8,'riding']]){
      await p.evaluate(t=>window.beachTest.set(t),time);
      await settle();
      await map.screenshot({path:out+'/'+name+'.png'});
      const a=(await read())[0];
      console.log(name,a);
      assert.equal(a.phase,phase);
      assert.equal(await follow.inputValue(),ids[0]);
      assert(Math.abs(a.x-box.x-box.width/2)<box.width*.22 && Math.abs(a.y-box.y-box.height/2)<box.height*.22);
      if(name==='moving')assert(a.cx<7050);
    }
    assert.deepEqual(errors,[]);
  }finally{await b.close();await server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
