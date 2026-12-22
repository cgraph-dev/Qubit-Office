// Fixed-time exterior pixel sweep. Compare all RGBA channels on repeated
// renders after warming the camera cache. Keep layers separate from DOM labels.
const { chromium } = require('playwright-core');
const { buildSync } = require('esbuild');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const out = process.env.CITY_FRAMES;
const code = buildSync({bundle:true,write:false,globalName:'scene',format:'iife',
  stdin:{resolveDir:process.cwd()+'/client/src/ui/town',contents:`
    export { roads } from './geography';
    export { apron,circle } from './precinctCircle';
    export { timetable } from './journeys';
    export { streetFleet } from './harbor';
    export { harbor, width, height } from './harbor';
    export { margin } from './headlands';
    export { groundPitch } from '../../art/town/projection';
    export { paintThroughTram, tramSpans, throughTramAt, throughTramPeriod } from './throughTram';
    export { streetTraffic, paintVehicle } from './vehicles';
  `}}).outputFiles[0].text;

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
  try {
    const page=await browser.newPage();
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.route('http://localhost/**',r=>r.fulfill({contentType:'text/html',body:'<!doctype html>'}));
    await page.goto('http://localhost/');
    await page.addScriptTag({content:code});
    const result=await page.evaluate(()=>{
      const {harbor,width,height,margin,groundPitch,throughTramAt,throughTramPeriod,streetTraffic,paintVehicle}=scene;
      const city=harbor(), canvas=document.createElement('canvas');
      const c=canvas.getContext('2d',{willReadFrequently:true});
      const w=width+margin.side*4,h=Math.ceil((height+2*(margin.north+margin.south))*groundPitch);
      const crops={},rows=[];
      function render(time,night,theme){
        c.save();
        city.ground(c,time);
        const cars=streetTraffic(city.passingCars(),[]);
        let i=0;
        for(const layer of city.layers){
          while(i<cars.length && cars[i].y<=layer.y)paintVehicle(c,cars[i++],night);
          layer.paint(c,time,new Map(),night,undefined,new Map(),undefined,theme,0);
        }
        while(i<cars.length)paintVehicle(c,cars[i++],night);
        c.restore();
      }
      // Verify the sweep, including the rear overhang where the bus
      // transitions between the northern arm and the circular lane.
      const pavement = new Path2D(scene.roads.join(' '));
      const apron = new Path2D(scene.apron);
      c.resetTransform();c.lineWidth=32;c.lineCap=c.lineJoin='round';
      let corners=0;
      for(const lane of [scene.streetFleet().paths[1],scene.timetable(1).lane]){
        for(const {x,y,angle} of lane){
          if(Math.hypot(x-scene.circle.x,y-scene.circle.y)>45)continue;
          for(const l of [-18.75,18.75])for(const w of [-7.5,7.5]){
            const u=x+l*Math.cos(angle)-w*Math.sin(angle);
            const v=y+l*Math.sin(angle)+w*Math.cos(angle);
            if(!c.isPointInStroke(pavement,u,v) && !c.isPointInPath(apron,u,v))
              throw Error('off precinct asphalt '+u+','+v);
            corners++;
          }
        }
      }
      for(const theme of ['none','christmas','halloween']) for(const night of [0,.5,1]){
        let changed=0,holes=0,pixels=0;
        for(let x=0;x<w;x+=1024){
          canvas.width=Math.min(1024,w-x);
          canvas.height=h;
          c.setTransform(1,0,0,groundPitch,margin.side*2-x,margin.north*2*groundPitch);
          const sample=()=>{
            c.save();c.resetTransform();c.clearRect(0,0,canvas.width,h);c.restore();
            render(14,night,theme);
            return new Uint32Array(c.getImageData(0,0,canvas.width,h).data.buffer);
          };
          sample();
          const a=sample(),b=sample();
          for(let i=0;i<a.length;i++){
            if(a[i]!==b[i])changed++;
            if((a[i]>>>24)===0)holes++;
          }
          pixels+=a.length;
        }
        rows.push({theme,night,pixels,changed,holes});
      }
      for(const [name,x,y] of [['precinct',911,308],['viaduct',2390,218],['trestle',3576,1097]]){
        let t=0;
        if(name!=='precinct'){
          for(;t<throughTramPeriod;t+=1/60){
            const tram=throughTramAt(t);
            if(Math.hypot(tram.x-x,tram.y-y)<1)break;
          }
          if(t>=throughTramPeriod)throw Error('missing tram '+name);
        }
        canvas.width=800;canvas.height=360;
        c.setTransform(2,0,0,2*groundPitch,400-4*x,180-4*y*groundPitch);
        render(t,0,'none');
        crops[name]=canvas.toDataURL();
      }
      // Compare the entire padded rail strip to an empty track at 60 Hz
      // throughout both passes, including entry and exit behind each portal.
      let tramFrames=0;
      for(const {left,right,y} of scene.tramSpans){
        canvas.width=right-left+80;canvas.height=64;
        function strip(t){
          c.resetTransform();c.clearRect(0,0,canvas.width,64);
          c.translate(40-left,32-y);
          scene.paintThroughTram(c,t,15);
          return new Uint32Array(c.getImageData(0,0,canvas.width,64).data.buffer);
        }
        const empty=strip(0);
        let visible=0;
        for(let i=0;i<throughTramPeriod*60;i++){
          const t=i/60,p=throughTramAt(t);
          if(p.y!==y || p.x<left-20 || p.x>right+20)continue;
          const frame=strip(t);
          tramFrames++;
          let moved=0;
          for(let k=0;k<frame.length;k++){
            if(frame[k]===empty[k])continue;
            moved++;
            const x=k%canvas.width, v=Math.floor(k/canvas.width);
            if(x<40 || x>=canvas.width-40 || v<12 || v>=40)throw Error('tram spill at '+t);
          }
          if(p.x>left+24 && p.x<right-24){
            if(moved<100)throw Error('invisible tram at '+t);
            visible++;
          }
        }
        if(!visible) throw Error('missing surface pass');
      }
      city.disposeForest();
      return {rows,crops,w,h,tramFrames,corners};
    });
    if(out){
      fs.mkdirSync(out,{recursive:true});
      for(const [name,data] of Object.entries(result.crops))
        fs.writeFileSync(out+'/'+name+'.png',Buffer.from(data.split(',')[1],'base64'));
    }
    console.log(result.w,result.h,result.tramFrames,result.corners,result.rows);
    assert.deepEqual(errors,[]);
    for(const row of result.rows){
      assert.equal(row.pixels,result.w*result.h);
      assert.equal(row.holes,0);
      assert.equal(row.changed,0);
    }
  } finally { await browser.close(); }
})();
