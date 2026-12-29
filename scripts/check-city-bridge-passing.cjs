// Run only in a local mock tab. Assign trips to existing residents, leaving
// the game's route finder, queue, movement and depth passes in control.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {buildSync}=require('esbuild');
const launch=require('./city-browser.cjs');
const out=process.env.CITY_FRAMES||'/tmp/bridge-passing';
// Full through trips begin and end on the adjoining paths. Use A* to
// follow the actual approaches, including the turns on both short spans.
const dense=process.argv.includes('--dense');
const approaches=new Map([
  [4216,[4144,-120,4484,-124]],
  [432,[384,780,368,1060]],
  [1240,[1072,-772,1536,-876]], [1204,[1024,-604,1504,-612]],
  [1832,dense?[1748,-252,2052,-384]:[1784,-352,2052,-384]], [1936,[1804,-192,2112,-192]],
  [2112,[2112,-124,2092,136]], [40,[8,dense?-68:-44,164,-48]], [260,[300,-200,312,-120]],
]);
const grouped=dense||process.argv.includes('--groups');
const source=buildSync({bundle:true,platform:'node',write:false,format:'cjs',
  stdin:{resolveDir:process.cwd()+'/client/src/ui/town',contents:"export {throughCrossings} from './bridgeTraffic'"}}).outputFiles[0].text;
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
        window.readCityView=()=>({cx,cy,scale,groundY,left,top,extentW,extentH});
        if(outdoorLocals.length>=2){
          window.launchPair=({span:[x,y,u,v],via})=>{
            touring=false;
            focusAt(x+u,y+v);
            const count=via?${dense?8:6}:2;
            const last=(count/2-1)*8;
            const people=outdoorLocals.filter(p=>p.route.length).slice(0,count);
            if(people.length!==count)return false;
            const ends=[];
            for(const [a,b,g,h,i] of [[x,y,u,v,0],[u,v,x,y,2]]){
              if(!via){ends.push([2*a,2*b,2*g,2*h]);continue;}
              const start=[2*a,2*b,...directions(2*a,2*b,via[i]*2,via[i+1]*2)];
              const end=[2*g,2*h,...directions(2*g,2*h,via[2-i]*2,via[3-i]*2)];
              if(start.length<last+2||end.length<last+2)throw Error('Missing approach at '+a+','+b);
              for(let j=0;j<=last;j+=8)ends.push([start[j],start[j+1],end[last-j],end[last-j+1]]);
            }
            people.forEach((p,i)=>{
              const [a,b,g,h]=ends[i];
              Object.assign(p,{x:a,y:b,inside:'',outside:'',route:directions(a,b,g,h)});
            });
            const run=window.pairRun={closest:Infinity,frames:0,done:false,seeds:people.map(p=>p.seed),
              maxOffset:0,arrived:people.map(()=>false),crossed:people.map(()=>false),peak:0};
            const landings=run.landings={};
            const sample=()=>{
              const active=[];
              people.forEach((p,i)=>{
                if(run.arrived[i])return;
                if(!p.route.length&&p.x===ends[i][2]&&p.y===ends[i][3])run.arrived[i]=true;
                const along=x===u?p.y-2*y:p.x-2*x;
                const across=x===u?p.x-2*x:p.y-2*y;
                // Sample both thresholds on each through trip, after the
                // walker turns into a lane and before merging at the exit.
                if(via && Math.abs(across)===8){
                  const length=2*Math.hypot(u-x,v-y);
                  const travelled=i<count/2?along:length-along;
                  if(!landings.entry && travelled>=3 && travelled<=14)
                    landings.entry=canvas.toDataURL();
                  if(!landings.exit && travelled>=length-14 && travelled<=length-3)
                    landings.exit=canvas.toDataURL();
                }
                if(along>=12&&along<=2*Math.hypot(u-x,v-y)-12)
                  run.maxOffset=Math.max(run.maxOffset,Math.abs(across));
                if(along>=12&&along<=2*Math.hypot(u-x,v-y)-12&&Math.abs(across)<=8){
                  active.push(p);
                  if(Math.abs(along-Math.hypot(u-x,v-y))<12)run.crossed[i]=true;
                }
              });
              let gap=Infinity;
              for(const [i,p] of active.entries())for(const q of active.slice(i+1))
                gap=Math.min(gap,Math.hypot(p.x-q.x,p.y-q.y));
              if(active.length>run.peak||gap<run.closest&&active.length===run.peak){
                run.peak=active.length;
                if(active.length>=2)run.image=canvas.toDataURL();
              }
              run.closest=Math.min(gap,run.closest);
              run.frames++;
              run.positions=people.map(p=>[p.x,p.y,p.route.length]);
              run.done=run.arrived.every(Boolean);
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
    if(process.argv.includes('--camera')){
      await page.locator('.ui-splash').waitFor({state:'detached'});
      const chart=page.locator('.town-finder canvas');
      const read=()=>page.evaluate(()=>window.readCityView());
      await page.locator('.town-settings').focus();
      const open=async()=>{
        await page.keyboard.press('/');
        await chart.waitFor({state:'visible'});
      };
      for(const [x,y,id] of [[384,780,'tidalGardens'],[870,816,'farm']]){
        await open();
        const {left,top,extentW,extentH}=await read();
        const box=await chart.boundingBox();
        await page.mouse.click(box.x+(2*x+left)*box.width/extentW,box.y+(2*y+top)*box.height/extentH);
        await chart.waitFor({state:'hidden'});
        const focus=await read();
        assert.equal(focus.cx,id==='farm'?1740:864);
        await page.screenshot({path:out+'/focus-'+id+'.png'});
        await page.mouse.move(640,400);
        await page.mouse.wheel(0,-500);
        await page.waitForTimeout(380);
        assert.notEqual((await read()).scale,focus.scale);
        await open();
        await page.locator('[data-recent="'+id+'"]').click();
        await chart.waitFor({state:'hidden'});
        assert.deepEqual(await read(),focus);
        console.log('Restored',id,focus);
        await page.screenshot({path:out+'/return-'+id+'.png'});
      }
    }
    const spans=data.exports.throughCrossings.filter(span=>
      !process.env.CITY_BRIDGE_X || span[0]===Number(process.env.CITY_BRIDGE_X));
    assert.ok(spans.length,'No matching pedestrian bridge');
    for(const span of spans){
      await page.waitForFunction(s=>window.launchPair(s),{span,via:grouped?approaches.get(span[0]):null});
      await page.waitForFunction(()=>window.pairRun.done,null,{timeout:24000}).catch(()=>{});
      const {image,landings,...result}=await page.evaluate(()=>window.pairRun);
      console.log(JSON.stringify({span,landings:Object.keys(landings),...result}));
      if(grouped)for(const key of ['entry','exit']){
        assert.ok(landings[key],'Missing '+key+' at '+span[0]);
        fs.writeFileSync(out+'/'+key+'-'+span[0]+'.png',Buffer.from(landings[key].split(',')[1],'base64'));
      }
      if(image)fs.writeFileSync(out+(grouped?'/group-':'/pass-')+span[0]+'.png',Buffer.from(image.split(',')[1],'base64'));
      assert.ok(result.maxOffset<=8,'Resident left the deck lanes');
      assert.ok(result.done&&result.crossed.every(Boolean)&&result.peak>=(grouped?4:2)
        &&result.closest>=15.99&&result.closest<23&&image);
    }
    assert.deepEqual(errors,[]);
  }finally{
    await browser?.close();
    await server.close();
  }
})().catch(err=>{console.error(err);process.exitCode=1});
