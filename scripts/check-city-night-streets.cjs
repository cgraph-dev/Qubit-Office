// Fixed-camera street studies. Keep the pole framebuffer test separate from
// pedestrians, weather particles and moving windows so they cannot mask it.
const {chromium}=require('playwright-core');
const {buildSync}=require('esbuild');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const out=process.env.CITY_FRAMES||'/tmp/night-streets';
const code=buildSync({bundle:true,write:false,globalName:'town',stdin:{
  resolveDir:process.cwd()+'/client/src/ui/town',contents:`
    export {harbor,lots} from './harbor';
    export {cityLighting} from './cityLighting';
    export {prepareLights} from '../../art/town/facadeLights';
    export {cityAmbient} from './weather';
    export {groundPitch} from '../../art/town/projection';
    export {paintStreetOptics} from './streetOptics';
    export {streetLighting,lightSites} from './nightNetwork';
    export {thresholdLights} from './thresholdLight';
  `}}).outputFiles[0].text;
(async()=>{
  fs.mkdirSync(out,{recursive:true});
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
  try{
    const page=await browser.newPage();
    await page.evaluate(()=>{let seed=123;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);});
    await page.addScriptTag({content:code});
    const {images,stats}=await page.evaluate(()=>{
      const city=town.harbor(),lamps=town.streetLighting(),doors=town.thresholdLights(town.lots);
      const lighting=town.cityLighting(town.lots,city.layers,lamps);
      const canvas=document.createElement('canvas'),c=canvas.getContext('2d',{willReadFrequently:true});
      const pitch=town.groundPitch;
      canvas.width=260;canvas.height=200;
      const pole=town.lightSites().find(p=>!p.path && p.x<1500);
      function fixture(night,wet,time,sparse=false){
        c.reset();
        c.setTransform(2,0,0,2*pitch,130-pole.x*4,112-pole.y*4*pitch);
        lamps(c,night,'fixtures',wet,time,sparse);
        return c.getImageData(0,0,260,200).data;
      }
      const dry=fixture(1,false,0),wet=fixture(1,true,0);
      const delta=(a,b)=>a.reduce((n,k,i)=>n+(Math.abs(k-b[i])>3?1:0),0);
      const stats={
        daylight:fixture(0,true,0).some(Boolean),rain:delta(dry,wet),
        motion:delta(wet,fixture(1,true,1)),still:delta(wet,fixture(1,true,0)),
        sparse:delta(fixture(1,true,0,true),fixture(1,true,1,true)),
      };
      const images={};
      canvas.width=1000;canvas.height=680;
      const sites={west:[615,74,2.1],gallery:[864,329,3],civic:[850,242,1.35],walk:[pole.x,pole.y,2.4]};
      for(const id of ['hospital','prison','castle','tower','arcade','hotel','police','station','cave','trailers','suburb','borough','redstreet','base','vice','depot','studio','restaurant','cinema','hall','theatre','fire','cafe','school','homes','bank','market','exchange','tech','brokerage','alley','port','island','cabaret','airport']){
        const [x,y,,h]=town.lots[id];
        sites[id]=[x/2,(y-h*.6)/2,id==='airport'?.62:1.65];
        if(id==='airport')sites.control=[x/2-town.lots[id][2]*.117,(y-h*.46)/2,2.3];
      }
      for(const [name,[x,y,s]] of Object.entries(sites)){
        for(const mode of ['day','night','rain']){
          const wet=mode==='rain', light=wet?'night':mode, t=3.25;
          const ambient=town.cityAmbient(light);
          const n=ambient.night;
          c.reset();
          c.setTransform(s,0,0,s*pitch,500-2*x*s,340-2*y*s*pitch);
          town.prepareLights(c);
          city.ground(c,t);
          town.paintStreetOptics(c,city.layers.flatMap(l=>l.groundPass?[l.groundPass]:[]),ambient.solar,t,wet?'rain':'');
          doors(c,n,wet,t,false);
          lamps(c,n,'fixtures',wet,t);
          for(const layer of city.layers)layer.paint(c,t,new Map(),n,undefined,new Map(),undefined,'none',0);
          lighting(c,light,ambient,t,null,false,city.layers.find(l=>l.streetMask)?.streetMask,
            city.layers.flatMap(l=>l.streetCutout?[l.streetCutout]:[]));
          images[name+'-'+mode]=canvas.toDataURL();
        }
      }
      return {images,stats};
    });
    for(const [name,image] of Object.entries(images))
      fs.writeFileSync(out+'/'+name+'.png',Buffer.from(image.split(',')[1],'base64'));
    console.log(stats);
    assert.equal(stats.daylight,false);
    assert.ok(stats.rain>100 && stats.motion>50);
    assert.equal(stats.still,0);
    assert.equal(stats.sparse,0);
  }finally{await browser.close();}
})();
