// Sweep one complete longest clip at the fastest authored frame rate.
// Different effects share a clock, as in the city, rather than a Cartesian
// product of unrelated timestamps. DOM controls run in check-city-weather-stack.
const {chromium}=require('playwright-core');
const {buildSync}=require('esbuild');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const out=process.env.CITY_FRAMES||'/tmp/city-motion';
const code=buildSync({bundle:true,write:false,globalName:'scene',stdin:{
  resolveDir:process.cwd()+'/client/src',
  contents:`
    export {pixelClip} from './art/town/pixel';
    export {manifest} from './art/town/fxManifest';
    export {weather} from './world/render/weather';
    export {cityEffect,lifetime} from './ui/town/cityEffect';
  `
}}).outputFiles[0].text;
(async()=>{
  fs.mkdirSync(out,{recursive:true});
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
  try {
    const page=await browser.newPage();
    await page.addScriptTag({content:code});
    const {sheets,...stats}=await page.evaluate(()=>{
      const clips=[...scene.manifest.values()];
      const fps=Math.max(...clips.map(c=>c.fps));
      const frames=Math.ceil(fps*Math.max(...clips.map(c=>c.frames/c.fps)));
      const canvas=document.createElement('canvas');
      canvas.width=320;canvas.height=180;
      const c=canvas.getContext('2d',{willReadFrequently:true});
      const read=()=>new Uint32Array(c.getImageData(0,0,320,180).data.buffer);
      const sheets={}, report=[];
      for(const mode of ['clear','rain','snow','leaves','fireflies','clouds','fog']){
        for(const quiet of [true,false])for(const sparse of [false,true]){
          let previous,changes=0;
          for(let frame=0;frame<frames;frame++){
            const t=(frame+.01)/fps;
            c.fillStyle='#21334b'; c.fillRect(0,0,320,180);
            let col=0;
            for(const clip of clips){
              if(clip.layer==='sky')continue;
              const x=42+78*(col%4), y=36+62*Math.floor(col/4);
              col++;
              if(quiet&&clip.quiet==='omit')continue;
              const age=quiet?0:t%(clip.frames/clip.fps);
              scene.pixelClip(c,clip.name,x,y,age);
            }
            Object.entries(scene.lifetime).forEach(([name,duration],i)=>{
              scene.cityEffect(c,name,34+i*62,160,t%duration,.6,quiet);
            });
            scene.weather(c,mode,t,quiet,sparse);
            const pixels=read();
            if(pixels.some(p=>(p>>>24)!==255)||pixels.every(p=>p===pixels[0]))throw Error('blank '+mode+' '+frame);
            if(previous&&pixels.some((p,i)=>p!==previous[i]))changes++;
            previous=pixels;
            if(!quiet&&!sparse&&frame===8)sheets[mode]=canvas.toDataURL();
          }
          if(quiet?changes!==0:changes<frames/2)throw Error(JSON.stringify({mode,quiet,sparse,changes}));
          report.push({mode,quiet,sparse,changes});
        }
      }
      return {sheets,fps,frames,report};
    });
    assert.equal(stats.report.length,28);
    for(const [name,url] of Object.entries(sheets))
      fs.writeFileSync(out+'/motion-'+name+'.png',Buffer.from(url.split(',')[1],'base64'));
    fs.writeFileSync(out+'/motion.json',JSON.stringify(stats,null,2)+'\n');
    console.log(stats.frames*stats.report.length,'compositions',stats.fps,'fps');
  } finally {await browser.close();}
})();
