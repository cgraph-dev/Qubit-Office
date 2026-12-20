// Render the same side-facing seating group in each location to catch fallback
// sprites that are hard to spot when whole rooms have different layouts.
import { buildSync } from 'esbuild';
import { chromium } from 'playwright-core';
import { writeFile } from 'node:fs/promises';
import assert from 'node:assert/strict';

const source = buildSync({
  stdin: {
    resolveDir: process.cwd(),
    contents: `
import * as art from './client/src/art';
import {layoutLounge} from './client/src/world/layout/core';
import {buildAreaVis,furnitureSprites} from './client/src/world/render/scene';
import {exhibits} from './client/src/world/layout/venue';
window.check=()=>{
  const keys=['HQ',...Object.keys(exhibits)];
  const sheet=document.createElement('canvas');
  sheet.width=1300;sheet.height=2520;
  const g=sheet.getContext('2d');g.imageSmoothingEnabled=false;
  g.fillStyle='#121428';g.fillRect(0,0,sheet.width,sheet.height);
  const compare=document.createElement('canvas');
  compare.width=1152;compare.height=2176;
  const panel=compare.getContext('2d');panel.imageSmoothingEnabled=false;
  panel.fillStyle='#101224';panel.fillRect(0,0,compare.width,compare.height);
  panel.font='bold 18px sans-serif';panel.textAlign='center';panel.fillStyle='#ffdf98';
  const selected=['HQ','island','forest','theatre','hospital','airport','cafe','castle','bank'];
  const versions=new Map(), samples=new Set();
  for(const [i,key] of keys.entries()){
    const area=layoutLounge(), {x,y}=area.rect;
    area.title=key;
    area.rugs=[{x:x*16+80,y:y*16+62,w:96,h:76,color:'#333333',seed:42}];
    area.furniture=[
      ['beanbag',8,3,'red'],['armchair',6,5,'right'],['coffee_table',7,5],
      ['armchair',9,5,'left'],['trash_bin',9,6],['beanbag',7,7,'green'],['beanbag',8,7,'blue'],
    ].map(([kind,dx,dy,variant],n)=>({kind,id:'fixture/'+n,tx:x+dx,ty:y+dy,variant}));
    for(const theme of ['none','christmas','halloween']){
      const vis=buildAreaVis(art,area,undefined,null,theme,key==='HQ'?undefined:key);
      const canvas=document.createElement('canvas');canvas.width=112;canvas.height=100;
      const c=canvas.getContext('2d');
      c.drawImage(vis.floor,-72,-44);
      for(const f of vis.furniture){
        const {base}=furnitureSprites(art,f);
        const original=art.furnitureSprites(f.kind,f.variant,0,{seed:f.seed}).base;
        if(base.ax!==original.ax||base.ay!==original.ay||base.canvas.width!==original.canvas.width||base.canvas.height!==original.canvas.height)throw Error('Anchor drift '+key+' '+f.kind);
        if(base.canvas.toDataURL()===original.canvas.toDataURL())throw Error('Fallback '+key+' '+f.kind);
        const id=key+'/'+f.id;
        if(!versions.has(id))versions.set(id,new Set());
        versions.get(id).add(base.canvas.toDataURL());
        c.drawImage(base.canvas,f.ax-x*16-72-base.ax,f.ay-y*16-44-base.ay);
      }
      samples.add(canvas.toDataURL());
      const row=selected.indexOf(key);
      if(row>=0){
        const column=['none','christmas','halloween'].indexOf(theme);
        const x=208+column*310,y=56+row*234;
        if(!row)panel.fillText(theme.toUpperCase(),x+112,34);
        if(!column)panel.fillText(key.toUpperCase(),104,y+105);
        panel.drawImage(canvas,x,y,224,200);
      }
      if(theme==='none'){
        const u=(i%5)*260,v=Math.floor(i/5)*252;
        g.fillStyle='#ffe2a0';g.font='16px sans-serif';g.textAlign='center';g.fillText(key.toUpperCase(),u+130,v+25);
        g.drawImage(canvas,u+18,v+35,224,200);
      }
    }
  }
  return {compare:compare.toDataURL().split(',')[1],samples:samples.size,unchanged:[...versions].filter(([k,s])=>s.size<3).map(([k])=>k),png:sheet.toDataURL().split(',')[1]};
};
`,
  },
  bundle: true,
  write: false,
});
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
try {
  const page = await browser.newPage();
  await page.addScriptTag({ content: source.outputFiles[0].text });
  const result = await page.evaluate(() => window.check());
  if (process.env.CITY_COMPARISON) await writeFile(process.env.CITY_COMPARISON, Buffer.from(result.compare, 'base64'));
  if (process.env.CITY_SHEET) await writeFile(process.env.CITY_SHEET, Buffer.from(result.png, 'base64'));
  console.log(result.samples, 'distinct groups,', result.unchanged.length, 'unchanged fixtures');
  assert.equal(result.samples, 150);
  assert.deepEqual(result.unchanged, []);
} finally {
  await browser.close();
}
