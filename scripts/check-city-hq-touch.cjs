// Run against the built demo with real Chromium touch events and no live sessions.
const load = require('tsx/cjs/api').require;
const { lots } = load('../client/src/ui/town/harbor.ts', __filename);
const { setback } = load('../client/src/art/town/forecourt.ts', __filename);
const { elevationTarget } = load('../client/src/art/town/cityScale.ts', __filename);
const { groundPitch } = load('../client/src/art/town/projection.ts', __filename);
const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const out = process.env.CITY_FRAMES || '/tmp/city-hq-touch';
fs.mkdirSync(out, { recursive: true });

async function run() {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  try {
    const page = await browser.newPage({
      viewport: { width: 430, height: 900 }, hasTouch: true, isMobile: true, serviceWorkers: 'block',
    });
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    const input = await page.context().newCDPSession(page);
    const touch = (type, ...touchPoints) => input.send('Input.dispatchTouchEvent', {type, touchPoints});
    const capture = name => page.screenshot({path: path.join(out, name + '.png')});
    await page.goto((process.env.CITY_URL || 'http://127.0.0.1:4747/') + '?mock=1&city=1&speed=0.001&sessions=10&seed=2&hora=13');
    await page.locator('.ui-splash').waitFor({state:'detached',timeout:20000});
    const dialog = page.locator('dialog.town[open]');
    if (!await dialog.count()) await page.getByRole('button',{name:'Map',exact:true}).tap();
    const map = dialog.locator('.town-map').first();
    const hq = map.locator('button[data-place=tower]').first();
    await hq.waitFor();
    await page.waitForTimeout(1400);
    await capture('initial');
    const center = async () => {
      const {x,y,width,height} = await hq.boundingBox();
      return { x:x+width/2, y:y+height/2, id:1 };
    };
    const inspecting = () => map.getAttribute('data-inspect-tower');
    const press = async () => {
      await touch('touchStart', await center());
      await page.waitForTimeout(750);
      await touch('touchEnd');
      await page.waitForTimeout(400);
      assert.equal(await inspecting(), 'true', 'hold should show the tower without entering HQ');
      assert.notEqual(await map.getAttribute('data-gesture'), 'whip');
    };
    await press();
    await capture('hold');
    const framed = await hq.boundingBox();
    assert.ok(framed.x >= 0 && framed.x + framed.width <= page.viewportSize().width);
    assert.ok(framed.y >= 0 && framed.y + framed.height <= page.viewportSize().height);
    // The button covers the lot alone. The projected tower is much taller.
    const scale = framed.width / lots.tower[2];
    const roof = framed.y + framed.height -
      2 * scale * (setback('tower') * groundPitch + elevationTarget('tower') + 10);
    const bounds = await map.boundingBox();
    console.log('HQ crown clearance in pixels', roof - bounds.y);
    assert.ok(roof >= bounds.y, 'inspection clipped the HQ crown');
    const a = await center();
    await touch('touchStart', a);
    await touch('touchMove', {...a,x:a.x+42});
    await page.waitForTimeout(600);
    await touch('touchEnd');
    await page.waitForTimeout(450);
    assert.equal(await inspecting(), null);
    const b = await center();
    assert.ok(b.x-a.x>20, 'drag on HQ should pan');
    await capture('pan');
    const width = (await hq.boundingBox()).width;
    await touch('touchStart', b);
    await touch('touchStart', b, {...b,x:b.x+72,id:2});
    await touch('touchMove', {...b,x:b.x-22}, {...b,x:b.x+94,id:2});
    await page.waitForTimeout(600);
    await touch('touchEnd');
    await page.waitForTimeout(450);
    assert.equal(await inspecting(), null);
    assert.ok((await hq.boundingBox()).width>width, 'pinch on HQ should zoom');
    await touch('touchStart', await center());
    await touch('touchCancel');
    await page.waitForTimeout(550);
    assert.equal(await inspecting(), null);
    await press();
    await hq.tap({timeout:4000});
    await dialog.waitFor({state:'detached',timeout:4000});
    // Closing the map can precede the first painted frame by several ticks.
    // Check the composited viewport so an opaque transition cannot pass.
    await page.locator('canvas:visible').first().waitFor({timeout:4000});
    const deadline = Date.now()+5000;
    for (;;) {
      const frame = await page.screenshot();
      const painted = await page.evaluate(async png => {
        const image = new Image();
        image.src = 'data:image/png;base64,'+png;
        await image.decode();
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        ctx.drawImage(image, 0, 0, 40, 80);
        const pixels = ctx.getImageData(0, 12, 40, 56).data;
        let bright = 0;
        for (let i=0; i<pixels.length; i+=4) {
          if (pixels[i]+pixels[i+1]+pixels[i+2]>300) bright++;
        }
        return bright>40*56*0.1;
      }, frame.toString('base64'));
      if (painted) {
        fs.writeFileSync(path.join(out,'office.png'), frame);
        break;
      }
      assert.ok(Date.now()<deadline, 'HQ stayed blank after the map closed');
      await page.waitForTimeout(100);
    }
    assert.deepEqual(errors, []);
    console.log('HQ hold, pan, pinch, cancellation and tap passed');
  } finally {
    await browser.close();
  }
}
run().catch(e => { console.error(e); process.exitCode = 1; });
