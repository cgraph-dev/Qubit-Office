// Render each effect on an otherwise empty canvas so nearby movement can't mask a failure.
const assert = require('node:assert/strict');
const { chromium } = require('playwright-core');
const { buildSync } = require('esbuild');

async function main() {
  const bundle = buildSync({
    stdin: {
      contents: `export { paintVehicle } from './client/src/ui/town/vehicles';
        export { jet } from './client/src/art/town/flight';`,
      resolveDir: process.cwd(),
    },
    bundle: true, write: false, globalName: 'art',
  });
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  try {
    const page = await browser.newPage({ viewport: { width: 768, height: 224 } });
    await page.addScriptTag({ content: bundle.outputFiles[0].text });
    const results = await page.evaluate(() => {
      document.body.style.cssText = 'background:#10182a;margin:0';
      function render(draw) {
        const c = document.body.appendChild(document.createElement('canvas')).getContext('2d');
        c.canvas.style.display = 'block';
        c.canvas.style.float = 'left';
        c.canvas.width = 256;
        c.canvas.height = 112;
        c.translate(128,56);
        c.scale(1.7,1.7);
        draw(c);
        return c.getImageData(0,0,256,112).data;
      }
      function delta(a,b,start=0,end=256) {
        let changed = 0;
        for (let i=0;i<a.length;i+=4) {
          const x = (i/4)%256;
          if (x>=start && x<end && Math.abs(a[i+3]-b[i+3])>3) changed++;
        }
        return changed;
      }
      const car = (night,braking=false) => render(c=>art.paintVehicle(c,
        { x:0,y:0,model:0,angle:0,index:0,braking },night));
      const plane = (night,t) => render(c=>art.jet(c,0,0,0,1,0,-1,t,night));
      const day=car(0), lit=car(1), stop=car(1,true);
      const sun=plane(0,0), flash=plane(1,0), cruise=plane(1,.55);
      return {
        headlights:delta(day,lit,185), brakes:delta(lit,stop,0,90),
        navigation:delta(sun,cruise), beacon:delta(flash,cruise),
      };
    });
    console.log(results);
    if(process.argv[2]) await page.screenshot({path:process.argv[2]});
    for (const [effect,count] of Object.entries(results)) assert.ok(count>25,effect);
  } finally { await browser.close(); }
}
main().catch(error=>{console.error(error);process.exitCode=1;});
