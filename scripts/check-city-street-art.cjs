const {buildSync}=require('esbuild');
const {chromium}=require('playwright-core');
const fs=require('node:fs/promises');
const assert=require('node:assert/strict');

async function review(){
  const bundle=buildSync({bundle:true,write:false,globalName:'cityArt',stdin:{
    resolveDir:process.cwd()+'/client/src/ui/town',contents:`
      export {marinaLaunch,marinaSpans,launchTime} from './marinaPlan';
      export {clubCraft} from './marinaTraffic';
      export {waterFeatures} from './gardenWater';
      export {flights} from './ridgeWildlife';
      export {shoreFlock} from './seaLife';
      export {beachPier} from './geography';
      export {flightArt} from './flightArt';
      export {streetProp} from './streetProps';
      export {stallLayer,quayStalls} from './quayMarket';
      export {pond} from './koiCrossing';
      export {publicSquares,orchardCourts} from './publicSquares';
      export {venueStop} from './entertainmentBlock';
      export {shelter,shelters,shelterEffects} from './transit';
      export {dockLights} from './waterfront';
      export {terraceLights} from './resortLayout';
      export {expanded} from './expansion';
      export {parasol,pavilion,resortLights} from './resort';
      export {lines} from './journeys';
      export {roofProfiles} from './materials';
      export {groundPitch} from '../../art/town/projection';
      export {cityScale} from '../../art/town/cityScale';
      export {residences,residentialLayers} from './residential';
    `
  }});
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
  try{
    const page=await browser.newPage();
    await page.addScriptTag({content:bundle.outputFiles[0].text});
    const result=await page.evaluate(()=>{
      const {shelters,parasol,pavilion,streetProp,shelter,roofProfiles,residences}=cityArt;
      const fx=document.createElement('canvas');
      fx.width=160;fx.height=160;
      const ctx=fx.getContext('2d');
      // Sweep a daylight reflection across the right bay, sampling the
      // solid screen and light bank independently of the remaining glass.
      for(const [x,y,header,lower] of [
        [...cityArt.venueStop('cabaret').slice(0,2),true,true],
        [...cityArt.venueStop('studio').slice(0,2),false,false],
        [1756,140,false,false],
      ]){
        if(!shelters.some(([u,v])=>u===x && v===y))throw Error('Missing stop '+x+'/'+y);
        ctx.reset();
        ctx.setTransform(4,0,0,4,64-x*8,148-y*8);
        cityArt.shelterEffects(ctx,x*2,y*2,82.5-x*.034-y*.046);
        const painted=(v,h)=>ctx.getImageData(48,148+v*4,44,h*4).data.some(Boolean);
        if(painted(-29,4)!==header || painted(-23,10)!==lower)
          throw Error('Reflection crossed a fixture or missed glazing at '+x+'/'+y);
      }
      ctx.reset();
      const squares=cityArt.publicSquares(ctx).filter(layer=>layer.glow); // Exclude static benches and flower beds.
      // Accumulate a whole orbit, including both shadow passes. Read pixels
      // once per pass so transparent frames cannot hide earlier intersections.
      const orbit=document.createElement('canvas');
      orbit.width=600;orbit.height=840;
      const oc=orbit.getContext('2d',{willReadFrequently:true});
      const top=650, west=720;
      const pass=(birds,shadow)=>{
        oc.reset();
        oc.translate(-2*west,-2*top);
        for(let i=0;i<600;i++)birds(oc,i/12,shadow);
        const edge=2*(cityArt.beachPier-top);
        if(oc.getImageData(0,0,orbit.width,edge).data.some(Boolean))
          throw Error('Bird or shadow over market or pier');
        if(!oc.getImageData(0,edge,orbit.width,orbit.height-edge).data.some(Boolean))
          throw Error('No offshore flight');
      };
      for(const shadow of [false,true]){
        pass(cityArt.shoreFlock,shadow);
        pass((c,t,s)=>cityArt.flights(c,t,0,s),shadow);
      }
      const stalls=new Set();
      for(const shop of cityArt.quayStalls){
        ctx.reset();
        // The current counter includes its own animated awning and a
        // 36 x 40 projected footprint anchored 36 units above the sill.
        const layer=cityArt.stallLayer({...shop,scale:1,market:'quay'});
        ctx.translate(80,131);
        ctx.scale(1.7,1.7);
        ctx.translate(-layer.x,-layer.y);
        layer.paint(ctx,0,new Map(),1);
        stalls.add(fx.toDataURL());
        for(const [x,y,w,h] of [[0,0,8,160],[152,0,8,160],[0,0,160,8],[0,146,160,14]])
          if(ctx.getImageData(x,y,w,h).data.some(v=>v)) throw Error('Overflow '+shop.goods);
      }
      if(stalls.size!==12)throw Error('Missing or repeated market front');
      const birds=document.createElement('canvas');
      birds.width=640;birds.height=480;
      const brush=birds.getContext('2d');
      for(const [row,species] of ['eagle','gull','swallow'].entries()){
        const poses=new Set();
        for(let i=0;i<4;i++){
          ctx.reset();
          ctx.fillStyle='#9dcfe6';ctx.fillRect(0,0,160,160);
          ctx.translate(80,80);ctx.scale(3.2,3.2);
          const phase=i*Math.PI/2;
          cityArt.flightArt(ctx,species,Math.sin(phase),Math.sin(phase-.45),.15,0);
          poses.add(fx.toDataURL());
          brush.drawImage(fx,160*i,160*row);
        }
        if(poses.size!==4)throw Error('Missing wing pose for '+species);
      }
      const water=cityArt.waterFeatures();
      const layers=[...water,...squares,...cityArt.resortLights(),...cityArt.dockLights(),
        ...shelters.map(([x,y])=>({x:x*2,y:y*2,paint(c,t,_,night){
          cityArt.shelterEffects(c,x*2,y*2,t,night);
        }}))];
      const moving=water.find(layer=>layer.x===undefined);
      if(!moving)throw Error('Missing marina launch');
      for(const {left,right} of cityArt.marinaSpans)for(const y of [266,282]){
        const t=cityArt.launchTime((left+right)/2,y);
        ctx.reset();
        ctx.translate(80-left-right,80-2*cityArt.marinaLaunch(t).y);
        moving.paint(ctx,t,new Map(),1);
        moving.glow(ctx,t,1);
        if(ctx.getImageData(80+left-right,0,2*(right-left),160).data.some(Boolean))
          throw Error('Launch or light through bridge '+left);
      }
      for(const x of [2396,2428]){
        const t=cityArt.launchTime(x,390);
        ctx.reset();
        ctx.translate(80-2*x,80-2*cityArt.marinaLaunch(t).y);
        moving.paint(ctx,t,new Map(),0);
        if(!ctx.getImageData(68,68,24,24).data.some(Boolean))
          throw Error('Missing launch in open channel '+x);
      }
      // The clock, florist, unpowered rental kayaks and steam have no external light fixture.
      const unlit=new Set(['1102,180','472,778','182,858','298,858']);
      for(const boat of cityArt.clubCraft)if(boat.club===2620)unlit.add(2*boat.x+','+2*boat.y);
      // Fixed rails, gate posts and bollards animate only after dusk.
      const {pond,orchardCourts}=cityArt;
      const fixtures=new Set(['516,188','700,188']);
      for(const d of [-1,1]){
        fixtures.add(2*pond.x+','+2*(pond.y+d*pond.rail));
        for(const {gate} of orchardCourts)for(const y of [522,581])
          fixtures.add(2*(gate+d*8)+','+2*y);
      }
      const [cx,base,w,h]=cityArt.expanded.beach;
      const steady=new Set(cityArt.terraceLights.map(([u,v])=>[2*(cx-w/2+u),2*(base-h+v)].join()));
      fx.width=384; // Include lamps at both ends of the koi bridge.
      for(const layer of layers){
        const frame=(time,night,spill=true)=>{
          ctx.reset();
          ctx.translate(fx.width/2-(layer===moving?2*cityArt.marinaLaunch(0).x:layer.x),110-layer.y);
          layer.paint(ctx,time,new Map(),night);
          if(night && spill)layer.glow?.(ctx,time,night);
          return fx.toDataURL();
        };
        const key=layer.x+','+layer.y;
        const lit=frame(0,1);
        if(squares.includes(layer)||water.includes(layer)){
          if((lit===frame(0,1,false))!==unlit.has(key))throw Error('Missing post-tint glow at '+key);
          const day=frame(0,0);
          // The moon pool layer contributes only its night lamp.
          if(!fixtures.has(key) && key!=='5116,1008' && ![.5,1,1.5,2,3,4,5,6,7,8].some(t=>frame(t,0)!==day))throw Error('Static daylight square at '+key);
        }
        if(!['182,858','298,858'].includes(key) && lit===frame(0,0))throw Error('Missing night lighting at '+key);
        if(!steady.has(key) && ![.5,1,1.5,2].some(t=>frame(t,1)!==lit))throw Error('Static animation at '+key);
        if(lit!==frame(0,1))throw Error('Drift with paused clock at '+key);
      }
      // Isolate only the opening amount at one clock time. Check that the
      // entrance remains under the centre of each actual house sprite.
      const homes=document.createElement('canvas');
      homes.width=240;homes.height=240;
      const houseCanvas=homes.getContext('2d',{willReadFrequently:true});
      const gallery=document.createElement('canvas');
      gallery.width=720;gallery.height=residences.length*240;
      const galleryContext=gallery.getContext('2d');
      for(const [i,home] of cityArt.residentialLayers().entries()) {
        const {x,y,height}=residences[i];
        const anchor=207-4*height*.04;
        const top=anchor-cityArt.cityScale.doorHeight*2;
        const poses=[0,.5,1,0].map((amount,j)=>{
          houseCanvas.resetTransform();
          houseCanvas.clearRect(0,0,240,240);
          houseCanvas.setTransform(2,0,0,2*cityArt.groundPitch,120-x*4,207-y*4*cityArt.groundPitch);
          home.paint(houseCanvas,3,new Map([['home/'+x+'/'+y,amount]]),.5);
          if(j<3)galleryContext.drawImage(homes,j*240,i*240);
          return new Uint32Array(houseCanvas.getImageData(0,0,240,240).data.buffer);
        });
        let changes=0;
        for(let k=0;k<poses[0].length;k++){
          if(poses[3][k]!==poses[0][k])throw Error('Door did not close at '+x+','+y);
          if(poses[0][k]===poses[2][k])continue;
          if(Math.abs(k%240-120)>cityArt.cityScale.homeOpening+1 || Math.floor(k/240)<Math.floor(top) || Math.floor(k/240)>Math.floor(anchor))
            throw Error('Door outside entry at '+x+','+y+' pixel '+k%240+','+Math.floor(k/240));
          changes++;
        }
        if(changes<100 || !poses[1].some((v,k)=>v!==poses[0][k]) || !poses[1].some((v,k)=>v!==poses[2][k]))
          throw Error('Static house door at '+x+','+y);
      }
      const sites=shelters.map(([x,y,name])=>name+' '+x);
      const shades=Array.from({length:28},(_,i)=>'resort '+i);
      const props=['tree','pine',...['parasol','flowers','rock','lamp','bush'].flatMap(name=>[0,1,2,3].map(i=>name+' '+i))];
      const labels=[...props,...sites,...shades,...Array.from({length:6},(_,i)=>'pavilion '+i)];
      const sheet=document.createElement('canvas');
      sheet.width=1400;sheet.height=Math.ceil(labels.length/7)*192;
      const g=sheet.getContext('2d');
      const outlines=new Set();
      const art=new Set(), shapes=new Set(), roofs=new Set();
      for(const [i,name] of labels.entries()){
        const tile=document.createElement('canvas');
        tile.width=200;tile.height=164;
        const c=tile.getContext('2d');
        c.translate(100,145);c.scale(3,3);
        if(i<props.length){
          const [kind,index='0']=name.split(' ');const p=streetProp(kind,500,310,+index);
          c.drawImage(p.canvas,-p.ax,-p.ay,p.width,p.height);
        }else if(i<props.length+sites.length){
          const [x,y,site]=shelters[i-props.length];
          shelter(c,0,0,0,site,x,y);
         }else if(name.startsWith('pavilion')){
          c.setTransform(1.6,0,0,1.6,100,5);pavilion(c,0,+name.split(' ')[1]);
        }else parasol(c,0,-12,i-props.length-sites.length);
        const pixels=c.getImageData(0,0,200,164).data;
        if(!pixels.some(n=>n))throw Error('Missing artwork '+name);
        if(/^(rock|bush) /.test(name)){
          const mask=Array.from(pixels.filter((_,k)=>k%4===3),a=>a>127?1:0).join('');
          const mirror=mask.match(/.{200}/g).map(row=>[...row].reverse().join('')).join('');
          if(outlines.has(mask)||outlines.has(mirror))throw Error('Repeated landscape outline '+name);
          outlines.add(mask);
        }
        if(i>=props.length && i<props.length+sites.length+shades.length){
          const mask=Array.from(pixels.filter((_,k)=>k%4===3),a=>a>127?1:0).join('');
          const set=name.startsWith('resort ')?shapes:roofs;
          if(set.has(mask))throw Error('Repeated silhouette '+name);
          set.add(mask);
        }
        const key=tile.toDataURL();
        if(art.has(key))throw Error('Duplicate artwork '+name);
        art.add(key);
        const x=i%7*200,y=Math.floor(i/7)*192;
        g.fillStyle=(i+Math.floor(i/7))%2?'#203347':'#24394e';g.fillRect(x,y,200,192);
        g.drawImage(tile,x,y);
        g.font='16px sans-serif';g.textAlign='center';g.fillStyle='#ffedbd';g.fillText(name,x+100,y+178);
      }
      return {stalls:stalls.size,homeSheet:gallery.toDataURL(),birdSheet:birds.toDataURL(),water:water.length,squares:squares.length,effects:layers.length,unique:art.size,canopies:roofs.size,shadeShapes:shapes.size,stops:sites.length,profiles:new Set(roofProfiles.map(p=>p.join())).size,houses:residences.length,image:sheet.toDataURL()};
    });
    const {image,birdSheet,homeSheet,...counts}=result;
    if(process.argv[4])await fs.writeFile(process.argv[4],Buffer.from(homeSheet.split(',')[1],'base64'));
    if(process.argv[3])await fs.writeFile(process.argv[3],Buffer.from(birdSheet.split(',')[1],'base64'));
    assert.equal(counts.water,40);
    assert.equal(counts.squares,36);
    assert.equal(counts.effects,counts.stops+6+28+5+4+counts.squares+counts.water);
    assert.equal(counts.canopies,counts.stops);
    assert.equal(counts.shadeShapes,28);
    assert.equal(counts.unique,counts.stops+22+28+6);
    // Roof templates are shared. Door motion is checked on each residence above.
    assert.equal(counts.profiles,15);
    assert.equal(counts.houses,66);
    if(process.argv[2])await fs.writeFile(process.argv[2],Buffer.from(image.split(',')[1],'base64'));
    console.log(counts);
  }finally{await browser.close()}
}
review().catch(error=>{console.error(error);process.exitCode=1});
