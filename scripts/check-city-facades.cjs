// Exercise the actual canvas renderers with fixed time and isolated demo occupants.
// Set CITY_SHEET to a path prefix for day/night contact sheets for human review.
const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
const path = require('node:path');
const { writeFileSync } = require('node:fs');
const { buildSync } = require('esbuild');
const renderer = buildSync({
  stdin: {
    resolveDir: path.resolve(__dirname, '../client/src/ui/town'),
    contents: `
import {greenhouseGates,conservatory,houseLights} from './conservatory';
import {streetRoom,streetPlans} from './streetRooms';
import {FURNITURE} from '../../art/api';
import {frontage} from './frontage';
import {lots} from './harbor';
import {isEast,eastArt} from './eastArt';
import {facadeHeight,groundPitch} from '../../art/town/projection';

import {beginWindows,cutPane,paintWindows,registerFacadeOccluder} from './windows';
import {prepareLights,illuminate} from '../../art/town/facadeLights';

window.checkEmission=()=>{
  let checks=0;
  for(const id of ['tower','homes','bank']){
    const sprite=document.createElement('canvas'), screen=document.createElement('canvas');
    sprite.width=screen.width=240;
    sprite.height=screen.height=60;
    const g=sprite.getContext('2d'), ctx=screen.getContext('2d',{willReadFrequently:true});
    beginWindows(sprite,id);
    g.fillStyle='#19273b';
    g.fillRect(0,0,240,60);
    const bays=[[4,16],[28,48],[84,100],[194,40]];
    for(const [x,w] of bays) cutPane(g,x,10,w,40,true);
    g.fillRect(37,8,7,44);
    registerFacadeOccluder(g,194,10,40,40);
    const mask=g.getImageData(0,0,240,60).data;
    for(const t of [11,23]){
      ctx.reset();
      prepareLights(ctx);
      paintWindows(ctx,sprite,0,0,240,60,t,1);
      ctx.drawImage(sprite,0,0);
      const before=ctx.getImageData(0,0,240,60).data;
      illuminate(ctx,t,1);
      const after=ctx.getImageData(0,0,240,60).data;
      for(const [x,w] of bays){
        let lit=0;
        for(let y=0;y<60;y++) for(let col=x;col<x+w;col++){
          const i=4*(y*240+col);
          if(before[i]===after[i] && before[i+1]===after[i+1] && before[i+2]===after[i+2]) continue;
          if(mask[i+3]===255 || x===194) throw Error(id+' light leaked at '+col+','+y);
          lit++;
        }
        if(x!==194 && !lit) throw Error(id+' missing emission at '+x);
        checks++;
      }
    }
  }
  return checks;
};

const doors=Object.fromEntries(Object.entries(lots).map(([id,d])=>[id,d.map(x=>x/2)]));
const outdoors=new Set('square garden park beach forest farm zoo cemetery court football pingpong marina pool cave dungeon'.split(' '));
const sites=Object.keys(lots).filter(k=>!outdoors.has(k));
const frame=document.createElement('canvas'), c=frame.getContext('2d',{willReadFrequently:true});
frame.width=400;frame.height=300;
const sheet=document.createElement('canvas'), g=sheet.getContext('2d');
sheet.width=frame.width*5;sheet.height=Math.ceil(sites.length/5)*frame.height;

window.houses=()=>{
  const frame=document.createElement("canvas"), c=frame.getContext("2d",{willReadFrequently:true});
  frame.width=frame.height=288;
  const canvas=document.createElement('canvas'),pen=canvas.getContext('2d');
  canvas.width=4*288;
  canvas.height=3*288;
  const seen=new Set();
  for(const [i,h] of greenhouseGates.entries()){
    for(const [j,[t,n,open]] of [[0,0,0],[0,0,1],[4,1,0],[4,0,0]].entries()){
      c.reset();
      c.scale(5,5);
      c.translate(29,51);
      conservatory(c,{...h,x:0,y:0});
      houseLights(c,h,t,n,open);
      if(c.getImageData(23*5,54*5,60,15).data.some(v=>v)) throw Error('Blocked path '+h.room);
      seen.add(frame.toDataURL());
      if(j<3)pen.drawImage(frame,i*288,j*288);
    }
  }
  if(seen.size!==16)throw Error('Missing conservatory state');
  return canvas.toDataURL();
};
window.rooms=()=>{
  const plans=Object.keys(streetPlans);
  const gallery=document.createElement('canvas'),ctx=gallery.getContext('2d');
  gallery.width=6*280;gallery.height=Math.ceil(plans.length/6)*132;
  ctx.imageSmoothingEnabled=false;
  ctx.fillStyle='#182033';ctx.fillRect(0,0,gallery.width,gallery.height);
  ctx.fillStyle='#fff3c8';ctx.font='bold 14px monospace';
  const rooms=new Set();
  for(const [i,id] of plans.entries()){
    const [,,left,centre,right]=streetPlans[id];
    if([left,right].some(k=>FURNITURE[k].footprint.w>1)||FURNITURE[centre].footprint.w>3)
      throw Error('Aisle encroachment '+id);
    const x=i%6*280+8,y=Math.floor(i/6)*132+6;
    const door=streetRoom(id,'door'),pane=streetRoom(id,'window');
    if(door!==streetRoom(id,'door')||pane!==streetRoom(id,'window'))throw Error('Cache '+id);
    const views=new Set();
    for(let n=0;n<5;n++){
      const view=streetRoom(id,'window',n);
      if(view!==streetRoom(id,'window',n))throw Error('Uncached window '+id);
      views.add(view.toDataURL());
    }
    if(views.size!==5)throw Error('Repeated layout '+id+' '+views.size);
    ctx.drawImage(door,x,y,96,96);
    ctx.drawImage(pane,x+100,y,160,96);
    ctx.fillText(id,x,y+115);
    rooms.add(pane.toDataURL());
  }
  if(rooms.size!==plans.length)throw Error('Duplicate display rooms');
  return {count:rooms.size,sheet:gallery.toDataURL()};
};
window.inspectFacades=(night,save)=>{
  const failures=[];
  for(const [i,id] of sites.entries()){
    const [x,y,w,raw]=doors[id],east=isEast(id),h=east?raw:facadeHeight(id,doors);
    const layer=east?null:frontage(id,x,y,w,h);
    const scale=Math.min(184/w,124/(h+(layer?.occluder ? Math.max(0,layer.occluder.height/2-h) : 0)));
    function paint(seed,elapsed=2.5,time=4,atWork=false,open=0) {
      const visitor=seed?{agent:{id:'demo',seed},elapsed,atWork}:undefined;
      c.save();
      c.fillStyle=night?'#263346':'#8fa68c';c.fillRect(0,0,400,300);
      c.translate(200,265);c.scale(scale,scale*groundPitch);c.translate(-x*2,-y*2);
      if(east) {
        c.scale(2,2);
        eastArt(c,id,x,y,w,h,time,open,night,visitor);
      } else layer.paint(c,time,new Map([[id,open]]),night,-1,visitor?new Map([[id,visitor]]):undefined);
      c.restore();
      return new Uint32Array(c.getImageData(0,0,400,300).data.buffer);
    }
    const empty=paint(0), occupied=paint(42);
    if(save) {
      const u=i%5*400,v=Math.floor(i/5)*300;
      g.drawImage(frame,u,v);g.fillStyle=night?'#ffdeaa':'#162436';
      g.font='bold 14px monospace';g.fillText(id,u+172,v+287);
    }
    const opening=paint(0,0,4,false,.5),entered=paint(0,0,4,false,1);
    if(!opening.some((pixel,k)=>pixel!==empty[k]) || !entered.some((pixel,k)=>pixel!==opening[k]))
      failures.push({id,door:'static'});
    // Prison occupants remain at the bars for the entire visit. Recall them on work.
    const other=paint(79),closed=paint(42,6,4,id==="prison"),recalled=paint(0);
    if(id==='studio'||id==='tech'){
      // Restrict the comparison to the roof. Windows, neon and street props
      // also animate and must not mask a stalled beacon or skylight.
      const later=paint(0,0,id==='studio'?4.5:3);
      const top=Math.max(0,Math.floor(265-2*h*scale));
      const edge=Math.floor(265-1.62*h*scale);
      let changed=0;
      for(let n=top*400;n<edge*400;n++) if(empty[n]!==later[n]) changed++;
      if(!changed) failures.push({id,roof:'static'});
    }
    let motion=0, identity=0, stale=0;
    for(let n=0;n<empty.length;n++) {
      if(empty[n]!==occupied[n]) motion++;
      if(other[n]!==occupied[n]) identity++;
      if(empty[n]!==closed[n] || empty[n]!==recalled[n]) stale++;
    }
    if(!motion || !identity || stale) failures.push({id,motion,identity,stale});
  }
  return {count:sites.length,failures,sheet:save?sheet.toDataURL():null};
}
`,
  },
  write: false,
  bundle: true,
  platform: 'browser',
  format: 'iife',
}).outputFiles[0].text;
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  try {
    const p = await b.newPage();
    await p.evaluate(renderer);
    console.log('Night aperture checks',await p.evaluate(()=>window.checkEmission()));
    const houses=await p.evaluate(()=>window.houses());
    if(process.env.CITY_SHEET)writeFileSync(process.env.CITY_SHEET+'-glass.png',Buffer.from(houses.split(',')[1],'base64'));
    const rooms=await p.evaluate(()=>window.rooms());
    console.log(rooms.count,'distinct HQ displays');
    if(process.env.CITY_SHEET)writeFileSync(process.env.CITY_SHEET+'-rooms.png',Buffer.from(rooms.sheet.split(',')[1],'base64'));
    for (const light of ['day', 'dusk', 'night']) {
      const { count, failures, sheet } = await p.evaluate(
        ([night, save]) => window.inspectFacades(night, save),
        [light === 'dusk' ? .5 : Number(light === 'night'), !!process.env.CITY_SHEET],
      );
      if (sheet)
        writeFileSync(
          process.env.CITY_SHEET + '-' + light + '.png',
          Buffer.from(sheet.split(',')[1], 'base64'),
        );
      console.log(light, count, failures);
      assert.deepEqual(failures, []);
    }
  } finally {
    await b.close();
  }
})();
