// Exercise the production ground, then add actors, moving effects and weather.
const {chromium}=require('playwright-core');
const {buildSync}=require('esbuild');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const out=process.env.CITY_FRAMES||'/tmp/street-surfaces';
const code=buildSync({bundle:true,write:false,globalName:'town',stdin:{
  resolveDir:process.cwd()+'/client/src/ui/town',contents:`
    export {greenhouseGates} from './publicSquares';
    export {trailGate} from './regional';
    export {harbor,width,height,lots} from './harbor';
    export {farmRoad,shoreActivity} from './expansion';
    export {shelter,scheduledTraffic} from './transit';
    export {materials} from '../../art/town/worldStyle';
    export {freightLanes} from './quayPlan';
    export {lines,vehicleAt,timetable} from './journeys';
    export {lotFloor} from '../../art/town/surfaces';
    export {paintActivity} from './activityScene';
    export {roadDashes} from './roadMarkings';
    export {paintCyclist} from './cycling';
    export {cycleSections} from './cycleways';
    export {trafficCircles} from './precinctCircle';
    export {headlandNorth} from "./stadiumPlan";
    export {quayBoardingY,stripeOffset,roads,turningBays,cityWidth,roadLip,crossings,verticalCrossings} from './geography';
    export {resortCrossings,shuttleCrossings,airportLink,terminalAccess,terminalParking,shuttleRoad,beachRescue,avenues,campusCrossings} from './expansion';
    export {traceStreet} from './pavement';
    export {cityLighting} from './cityLighting';
    export {prepareLights} from '../../art/town/facadeLights';
    export {weather,cityAmbient} from './weather';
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
    await page.evaluate(()=>{let seed=123;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);});
    await page.addScriptTag({content:code});
    const result=await page.evaluate(({groundOnly,fixturesOnly})=>{
      const {harbor,width,height,lots,roads,turningBays,airportLink,terminalAccess,terminalParking,shuttleRoad,beachRescue,traceStreet}=town;
      const city=harbor(),canvas=document.createElement('canvas'),c=canvas.getContext('2d',{willReadFrequently:true});
      for(const finish of ['civic','grove','hearth','coast','crystal','transit','studio','theatre','grass','promenade']){
        c.clearRect(0,0,80,80);
        town.lotFloor(c,finish,0,0,80,80,12);
        const sample=()=>c.getImageData(0,0,80,80).data;
        const whole=sample();
        c.clearRect(0,0,81,81);
        town.lotFloor(c,finish,0,0,37,80);
        town.lotFloor(c,finish,37,0,43,80);
        const joined=sample();
        for(let y=0;y<80;y++)for(let x=0;x<80;x++){
          const i=4*(80*y+x);
          if(finish==='grass' && (y<3||y>=77) && (x<3||x>=77||Math.abs(x-37)<=3))continue;
          if(whole[i+3]!==255||joined[i+3]!==255)throw Error(finish+' faded at '+[x,y]);
          if(finish!=='grass' && whole.subarray(i,i+3).some((v,j)=>v!==joined[i+j]))
            throw Error(finish+' seam at '+[x,y]);
        }
        if(c.getImageData(80,40,1,1).data[3])throw Error(finish+' overflow');
      }
      const crops={}, lightStreets=town.streetLighting();
      const lightCity=town.cityLighting(lots,city.layers,lightStreets);
      const originY=town.headlandNorth+48;
      canvas.width=width/2+96; canvas.height=height/2+48+originY;
      c.setTransform(.5,0,0,.5,48,originY);
      city.ground(c,0);
      const data=c.getImageData(0,0,canvas.width,canvas.height).data;
      // Sample the river below both falls, through the bend and into the pool.
      for(const [x,y] of [[98,85],[91,117],[61,150],[41,189],[51,228]]){
        const i=4*((y+originY)*canvas.width+x+48);
        if(data[i+2]<150 || data[i+2]<=data[i+1])throw Error("Covered forest river at "+[x,y]);
      }
      const asphalt=town.materials.asphalt.base.slice(1).match(/../g).map(s=>parseInt(s,16));
      // Sample shadowed streets as well as exposed aggregate. At overview
      // scale one-pixel zebra gaps blend into the stripe. Repaint those
      // patches at walking scale and require actual asphalt in the gaps.
      const detail=document.createElement('canvas');
      detail.width=detail.height=28;
      const zoom=detail.getContext('2d',{willReadFrequently:true});
      const shadow=[35,51,86];
      function hasRoad(pixels,stride,x,y,scale){
        let count=0;
        for(let v=0;v<7*scale;v++)for(let u=0;u<7*scale;u++){
          const i=4*((y+v)*stride+x+u);
          if(asphalt.every((channel,k)=>Math.abs(pixels[i+k]-channel)<13) ||
            shadow.every((channel,k)=>Math.abs(pixels[i+k]-channel)<10))count++;
        }
        return count>=5*scale*scale;
      }
      function roadPixels(x,y){
        const left=Math.floor(x)-3,top=Math.floor(y)-3;
        if(hasRoad(data,canvas.width,left+48,top+originY,1))return true;
        zoom.setTransform(2,0,0,2,-4*left,-4*top);
        zoom.clearRect(left*2,top*2,14,14);
        city.ground(zoom,0);
        return hasRoad(zoom.getImageData(0,0,28,28).data,28,0,0,4);
      }
      for(const [x,y] of [[780,278],[780,291],[1295,650],[1295,702],[1287,606],[1278,604],[990,635],[990,651]]){
        if(!roadPixels(x,y))throw Error("Missing dispatch pavement at "+x+","+y);
      }
      // Count distinct bands on both lanes, with visible asphalt between.
      for(const y of town.shuttleCrossings)for(const x of [2500,2518]){
        let bands=0,painted=false;
        for(let dx=-8;dx<10;dx++){
          const i=4*((y+originY)*canvas.width+x+dx+48);
          const light=data[i]>220 && data[i+1]>210 && data[i+2]>165;
          if(light&&!painted)bands++;
          painted=light;
        }
        if(bands!==6)throw Error('Shuttle zebra at '+x+','+y+' has '+bands+' stripes');
      }
      const misses=new Map(), samples=new Set();
      let covered=0;
      const routes=[...roads,...turningBays,airportLink,...terminalAccess,terminalParking,shuttleRoad,beachRescue,town.farmRoad];
      for(const path of routes)traceStreet(path,(x,y)=>{
        const id=Math.round(x)+','+Math.round(y);
        if(samples.has(id))return;
        samples.add(id);
        // Tunnel roofs extend beyond the shoreline. The central planted
        // island deliberately replaces the road at the three junctions.
        if(path===roads[4] && (x<town.roadLip+10 || x>town.cityWidth-town.roadLip-10) ||
           town.trafficCircles.some(site=>Math.hypot(x-site.x,y-site.y)<=site.island)){
          covered++;
          return;
        }
        if(!roadPixels(x,y)){
          const block=Math.round(x/10)*10+','+Math.round(y/10)*10;
          misses.set(block,(misses.get(block)||0)+1);
        }
      });
      const positions={
        ...Object.fromEntries(Object.entries(lots).map(([id,[x,y,,h]])=>['venue-'+id,[x/2,y/2-h/4]])),
        parkLane:[290,46],garrisonLane:[1916,194],ridgeHomes:[634,-27],cityHomes:[1200,272],farm:[lots.farm[0]/2,lots.farm[1]/2],farmBus:[936,640],squareCourt:[1464,292],campus:[3410,564],swim:[3756,466],zooCourt:[3125,578],beachRow:[3278,787],gardens:[2730,841],shrine:[2640,507],terminal:[lots.airport[0]/2,lots.airport[1]/2],orchard:[1444,502],quay:[510,580],northPark:[301,87],valley:[1150,400],cycle:[3400,344],westGate:[2510,248],southGate:[2820,390],skyline:[569,230],finance:[623,352],rescue:[1142,650],eastRing:[2148,368],airportRing:[2800,368],police:[911,308],forest:[123,170],transfer:[2206,120],studios:[2148,239],apron:[2540,144],turn:[4036,365],
        base:[1904,265],civic:[798,324],coast:[1650,585],port:[265,552],market:[630,516]};
      function paint(x,y,time,theme,night){
        const scale=canvas.width/640;
        c.setTransform(scale,0,0,scale*town.groundPitch,canvas.width/2-2*x*scale,canvas.height/2-2*y*scale*town.groundPitch);
        c.save();
        city.ground(c,time);
        for(const id of ['farm','garden','park','court','pool','football','beach','marina','pingpong']){
          const stage=id==='beach'?town.shoreActivity(lots.beach):lots[id];
          const [a,b,w,h]=stage;
          if(Math.abs(x*2-a)>w/2+320 || y*2<b-h-250 || y*2>b+250)continue;
          town.paintActivity(c,id,stage,time,undefined,new Map(),new Map(),()=>{},town.groundPitch,1,false);
        }
        const cars=town.streetTraffic(city.passingCars(),[],undefined,city.cyclists(time));
        let i=0;
        for(const layer of city.layers){
          while(i<cars.length && cars[i].y<=layer.y)town.paintVehicle(c,cars[i++],night);
          layer.paint(c,time,new Map(),night,undefined,new Map(),undefined,theme,0);
        }
        while(i<cars.length)town.paintVehicle(c,cars[i++],night);
        town.trailGate(c,time,night,true);
        if(night)lightStreets(c,night,'glow');
        town.sky(c,time,width,height);
        town.fly(c,time,lots.airport,width,night);
        c.restore();
      }
      canvas.width=960;canvas.height=600;
      for(const [name,[x,y]] of Object.entries(positions)){
        paint(x,y,4,'none',0);
        if(name==='farmBus'){
          const line=town.lines.findIndex(l=>l.stops.some(s=>s[2]==='farm'));
          const stop=town.lines[line].stops.findIndex(s=>s[2]==='farm');
          const [a,b]=town.lines[line].stops[stop];
          const call=town.timetable(line).calls.find(c=>c.stop===stop);
          const bus=town.vehicleAt(line,call.departure,0);
          // The shelter is behind the paved boarding apron. Test the actual
          // door alignment along the curb, and verify all the way to the seat.
          if(Math.abs(bus.x-a*2)>2||Math.hypot(bus.x-a*2,bus.y-town.quayBoardingY*2)>32)
            throw Error('Shuttle misses farm curb');
          for(let y=town.quayBoardingY+4;y<=b;y++){
            const offset=4*((originY+y)*(width/2+96)+a);
            if(data[offset]<115 || data[offset+3]!==255)throw Error('Broken farm boarding apron at '+y);
          }
          town.shelter(c,2*a,2*b,0,'farm',a,b);
          town.paintVehicle(c,{...bus,model:town.scheduledTraffic().models.bus});
        }
        crops[name]=canvas.toDataURL();
        if(name==='venue-port'){
          // Exercise the real composite dock. The central shipping office sits between two freight shutters.
          const bays={};
          for(const t of [0,7]){
            paint(156,710,t,'none',0);
            crops['sheds-'+t]=canvas.toDataURL();
            const view=c.getTransform();
            for(const u of town.freightLanes){
              const px=Math.round(view.e+2*u*view.a);
              const py=Math.round(view.f+2*710*view.d);
              const patch=c.getImageData(px-20,py-5,40,9).data;
              const key='bay'+u;
              if(!t)bays[key]=patch;
              else {
                if(!patch.some((v,i)=>v!==bays[key][i]))throw Error('Static dock shutter '+u);
              }
            }
          }
        }
        if(name==='orchard'){
          for(const gate of town.greenhouseGates){
            const layer=city.layers.find(l=>Math.abs(l.x-2*gate.x)<=4 && Math.abs(l.y-2*gate.y)<=4);
            if(!layer)throw Error('Missing greenhouse '+gate.x);
            paint(layer.x/2,layer.y/2,4,'none',0);
            const closed=c.getImageData(465,256,30,44).data;
            layer.paint(c,4,new Map([['home/'+gate.x+'/'+gate.y,1]]),0);
            const open=c.getImageData(465,256,30,44).data;
            if(!closed.some((v,i)=>v!==open[i]))throw Error('Static greenhouse '+gate.x);
            crops['glasshouse-'+gate.x]=canvas.toDataURL();
          }
        }
        if(name==='beachRow'){
          const closed=c.getImageData(432,216,96,116).data;
          for(const layer of city.layers)if(layer.x===6560 && layer.y===1548)
            layer.paint(c,4,new Map([['home/3280/776',1]]),0);
          const opened=c.getImageData(432,216,96,116).data;
          if(!closed.some((v,i)=>v!==opened[i]))throw Error('Beach entrance failed to open');
          crops.beachOpen=canvas.toDataURL();
        }
      }
      canvas.width=960;canvas.height=480;
      c.fillStyle='#efe0ca';
      c.fillRect(0,0,canvas.width,canvas.height);
      for(let i=0;i<18;i++){
        c.setTransform(4,0,0,4*town.groundPitch,(i%6+.5)*160,Math.floor(i/6)*160+142);
        town.paintCyclist(c,{x:0,y:0,ride:i<6,dir:i%6<3?1:-1,vertical:i>=12,pedal:i*1.6},0);
      }
      crops.riders=canvas.toDataURL();
      canvas.width=960;canvas.height=600;
      // The default audit still flags occlusion in the composite. Run
      // --ground separately to distinguish missing paint from foreground art.
      // Isolate poles and street furniture while keeping the default full
      // composite strict. Run all three passes with the same world seed.
      const foreground=groundOnly?[]:fixturesOnly?city.layers.filter(l=>!l.occluder):city.layers;
      // Probe actual cached road paint with facades and fixed props present.
      // Batch nearby samples so this never allocates a world-sized framebuffer.
      const bins=new Map(),paintMisses=[],coverage=[];
      // Check the actual projected silhouette at each missing mark, including
      // transparent corners and glazing. Never exempt a miss by bounding box.
      const isolated=document.createElement('canvas');
      isolated.width=960;isolated.height=600;
      const ink=isolated.getContext('2d',{willReadFrequently:true});
      const totals={divider:0,arrow:0,cycle:0};
      function probe(x,y,kind){
        if(x<0 || y<0 || x>town.cityWidth && kind!=='cycle')return;
        const key=Math.floor(x/300)+','+Math.floor(y/192);
        if(!bins.has(key))bins.set(key,[]);
        bins.get(key).push({x,y,kind});
      }
      for(const {points} of town.roadDashes()){
        const {x,y}=points[Math.floor(points.length/2)];
        probe(x,y,'divider');
      }
      for(const {x,y} of city.arrows)probe(x,y,'arrow');
      for(const {left,right,y} of town.cycleSections())
        for(let x=left+2;x<right-1;x+=4)probe(x,y,'cycle');
      for(const [key,checks] of bins){
        const [i,j]=key.split(',').map(Number);
        const pitch=town.groundPitch;
        c.setTransform(1.5,0,0,1.5*pitch,20-900*i,20-576*pitch*j);
        c.save();
        city.ground(c,0);
        for(const layer of foreground)layer.paint(c,0,new Map(),0,undefined,new Map(),undefined,'none',0);
        c.restore();
        const pixels=c.getImageData(0,0,960,600).data;
        const hidden=[];
        for(const {x,y,kind} of checks){
          const u=Math.floor(20+3*(x-300*i)),v=Math.floor(20+3*pitch*(y-192*j));
          let found=false;
          for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++){
            const start=4*((v+b)*960+u+a);
            const r=pixels[start],g=pixels[start+1],blue=pixels[start+2];
            if(kind==='cycle'?g>108 && g-r>50 && blue>65:r>202 && g>164 && blue>92)found=true;
          }
          totals[kind]++;
          if(!found){
            paintMisses.push([kind,Math.round(x),Math.round(y)]);
            hidden.push({x,y,kind,u,v,layers:[]});
          }
        }
        if(!hidden.length)continue;
        const panel=document.createElement('canvas');
        panel.width=960;panel.height=600;
        const view=panel.getContext('2d');
        view.drawImage(canvas,0,0);
        for(const layer of foreground){
          const b=layer.occluder;
          if(!b)continue;
          const local=hidden.filter(({x,y})=>2*x>=b.left && 2*x<=b.left+b.width &&
            2*y*pitch>=b.top && 2*y*pitch<=b.top+b.height);
          if(!local.length)continue;
          ink.reset();ink.setTransform(c.getTransform());
          layer.paint(ink,0,new Map(),0,undefined,new Map(),undefined,'none',0);
          for(const {u,v,layers} of local){
            const alpha=ink.getImageData(u,v,1,1).data[3];
            if(alpha)layers.push([layer.facadeId??('layer-'+foreground.indexOf(layer)),alpha]);
          }
        }
        for(const {u,v,layers} of hidden){
          view.strokeStyle=layers.some(([,a])=>a===255)?'#ffcd39':'#ff3066';
          view.lineWidth=2;view.strokeRect(u-6,v-6,12,12);
        }
        coverage.push(...hidden);
        crops['marks-'+i+'-'+j]=panel.toDataURL();

      }
      // Check the paint after the complete static ground pass. Exclude
      // vehicles and people that can legitimately cross the stripes.
      const blocked=[];
      const sites=[...town.crossings,...town.verticalCrossings];
      const sheet=document.createElement('canvas'),ctx=sheet.getContext('2d');
      sheet.width=6*210;sheet.height=Math.ceil(sites.length/6)*180;
      canvas.width=210;canvas.height=152;
      for(const [index,[x,y]] of sites.entries()){
        const across=index>=town.crossings.length;

        c.setTransform(1.5,0,0,1.5*town.groundPitch,105-3*x,76-3*y*town.groundPitch);
        c.save();
        city.ground(c,0);
        for(const layer of foreground) layer.paint(c,0,new Map(),0,undefined,new Map(),undefined,'none',0);
        c.restore();
        const pixels=c.getImageData(0,0,210,152).data;
        for(let band=-6;band<=6;band++){
          const d=town.stripeOffset(x,y,band);
          for(const offset of [-3,0,3]){
            const u=Math.floor(105+3*(across?d:offset));
            const v=Math.floor(76+3*town.groundPitch*(across?offset:d));
            const i=4*(210*v+u);
            if(pixels[i]<220 || pixels[i+1]<210 || pixels[i+2]<165)
              blocked.push([x,y,band,offset]);
          }
        }
        const left=index%6*210,top=Math.floor(index/6)*180;
        ctx.fillStyle='#192132';ctx.fillRect(left,top,210,180);
        ctx.drawImage(canvas,left,top);
        ctx.fillStyle='white';ctx.font='14px monospace';
        ctx.fillText(x+', '+y,left+8,top+171);
      }
      crops.crossings=sheet.toDataURL();
      const stripeSamples=sites.length*39;
      let easternSamples=0;
      sheet.width=5*210;
      const rows=Math.ceil(town.resortCrossings.length/5);sheet.height=rows*2*180;
      for(const night of [0,1]) for(const [index,site] of town.resortCrossings.entries()){
        const {x,y,verticalRoad}=site;
        c.setTransform(1.5,0,0,1.5*town.groundPitch,105-3*x,76-3*y*town.groundPitch);
        c.save();
        city.ground(c,0);
        for(const layer of foreground) layer.paint(c,0,new Map(),night,undefined,new Map(),undefined,'none',0);
        lightStreets(c,night,'fixtures');
        c.restore();
        // Count separate stripe runs independently of the paint coordinates.
        const pixels=c.getImageData(0,0,210,152).data;
        const expected = site.reach===18 ? 12 : site.reach;
        for(const offset of [-3,0,3]){
          let count=0,last=false;
          const extent=site.reach*3-1;
          for(let d=-extent;d<=extent;d++){
            const alongY=!verticalRoad;
            const u=105+(alongY?offset*3:d);
            const v=76+Math.round(town.groundPitch*(alongY?d:offset*3));
            const i=4*(210*v+u);
            const paint=pixels[i]>215 && pixels[i+1]>202 && pixels[i+2]>158;
            if(paint&&!last)count++;
            last=paint;
          }
          if(count!==expected)blocked.push({x,y,night,offset,count,expected});
          easternSamples+=expected;
        }
        const left=index%5*210,top=(Math.floor(index/5)+rows*night)*180;
        ctx.fillStyle='#192132';ctx.fillRect(left,top,210,180);
        ctx.drawImage(canvas,left,top);
        ctx.fillStyle='white';ctx.font='14px monospace';
        ctx.fillText(x+', '+y+(night?'  lamps':'  day'),left+8,top+171);
      }
      crops.eastern=sheet.toDataURL();
      // Exercise the same ambient and emission pass as the map. At high zoom
      // resolve even the half-unit gaps between the narrowest stripes.
      const ambient=town.cityAmbient('night');
      const nightSites=[
        ...sites.map(([x,y],i)=>({x,y,horizontalBars:i<town.crossings.length,
          centers:Array.from({length:13},(_,k)=>town.stripeOffset(x,y,k-6))})),
        ...town.resortCrossings.map(({x,y,verticalRoad,stripes})=>({x,y,horizontalBars:!verticalRoad,
          centers:stripes.map(([u,v,w,h])=>verticalRoad?u+w/2-x:v+h/2-y)})),
      ];
      sheet.width=6*210;sheet.height=Math.ceil(nightSites.length/6)*180;
      canvas.width=420;canvas.height=304;
      let minContrast=255,nightSamples=0;
      for(const [index,{x,y,horizontalBars,centers}] of nightSites.entries()){
        c.setTransform(3,0,0,3*town.groundPitch,210-6*x,152-6*y*town.groundPitch);
        c.save();
        town.prepareLights(c);
        city.ground(c,0);
        lightStreets(c,ambient.night,'fixtures');
        for(const layer of foreground) layer.paint(c,0,new Map(),ambient.night,undefined,new Map(),undefined,'none',0);
        lightCity(c,'night',ambient,0,null,false);
        c.restore();
        const pixels=c.getImageData(0,0,420,304).data;
        for(const offset of [-3,0,3]){
          const brightness=d=>{
            const u=Math.floor(210+6*(horizontalBars?offset:d));
            const v=Math.floor(152+6*town.groundPitch*(horizontalBars?d:offset));
            const i=4*(420*v+u);
            return Math.round(.213*pixels[i]+.715*pixels[i+1]+.072*pixels[i+2]);
          };
          for(let k=1;k<centers.length;k++){
            const l=centers[k-1],r=centers[k];
            const contrast=Math.min(brightness(l),brightness(r))-brightness((l+r)/2);
            if(contrast<40)blocked.push({x,y,k,offset,contrast});
            minContrast=Math.min(minContrast,contrast);
            nightSamples++;
          }
        }
        const left=index%6*210,top=Math.floor(index/6)*180;
        ctx.fillStyle='#192132';ctx.fillRect(left,top,210,180);
        ctx.drawImage(canvas,left,top,210,152);
        ctx.fillStyle='white';ctx.font='14px monospace';
        ctx.fillText(x+', '+y,left+8,top+171);
      }
      crops.nightCrossings=sheet.toDataURL();
      canvas.width=400;canvas.height=220;
      let combinations=0;
      for(const theme of ['none','christmas','halloween'])for(const night of [0,.5,1])
        for(const quiet of [false,true])for(const sparse of [false,true])for(const t of [0,1.1,8.5]){
          const time=quiet?0:t;
          paint(2148,206,time,theme,night);
          const base=c.getImageData(0,0,canvas.width,canvas.height);
          for(const mode of ['clear','rain','snow','fireflies','leaves','fog','clouds']){
            c.putImageData(base,0,0);
            town.weather(c,mode,time,quiet,sparse);
            const frame=c.getImageData(0,0,canvas.width,canvas.height).data;
            if(frame.some((v,i)=>i%4===3 && v!==255))throw Error('gap '+mode);
            if(frame.some((v,i)=>v!==base.data[i])!==(mode!=='clear'))throw Error('weather '+mode);
            combinations++;
          }
        }
      city.disposeForest();
      return {groundOnly,fixturesOnly,crops,coverage,totals,paintMisses,blocked,nightSamples,minContrast,stripeSamples,easternSamples,covered,samples:samples.size,paths:routes.length,misses:[...misses],combinations};
    },{groundOnly:process.argv.includes('--ground'),fixturesOnly:process.argv.includes('--fixtures')});
    const {crops,...stats}=result;
    for(const [name,image] of Object.entries(crops))
      fs.writeFileSync(out+'/'+name+'.png',Buffer.from(image.split(',')[1],'base64'));
    console.log(JSON.stringify(stats));
    assert.equal(stats.combinations,756);
    assert.deepEqual(stats.misses,[]);
    assert.deepEqual(stats.blocked,[]);
    assert.deepEqual(stats.paintMisses,[]);
  }finally{await browser.close();}
})();
