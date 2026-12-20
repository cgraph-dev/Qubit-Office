import {buildSync} from 'esbuild';
import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';

const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
  const page=await browser.newPage({viewport:{width:1150,height:1550}});
  const bundle=buildSync({stdin:{resolveDir:process.cwd(),contents:`
    import {departmentArt} from './client/src/world/render/departmentArt';
    import {names} from './client/src/world/layout/departments';
    window.draw=()=>{
      const images=new Map(),duplicates=[];
      const output=document.body;
      output.style='margin:0;display:grid;grid-template-columns:repeat(5,1fr);background:#121427;color:#ffdc91;font:14px system-ui';
      for(const key of Object.keys(names)){
        const {base}=departmentArt(key);
        const id=base.canvas.toDataURL();
        if(images.has(id))duplicates.push([key,images.get(id)]);
        images.set(id,key);
        const holder=document.createElement('div');
        holder.style='display:grid;justify-items:center;gap:6px;margin:6px;padding:8px;background:#282947';
        base.canvas.style='width:192px;image-rendering:pixelated';
        holder.append(base.canvas,key);output.append(holder);
      }
      return {unique:images.size,duplicates};
    };
  `},bundle:true,write:false});
  await page.addScriptTag({content:bundle.outputFiles[0].text});
  const result=await page.evaluate(()=>window.draw());
  if(process.env.CITY_SHEET)await page.screenshot({path:process.env.CITY_SHEET,fullPage:true});
  console.log(result);
  assert.deepEqual(result.duplicates,[]);
}finally{await browser.close();}
