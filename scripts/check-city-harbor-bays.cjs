// Local demo only. Stage one or two idle colleagues per trail junction, then let
// normal reservation, routing, seating timers and departures run unmodified.
const launch=require('./city-browser.cjs');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const out=process.env.CITY_FRAMES||'/tmp/harbor-bays';
const count=process.argv.includes('--pairs')?12:6;
const probe=`
if(!window.bayTrial && idle.size>=${count}){
  const ids=[...idle.keys()].filter(id=>!rides.passengers.has(id)&&!returning(id)).slice(0,${count});
  if(ids.length===${count}){
    touring=false;
    browsing=true;
    follow.value='';
    const group=ids.map((id,i)=>{
      const [x,y,u,v]=harborBays[i%harborBays.length];
      const p=crowd.get(id);
      const target=benches.find(b=>b[0]===2*x&&b[1]===2*y);
      const lead=i<harborBays.length?16:0;
      Object.assign(p,walker(2*u+lead*Math.sign(x-u),2*v+lead*Math.sign(y-v),p.seed));
      p.visits=1; // Normal break eligibility before reserve increments the visit count.
      if(!target||!reserve(p,[target])||!p.route.length)throw Error('Missing bench route '+i);
      return {id,p,target};
    });
    window.bayTrial={
      painted:new Map(),
      gaps:harborBays.map(()=>({min:Infinity,frames:0})),
      measure(){
        if(!this.tracking)return;
        for(let i=0;i<6;i++){
          const a=group[i],b=group[i+6];
          const p=this.painted.get(a.id),q=this.painted.get(b.id);
          if(!p||!q||a.p.seated&&b.p.seated)continue;
          if([a,b].every(g=>Math.hypot(g.p.x-g.target[0],g.p.y-g.target[1])>=48))continue;
          const gap=this.gaps[i];
          gap.min=Math.min(gap.min,Math.hypot(p.x-q.x,p.y-q.y));
          gap.frames++;
        }
      },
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
        return group.map(({id,p,target})=>({
          id,side:p.reservation?.side,feet:visible.get(id),active:crowd.get(id)===p,
          arrived:p.seated&&p.reservation?.bench===target&&!p.route.length&&p.x===target[0]&&p.y===target[1],
          left:p.reservation?.bench!==target&&Math.hypot(p.x-target[0],p.y-target[1])>=48,
          x:p.x,y:p.y
        }));
      }
    };
    window.bayTrial.aim(0);
  }
}
`;
(async()=>{
  fs.mkdirSync(out,{recursive:true});
  const {createServer}=await import('vite');
  const server=await createServer({server:{host:'127.0.0.1',port:0,open:false},plugins:[{
    name:'harbor-seating',enforce:'pre',transform(src,id){
      if(!id.endsWith('/ui/town/map.ts'))return;
      const marker='const rosterChanged =';
      assert(src.includes(marker));
      return "import {harborBays} from './soundPlan';\n"+src.replace(marker,probe+marker)
        .replace("c.drawImage(sprite.canvas, x - sprite.ax","window.bayTrial?.painted.set(id,{x,y});c.drawImage(sprite.canvas, x - sprite.ax")
        .replace("visible.clear();","visible.clear();window.bayTrial?.painted.clear();")
        .replace("publishVisitors(idle);","if(draw)window.bayTrial?.measure();publishVisitors(idle);")
        // Observe the selected ID before the detail drawer moves the camera.
        .replace("ctx.select({ type: 'agent', id: selected }, { focus: true });","window.bayTrial.picked=selected;");
    }
  }]});
  let browser;
  try{
    await server.listen();
    browser=await launch();
    const page=await browser.newPage({viewport:{width:1360,height:840},serviceWorkers:'block'});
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
    }catch(error){await snapshot('failure');throw error}
  }finally{await browser?.close();await server.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
