import http from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterEach, describe, expect, it } from 'vitest';
import { createApiHandler, type ApiDeps } from '../http/app';

let close: (() => Promise<void>) | undefined;
afterEach(async () => {
  await close?.();
  close = undefined;
});

async function serve(overrides: Partial<ApiDeps> = {}): Promise<string> {
  const deps = {
    office: { isDemo: () => false },
    hub: {},
    accounts: { allEntries: () => [], usageView: () => ({ status: 'ok' }) },
    sources: () => [],
    version: '0.11.0',
    inDocker: false,
    backend: 'qubit',
    qubit: { configured: false, reason: 'Qubit adapter not configured (Phase 2)' },
    ...overrides,
  } as unknown as ApiDeps;
  const api = createApiHandler(deps);
  const server = http.createServer((req, res) => {
    const url = new URL(req.url ?? '/', 'http://127.0.0.1');
    if (api(req, res, url)) return;
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    res.end('not found');
  });
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address() as AddressInfo;
  close = () => new Promise<void>((resolve, reject) => server.close((err) => (err ? reject(err) : resolve())));
  return `http://127.0.0.1:${port}`;
}

describe('Qubit Office health', () => {
  it('serves a lightweight /health with the backend state', async () => {
    const base = await serve();
    const res = await fetch(`${base}/health`);
    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({
      ok: true,
      name: 'qubit-office',
      version: '0.11.0',
      backend: 'qubit',
      qubit: { configured: false },
      sources: [],
    });
  });

  it('adds backend and qubit to /api/health', async () => {
    const base = await serve();
    const res = await fetch(`${base}/api/health`);
    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({ backend: 'qubit', qubit: { configured: false } });
  });

  it('rejects a non-GET /health with 405', async () => {
    const base = await serve();
    const res = await fetch(`${base}/health`, { method: 'POST' });
    expect(res.status).toBe(405);
  });
});
