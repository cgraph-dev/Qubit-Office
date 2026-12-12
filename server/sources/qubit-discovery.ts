import { constants, lstatSync, openSync, fstatSync, closeSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { request } from 'node:http';
import { dirname, join } from 'node:path';

export interface QubitConnection {
  address: string;
  profile: string;
  token?: string;
  socketPath?: string;
}

export function discoverQubit(home: string, env: NodeJS.ProcessEnv): QubitConnection[] {
  const uid = process.getuid?.();
  if (uid === undefined) return [];
  const root = join(env.XDG_RUNTIME_DIR || env.XDG_STATE_HOME || join(home, '.local', 'state'), 'qubit-office-bridge');
  try {
    const parent = statSync(dirname(root));
    if (parent.uid !== uid || (parent.mode & 0o022) !== 0) return [];
    const directory = lstatSync(root);
    if (!directory.isDirectory() || directory.uid !== uid || (directory.mode & 0o077) !== 0) return [];
    const output: QubitConnection[] = [];
    for (const name of readdirSync(root).sort()) {
      if (!/^q-\d+-[a-f0-9]{8}\.json$/.test(name)) continue;
      try {
        const fd = openSync(join(root, name), constants.O_RDONLY | constants.O_NOFOLLOW | constants.O_NONBLOCK);
        let entry: { version?: number; profile?: string; socket?: string; url?: string };
        try {
          const info = fstatSync(fd);
          if (!info.isFile() || info.uid !== uid || (info.mode & 0o077) !== 0 || info.size > 4096) continue;
          entry = JSON.parse(readFileSync(fd, 'utf8'));
        } finally {
          closeSync(fd);
        }
        if (entry.version !== 1 || typeof entry.profile !== 'string'
            || !/^[\w-]{1,128}$/.test(entry.profile)
            || entry.socket !== name.replace(/\.json$/, '.sock') || typeof entry.url !== 'string') continue;
        const url = new URL(entry.url);
        if (url.protocol !== 'http:' || !['127.0.0.1', 'localhost', '[::1]'].includes(url.hostname)
            || url.username || url.password || url.pathname !== '/' || url.search || url.hash) continue;
        const socketPath = join(root, entry.socket);
        const socket = lstatSync(socketPath);
        if (!socket.isSocket() || socket.uid !== uid || (socket.mode & 0o077) !== 0) continue;
        output.push({ address: url.href, profile: entry.profile, socketPath });
      } catch {
        // Qubit may remove or replace a registration while Office scans.
      }
    }
    return output.sort((a, b) => Number(b.profile === 'default') - Number(a.profile === 'default'));
  } catch {
    return [];
  }
}

export function requestQubitSocket(socketPath: string, path: string, signal: AbortSignal, body?: string): Promise<Response> {
  return new Promise((resolve, reject) => {
    const outgoing = request({
      socketPath, path, signal, method: body === undefined ? 'GET' : 'POST',
      headers: body === undefined ? {} : {
        'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(body),
      },
    }, (incoming) => {
      const chunks: Buffer[] = [];
      let size = 0;
      incoming.on('data', (chunk: Buffer) => {
        size += chunk.length;
        if (size > 8 * 1024 * 1024) incoming.destroy(new Error('Qubit bridge response is too large'));
        else chunks.push(chunk);
      });
      incoming.on('error', reject);
      incoming.on('end', () => resolve(new Response(Buffer.concat(chunks).toString('utf8'), {
        status: incoming.statusCode, headers: { 'Content-Type': 'application/json' },
      })));
    });
    outgoing.on('error', reject);
    outgoing.end(body);
  });
}
