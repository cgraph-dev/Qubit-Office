// Exercise the actual street painter without changing any live sessions.
const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
const path = require('node:path');
const { writeFileSync } = require('node:fs');
const { buildSync } = require('esbuild');
const renderer = buildSync({
  stdin: {
    resolveDir: path.resolve(__dirname, '../client/src/ui/town'),
    contents: `
import { characterSprite, appearanceFromSeed } from '../../art';
import { paintActivity } from './activityScene';
import { releaseVisitor } from './activities';
import { lots } from './harbor';
import { groundPitch } from '../../art/town/projection';

window.checkScenes = (save) => {
  const roster = new Map([['a',{id:'a', seed:35}],['b',{id:'b', seed:87}]]);
  const frame = document.createElement('canvas'), c = frame.getContext('2d');
  const sheet = document.createElement('canvas'), g = sheet.getContext('2d');
  sheet.width = 3 * 560;
  sheet.height = 3 * 425;
  g.fillStyle = '#15232c';
  g.fillRect(0,0,sheet.width,sheet.height);
  const errors = [];
  const walker = characterSprite({appearance:appearanceFromSeed(35), pose:'walk',dir:'down',frame:0}).canvas;
  const draw = c.drawImage.bind(c);
  const measured = new Set();
  let checks = 0;
  let panel = 0;
  for (const [site, seats, times, preview, solo] of [
    ['court',6,[1,3,5,6.6,9,11],3],
    ['court',6,[8.99,9,10,11.8,12,13.5,15.5,16.3,17,18,20,23],-1,true],
    ['football',6,[1,4,6.5,9,11],9],
    ['pingpong',0,[1,4],1],
    ['park',4,[3,7,9,11],3],
    ['garden',4,[3,7,9,11],9],
    ['farm',4,[3,7,9,11],3],
    ['beach',0,[1,7,14,20,27],1],
    ['pool',0,[1,3,5],3],
    ['marina',0,[1,4,7,10],10],
  ]) {
    const [x,y,w,h] = lots[site];
    const scale = Math.min(540/w,398/(h*groundPitch));
    // Compare the actual projected sprite axes against a walker. Rotation
    // and lean are valid, but the ground pitch must not compress people.
    c.drawImage = (image,...args) => {
      if (image.width === walker.width && image.height === walker.height && args.length === 2) {
        const m = c.getTransform();
        const width = Math.hypot(m.a,m.b)/scale, height = Math.hypot(m.c,m.d)/scale;
        measured.add(site);
        if (Math.abs(width-1)>.001 || Math.abs(height-1)>.001) errors.push({site,width,height});
      }
      draw(image,...args);
    };
    frame.width = Math.ceil(w*scale);
    frame.height = Math.ceil(h*scale*groundPitch);
    const pair = !solo && site !== 'pool' && site !== 'marina';
    for (let i=0; i<Math.max(1,seats); i++) for (const clock of times) {
      function render(removed) {
        const game = {id:'a',partner:pair?'b':undefined,joined:pair?0.9:undefined,start:0,bench:seats?i:undefined};
        if (removed) releaseVisitor(new Map([[site,game]]),removed);
        const feet = new Map();
        c.setTransform(scale,0,0,scale*groundPitch,-(x-w/2)*scale,-(y-h)*scale*groundPitch);
        c.fillStyle = site==='marina' ? '#1581a4' : '#67a857';
        c.fillRect(x-w/2,y-h,w,h);
        paintActivity(c,site,lots[site],clock,game,roster,feet,()=>{},groundPitch,1,false);
        checks++;
        return feet;
      }
      const feet = render();
      if(feet.size!==(pair?2:1)) errors.push({site,i,clock,issue:'missing player'});
      if (clock===9 && seats && feet.size===2) {
        const a=feet.get('a'),b=feet.get('b');
        if(Math.abs(a.x-b.x)<15 && Math.abs(a.y-b.y)*groundPitch<20)
          errors.push({site,i,clock,issue:'overlapping seats',a,b});
      }
      if(save && i===0 && clock===preview) {
        g.drawImage(frame,(panel%3)*560+(560-frame.width)/2,Math.floor(panel/3)*425+(425-frame.height)/2);
        panel++;
      }
      for(const [id,p] of feet){
        if(!(Math.abs(p.x-x)<w/2 && p.y>y-h && p.y<=y)) errors.push({site,i,clock,issue:'outside lot',id,p});
        if(!pair) continue;
        const remaining = render(id==='a'?'b':'a');
        const q = remaining.get(id);
        if(remaining.size!==1 || q?.x!==p.x || q?.y!==p.y)
          errors.push({site,i,clock,issue:'moved on recall',id,p,q});
      }
    }
  }
  if(measured.size!==9) errors.push({measured:[...measured]});
  return {checks,errors,sheet:save?sheet.toDataURL():null};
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
    const { checks, errors, sheet } = await p.evaluate(
      (save) => window.checkScenes(save),
      !!process.env.CITY_SHEET,
    );
    if (sheet)
      writeFileSync(process.env.CITY_SHEET + '-activities.png', Buffer.from(sheet.split(',')[1], 'base64'));
    console.log(checks, 'activity frames', errors.length, 'errors', errors.slice(0, 5));
    assert.equal(errors.length, 0);
  } finally {
    await b.close();
  }
})();
