// Run against the local client build. Never capture a signed-in browser or a live feed.
import { chromium } from 'playwright-core';
import { mkdir } from 'node:fs/promises';

const out = 'docs/screenshots/city';
await mkdir(out, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
try {
  const page = await browser.newPage({ viewport: { width: 1560, height: 900 }, locale: 'en-US' });
  page.setDefaultTimeout(15000);
  const errors = [];
  page.on('pageerror', err => errors.push(err));
  await page.route('**/*', route => {
    const url = new URL(route.request().url());
    return url.origin === 'http://127.0.0.1:4747' ? route.continue() : route.abort();
  });
  await page.goto('http://127.0.0.1:4747/?mock=1&sessions=9&seed=2&city=0&speed=0.01');
  const settings = page.getByRole('button', { name: 'Settings', exact: true });
  const map = page.locator('.town-map');
  async function shot(name, locator = page) {
    await page.mouse.move(0,0);
    await page.waitForTimeout(1200);
    await locator.screenshot({path: out + '/' + name + '.png'});
  }
  async function cycle(name) {
    await settings.click();
    await page.getByRole('radiogroup',{name:'Day/night cycle'}).getByText(name).click();
    await page.keyboard.press('Escape');
  }
  await cycle('Always day');
  await page.locator('.ui-topbar__right .ui-btn-group:first-child button').first().click();
  await page.locator('.ui-feed__title').click();
  await shot('office');
  await page.locator('.ui-btn-town').click();
  await map.waitFor();
  const camera = page.locator('.ui-topbar__right .ui-btn-group:first-child button');
  await camera.first().click();
  await shot('overview');
  async function visit(query, steps) {
    await settings.click();
    await page.locator('.town-settings').click();
    const search=page.locator('.town-finder input');
    await search.fill(query);
    await search.press('Enter');
    await page.locator('.ui-settings').evaluate(el=>el.hidePopover());
    for(let i=0;i<steps;i++) await camera.nth(1).click();
    await page.waitForTimeout(450);
  }
  await visit('City hall', 3);
  await shot('downtown',map);
  await visit('Crystal cave',3);
  await page.mouse.move(870,155);
  await page.mouse.down();
  await page.mouse.move(985,543,{steps:10});
  await page.mouse.up();
  await shot('ridge',map);
  await cycle('Always night');
  await visit('Cinema',2);
  await shot('neon',map);
  await cycle('Always day');
  await visit('Farm',1);
  await shot('farm',map);
  await page.setViewportSize({width:412,height:850});
  await visit('Theatre',1);
  await shot('phone');
  if (errors.length) throw errors[0];
} finally { await browser.close(); }
