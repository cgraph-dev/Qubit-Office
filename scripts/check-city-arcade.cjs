// Exercise the actual Map button and gallery components without sending any tasks.
const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const { readFileSync } = require('node:fs');
const pins = {
  'aura.js': 'ab395ecf30b1b9d81b515c1366cb8a02b2ee605c5334c1953220bc439265a60f',
  'button/button.js': '7c04a91cc3aebc5a5888e5e37390796a9d5a163eb46f265cb83f368ee18025e0',
  'select/select.js': '0661e4d6001735bdaa6176727278224fea3999ec83b3be9bca4c61c55e8c0dc3',
};
for (const [path, hash] of Object.entries(pins)) {
  let source = readFileSync('client/public/assets/arcade/' + path, 'utf8');
  if (path === 'aura.js') {
    // Verify the exact local patch and still check the original upstream digest.
    const mounted = 'for(let e of yo)e.cv.isConnected&&e.frame(ge)';
    assert.equal(source.split(mounted).length - 1, 1);
    source = source.replace(mounted, 'for(let e of yo)e.frame(ge)');
    const patched = 'y=(je-w.t0)/w.dur;if(y<0)continue;if(y>=1)';
    assert.equal(source.split(patched).length - 1, 4);
    source = source.replaceAll(patched, 'y=(je-w.t0)/w.dur;if(y>=1)');
  }
  assert.equal(
    createHash('sha256')
      .update(source)
      .digest('hex'),
    hash,
  );
}
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  try {
    for (const width of [1182, 390]) {
      const p = await b.newPage({
        viewport: { width, height: width === 390 ? 844 : 601 },
        hasTouch: width === 390,
      });
      const errors = [];
      p.on('pageerror', (e) => errors.push(e.message));
      let done;
      const gate = new Promise((resolve) => (done = resolve));
      await p.route('**/bundle/main-*.js', async (r) => {
        await gate;
        await r.continue();
      });
      await p.goto(
        (process.env.CITY_URL || 'http://127.0.0.1:4747/') + '?mock=1&sessions=6&seed=2&speed=0.01',
        { waitUntil: 'commit' },
      );
      await p.locator('#city-boot strong').waitFor();
      assert.equal(await p.locator('#city-boot aura-meter').count(), 0);
      const firstLoader = await p.locator('#city-boot').elementHandle();
      done();
      await p.locator('.ui-btn-town').waitFor();
      assert(await firstLoader.evaluate((el) => {
        const splash = document.querySelector('.ui-splash');
        return !splash || (splash === el);
      }), 'Hydration replaced the startup skyline');
      await p.locator('.ui-splash').waitFor({ state: 'detached' });
      await p.evaluate(() => {
        window.hits = [];
        window.charged = false;
        new MutationObserver(() => {
          if (document.querySelector('.ui-town-loading aura-meter')) window.charged = true;
        }).observe(document.body, { childList: true, subtree: true });
        document.addEventListener('city-map-ready', () => {
          const node = document.querySelector('aura-button');
          // A slow frame can outlast the text burst. Measure the actual
          // insertion as well as every painted frame until teardown.
          const observer = new MutationObserver(sample);
          observer.observe(node.shadowRoot, { childList: true, subtree: true });
          function sample() {
            if (!node.isConnected) return;
            // The transparent canvas bleed may extend beyond the viewport.
            // Check the actual impact origin and visible lettering instead.
            const button = document.querySelector('.ui-btn-town').getBoundingClientRect();
            const stage = node.shadowRoot.querySelector('.stage').getBoundingClientRect();
            const dx = (stage.left + stage.right - button.left - button.right) / 2;
            const dy = (stage.top + stage.bottom - button.top - button.bottom) / 2;
            const parts = Array.from(node.shadowRoot.querySelectorAll('.sfx-pop'), (el) => {
              const r = el.getBoundingClientRect();
              return [el.className, r.left, r.top, innerWidth - r.right, innerHeight - r.bottom];
            });
            parts.push(['center within shake radius', 5 - Math.abs(dx), 5 - Math.abs(dy)]);
            window.hits.push(parts);
          }
          function frame() {
            if (!node.isConnected) return observer.disconnect();
            sample();
            requestAnimationFrame(frame);
          }
          frame();
        });
      });
      const map = p.locator('.ui-btn-town').first();
      if (width === 390) await map.tap();
      else {
        const input = p.locator('.ui-search__input:visible').first();
        // Read both rectangles in the input event. The effect expires after 1100ms,
        // which may elapse between separate browser protocol calls under load.
        await input.evaluate(el => el.addEventListener('input', () => {
          const field = el.closest('.ui-search').getBoundingClientRect();
          const frame = document.querySelector('aura-input')?.getBoundingClientRect();
          window.searchCheck = {field:field.toJSON(),frame:frame?.toJSON(),outline:getComputedStyle(el).outlineStyle};
        }, {once:true}));
        await input.fill('and m');
        const {field,frame,outline} = await p.evaluate(() => window.searchCheck);
        assert.equal(outline,'none');
        assert(frame && frame.width > 0 && frame.height > 0);
        for (const k of ['x', 'y', 'width', 'height'])
          assert.ok(Math.abs(frame[k] - field[k]) < 1, 'Search flame should follow the full field ' + k);
        await input.fill('');
        await map.hover();
        await p.waitForFunction(() => {
          const fx = document.querySelector('[data-arcade-fx=hover]');
          if (!fx) return false;
          const frame = fx.getBoundingClientRect();
          const map = document.querySelector('.ui-btn-town').getBoundingClientRect();
          return ['x', 'y', 'width', 'height'].every(k => Math.abs(frame[k] - map[k]) < 1);
        }, null, { timeout: 1500 });
        await map.click();
        assert.equal(await p.locator('[data-arcade-fx=hover]').count(), 0);
      }
      await p.locator('dialog.town[open]').waitFor();
      await p.waitForFunction(() => window.hits.some((f) => f.some(([name]) => name === 'sfx-pop')));
      if (process.env.CITY_SHOTS)
        await p.screenshot({
          path: process.env.CITY_SHOTS + '/map-' + width + '.png',
          clip: { x: 0, y: 0, width: 350, height: 190 },
        });
      await p.locator('aura-button').waitFor({ state: 'detached' });
      const { hits, charged } = await p.evaluate(() => ({ hits: window.hits, charged: window.charged }));
      assert.equal(charged, false);
      for (const parts of hits)
        for (const [name, ...edges] of parts)
          assert(Math.min(...edges) >= -0.1, JSON.stringify({ name, edges }));
      assert.equal(await p.locator('aura-meter').count(), 0);
      await p.emulateMedia({ reducedMotion: 'reduce' });
      await map.press('Enter');
      // Map is idempotent on the overview. HQ is the explicit Office route.
      await p.locator('dialog.town.overview[open] button[data-place=tower]').press('Enter');
      await p.locator('dialog.town[open]').waitFor({ state: 'hidden' });
      assert.equal(await p.locator('aura-button').count(), 0);
      assert.deepEqual(errors, []);
      console.log(
        width,
        'boot, transition, first Map burst, repeated Map, keyboard HQ and reduced motion passed',
        hits.length,
        'frames',
      );
      await p.close();
    }
  } finally {
    await b.close();
  }
})();
