// Exercise the real notice stack with simultaneous arrivals and a late permission.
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
      await page.locator('.town-map').waitFor();
      await page.evaluate(() => {
        const store = window.qubitOffice.store;
        store.emit('notice', {
          level: 'success',
          text: 'Research team arrived at the airport',
          at: Date.now(),
        });
        const agent = store.snapshot.agents[0];
        agent.status = 'waiting';
        delete agent.permission;
        store.emit('notice', {
          level: 'alert',
          agentId: agent.id,
          text: 'Daniela precisa de você em loja-virtual para aprovar uma permissão',
          at: Date.now(),
        });
      });
      const samples = await page.evaluate(async () => {
        const cards = [...document.querySelectorAll('.ui-toast')].slice(0, 2);
        // Sample in the renderer. A round trip per assertion can miss an
        // entire cut-in while Chromium compiles the shaders on a cold start.
        const sample = () =>
          cards.slice(0, 2).map((card) => {
            const box = card.getBoundingClientRect();
            const fx = card.querySelector('aura-toast');
            const layer = fx?.getBoundingClientRect();
            const clear = [...card.querySelectorAll('button')].every((el) => {
              const b = el.getBoundingClientRect();
              if (!b.width) return true;
              return (
                b.top >= box.top &&
                b.bottom <= box.bottom &&
                document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2)?.closest('button') === el
              );
            });
            const canvases = fx?.shadowRoot.querySelectorAll('.nm > canvas');
            const valid =
              canvases?.length === 2 &&
              getComputedStyle(canvases[0]).display === 'none' &&
              getComputedStyle(canvases[1]).display !== 'none' &&
              !!layer &&
              !!fx.shadowRoot.querySelector('.cutin') &&
              Math.abs(layer.height - box.height) < 6 &&
              Math.abs(layer.width - box.width) < 6 &&
              getComputedStyle(card).paddingTop === '0px' &&
              clear &&
              box.top > 0 &&
              box.bottom <= innerHeight &&
              box.right <= innerWidth &&
              box.left >= 0 &&
              card.parentElement.scrollWidth <= card.parentElement.clientWidth;
            return { valid, width: card.offsetWidth, height: card.offsetHeight };
          });
        return Promise.all(
          [180, 680].map((ms) => new Promise((resolve) => setTimeout(() => resolve(sample()), ms))),
        );
      });
      await page.waitForFunction(() => {
        const stages = [...document.querySelectorAll('.ui-toast aura-toast')];
        return stages.length >= 2 && stages.every((node) => node.open);
      });
      await page.waitForTimeout(1150);
      assert.ok((await page.locator('.ui-toast aura-toast').count()) >= 2);
      const settled = await page
        .locator('.ui-toast')
        .evaluateAll((els) =>
          els.slice(0, 2).map((el) => ({ valid: true, width: el.offsetWidth, height: el.offsetHeight })),
        );
      assert.equal(settled.length, 2);
      for (const sample of samples) assert.deepEqual(sample, settled);
      const states = await page.evaluate(async () => {
        const store = window.qubitOffice.store;
        const agent = store.snapshot.agents[0];
        const card = document.querySelector('.ui-toast--alert');
        const action = card.querySelector('.ui-toast__answer');
        const state = () => [card.offsetHeight, action.offsetLeft, action.offsetWidth, action.textContent];
        const result = [state()];
        for (const active of [true, false, true]) {
          if (active) {
            agent.permission = {
              id: 'mock',
              tool: 'Bash',
              title: 'Review',
              text: 'Test',
              icon: '💻',
              createdAt: Date.now(),
              expiresAt: Date.now() + 30000,
            };
          } else delete agent.permission;
          store.emit('snapshot', store.snapshot);
          await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
          result.push(state());
        }
        return result;
      });
      assert.ok(states[0][2] > 0);
      for (const state of states) assert.deepEqual(state, states[0]);
      await page.locator('.ui-toast--alert').first().dispatchEvent('qubit-notice', { bubbles: true });
      await page.locator('.ui-toast--alert aura-toast').first().waitFor();
      await page.evaluate((width) => {
        // On mobile the hook has returned to the terminal before the tap.
        if (width === 390) delete window.qubitOffice.store.snapshot.agents[0].permission;
        window.focusedRequest = null;
        document.querySelector('.ui-root').addEventListener('qubit-office:permission-focus', (e) => {
          window.focusedRequest = e.detail;
        });
      }, width);
      await page.locator('.ui-toast--alert .ui-toast__answer').first().click();
      await page.locator('.ui-drawer.is-open').waitFor();
      await page.locator('.ui-drawer .ui-perm').waitFor({ state: width === 390 ? 'hidden' : 'visible' });
      const focus = await page.evaluate(() => [
        window.focusedRequest,
        window.qubitOffice.store.snapshot.agents[0].id,
      ]);
      assert.equal(focus[0], width === 390 ? null : focus[1]);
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
