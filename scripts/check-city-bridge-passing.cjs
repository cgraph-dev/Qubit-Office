// Run only in a local mock tab. Assign trips to existing residents, leaving
// the game's route finder, queue, movement and depth passes in control.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {buildSync}=require('esbuild');
const launch=require('./city-browser.cjs');
const out=process.env.CITY_FRAMES||'/tmp/bridge-passing';
const source=buildSync({bundle:true,platform:'node',write:false,format:'cjs',
  stdin:{resolveDir:process.cwd()+'/client/src/ui/town',contents:"export {pedestrianBridges} from './bridgeTraffic'"}}).outputFiles[0].text;
const data={};
new Function('module','require',source)(data,require);
(async()=>{
  fs.mkdirSync(out,{recursive:true});
  const {createServer}=await import('vite');
  const server=await createServer({server:{host:'127.0.0.1',port:0,open:false},logLevel:'error'});
  let browser;
  try{
    await server.listen();
    browser=await launch();
    const page=await browser.newPage({viewport:{width:1280,height:800},serviceWorkers:'block'});
    const errors=[];
    page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
    await page.route(/\/ui\/town\/map\.ts(\?|$)/,async route=>{
      const response=await route.fetch();
      const code=await response.text();
      const marker='const walkers = [...crowd.values()];';
      assert.ok(code.includes(marker));
      await route.fulfill({response,body:code.replace(marker,marker+`
        if(outdoorLocals.length>=2){
          window.launchPair=([x,y,u,v])=>{
            touring=false;
            focusAt(x+u,y+v);
            const people=outdoorLocals.filter(p=>p.route.length).slice(0,2);
            if(people.length!==2)return false;
            const ends=[[x,y,u,v],[u,v,x,y]];
            people.forEach((p,i)=>{
              const [a,b,g,h]=ends[i];
              Object.assign(p,{x:2*a,y:2*b,inside:'',outside:'',route:directions(2*a,2*b,2*g,2*h)});
            });
            const run=window.pairRun={closest:Infinity,frames:0,done:false,seeds:people.map(p=>p.seed)};
            const sample=()=>{
              const [a,b]=people;
              const gap=Math.hypot(a.x-b.x,a.y-b.y);
              if(gap<run.closest){
                run.closest=gap;
                if(gap<25)run.image=canvas.toDataURL();
              }
              run.frames++;
              run.positions=people.map(p=>[p.x,p.y,p.route.length]);
              run.done=people.every((p,i)=>!p.route.length&&p.x===ends[i][2]*2&&p.y===ends[i][3]*2);
              if(!run.done&&window.pairRun===run)requestAnimationFrame(sample);
            };
            requestAnimationFrame(sample);
            return true;
          };
        }
      `)});
    });
    await page.goto(server.resolvedUrls.local[0]+'?mock=1&city=1&sessions=8&seed=2&hora=13');
    await page.waitForFunction(()=>window.launchPair&&document.querySelector('.town-map')?.offsetWidth);
    for(const span of data.exports.pedestrianBridges){
      await page.waitForFunction(s=>window.launchPair(s),span);
      await page.waitForFunction(()=>window.pairRun.done,null,{timeout:24000}).catch(()=>{});
      const {image,...result}=await page.evaluate(()=>window.pairRun);
      console.log(JSON.stringify({span,...result}));
      if(image)fs.writeFileSync(out+'/pass-'+span[0]+'.png',Buffer.from(image.split(',')[1],'base64'));
      assert.ok(result.done&&result.closest>=16&&result.closest<23&&image);
    }
    assert.deepEqual(errors,[]);
  }finally{
    await browser?.close();
    await server.close();
  }
})().catch(err=>{console.error(err);process.exitCode=1});
