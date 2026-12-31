// Fixed-time comparisons in isolation, independent of nearby traffic or weather.
const { buildSync } = require('esbuild');
const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');

async function run(){
  const {outputFiles} = buildSync({bundle:true,write:false,globalName:'framesArt',stdin:{
    resolveDir: process.cwd()+'/client/src',
    contents:`
      export {fairground} from './art/town/greenway';
      export {gardenPavilions} from './ui/town/gardenPavilions';
      export {beacon} from './ui/town/beacon';
      export {gondolas} from './ui/town/ridgeWildlife';
      export {liftBase} from './ui/town/summitPlan';
      export {dockLights} from './ui/town/waterfront';
      export {pasture,apiary,koi} from './ui/town/meadowLife';
      export {groundPitch} from './art/town/projection';
      export {expanded} from './ui/town/expansion';
      export {wildlife} from './ui/town/wildlife';
      export {animals} from './world/render/habitats';
      export {paintDoor,doorStyle} from './world/render/threshold';
      export {TILE} from './world/constants';
      export {fountain,basin} from './ui/town/fountain';
      export {streetDoor} from './ui/town/automaticDoor';
      export {dragon} from './ui/town/sky';
      export {midway} from './art/town/midway';
    `,
  }});
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
  try{
    const page=await browser.newPage({viewport:{width:720,height:1500}});
    await page.addScriptTag({content:outputFiles[0].text});
    const rows=await page.evaluate(()=>{
      const a=framesArt;
      document.body.style.cssText='background:#181c30;margin:0;color:white;font:14px system-ui';
      const results=[];
      function inspect(name,paint){
        const row=document.createElement('div');
        row.style.cssText='display:flex;align-items:center;height:108px;border-bottom:1px solid #444';
        const label=document.createElement('span');
        label.style.cssText='width:150px;padding-left:10px';
        label.textContent=name;
        row.appendChild(label);
        document.body.appendChild(row);
        function sample(t,show=true){
          const el=document.createElement('canvas');
          el.width=180;el.height=100;
          const c=el.getContext('2d');
          paint(c,t);
          if(show)row.appendChild(el);
          return c.getImageData(0,0,180,100).data;
        }
        const start=sample(0), mid=sample(.45), end=sample(1), repeat=sample(.45,false);
        const delta=(x,y)=>{let n=0;for(let i=0;i<x.length;i++)if(x[i]!==y[i])n++;return n};
        results.push([name,delta(start,mid),delta(mid,end),delta(mid,repeat)]);
      }
      for(const night of [0,1])inspect(night?'Wheel at night':'Wheel by day',(c,t)=>{
        c.translate(90,50);
        c.scale(.56,.56);
        c.translate(-562,152);
        c.save();c.scale(2,2);
        a.fairground(c,3+t,night);
        c.restore();
      });
      const [bell]=a.gardenPavilions();
      inspect('Cloister bell',(c,t)=>{
        c.translate(90,95);
        c.translate(-bell.x,-bell.y);
        bell.paint(c,(.5+t)*Math.PI/1.5,new Map(),1);
        // Transparent gaps between the swinging bronze rim and both feet.
        for(const x of [63,116]){
          const gap=c.getImageData(x,78,1,11).data;
          for(let i=3;i<gap.length;i+=4)if(gap[i])throw Error('Bell touches post at '+t);
        }
      });
      const tower=a.beacon(0,0);
      inspect('Lighthouse',(c,t)=>{
        c.translate(42,123);
        tower.paint(c,t,new Map(),1);
      });
      inspect('Cable cars',(c,t)=>{
        c.translate(90,50);
        c.scale(2,2);
        const [x,y]=a.liftBase(1/3);
        c.translate(-x,12-y);
        a.gondolas(c,t,1);
      });
      const crane=a.dockLights().find(layer=>layer.x===28);
      inspect('Crane glazing',(c,t)=>{
        c.translate(90,50);
        c.scale(4,4);
        c.translate(-28,-1381);
        crane.paint(c,1+t,new Map(),0);
      });
      for(const [id,name] of ['Penguins','Elephants','Zebras','Lions'].entries())
        inspect(name,(c,t)=>a.animals(c,id,t,t,true));
      for(const [index,name] of ['Cow','Sheep','Pig'].entries())
        inspect(name,(c,t)=>{
          c.translate(90,76);c.scale(3,3);c.translate(-33-index*48-Math.round(9*Math.sin(t*.53+index*2)),-31);
          a.pasture(c,t);
        });
      inspect('Bee flight',(c,t)=>{c.translate(90,50);c.scale(1.7,1.7);c.translate(-226,-78);a.apiary(c,t)});
      inspect('Koi',(c,t)=>{c.translate(90,50);c.scale(2,2);c.translate(-289,-80);a.koi(c,t)});
      inspect('Zoo path',(c,t)=>{c.translate(28,10);a.wildlife(c,t,[128/(2*a.expanded.zoo[2]),108/(2*a.expanded.zoo[3]*a.groundPitch)])});
      for(const department of ['suite','stage','supply','clinic','garden']){
        const room={department,rect:{y:0},door:{x:0,y:0,w:2,h:1}};
        inspect(a.doorStyle(room),(c,t)=>{
          c.translate(90,60);c.scale(2,2);c.translate(-a.TILE,-a.TILE+10);
          a.paintDoor(c,room,undefined,t);
        });
      }
      for(const id of ['suburb','hall','airport','fire','base','cinema','island','trailers'])
        inspect('Street '+id,(c,t)=>a.streetDoor(c,id,90,79,id==='trailers'?14:30,55,t));
      inspect('Fountain',(c,t)=>{c.translate(90,65);c.scale(2,2);a.basin(c,0,0);a.fountain(c,t,1)});
      inspect('Dragon',(c,t)=>a.dragon(c,90,50,t,1,t));
      for(const [name,x] of [['Carousel',208],['Ring toss',418]])
        inspect(name,(c,t)=>{c.translate(90,72);c.scale(1.4,1.4);c.translate(-x,72);a.midway(c,t,()=>{},1)});
      return results;
    });
    if(process.argv[2])await page.screenshot({path:process.argv[2],fullPage:true});
    console.table(rows);
    for(const [name,first,last,drift] of rows){
      assert.ok(first>20 && last>20,name+' did not change');
      assert.equal(drift,0,name+' drifted at fixed time');
    }
    assert.equal(new Set(rows.map(r=>r[0])).size,rows.length);
  }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
