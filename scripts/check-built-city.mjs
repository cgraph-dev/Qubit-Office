// Exercise the packaged server with a clean profile on each desktop OS.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdtemp, rm } from 'node:fs/promises';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';

const probe = createServer().listen(0, '127.0.0.1');
await once(probe, 'listening');
const { port } = probe.address();
probe.close();
await once(probe, 'close');
const base = 'http://127.0.0.1:' + port;
const home = await mkdtemp(join(tmpdir(), 'city-check-'));
const child = spawn(process.execPath, ['dist/server/index.js'], {
  stdio: 'inherit',
  env: {
    PATH: process.env.PATH, SystemRoot: process.env.SystemRoot, TEMP: tmpdir(), TMP: tmpdir(),
    HOME: home, USERPROFILE: home, APPDATA: home, LOCALAPPDATA: home,
    QUBIT_OFFICE_HOST: '127.0.0.1', QUBIT_OFFICE_PORT: String(port),
    QUBIT_OFFICE_DATA_DIR: join(home, 'data'), QUBIT_OFFICE_UPDATE_CHECK: '0',
    QUBIT_OFFICE_WORLD: '0', QUBIT_OFFICE_CODEX: '0',
  },
});
const closed = once(child, 'close');
try {
  let response;
  for (let i = 0; i < 80 && child.exitCode === null; i++) {
    response = await fetch(base + '/health', { signal: AbortSignal.timeout(2000) }).catch(() => undefined);
    if (response) break;
    await sleep(200);
  }
  assert.equal(response?.status, 200);
  await response.json();
  const page = await fetch(base + '/?mock=1&city=demo');
  assert.equal(page.status, 200);
  const script = (await page.text()).match(/<script[^>]+src="([^"]+\.js)"/)?.[1];
  assert.ok(script, 'no compiled script');
  const url = new URL(script, base);
  assert.equal(url.origin, base);
  const bundle = await fetch(url);
  assert.equal(bundle.status, 200);
  assert.match(bundle.headers.get('content-type'), /javascript/);
  await bundle.arrayBuffer();
  console.log(process.platform, 'health, demo HTML and JS passed');
} finally {
  child.kill('SIGKILL');
  await closed;
  await rm(home, { recursive: true, force: true, maxRetries: 4 });
}
