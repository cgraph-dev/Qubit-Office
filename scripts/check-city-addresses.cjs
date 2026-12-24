// Reuse the production street layers, visitor selection and walk grid. No server,
// test door overrides or synthetic open values. Save an entry/stay/exit strip.
const {chromium}=require('playwright-core');
const {buildSync}=require('esbuild');
const {writeFileSync,mkdirSync}=require('node:fs');
const out=process.env.CITY_FRAMES||'/tmp/street-surfaces';
const code=buildSync({bundle:true,write:false,globalName:'town',stdin:{
  resolveDir:process.cwd()+'/client/src/ui/town',contents:`
    export * from './addressVisits';
    export {harbor,directions,lots} from './harbor';
    export {advanceWalker} from './yielding';
    export {dispatchResidents} from './residentTrips';
    export {groundPitch} from '../../art/town/projection';
    export {cityScale} from '../../art/town/cityScale';
    export {appearanceFromSeed,characterSprite} from '../../art';
  `}}).outputFiles[0].text;
(async()=>{
  mkdirSync(out,{recursive:true});
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
  try {
    const page=await browser.newPage();
    await page.addScriptTag({content:code});
    const result=await page.evaluate(()=>{
      const {harbor,lots,localAddresses,addressLots,addressDoor,addressPose,groundPitch}=town;
      const city=harbor(),stops={...lots,...addressLots};
      const sheet=document.createElement('canvas'),s=sheet.getContext('2d');
      const frame=document.createElement('canvas'),c=frame.getContext('2d',{willReadFrequently:true});
      const w=frame.width=168,h=frame.height=152;
      sheet.width=3*w*5;sheet.height=5*h;
      const visits=new Set();
      function capture(id,p){
        const index=localAddresses.findIndex(a=>a.id===id);
        const row=Math.floor(index/5),col=index%5;
        const {x,y}=localAddresses[index];
        if(p.x!==x||p.y!==y)throw Error('Missed gate '+id);
        function render(now,slot){
          const doors=new Map();
          town.addressDoor(doors,id,p,now);
          const step=addressPose(id,p,now);
          c.setTransform(2,0,0,2*groundPitch,w/2-x*2,h-32-y*2*groundPitch);
          c.save();
          city.ground(c,4);
          c.restore();
          for(const layer of city.layers) layer.paint(c,4,doors,0,-1,new Map());
          // Compare only the threshold, before the walker is drawn. All other
          // animations stay on frame four so they cannot fake a door change.
          const door=c.getImageData(w/2-14,h-78,28,40).data;
          if(!step.inside){
            const sprite=town.characterSprite({appearance:town.appearanceFromSeed(p.seed),
              dir:step.leaving?'down':'up',pose:'walk',frame:step.frame});
            c.save();c.translate(x,y);
            c.scale(town.cityScale.person,town.cityScale.person/groundPitch);
            c.translate(step.dx,-step.rise);
            c.globalAlpha=step.alpha;
            c.drawImage(sprite.canvas,-sprite.ax,-sprite.ay);c.restore();
          }
          s.drawImage(frame,(3*col+slot)*w,row*h);
          return door;
        }
        const enter=render(p.entered+.12,0),inside=render(p.entered+2,1),leave=render(p.pause-.12,2);
        for(const open of [enter,leave]){
          if(open.reduce((n,v,i)=>n+(v!==inside[i]),0)<100)throw Error('Static opening '+id);
        }
        visits.add(id);
      }
      const people=Object.entries(lots).map(([target,[x,y]],seed)=>({
        target,recent:[target],person:{x,y,seed,visits:0,pause:0,entered:0,inside:'',outside:'',route:[]},
      }));
      for(let clock=8;clock<=3600&&visits.size<localAddresses.length;clock+=.25){
        town.dispatchResidents(people,stops,town.directions,clock,new Set());
        for(const {person:p,target} of people){
          if(!p.route.length)continue;
          town.advanceWalker(p,.25);
          if(p.route.length)continue;
          if(!addressLots[target]){p.visits++;p.pause=clock+9;continue;}
          town.beginAddressVisit(p,clock);
          if(!visits.has(target))capture(target,p);
        }
      }
      if(visits.size!==25)throw Error('Only reached '+visits.size);
      return {count:visits.size,sheet:sheet.toDataURL()};
    });
    writeFileSync(out+'/addresses.png',Buffer.from(result.sheet.split(',')[1],'base64'));
    console.log(result.count,'addresses with distinct entry, stay and exit checks');
  } finally {await browser.close();}
})();
