// Two tabs share local reservations. Two clean contexts observe the live roster.
// No prompts or provider requests. Never print local session names or IDs.
const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');

(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  const errors = [];
  async function city(ctx, demo) {
    const p = await ctx.newPage();
    p.setDefaultTimeout(30000);
    p.on('pageerror', (e) => errors.push(e.name));
    await p.route('**/*', (r) =>
      ['GET', 'HEAD'].includes(r.request().method()) ? r.continue() : r.abort(),
    );
    await p.goto('http://127.0.0.1:4747/?city=1' + (demo ? '&mock=1&sessions=6&seed=2&speed=0.001' : ''), {
      waitUntil: 'domcontentloaded',
    });
    await p.locator('.town-map').waitFor();
    return p;
  }
  async function rooms(p) {
    const d = p.locator('dialog.town:not(.subway)');
    await d.locator('.town-destinations').selectOption('tech');
    await d.locator('canvas.town-native').waitFor();
    return d;
  }
  async function desks(d) {
    const p=d.page();
    await p.locator('.venue-tools summary').click();
    await p.locator('.venue-tools [data-desks]').click();
    await d.locator('.town-work form').waitFor();
  }
  try {
    const viewport = { width: 1440, height: 900 };
    const shared = await b.newContext({ viewport });
    const [a, z] = await Promise.all([0, 1].map(async () => rooms(await city(shared, true))));
    await desks(a);
    const before = Number(await z.locator('canvas.town-native').getAttribute('data-rooms'));
    assert(before >= 3);
    const form = a.locator('.town-work form');
    await form.locator('input').fill('Shared studio');
    await form.locator('button').click();
    await z.locator('canvas.town-native[data-rooms="' + (before + 1) + '"]').waitFor();
    await desks(z);
    const list = (d) => d.locator('.town-desk-ui select').first();
    const note = (d) => d.locator('.town-desk-ui > textarea[rows="3"]').first();
    await list(z).selectOption({ label: 'Shared studio' });
    const reflect = async (from, to, text) => {
      await note(from).fill(text);
      await to.page().waitForFunction((s) => document.querySelector('.town-desk-ui > textarea[rows="3"]').value === s, text);
    };
    await reflect(a, z, 'Review');
    await reflect(z, a, 'Ready');
    await list(a).selectOption({ index: 0 });
    await note(a).fill('Another desk');
    await list(z).selectOption({ index: 0 });
    await z.page().waitForFunction(() => document.querySelector('.town-desk-ui > textarea[rows="3"]').value === 'Another desk');
    await list(z).selectOption({ label: 'Shared studio' });
    assert.equal(await note(z).inputValue(), 'Ready');
    await shared.close();
    console.log('Shared studio appeared in the other tab. Two-way note updates and room isolation passed.');
    if (process.env.CITY_LIVE === '1') {
      const tabs = await Promise.all([0, 1].map(async () => city(await b.newContext({ viewport }), false)));
      const sample = (p) => p.evaluate(() => {
        const ids = [...document.querySelectorAll('.ui-agent[data-id]')].map((e) => e.dataset.id).sort();
        const visitors = [...document.querySelectorAll('.town-follow option')].map((e) => e.value).filter(Boolean);
        return { ids, visitors };
      });
      let matches = 0;
      for (let i = 0; i < 30; i++) {
        await tabs[0].waitForTimeout(2000);
        const [left, right] = await Promise.all(tabs.map(sample));
        for (const x of [left, right]) {
          assert.equal(new Set(x.visitors).size, x.visitors.length);
          assert.equal(new Set(x.ids).size, x.ids.length);
        }
        if (left.ids.length && JSON.stringify(left.ids) === JSON.stringify(right.ids)) matches++;
      }
      console.log('Identical nonempty live rosters in ' + matches + '/30 samples.');
      assert(matches >= 25);
    }
    assert.deepEqual(errors, []);
  } finally {
    await b.close();
  }
})();
