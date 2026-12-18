import { once } from 'node:events';
import { chmod, mkdtemp, rm, symlink, writeFile } from 'node:fs/promises';
import { createServer, type RequestListener, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { islandSources, readIslandMemory } from './island-sources';

const env = 'QUBIT_OFFICE_ISLAND_SOURCES';
const office = 'ae297000-833c-4c63-83db-2a236c108fe1';
const other = '9b291d2c-084e-4ab7-98e5-741700424794';
const companyId = 'c0d3641d-cf72-47d7-af7a-57d61d3cd75a';
const targetUri = 'viking://resources/studio';
const off = { paperclip: { state: 'off', issues: [] }, openviking: { state: 'off', memories: [] } };
const unavailable = { paperclip: { state: 'unavailable', issues: [] }, openviking: { state: 'unavailable', memories: [] } };
let dir: string;
let path: string;
const servers: Server[] = [];

beforeEach(async () => {
  dir = await mkdtemp(join(tmpdir(), 'island-sources-'));
  path = join(dir, 'config.json');
  vi.stubEnv(env, path);
});

afterEach(async () => {
  vi.unstubAllEnvs();
  for (const server of servers.splice(0)) {
    server.close();
    server.closeAllConnections();
  }
  await rm(dir, { recursive: true, force: true });
});

async function listen(handler: RequestListener) {
  const server = createServer(handler);
  servers.push(server);
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  return (server.address() as AddressInfo).port;
}

function configure(entry: unknown) {
  return writeFile(path, JSON.stringify({ [office]: entry }), { mode: 0o600 });
}

it('makes no requests for missing mappings, blank searches or invalid terms', async () => {
  let calls = 0;
  const port = await listen((_, res) => { calls++; res.end('[]'); });
  await configure({ paperclip: { port, companyId }, openviking: { port, targetUri } });
  expect(await islandSources(other, 'test')).toEqual(off);
  expect(await islandSources('__proto__', 'test')).toEqual(off);
  expect(await islandSources(office, '  ')).toEqual({
    paperclip: { state: 'ready', issues: [] }, openviking: { state: 'ready', memories: [] },
  });
  expect(await islandSources(office, 'a'.repeat(201))).toEqual(unavailable);
  expect(await islandSources(office, 'test\u0000')).toEqual(unavailable);
  vi.stubEnv(env, undefined);
  expect(await islandSources(office, 'test')).toEqual(off);
  expect(calls).toBe(0);
});

it('refuses unsafe settings, invalid credentials and unscoped or traversing folders before connecting', async () => {
  let calls = 0;
  const port = await listen((_, res) => { calls++; res.end('[]'); });
  for (const uri of ['viking://resources', targetUri + '/../other', targetUri + '/%2e%2e', 'viking://~/memories', '']) {
    await configure({ paperclip: { port, companyId: '../other' }, openviking: { port, targetUri: uri } });
    expect(await islandSources(office, 'test')).toEqual(unavailable);
  }
  await configure({ paperclip: { port, companyId, host: 'example.org' }, openviking: { port, targetUri, apiKey: 'key\r\nX: test' } });
  expect(await islandSources(office, 'test')).toEqual(unavailable);
  await configure({ paperclip: { port: 65536, companyId }, openviking: { port: 0, targetUri } });
  expect(await islandSources(office, 'test')).toEqual(unavailable);
  await writeFile(path, '{bad');
  expect(await islandSources(office, 'test')).toEqual(unavailable);
  vi.stubEnv(env, 'config.json');
  expect(await islandSources(office, 'test')).toEqual(unavailable);
  expect(calls).toBe(0);
});

it.skipIf(process.platform === 'win32')('requires a private file and refuses symlinks', async () => {
  await configure({ paperclip: { port: 3100, companyId } });
  await chmod(path, 0o644);
  expect(await islandSources(office, '')).toEqual(unavailable);
  await chmod(path, 0o600);
  const link = join(dir, 'link');
  await symlink(path, link);
  vi.stubEnv(env, link);
  expect(await islandSources(office, '')).toEqual(unavailable);
});

it('sends only scoped read requests, separates credentials, filters foreign rows and masks secrets', async () => {
  const query = 'check &scope=chat + café?';
  const pcKey = 'pc-test-key';
  const ovKey = 'ov-test-key';
  let pcRequest, ovRequest;
  const paperclip = await listen((req, res) => {
    const url = new URL(req.url!, 'http://127.0.0.1');
    pcRequest = [req.method, url.pathname, Object.fromEntries(url.searchParams), req.headers.authorization, req.headers['x-api-key']];
    const issue = { identifier: 'ABC-5', title: 'Review ' + pcKey, status: 'todo', companyId, description: 'private' };
    res.end(JSON.stringify([{ ...issue, companyId: other }, { ...issue, scope: 'chat' }, issue, null]));
  });
  const openviking = await listen(async (req, res) => {
    let body = '';
    for await (const chunk of req) body += chunk;
    ovRequest = [req.method, req.url, JSON.parse(body), req.headers['x-api-key'], req.headers.authorization];
    const resources = ['-other/item', '/../other', '/%2e%2e/other', '/design.md'].map(suffix => ({
      uri: targetUri + suffix, abstract: 'Spec ' + ovKey + ' password=hunter2', content: 'private',
    }));
    res.end(JSON.stringify({ status: 'ok', result: { resources, memories: [], skills: resources } }));
  });
  await configure({
    paperclip: { port: paperclip, companyId, apiKey: pcKey },
    openviking: { port: openviking, targetUri, apiKey: ovKey },
  });
  expect(await islandSources(office, ' ' + query + ' ')).toEqual({
    paperclip: { state: 'ok', issues: [{ identifier: 'ABC-5', title: 'Review ***', status: 'todo' }] },
    openviking: { state: 'ok', memories: [{ uri: targetUri + '/design.md', abstract: 'Spec *** password=***' }] },
  });
  expect(pcRequest).toEqual(['GET', '/api/companies/' + companyId + '/issues',
    { q: query, scope: 'board', view: 'index', limit: '8' }, 'Bearer ' + pcKey, undefined]);
  expect(ovRequest).toEqual(['POST', '/api/v1/search/find', { query, target_uri: targetUri, limit: 8 }, ovKey, undefined]);
});

it('keeps bounded, canonical user memories and issue summaries on successful searches', async () => {
  const folder = 'viking://user/maya/memories/work';
  const port = await listen((req, res) => {
    const issue = { companyId, identifier: 'APP-1', title: 't'.repeat(500), status: 'done' };
    const memory = { uri: folder + '/spec.md', abstract: 'a'.repeat(500) };
    res.end(JSON.stringify(req.method === 'GET'
      ? Array(12).fill(issue)
      : { status: 'ok', result: { memories: Array(12).fill(memory) } }));
  });
  await configure({ paperclip: { port, companyId }, openviking: { port, targetUri: folder } });
  const result = await islandSources(office, 'test');
  expect(result.paperclip.issues).toHaveLength(8);
  expect(result.paperclip.issues[0].title).toHaveLength(180);
  expect(result.openviking.memories).toHaveLength(8);
  expect(result.openviking.memories[0].abstract).toHaveLength(320);
});

it('never follows redirects and distinguishes successful empty results from provider errors', async () => {
  let calls = 0;
  const port = await listen((req, res) => {
    calls++;
    if (req.method === 'GET') {
      res.writeHead(302, { Location: 'http://127.0.0.1:' + port + '/elsewhere' });
      res.end('private');
    } else res.end(JSON.stringify({ status: 'ok', result: { resources: [] } }));
  });
  await configure({ paperclip: { port, companyId }, openviking: { port, targetUri } });
  expect(await islandSources(office, 'test')).toEqual({
    paperclip: unavailable.paperclip, openviking: { state: 'ok', memories: [] },
  });
  expect(calls).toBe(2);
});

it('rejects oversized streamed bodies and failed retrieval envelopes without exposing their contents', async () => {
  const port = await listen((req, res) => {
    if (req.method === 'POST') res.end(JSON.stringify({ status: 'error', result: { resources: [] }, error: 'private' }));
    else {
      res.write('[' + ' '.repeat(256 * 1024));
      res.end(']');
    }
  });
  await configure({ paperclip: { port, companyId }, openviking: { port, targetUri } });
  expect(await islandSources(office, 'test')).toEqual(unavailable);
});

it('times out a stalled response body', async () => {
  const port = await listen((_, res) => { res.write('['); });
  await configure({ paperclip: { port, companyId } });
  expect(await islandSources(office, 'test')).toEqual({ paperclip: unavailable.paperclip, openviking: off.openviking });
}, 5000);

it('reads only a current citation from the mapped collection',async()=>{
  const uri=targetUri+'/brief';
  let reads=0;
  const port=await listen((req,res)=>{
    if(req.method==='POST') return res.end(JSON.stringify({status:'ok',result:{resources:[{uri,abstract:'Item'}]}}));
    reads++;
    res.end(JSON.stringify({status:'ok',result:'Review'}));
  });
  await configure({openviking:{port,targetUri}});
  expect(await readIslandMemory(office,'topic',uri)).toEqual({uri,content:'Review'});
  expect(await readIslandMemory(office,'topic',uri+'2')).toBeUndefined();
  expect(await readIslandMemory(office,'topic',uri+'/../other')).toBeUndefined();
  expect(reads).toBe(1);
});
