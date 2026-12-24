// Exercise the production ground, then add actors, moving effects and a separate emissive pass.
const {chromium}=require('playwright-core');
const {buildSync}=require('esbuild');

const fs=require('node:fs');
const out=process.env.CITY_FRAMES||'/tmp/street-surfaces';
const code=buildSync({bundle:true,write:false,globalName:'town',stdin:{
  resolveDir:process.cwd()+'/client/src/ui/town',contents:`
    export {dispatch,dispatchAt} from './dispatch';
    export {lotLighting} from './lotLighting';
    export {flights} from './ridgeWildlife';
    export {trailGate} from './regional';
    export {harbor,width,height,lots} from './harbor';
    export {shoreActivity} from './expansion';
    export {paintActivity} from './activityScene';
    export {prepareLights,illuminate} from '../../art/town/facadeLights';
    export {groundPitch} from '../../art/town/projection';
    export {streetTraffic,paintVehicle} from './vehicles';
    export {sky} from './sky';
    export {fly} from '../../art/town/flight';
    export {streetLighting} from './nightNetwork';
  `}}).outputFiles[0].text;
(async()=>{
  fs.mkdirSync(out,{recursive:true});
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
  try{
    const page=await browser.newPage();
    await page.goto('about:blank');
    await page.evaluate(()=>{let seed=123;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)});
    await page.addScriptTag({content:code});
    const result=await page.evaluate(()=>{
      const {harbor,width,height,lots}=town;
      const city=harbor(),canvas=document.createElement('canvas'),c=canvas.getContext('2d',{willReadFrequently:true});
      const lightStreets=town.streetLighting();
      function paint(x,y,time,theme,night,zoom,expand){
        const scale=zoom;
        c.setTransform(scale,0,0,scale*town.groundPitch,canvas.width/2-2*x*scale,canvas.height/2-2*y*scale*town.groundPitch);
        c.save();
        city.ground(c,time); town.dispatch(c,time,false,undefined,true);
        for(const id of ['farm','garden','park','court','pool','football','beach','marina','pingpong']){
          const stage=id==='beach'?town.shoreActivity(lots.beach):lots[id];
          town.paintActivity(c,id,stage,time,undefined,new Map(),new Map(),()=>{},town.groundPitch,1,false);
        }
        const cars=town.streetTraffic(city.passingCars(),[],undefined,city.cyclists(time));
        const birds=[];
        town.flights(c,time,night,birds);
        birds.sort((a,b)=>a.depth-b.depth);
        let i=0, mask; town.prepareLights(c);
        for(const layer of city.layers){
          while(birds.length && birds[0].depth < layer.y) birds.shift().paint();
          while(i<cars.length && cars[i].y<=layer.y)town.paintVehicle(c,cars[i++],night);
          const visible=expand && layer.skyline ? layer.skyline() : layer; mask ??= visible.streetMask; visible.paint(c,time,new Map(),night,undefined,new Map(),undefined,theme,town.dispatchAt("fire",time).lift,true);
        }
        while(i<cars.length)town.paintVehicle(c,cars[i++],night);
        while(birds.length) birds.shift().paint(); town.flights(c,time,night);town.trailGate(c,time,night,true);
        town.illuminate(c,time,night,mask);c.save();if(mask)c.clip(mask,'evenodd');if(night)lightStreets(c,night,'glow');c.restore();
        town.dispatch(c,time,true,undefined,true);town.lotLighting(c,lots,time,night);town.sky(c,time,width,height);
        town.fly(c,time,lots.airport,width,night);
        c.restore();
      }

      const frames={};
      canvas.width=960;canvas.height=540;
      paint(2100,350,4,'none',0,.092,false);
      frames.overview=canvas.toDataURL();
      const views={downtown:[666,474],commercial:[467,467],residential:[730,77],civic:[603,256],
        marina:[630,670],waterfront:[156,744],forest:[92,134],fair:[315,-82],snow:[1000,-70],
        cave:[1124,55],junction:[932,304],entertainment:[2130,351],airport:[3284,40],resort:[3940,856],farm:[4344,520],zoo:[3210,495],garden:[2744,865]};
      for(const [name,[x,y]] of Object.entries(views))for(const zoom of [.7,1.65]){
        c.reset();
        paint(x,y,4,'none',0,zoom,true);
        frames[name+'-'+zoom]=canvas.toDataURL();
      }
      c.reset(); paint(736,448,11,'none',1,.75,true); frames.night=canvas.toDataURL();
      c.reset(); paint(736,530,4,'none',0,1.65,false); frames.compact=canvas.toDataURL();
      return frames;
    });
    for(const [id,data] of Object.entries(result)) fs.writeFileSync(out+'/'+id+'.png',Buffer.from(data.split(',')[1],'base64'));
  }finally{await browser.close()}
})();
