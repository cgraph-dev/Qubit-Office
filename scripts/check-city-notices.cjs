// Exercise the real notice stack with simultaneous arrivals and a reply action.
const assert = require('node:assert/strict');
const { chromium } = require('playwright-core');
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  try {
    for (const width of [1440, 390]) {
      const page = await browser.newPage({ viewport: { width, height: 844 } });
      const errors = [];
      page.on('pageerror', (e) => errors.push(e.message));
      await page.goto(
        (process.env.CITY_URL || 'http://127.0.0.1:4747/') +
          '?mock=1&city=1&speed=0.001&sessions=6&seed=2&hora=13',
      );
      await page.locator('.ui-toasts').waitFor({ state: 'attached' });
      await page.waitForFunction(() => !!customElements.get('aura-toast'));
      await page.evaluate(() => {
        const store = window.qubitOffice.store;
        store.emit('notice', {
          level: 'success',
          text: 'Research team arrived at the airport',
          at: Date.now(),
        });
        store.emit('notice', {
          level: 'alert',
          text: 'Daniela precisa de você em loja-virtual para aprovar uma permissão',
          at: Date.now(),
        });
        // Reserve the action width without creating an actual permission request.
        const button = document.createElement('button');
        button.className = 'ui-toast__answer';
        button.textContent = 'Reply';
        document.querySelector('.ui-toast--alert .ui-toast__close').before(button);
      });
      for (const interval of [205, 310]) {
        await page.waitForTimeout(interval);
        const checks = await page.locator('.ui-toast').evaluateAll((cards) =>
          cards.slice(0, 2).map((card) => {
            const stack = card.parentElement.getBoundingClientRect();
            const box = card.getBoundingClientRect();
            const fx = card.querySelector('aura-toast')?.getBoundingClientRect();
            const pop = card
              .querySelector('aura-toast')
              ?.shadowRoot?.querySelector('.sfx-pop')
              ?.getBoundingClientRect();
            const tools = document.querySelector('.town-tools').getBoundingClientRect();
            const clear = [...card.querySelectorAll('button,.ui-toast__text')].every((el) => {
              const b = el.getBoundingClientRect();
              return !b.width || (fx && b.top >= fx.bottom && b.right <= box.right && b.left >= box.left);
            });
            return (
              !!fx &&
              (!pop || (pop.top >= fx.top && pop.bottom <= fx.bottom)) &&
              box.bottom <= tools.top &&
              clear &&
              box.top >= stack.top - 1 &&
              box.bottom <= stack.bottom + 1 &&
              box.right <= innerWidth &&
              box.left >= 0 &&
              card.scrollWidth <= card.clientWidth
            );
          }),
        );
        assert.deepEqual(checks, [true, true]);
      }
      await page.locator('.ui-toast--alert .ui-toast__close').first().click();
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.waitForFunction(() => !document.querySelector('.ui-toast aura-toast'));
      assert.deepEqual(errors, []);
      console.log(width, 'stack, controls, dismissal and reduced motion passed');
      await page.close();
    }
  } finally {
    await browser.close();
  }
})();
