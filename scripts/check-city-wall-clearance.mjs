// Use painted sprite bounds including trim, rather than only pathfinding tiles.
import { buildSync } from 'esbuild';
import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import path from 'node:path';

const code = buildSync({
  stdin: {resolveDir: path.resolve('client/src/world'), contents: `
    import * as art from '../art';
    import { coreAreas, assembleBuilding } from './layout/building';
    import { layoutProjectRoom } from './layout/room';
    import { venueStyle, exhibits } from './layout/venue';
    import { hasWorkrooms } from '../ui/town/venueLife';
    import { roomTheme } from '../art/theme';
    import { scenicWindowWidth } from './layout/geometry';
    import { buildAreaVis, wallItemOrigin, wallSprites, toWallVis, furnitureSprites, opaqueBounds } from './render/scene';
    import { seasonalFurniture } from './render/seasonal';
    import {southExtension,doorStyle,paintDoor,approaching} from './render/threshold';
    import { TILE } from './constants';

    const errors = new Map();
    let rooms = 0, checks = 0; const styles={};
    function inspect(a, place) {
      const vis = buildAreaVis(art, a, undefined, null, 'none', place);
      const items = [];
      if (a.door) {
        const d=a.door, top=d.y>a.rect.y;
        const h=top?21:30;
        const kind=doorStyle(a,place);
        styles[kind]=(styles[kind]??0)+1;
        const x=d.x*TILE, w=d.w*TILE, y=(d.y+d.h)*TILE-h-1;
        items.push({kind:'passage',x:x-2,y,w:w+4,h});
        const person={x:x+w/2,y:y+h/2,gone:false,inside:false,alpha:1,hiddenUntil:0};
        if(!approaching(a,[person],100)) throw Error('Door missed '+a.id);
        const c=document.createElement('canvas').getContext('2d',{willReadFrequently:true});
        c.translate(-x,-y);
        for (const stage of [0,.5,1]) {
          c.clearRect(x,y,w,h);
          paintDoor(c,a,place,stage);
          const pixels=c.getImageData(w/2-2,h/2,4,4).data;
          if (stage!==.5 && pixels.some(Boolean)===(stage===1)) throw Error('Blocked or empty '+kind+' '+a.id);
        }
      } else if(a.kind!=='corridor')throw Error('Missing door '+a.id);
      const add = (kind,s,x,y)=>{
        const b=opaqueBounds(s.canvas);
        items.push({kind,x:x+b.x,y:y+b.y,w:b.w,h:b.h});
      };
      for(const item of a.wallItems){
        if(item.on !== 'face' && item.kind !== 'window') continue;
        const w=toWallVis(item,a.id);
        const width=scenicWindowWidth(w.variant);
        const h=2*TILE-2, extension=w.on==='south'?southExtension(a):0;
        if(width) items.push({kind:'window',x:w.cx-width/2,y:w.baseY+extension-h-1,w:width,h,south:w.on==='south'});
        else {
          const s=wallSprites(art,w.kind,w.variant,0,w.seed)?.base;
          if(!s) throw Error('Missing fixture '+w.kind);
          const origin=wallItemOrigin(w,s);
          add(w.kind,s,origin.x,origin.y);
        }
      }
      for(const f of vis.furniture){
        const sprites=furnitureSprites(art,f);
        if(!sprites) throw Error('Missing furniture '+f.id);
        const variants = new Set([sprites.base,sprites.front]);
        for(const theme of ['christmas','halloween'])
          variants.add(seasonalFurniture(theme,f.kind,a,f.seed,sprites.base));
        for(const s of variants) if(s) add(f.kind,s,Math.round(f.ax-s.ax),Math.round(f.ay-s.ay));
      }
      rooms++;
      for(const pane of items.filter(i=>i.kind==='window')){
        const shade=a.shade??vis.px;
        if(pane.x<shade.x||pane.x+pane.w>shade.x+shade.w||pane.y<shade.y||pane.y+pane.h>shade.y+(pane.south?shade.h+southExtension(a):2*TILE))
          throw Error('Frame outside lit wall '+a.id);
        for(const b of items){
          if(b===pane) continue;
          checks++;
          const dx=Math.min(pane.x+pane.w,b.x+b.w)-Math.max(pane.x,b.x);
          const dy=Math.min(pane.y+pane.h,b.y+b.h)-Math.max(pane.y,b.y);
          if(dx>0&&dy>0) errors.set([a.kind,a.department,b.kind,dx,dy].join('/'), [place,a.id,pane,b]);
        }
      }
    }
    for(const a of coreAreas()) inspect(a);
    for(const slot of [0,1]) for(let seed=0;seed<24;seed++)
      inspect(layoutProjectRoom({id:'office',seed,slot},roomTheme(seed)));
    for(const place of Object.keys(exhibits)){
      const site={place,label:place,workplace:hasWorkrooms(place)};
      const b=assembleBuilding(4,[],1,site);
      for(const a of b.core) inspect(a,place);
      for(const [slot,tail] of ['home','public-wing','civic-wing','retreat/library','retreat/gallery','retreat/archive','retreat/garden','team','scene/visit','scene/discussion'].entries()){
        const id='venue/'+place+(tail==='home'?'':'/'+tail);
        inspect(layoutProjectRoom({id,slot,seed:42},venueStyle(site,id,roomTheme(42))),place);
      }
    }
    window.result={rooms,checks,styles,errors:[...errors]};
  `}, bundle:true, format:'iife',write:false,
}).outputFiles[0].text;
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try {
  const page=await browser.newPage();
  await page.evaluate(code);
  const {rooms,checks,styles,errors}=await page.evaluate(()=>window.result);
  console.log({rooms,checks,styles,conflicts:errors.length});
  for(const entry of errors.slice(0,12)) console.log(JSON.stringify(entry));
  assert.equal(errors.length,0);
} finally { await browser.close(); }
