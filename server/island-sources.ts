import { constants } from 'node:fs';
import { open } from 'node:fs/promises';
import { request, type IncomingMessage } from 'node:http';
import { isAbsolute } from 'node:path';
import { maskSecrets } from '../shared/activity';
import { companyId as officeId } from '../shared/companies';
import type { IslandSources, IslandSourceState } from '../shared/island-sources';

const limit = 8;
const maxBytes = 256 * 1024;
const paperclipId = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/;
const folder = /^viking:\/\/(?:resources|user\/[\w-]+\/memories)(?:\/[\w-][\w.-]*)+$/;
type Source = { port: number; scope: string; apiKey?: string };

function record(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

// A company backup, workspace or browser request can never supply these settings.
async function mapping(companyId: string): Promise<Record<string, unknown>> {
  const path = process.env.QUBIT_OFFICE_ISLAND_SOURCES;
  if (!path || !officeId.test(companyId)) return {};
  if (!isAbsolute(path)) throw Error();
  const file = await open(path, constants.O_RDONLY | constants.O_NOFOLLOW | constants.O_NONBLOCK);
  try {
    const stat = await file.stat();
    if (!stat.isFile() || stat.size > 64 * 1024) throw Error();
    if (process.getuid && (stat.uid !== process.getuid() || (stat.mode & 0o077) !== 0)) throw Error();
    const settings: unknown = JSON.parse(await file.readFile('utf8'));
    if (!record(settings)) throw Error();
    const entry = settings[companyId];
    if (entry === undefined) return {};
    if (!record(entry) || Object.keys(entry).some(k => k !== 'paperclip' && k !== 'openviking')) throw Error();
    return entry;
  } finally {
    await file.close();
  }
}

function source(value: unknown, key: 'companyId' | 'targetUri'): Source {
  if (!record(value) || Object.keys(value).some(k => k !== key && k !== 'apiKey' && k !== 'port')) throw Error();
  const { port, apiKey } = value;
  const scope = value[key];
  if (typeof port !== 'number' || !Number.isInteger(port) || port < 1 || port > 65535) throw Error();
  if (typeof scope !== 'string' || scope.length > 256 || !(key === 'companyId' ? paperclipId : folder).test(scope)) throw Error();
  if (apiKey !== undefined && (typeof apiKey !== 'string' || !/^[!-~]{1,2048}$/.test(apiKey))) throw Error();
  return { port, scope, apiKey };
}

// One direct connection, no redirects, proxy, cookies, retries or upstream error bodies.
async function localJson(port: number, path: string, headers: Record<string, string>, body?: string): Promise<unknown> {
  const response = await new Promise<IncomingMessage>((resolve, reject) => {
    const req = request({
      host: '127.0.0.1', port, path, agent: false, signal: AbortSignal.timeout(3000),
      method: body === undefined ? 'GET' : 'POST',
      headers: { Accept: 'application/json', ...headers },
    }, resolve);
    req.on('error', reject);
    req.end(body);
  });
  if (response.statusCode !== 200 || Number(response.headers['content-length']) > maxBytes) {
    response.destroy();
    throw Error();
  }
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of response) {
    size += chunk.length;
    if (size > maxBytes) throw Error();
    chunks.push(chunk);
  }
  return JSON.parse(Buffer.concat(chunks).toString('utf8'));
}

function display(value: unknown, length: number, key?: string): string {
  if (typeof value !== 'string') return '';
  const text = key ? value.replaceAll(key, '***') : value;
  return maskSecrets(text.slice(0, 4096)).replace(/[\x00-\x1f\x7f]+/g, ' ').trim().slice(0, length);
}

async function issues({ port, scope, apiKey }: Source, query: string) {
  const params = new URLSearchParams({ q: query, scope: 'board', view: 'index', limit: String(limit) });
  const result = await localJson(port, `/api/companies/${scope}/issues?${params}`,
    apiKey ? { Authorization: `Bearer ${apiKey}` } : {});
  if (!Array.isArray(result)) throw Error();
  const rows: IslandSources['paperclip']['issues'] = [];
  for (const row of result) {
    if (!record(row) || row.companyId !== scope || (row.scope !== undefined && row.scope !== 'board')) continue;
    const title = display(row.title, 180, apiKey);
    const identifier = display(row.identifier ?? row.id, 64, apiKey);
    const status = display(row.status, 40, apiKey);
    if (title && identifier && status) rows.push({ identifier, title, status });
    if (rows.length === limit) break;
  }
  return rows;
}

async function memories({ port, scope, apiKey }: Source, query: string) {
  const result = await localJson(port, '/api/v1/search/find', {
    'Content-Type': 'application/json',
    ...(apiKey && { 'X-API-Key': apiKey }),
  }, JSON.stringify({ query, target_uri: scope, limit }));
  if (!record(result) || result.status !== 'ok' || !record(result.result)) throw Error();
  const { memories, resources } = result.result;
  if (!Array.isArray(memories) && !Array.isArray(resources)) throw Error();
  const rows: IslandSources['openviking']['memories'] = [];
  for (const group of [memories, resources]) {
    if (!Array.isArray(group)) continue;
    for (const row of group) {
      if (!record(row) || typeof row.uri !== 'string') continue;
      const uri = row.uri;
      if (uri !== scope && !uri.startsWith(scope + '/')) continue;
      if (uri.length > 512 || /[\\%?#\x00-\x1f\x7f]/.test(uri) || /\/{1,2}\.{1,2}(?:\/|$)/.test(uri)) continue;
      const abstract = display(row.abstract, 320, apiKey);
      if (abstract) rows.push({ uri: display(uri, 512, apiKey), abstract });
      if (rows.length === limit) return rows;
    }
  }
  return rows;
}

async function lookup<T>(
  config: unknown, key: 'companyId' | 'targetUri', query: string,
  search: (source: Source, query: string) => Promise<T[]>,
): Promise<{ state: IslandSourceState; rows: T[] }> {
  if (config === undefined) return { state: 'off', rows: [] };
  try {
    const service = source(config, key);
    if (!query) return { state: 'ready', rows: [] };
    if (query.length > 200 || /[\x00-\x1f\x7f]/.test(query)) throw Error();
    return { state: 'ok', rows: await search(service, query) };
  } catch {
    return { state: 'unavailable', rows: [] };
  }
}

export async function islandSources(companyId: string, query: string): Promise<IslandSources> {
  let config;
  try {
    config = await mapping(companyId);
  } catch {
    return { paperclip: { state: 'unavailable', issues: [] }, openviking: { state: 'unavailable', memories: [] } };
  }
  const term = query.trim();
  const [paperclip, openviking] = await Promise.all([
    lookup(config.paperclip, 'companyId', term, issues),
    lookup(config.openviking, 'targetUri', term, memories),
  ]);
  return {
    paperclip: { state: paperclip.state, issues: paperclip.rows },
    openviking: { state: openviking.state, memories: openviking.rows },
  };
}

// Resolve the selected search hit again under the current mapping. A URI supplied
// by the browser alone is never permission to read a different company folder.
export async function readIslandMemory(id:string,query:string,uri:string) {
  if(!officeId.test(id) || !query.trim() || query.length>200 || uri.length>512 ||
    /[\\%?#\x00-\x1f\x7f]/.test(uri) || /\/{1,2}\.{1,2}(?:\/|$)/.test(uri)) return;
  const config=await mapping(id);
  const target=source(config.openviking,'targetUri');
  if(!uri.startsWith(target.scope+'/') || !(await memories(target,query)).some(m=>m.uri===uri)) return;
  const data=await localJson(target.port,'/api/v1/content/read?'+new URLSearchParams({uri}),
    target.apiKey?{'X-API-Key':target.apiKey}:{});
  if(!record(data) || data.status!=='ok') return;
  const value=typeof data.result==='string'?data.result:
    record(data.result) && (!data.result.uri || data.result.uri===uri)?data.result.content:undefined;
  const content=display(value,4000,target.apiKey);
  return content?{uri,content}:undefined;
}
