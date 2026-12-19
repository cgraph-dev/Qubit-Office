// Capture the four product surfaces used by the City visual gate.
// The script is local-only and never uses a signed-in browser or a live feed.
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

  const hospital = town.locator('button[data-place="hospital"]');
  if (!(await hospital.count())) throw new Error('room destination fixture missing');
  await hospital.press('Enter');
  const roomCanvas = page.locator('dialog.town:not(.subway):visible canvas.town-native').first();
  await roomCanvas.waitFor();
  await shot('room', roomCanvas);

  // Dispatch is represented by the same room surface after entering a
  // workplace. Capture the full town shell so its roster and work controls are
  // included in the visual regression record.
  await shot('dispatch-panel', page.locator('dialog.town:not(.subway):visible').first());
  if (errors.length) throw errors[0];
  console.log(`visual regression captures written to ${out}`);
} finally {
  await browser.close();
}
