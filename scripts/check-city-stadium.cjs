// Run against a locally served production build with mock sessions.
const launch = require('./city-browser.cjs');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const out = process.env.CITY_FRAMES || '/tmp/stadium-review';
const url = new URL('/?mock=1&city=demo&speed=0.001&sessions=24&seed=2&hora=13',
  process.env.CITY_URL || 'http://127.0.0.1:4856');

async function check(page) {
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.addInitScript(() => {
    const frame = window.requestAnimationFrame.bind(window);
    let first;
    window.requestAnimationFrame = cb => frame(t => {
      first ??= t;
      cb(first + (t - first) * 12);
    });
    // Locate the painted team markers through the actual camera transform.
    const ctx = CanvasRenderingContext2D.prototype;
    const rect = ctx.fillRect, label = ctx.fillText;
    window.players = {};
    ctx.fillRect = function(x,y,w,h) {
      if (x === -6 && y === -34 && w === 12 && h === 3 && this.canvas.closest?.('.town-terrain')) {
        const box = this.canvas.getBoundingClientRect();
        const pos = new DOMPoint(0,-14).matrixTransform(this.getTransform());
        window.players[this.fillStyle] = {
          clientX: box.x + pos.x * box.width / this.canvas.width,
          clientY: box.y + pos.y * box.height / this.canvas.height
        };
      }
      rect.call(this,x,y,w,h);
    };
    ctx.fillText = function(text,...args) {
      if (this.canvas.closest?.('.town-terrain') && /^\d+ – \d+ +\d+s$/.test(text)) window.score = text;
      label.call(this,text,...args);
    };
  });
  await page.goto(url.href);
  await page.waitForFunction(() => document.querySelector('.town-follow')?.options.length > 2);
  const roster = await page.evaluate(() => {
    const follow = document.querySelector('.town-follow');
    const destination = document.querySelector('option[value="agent/stadium"]').closest('select');
    return [1,2].map(i => {
      follow.selectedIndex = i;
      follow.dispatchEvent(new Event('change'));
      destination.value = 'agent/stadium';
      destination.dispatchEvent(new Event('change'));
      return follow.value;
    });
  });
  await page.waitForFunction(() => window.players['#7aedff'] && window.players['#ffbf57'] &&
    window.score && !window.score.startsWith('0 – 0'), null, {timeout: 120000});
  await page.screenshot({path:out+'/match.png'});
  const selected = await page.evaluate(() => {
    const follow = document.querySelector('.town-follow');
    follow.value = '';
    const p = window.players['#7aedff'];
    document.elementFromPoint(p.clientX,p.clientY).dispatchEvent(
      new MouseEvent('click',{bubbles:true,detail:1,...p}));
    return {id:follow.value,score:window.score};
  });
  console.log({roster,selected});
  assert.ok(roster.includes(selected.id) && selected.id);
  await page.waitForTimeout(300);
  assert.equal(await page.locator('.town-follow').inputValue(), selected.id);
  await page.screenshot({path:out+'/match-follow.png'});
  assert.deepEqual(errors,[]);
}

(async () => {
  fs.mkdirSync(out,{recursive:true});
  const browser = await launch();
  try {
    await check(await browser.newPage({viewport:{width:1280,height:840},serviceWorkers:'block'}));
  } finally { await browser.close(); }
})();
