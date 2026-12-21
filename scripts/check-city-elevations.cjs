const { chromium } = require('playwright-core');
const { buildSync } = require('esbuild');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');

async function run() {
  const bundle = buildSync({
    stdin: {
      resolveDir: process.cwd() + '/client/src',
      contents: `
        export { lotLighting, openPlots } from './ui/town/lotLighting';
        export { frontage } from './ui/town/frontage';
        export { eastArt, isEast } from './ui/town/eastArt';
        export { lots } from './ui/town/harbor';
        export { facadeHeight, frontageWidth } from './art/town/projection';
        export { illuminate, prepareLights } from './art/town/facadeLights';
        export { residentialLayers } from './ui/town/residential';`,
    },
    define:{'import.meta.env.DEV':'false'},bundle:true,write:false,globalName:'art',
  });
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
  try {
    const page = await browser.newPage();
    await page.addScriptTag({content:bundle.outputFiles[0].text});
    const result = await page.evaluate(()=>{
      const doors = Object.fromEntries(Object.entries(art.lots).map(([id,v])=>[id,v.map(n=>n/2)]));
      const outdoor = new Set(art.openPlots);
      const canvas = document.createElement('canvas');
      canvas.width=400; canvas.height=320;
      const c=canvas.getContext('2d',{willReadFrequently:true});
      const gallery=document.createElement('canvas');
      gallery.width=1200;
      const houses=art.residentialLayers();
      gallery.height=Math.ceil((Object.keys(doors).length-outdoor.size+houses.length)/4)*255;
      const g=gallery.getContext('2d');
      g.fillStyle='#192439'; g.fillRect(0,0,gallery.width,gallery.height);
      const samples={};
      const read=()=>new Uint32Array(c.getImageData(0,0,400,320).data.buffer);
      function check(id,x,y,w,h,draw){
        const scale=Math.min(380/(w*2+32),280/(h*2+36));
        const count=Object.keys(samples).length;
        const u=(count%4)*300,v=Math.floor(count/4)*255;
        const frames=[];
        for (const t of [0,1.9,0]) {
          c.resetTransform(); c.fillStyle='#192439'; c.fillRect(0,0,400,320);
          c.translate(200,300); c.scale(scale,scale); c.translate(-x*2,-y*2);
          art.prepareLights(c);
          draw(t);
          c.resetTransform();
          c.fillStyle='#0a103788'; c.fillRect(0,0,400,320);
          const base=read();
          art.illuminate(c,t,1);
          const final=read();
          frames.push(final.map((p,i)=>p===base[i]?0:p));
        }
        let lit=0, motion=0, drift=0;
        frames[0].forEach((p,i)=>{
          if(p)lit++;
          if(p!==frames[1][i])motion++;
          if(p!==frames[2][i])drift++;
        });
        samples[id]={lit,motion,drift};
        g.drawImage(canvas,u,v,300,240);
        g.fillStyle='#ffc674'; g.font='14px system-ui'; g.fillText(id,u+8,v+248);
      }
      for(const [id,[x,y,w,h]] of Object.entries(doors)){
        if(outdoor.has(id))continue;
        if(art.isEast(id))check(id,x,y,w,h,t=>{c.save(); c.scale(2,2); art.eastArt(c,id,x,y,w,h,t,0,1); c.restore();});
        else {
          const width=art.frontageWidth(id,w),height=art.facadeHeight(id,doors);
          const layer=art.frontage(id,x,y,width,height);
          check(id,x,y,width,height,t=>layer.paint(c,t,new Map(),1));
        }
      }
      houses.forEach((layer,i)=>check('house-'+i,layer.x/2,layer.y/2,50,54,t=>layer.paint(c,t,new Map(),1)));
      const plots = {};
      for (const id of outdoor) {
        const [x,y,w,h] = art.lots[id];
        const scale = Math.min(380/w,300/h);
        const snapshot = (t,night) => {
          c.resetTransform();
          c.clearRect(0,0,400,320);
          c.translate(200,160);
          c.scale(scale,scale);
          c.translate(-x,-y+h/2);
          art.lotLighting(c,{[id]:art.lots[id]},t,night);
          return read();
        };
        const day=snapshot(0,0), first=snapshot(0,1), next=snapshot(1.33,1), repeat=snapshot(0,1);
        if (day.some(Boolean) || first.some((p,i)=>p!==repeat[i])) throw Error('Day light leak or drift at '+id);
        plots[id]=first.filter((p,i)=>p!==next[i]).length;
        if(!plots[id]) throw Error('No changing lights at '+id);
      }
      return { plots,samples,image:gallery.toDataURL() };
    });
    if(process.argv[2])await fs.writeFile(process.argv[2],Buffer.from(result.image.split(',')[1],'base64'));
    console.log(Object.keys(result.plots).length,'animated open plots');
    assert.equal(Object.keys(result.plots).length,16);
    const failures=Object.entries(result.samples).filter(([,v])=>!v.lit||!v.motion||v.drift);
    console.log(Object.keys(result.samples).length, 'elevations',failures);
    assert.deepEqual(failures,[]);
  } finally { await browser.close(); }
}
run().catch(error=>{console.error(error);process.exitCode=1;});
