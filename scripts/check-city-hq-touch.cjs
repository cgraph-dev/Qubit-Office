// Run against the built demo with real Chromium touch events and no live sessions.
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
    await capture('office');
    assert.deepEqual(errors, []);
    console.log('HQ hold, pan, pinch, cancellation and tap passed');
  } finally {
    await browser.close();
  }
}
run().catch(e => { console.error(e); process.exitCode = 1; });
