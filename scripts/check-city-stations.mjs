import { buildSync } from 'esbuild';
import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { writeFile } from 'node:fs/promises';

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
try {
  const page = await browser.newPage();
  const bundle = buildSync({
    stdin: {
      resolveDir: process.cwd(),
      contents: `
    import {departmentArt} from './client/src/world/render/departmentArt';
    import {names} from './client/src/world/layout/departments';
    import {furnishings} from './client/src/world/render/roomDetails';
    const sheet=document.createElement('canvas'), c=sheet.getContext('2d');
    sheet.width=1600; sheet.height=2180;
    c.imageSmoothingEnabled=false;
    const items=Object.keys(names).map((key,i)=>{
      const base=departmentArt(key).base.canvas;
      const frame=document.createElement('canvas');
      frame.width=base.width;frame.height=base.height;
      const ctx=frame.getContext('2d');
      const f={seed:i,variant:'department:'+key,kind:'meeting_table',ax:48,ay:58};
      const render=t=>{
        ctx.clearRect(0,0,96,58);
        ctx.drawImage(base,0,0);
        furnishings(ctx,f,0,0,96,t);
        return frame;
      };
      return {base,key,render};
    });
    window.check=()=>({
      unique:new Set(items.map(item=>item.base.toDataURL())).size,
      still:items.filter(item=>new Set([.1,.54,1.24,2.1,2.77].map(t=>item.render(t).toDataURL())).size<2).map(item=>item.key),
    });
    window.frame=t=>{
      c.fillStyle='#101124';c.fillRect(0,0,1600,2180);
      c.fillStyle='#ffe5ad';c.font='bold 24px sans-serif';c.textAlign='center';
      c.fillText('Q U B I T   C I T Y    /    Interior collection',800,42);
      items.forEach(({render,key},i)=>{
        const x=i%5*320, y=64+Math.floor(i/5)*211;
        c.fillStyle='#262644';c.fillRect(x+6,y,308,201);
        c.drawImage(render(t),x+16,y+2,288,174);
        c.fillStyle='#ffe3a2';c.font='16px sans-serif';
        c.fillText(key.toUpperCase(),x+160,y+190);
      });
      return sheet.toDataURL().split(',')[1];
    };
  `,
    },
    bundle: true,
    write: false,
  });
  await page.addScriptTag({ content: bundle.outputFiles[0].text });
  const result = await page.evaluate(() => window.check());
  console.log(result);
  const frame = async (t) => Buffer.from(await page.evaluate((t) => window.frame(t), t), 'base64');
  if (process.env.CITY_SHEET) await writeFile(process.env.CITY_SHEET, await frame(0.36));
  if (process.env.CITY_VIDEO) {
    const movie = spawn(
      'ffmpeg',
      [
        '-loglevel',
        'error',
        '-y',
        '-f',
        'image2pipe',
        '-vcodec',
        'png',
        '-r',
        '20',
        '-i',
        'pipe:0',
        '-an',
        '-c:v',
        'libx264',
        '-threads',
        '4',
        '-preset',
        'veryfast',
        '-crf',
        '15',
        '-pix_fmt',
        'yuv420p',
        '-movflags',
        '+faststart',
        process.env.CITY_VIDEO,
      ],
      { stdio: ['pipe', 'ignore', 'inherit'] },
    );
    const done = once(movie, 'close');
    for (let i = 0; i < 120; i++) if (!movie.stdin.write(await frame(i / 20 + 0.01))) await once(movie.stdin, 'drain');
    movie.stdin.end();
    assert.equal((await done)[0], 0);
  }
  assert.equal(result.unique, 49);
  assert.deepEqual(result.still, []);
} finally {
  await browser.close();
}
