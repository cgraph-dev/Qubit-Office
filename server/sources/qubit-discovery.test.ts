import { chmodSync, mkdtempSync, mkdirSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { discoverQubit, requestQubitSocket } from './qubit-discovery';

describe.skipIf(process.getuid === undefined)('Qubit auto-discovery', () => {
  it('uses the private socket and rejects unsafe descriptor files', async () => {
    const base = mkdtempSync(join(tmpdir(), 'qod-'));
    const root = join(base, 'qubit-office-bridge');
    mkdirSync(root, { mode: 0o700 });
    const descriptor = join(root, 'q-123-a1234567.json');
    const socket = join(root, 'q-123-a1234567.sock');
    const server = createServer((req, res) => {
      expect(req.headers['x-qubit-office-token']).toBeUndefined();
      res.end(JSON.stringify({ url: req.url }));
    });
    try {
      await new Promise<void>((resolve, reject) => server.once('error', reject).listen(socket, resolve));
      chmodSync(socket, 0o600);
      const data = { version: 1, profile: 'default', socket: 'q-123-a1234567.sock', url: 'http://127.0.0.1:8890/' };
      writeFileSync(descriptor, JSON.stringify(data), { mode: 0o600 });
      const env = { XDG_RUNTIME_DIR: base };
      expect(discoverQubit(base, env)).toEqual([
        { address: 'http://127.0.0.1:8890/', profile: 'default', socketPath: socket },
      ]);
      const res = await requestQubitSocket(socket, '/api/office/v1/status?profile=default', AbortSignal.timeout(1500));
      expect(await res.json()).toEqual({ url: '/api/office/v1/status?profile=default' });

      chmodSync(descriptor, 0o644);
      expect(discoverQubit(base, env)).toEqual([]);
      rmSync(descriptor);
      const other = join(root, 'other.json');
      writeFileSync(other, JSON.stringify(data), { mode: 0o600 });
      symlinkSync(other, descriptor);
      expect(discoverQubit(base, env)).toEqual([]);
    } finally {
      if (server.listening) await new Promise<void>((resolve) => server.close(() => resolve()));
      rmSync(base, { recursive: true, force: true });
    }
  });
});
