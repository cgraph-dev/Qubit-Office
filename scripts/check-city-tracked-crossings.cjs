// Render the same step with and without the walker. Compare the opaque
// character pixels, including steps hidden behind full-height facades.
const {chromium}=require('playwright-core');
const {buildSync}=require('esbuild');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const out=process.env.CITY_FRAMES||'/tmp/tracked-crossings';
const code=buildSync({bundle:true,write:false,globalName:'town',stdin:{
  resolveDir:process.cwd()+'/client/src/ui/town',contents:`
    export {walkerTrace} from './trackedWalker';
    export {harbor} from './harbor';
    export {groundPitch} from '../../art/town/projection';
    export {cityScale} from '../../art/town/cityScale';
    export {characterSprite,appearanceFromSeed} from '../../art';
    export {crossingDepth,crossingOffset,zebras} from './yielding';
  `}}).outputFiles[0].text;
(async()=>{
  fs.mkdirSync(out,{recursive:true});
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
  try{
    const page=await browser.newPage();
    await page.evaluate(()=>{let seed=123;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)});
    await page.addScriptTag({content:code});
    const result=await page.evaluate(()=>{
      const city=town.harbor(), pitch=town.groundPitch, size=town.cityScale.person;
      const trace=town.walkerTrace(), appearance=town.appearanceFromSeed(88);
      const canvas=document.createElement('canvas'),c=canvas.getContext('2d',{willReadFrequently:true});
      const sheet=document.createElement('canvas'),ctx=sheet.getContext('2d');
      const obscured=[[128,491],[656,308],[684,16],[684,138],[1216,165],[1184,605],[2032,368],[3464,368]];
      const sites=town.zebras.filter(z=>z.verticalRoad || obscured.some(([x,y])=>x===z.x && y===z.y));
      canvas.width=160;canvas.height=144;
      sheet.width=canvas.width*5;sheet.height=canvas.height*sites.length;
      const stats=[];
      for(const [row,{x:cx,y:cy,verticalRoad:across,reach}] of sites.entries()){
        const range=reach+8;
        let worst=1, hidden=0, frames=0;
        for(const direction of [1,-1])for(let i=0;i<=16;i++){
          const d=direction*range*(i/8-1);
          const px=2*(cx+(across?d:0)), py=2*(cy+(across?0:d));
          const p={x:px,y:py,route:[px+(across?8*direction:0),py+(across?0:8*direction)]};
          const x=px+town.crossingOffset(p),y=town.crossingDepth(p);
          const dir=across?(direction>0?'right':'left'):(direction>0?'down':'up');
          const sprite=town.characterSprite({appearance,dir,pose:'walk',frame:i});
          const time=4+i/8, night=direction<0?1:0;
          function draw(actor,highlight){
            c.reset();
            c.setTransform(2,0,0,2*pitch,80-2*x,104-2*y*pitch);
            city.ground(c,time);
            trace.reset();
            let placed=false;
            for(const layer of city.layers){
              if(actor && !placed && layer.y>y){
                placed=true;
                c.save();c.translate(x,y);c.scale(size,size/pitch);c.imageSmoothingEnabled=false;
                c.drawImage(sprite.canvas,-sprite.ax,-sprite.ay);c.restore();
                trace.follow(sprite,x,y,1);
              }
              if(layer.occluder)trace.behind(layer.occluder);
              layer.paint(c,time,new Map(),night,undefined,new Map(),undefined,'none',0);
            }
            if(highlight)trace.paint(c);
            return c.getImageData(0,0,160,144).data;
          }
          const base=draw(false,false), normal=draw(true,false), tracked=draw(true,true);
          const art=sprite.canvas, pixels=art.getContext('2d').getImageData(0,0,art.width,art.height).data;
          let total=0, visible=0, original=0;
          for(let j=0;j<art.height;j++)for(let k=0;k<art.width;k++){
            if(pixels[(j*art.width+k)*4+3]<230)continue;
            const u=80+Math.floor((k-sprite.ax+.5)*2*size);
            const v=104+Math.floor((j-sprite.ay+.5)*2*size);
            const p=(v*160+u)*4;
            const delta=data=>Math.abs(data[p]-base[p])+Math.abs(data[p+1]-base[p+1])+Math.abs(data[p+2]-base[p+2]);
            total++;if(delta(normal)>9)original++;if(delta(tracked)>9)visible++;
          }
          if(!total)throw Error('Missing character');
          if(original<total/2)hidden++;
          worst=Math.min(worst,visible/total);frames++;
          if(direction===1 && i%4===0)ctx.drawImage(canvas,i/4*160,row*144);
        }
        stats.push({cx,cy,frames,hidden,worst});
      }
      return {stats,image:sheet.toDataURL()};
    });
    fs.writeFileSync(out+'/walk.png',Buffer.from(result.image.split(',')[1],'base64'));
    console.log(JSON.stringify(result.stats));
    for(const site of result.stats){
      assert.equal(site.frames,34);
      assert.ok(site.worst>.9,JSON.stringify(site));
    }
    assert.ok(result.stats.some(site=>site.hidden>0));
  }finally{await browser.close()}
})();
