// node scripts/capture-city-interiors.cjs path/to/names.json output-directory
// Use the English names.json emitted by check-city-rooms.cjs.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { chromium } = require('playwright-core');
const names = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const out = process.argv[3];
const code = require('esbuild').buildSync({
  stdin: {
    resolveDir: path.resolve(__dirname, '../client/src/world'),
    contents: `
import * as art from '../art';
import {Sim} from './sim/sim';
import {venueSnapshot} from '../ui/town/venueSnapshot';
import {hasWorkrooms} from '../ui/town/venueLife';
import {exhibits} from './layout/venue';
import {houseStyle} from './render/districtArt';
import {Camera} from './camera';
import {FACADE_EXTENSION} from './render/threshold';
import {Renderer} from './render/renderer';
import {DEFAULT_WORLD_OPTIONS} from './api';
import {COL_W,BUILDING_H,TILE} from './constants';
window.rooms=[];
window.ids=Object.keys(exhibits);
window.capture=(place)=>{
 const now=Date.UTC(2026,5,1,13);
 const site={place,label:place,workplace:hasWorkrooms(place)};
 const opts={...DEFAULT_WORLD_OPTIONS,dayNight:false,showNames:false};
 const sim=new Sim(art,()=>opts,null,{visit:true,venue:true,site,cars:false});
 sim.applySnapshot(venueSnapshot({meta:{startedAt:now},agents:[],accounts:[],rooms:[],serverTime:now},place,place,[],new Map()),now);
 if(sim.building.corridor.promenade!==place) throw Error('Missing path '+place);
 const cam=new Camera(), canvas=document.createElement('canvas');
 canvas.width=sim.building.cols*COL_W*TILE+32;
 canvas.height=BUILDING_H*TILE+32+FACADE_EXTENSION;
 cam.setView(canvas.width,canvas.height,1);
 cam.x=canvas.width/2-16;cam.y=canvas.height/2-16;cam.zoom=1;
 const renderer=new Renderer(canvas,art,sim,cam);
 return ['none','christmas','halloween'].map(theme=>{
 opts.theme=theme;
 renderer.sync(theme);
 if(theme==='none')for(const {layout,furniture} of renderer.areas.values()){
   const style=houseStyle(layout,place);
   if(furniture.some(f=>f.house!==style))throw Error('Mismatched finish '+layout.id);
   window.rooms.push({place,id:layout.id,style,kind:layout.kind,items:furniture.length});
 }
 renderer.frame(now,0.016,opts,{agent:null,room:null,hover:null});
 return canvas.toDataURL().split(',')[1];
 });
};
`,
  },
  bundle: true,
  format: 'iife',
  write: false,
}).outputFiles[0].text;
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  try {
    const page = await browser.newPage();
    await page.evaluate(code);
    const ids = await page.evaluate(() => window.ids);
    assert.equal(ids.length, 49);
    assert.deepEqual(
      ids.slice().sort(),
      Object.keys(names)
        .filter((k) => k !== 'tower')
        .sort(),
    );
    fs.mkdirSync(out, { recursive: true });
    const seen = new Set();
    for (const id of ids) {
      const shots = await page.evaluate((id) => window.capture(id), id);
      assert.equal(new Set(shots).size, 3, id + ' missing seasonal variation');
      shots.forEach((s, i) => {
        const hash = require('node:crypto').createHash('sha256').update(s).digest('hex');
        assert(!seen.has(hash), 'Repeated capture ' + id);
        seen.add(hash);
        fs.writeFileSync(
          path.join(out, id + ['', '-christmas', '-halloween'][i] + '.png'),
          Buffer.from(s, 'base64'),
        );
      });
    }
    const rooms = await page.evaluate(() => window.rooms);
    assert.equal(new Set(rooms.map(r=>r.place)).size,49);
    assert.equal(new Set(rooms.map(r=>r.style)).size,8);
    fs.writeFileSync(path.join(out,'rooms.json'),JSON.stringify(rooms,null,2));
    fs.writeFileSync(path.join(out, 'names.json'), JSON.stringify(names));
    fs.writeFileSync(
      path.join(out, 'index.html'),
      `<!doctype html><meta charset="utf-8"><title>Qubit City · Interiors</title>
<style>body{background:#111528;color:#ffdd88;font:16px system-ui} img{display:block;margin-bottom:8px}h2{position:sticky;top:0;background:#111528;padding:8px}</style>
<h1>Qubit City · 49 interiors at native scale</h1>
` +
        ids
          .map(
            (id) =>
              `<h2>${names[id]} · Standard / Christmas / Halloween</h2>` +
              ['', '-christmas', '-halloween']
                .map((s) => `<img loading="lazy" src="${id + s}.png" alt="${id + s}">`)
                .join(''),
          )
          .join(''),
    );
    console.log(seen.size, 'distinct frames');
  } finally {
    await browser.close();
  }
})();
