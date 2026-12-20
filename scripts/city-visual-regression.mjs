// Capture the four product surfaces used by the City visual gate.
// Mock visuals plus a read-only view of the real dispatch form in an isolated workspace.
import { randomUUID } from 'node:crypto';
import { chromium } from 'playwright-core';
import { mkdir } from 'node:fs/promises';

const out = process.env.CITY_VISUAL_OUT ?? 'docs/screenshots/city/regression';
await mkdir(out, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
try {
  const page = await browser.newPage({ viewport: { width: 1560, height: 900 }, reducedMotion: process.env.CITY_REDUCE ? 'reduce' : 'no-preference' });
  page.setDefaultTimeout(15000);
  const errors = [];
  page.on('pageerror', (error) => errors.push(error));
  await page.goto('http://127.0.0.1:4747/?mock=1&sessions=9&seed=2&city=0&speed=0.01');
  await page.waitForTimeout(900);

  const shot = async (name, locator = page) => {
    await page.mouse.move(0, 0);
    await page.waitForTimeout(350);
    await locator.screenshot({ path: `${out}/${name}.png` });
  };

  await page.keyboard.press('o');
  await page.waitForTimeout(500);
  await shot('office');
  const agent = page.locator('.ui-agent').first();
  if (!(await agent.count())) throw new Error('agent panel fixture missing');
  await agent.click();
  await page.locator('.ui-drawer:visible').first().waitFor();
  await shot('agent-panel', page.locator('.ui-drawer:visible').first());

  await page.locator('.ui-btn-town').click();
  const town = page.locator('dialog.town:not(.subway):visible').first();
  await town.waitFor();
  await shot('map', town);

  // Exercise the real map and embedded scenes, including open-air venues.
  if (process.env.CITY_ALL) {
    await mkdir(out + '/venues', { recursive: true });
    const options = town.locator('.town-destinations optgroup option');
    const ids = await options.evaluateAll(nodes => nodes.map(n => n.value).filter(id => id !== 'tower'));
    if (new Set(ids).size !== 49) throw new Error('Expected 49 distinct venues');
    for (const id of ids) {
      const target = id === 'fair' ? '[data-ride=fair][tabindex="0"]' : 'button[data-place="' + id + '"]';
      await town.locator(target).press('Enter');
      if (['cabaret', 'vice', 'redstreet'].includes(id))
        await page.locator('.town-advisory[open] button').last().click();
      const canvas = town.locator('canvas.town-native');
      await canvas.waitFor();
      if (id !== 'fair' && !(Number(await canvas.getAttribute('data-rooms')) > 0))
        throw new Error('Empty interior ' + id);
      if (await town.locator('[data-venue-guide], [data-island-door], .island-terrace, .island-guide, .case-launch, .town-play:visible').count())
        throw new Error('Legacy controls in ' + id);
      await shot('venues/' + id, canvas);
      await town.locator('[data-city-back]').click();
      await canvas.waitFor({ state: 'hidden' });
      if (errors.length) throw errors[0];
    }
  }

  const hospital = town.locator('button[data-place="hospital"]');
  if (!(await hospital.count())) throw new Error('room destination fixture missing');
  await hospital.press('Enter');
  const roomCanvas = page.locator('dialog.town:not(.subway):visible canvas.town-native').first();
  await roomCanvas.waitFor();
  await shot('room', roomCanvas);

  // The executive form is absent in demo mode. Never submit the form.
  const live = await browser.newPage({ viewport: { width: 1840, height: 950 }, locale: 'en-US' });
  live.setDefaultTimeout(15000);
  live.on('pageerror', error => errors.push(error));
  await live.addInitScript(id => localStorage.setItem('office.city.workspace', id), randomUUID());
  await live.goto('http://127.0.0.1:4747/?city=1&lang=en');
  await live.locator('.crew-ceo').click();
  const panel = live.locator('.crew-sheet[data-panel="executive"]');
  await panel.getByText('Send to CEO and dispatch', { exact: true }).waitFor();
  await shot('dispatch-panel', panel);
  if (errors.length) throw errors[0];
  console.log(`visual regression captures written to ${out}`);
} finally {
  await browser.close();
}
