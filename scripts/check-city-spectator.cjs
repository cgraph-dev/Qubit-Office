// Stage demo spectators at the gate. Click actual rendered seat positions.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const launch=require('./city-browser.cjs');
const out=process.env.CITY_FRAMES||'output/playwright/spectator';
const fixture=`
  window.bowl={
    ready:()=>crowd.size>=2,
    stage(){
      touring=false;
      Object.assign(me,{x:stadiumEntrance[0],y:stadiumEntrance[1],route:[]});
      for(const id of crowd.keys()){
        if(ctx.agent(id)?.status==='idle')stadium.join(id,clock-14);
        if(stadium.seats.size===2)break;
      }
      showDistrict('stadium');
      dirty=true;
    },
    target(n){
      const r=world.getBoundingClientRect();
      const [x,y]=grandstand[n-1].bench;
      return [r.left+x*scale,r.top+y*groundY];
    },
    selected:()=>viewedSeat?.stadium,
    players:()=>stadium.seats.size
  };
`;
(async()=>{
  fs.mkdirSync(out,{recursive:true});
  const vite=await import('vite');
  const server=await vite.createServer({server:{host:'127.0.0.1',port:0,hmr:false},logLevel:'error',plugins:[{
    name:'spectator-check',enforce:'pre',transform(code,id){
      if(!id.endsWith('/ui/town/map.ts'))return;
      return code.replace('  let closures:StreetPoint[]=[];',fixture+'  let closures:StreetPoint[]=[];');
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
    await p.waitForFunction(()=>window.bowl?.ready(),null,{timeout:90000});
    await p.evaluate(()=>window.bowl.stage());
    await p.waitForTimeout(700);
    for(const n of [1,326,750,1000,null]){
      const target=await p.evaluate(n=>window.bowl.target(n??1000),n);
      await p.mouse.click(...target);
      await p.waitForFunction(n=>(window.bowl.selected()??null)===n,n,{timeout:8000});
      await p.waitForTimeout(300);
      const selected=await p.evaluate(()=>window.bowl.selected());
      console.log({n,target,selected});
      assert.equal(selected,n??undefined);
      await p.screenshot({path:out+'/chair-'+(n??"exit")+'.png'});
    }
    assert.equal(await p.evaluate(()=>window.bowl.players()),2);
    assert.deepEqual(errors,[]);
  }finally{await b.close();await server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
