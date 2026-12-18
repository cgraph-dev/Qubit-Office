// Focused browser check. Only synthetic files and an in-memory source connection.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { build } from 'esbuild';
import { chromium } from 'playwright-core';

const { outputFiles } = await build({
  write: false,
  bundle: true,
  stdin: {
    resolveDir: process.cwd(),
    contents: `
      import { blankCompany } from './shared/companies';
      import { memoryPanel } from './client/src/ui/town/island-memory';
      const report = document.createElement('textarea');
      report.value = 'Keep this';
      const company = { ...blankCompany(), name: 'Pier', id: '5370c845-47fe-46ea-aaef-460022228410', revision: 3 };
      window.calls = [];
      const panel = memoryPanel(company, {
        async request(path, init) {
          window.calls.push([path, init.method, JSON.parse(init.body)]);
          const {uri}=JSON.parse(init.body);
          if(uri) return {uri,content:'Cited detail'};
          return {
            paperclip: {state: 'ok', issues: [{identifier: 'A-1', title: '<b>Open</b>', status: 'todo'}]},
            openviking: {state:'ok', memories:[{uri:'viking://resources/demo/item',abstract:'Context'}]},
          };
        }
      }, report, id=>window.choice=id);
      document.body.append(report, panel);
    `,
  },
});
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
try {
  const page = await browser.newPage({ locale: 'en-US' });
  page.setDefaultTimeout(5000);
  await page.addScriptTag({ content: outputFiles[0].text });
  const input = page.getByRole('searchbox');
  const picker = page.locator('input[type=file]');
  const report = page.locator('textarea');
  const preview = page.locator('pre');
  const calls = () => page.evaluate(() => window.calls);
  const button = name => page.getByRole('button', { name });
  const select = (name, data) => picker.setInputFiles({ name, mimeType: 'text/plain', buffer: Buffer.from(data) });
  await input.fill('    ');
  await input.press('Enter');
  await select('AGENTS.md', '## Decisions\n- 2026-03-05 private note');
  await preview.getByText('OpenCognit').waitFor();
  assert.ok(!(await preview.innerText()).includes('private'));
  await select('status.json', '{"agents":[],"pinned":3,"remembered":0}');
  await preview.getByText('pinned=3').waitFor();
  await select('map.json', Buffer.alloc(256 * 1024 + 1));
  await page.getByText('Choose a file up to 256 KiB.').waitFor();
  assert.equal(await preview.isVisible(), false);
  await select('map.json', '{private');
  await page.getByText(/Check its format/).waitFor();
  assert.ok(!(await page.locator('body').innerText()).includes('private'));
  await select('map.json', '{"rooms":[{"name":"Office","type":"Room"}]}');
  await preview.getByText('StarNet').waitFor();
  assert.equal(await report.inputValue(), 'Keep this');
  await button('Add to report').click();
  assert.equal(await report.inputValue(), 'Keep this\n\nStarNet\nOffice · Room');
  await report.fill('Edited text');
  async function download(label) {
    const [file] = await Promise.all([page.waitForEvent('download'), button(label).click()]);
    return { name: file.suggestedFilename(), content: await readFile(await file.path(), 'utf8') };
  }
  const note = await download('Download Markdown');
  const board = await download('Download Canvas');
  assert.match(note.content, /Edited text/);
  assert.doesNotMatch(note.content, /StarNet/);
  assert.ok(note.content.includes(board.name));
  assert.ok(JSON.parse(board.content).nodes.some(node => node.file === note.name));
  assert.deepEqual(await calls(), []);
  await input.fill('  harbor  ');
  await input.press('Enter');
  await page.getByText('A-1 · <b>Open</b> · todo').waitFor();
  await button('Link issue · A-1').click();
  assert.equal(await page.evaluate(()=>window.choice),'A-1');
  assert.deepEqual(await calls(), [['/5370c845-47fe-46ea-aaef-460022228410/island-sources', 'POST', { query: 'harbor' }]]);
  assert.equal(await report.inputValue(), 'Edited text');
  await button('Read source · viking://resources/demo/item').click();
  await page.getByText('viking://resources/demo/item · Cited detail').waitFor();
  assert.deepEqual((await calls())[1][2],{query:'harbor',uri:'viking://resources/demo/item'});
  console.log('Island memory review, downloads and scoped search passed.');
} finally {
  await browser.close();
}
