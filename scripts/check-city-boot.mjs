import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright-core';

const out = process.env.CITY_VISUAL_OUT ?? '/tmp/city-title';
await mkdir(out, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
try {
  for (const [width, height, reduce] of [[2560, 1080, false], [1440, 900, false], [390, 844, false], [844, 390, false], [390, 844, true]]) {
    const page = await browser.newPage({ viewport: { width, height }, reducedMotion: reduce ? 'reduce' : 'no-preference' });
    // Inspect the pre-hydration title without arbitrary sleeps or a slow server.
    await page.route(/\/bundle\/main-.*\.js$/, route => route.abort());
    await page.goto('http://127.0.0.1:4747/?mock=1');
    const card = page.locator('#city-boot');
    const title = card.locator('.city-wordmark');
    await title.waitFor();
    await card.locator('p').evaluate(p => p.textContent = 'Connecting to the office…');
    const motion = await card.evaluate(el => el.getAnimations({subtree:true}).map(a => a.animationName));
    for (const effect of ['qc-arrive','qc-spark','qc-meteor','qc-commute'])
      assert.equal(motion.includes(effect), !reduce, effect);
    const meteor = card.locator('.city-meteor');
    assert.equal(await meteor.evaluate(el => getComputedStyle(el).visibility), reduce ? 'hidden' : 'visible');
    let previous = width;
    if (reduce) assert.deepEqual(motion, []);
    for (const ms of reduce ? [0] : [0, 145, 245, 420, 890]) {
      await card.evaluate((el, time) => {
        for (const a of el.getAnimations({subtree:true})) { a.pause(); a.currentTime = time; }
      }, ms);
      const rect = await title.boundingBox();
      if (ms > 0 && ms < 600) {
        const streak = await meteor.boundingBox();
        assert(streak && streak.width > 0 && (width >= height || streak.y >= 0) && streak.x < previous && streak.y + streak.height < rect.y);
        previous = streak.x;
      }
      assert(rect && rect.x >= 0 && rect.x + rect.width <= width && rect.y >= 0 && rect.y + rect.height <= height, JSON.stringify({ width, ms, rect }));
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      await page.screenshot({path: out + '/' + width + (reduce ? '-still' : '') + '-' + ms + '.png'});
    }
    await page.close();
  }
} finally {
  await browser.close();
}
