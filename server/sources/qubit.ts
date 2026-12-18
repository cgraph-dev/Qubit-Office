import {execFile} from 'node:child_process';
import {homedir} from 'node:os';
import {join} from 'node:path';
import {promisify} from 'node:util';
import type {CityRuntime} from '../../shared/city-runtime';
import { recruits, residentLook } from '../../shared/residents';
import { maskSecrets } from '../../shared/activity';
import type { Activity, AgentInfo, RoomInfo, SourceInfo, TerminalInit } from '../../shared/types';
import type { Office } from '../model/office';
import type { AgentSource } from './source';
import { requestQubitSocket, type QubitConnection } from './qubit-discovery';

const OFFICE_STATES = new Set(['working', 'waiting', 'idle', 'shell', 'done', 'offline']);

// The tower also reports the animation of the last live provider event.
// A tool call or a trip to a meeting is still work, never a leisure break.
export function officeStatus(state?: string): AgentInfo['status'] {
  if (state && OFFICE_STATES.has(state)) return state as AgentInfo['status'];
  switch (state) {
    case 'walking': case 'carrying': case 'glow': case 'meeting': case 'settling':
      return 'working';
    case 'paused': case 'blocked': case 'stopped': case 'walking_to_manager':
      return 'waiting';
    default: return 'idle';
  }
}

type ChatSession = {
  status?: string;
  id: string;
  source: string;
  model?: string;
  started_at: number;
  last_active: number;
  tool_call_count: number;
  input_tokens: number;
  output_tokens: number;
};

type Roster = { ok: true; profile: string; rooms: RoomInfo[]; agents: AgentInfo[]; sessions?: ChatSession[] };

export class QubitSource implements AgentSource {
  readonly provider = 'qubit' as const;
  private timer?: ReturnType<typeof setTimeout>;
  private controller?: AbortController;
  private count = 0;
  private connected = false;
  private error = 'Waiting for Qubit';
  private previous = '';
  private connection?: QubitConnection;

  constructor(
    private readonly office: Office,
    private readonly connections: () => QubitConnection[],
    private readonly manual: boolean,
  ) {}

  start(): void {
    if (this.controller) return;
    this.controller = new AbortController();
    void this.poll(this.controller.signal);
  }

  stop(): void {
    this.controller?.abort();
    this.controller = undefined;
    clearTimeout(this.timer);
  }

  sources(): SourceInfo[] {
    if (!this.connection && !this.manual) return [];
    return [{
      label: this.connection ? `Qubit · ${this.connection.profile}` : 'Qubit', provider: this.provider, path: '',
      sessions: this.count, ok: this.connected,
      ...(this.connected ? {} : { error: this.error }),
    }];
  }

  transcriptPathOf(): undefined {
    return undefined;
  }

  private async fetchBridge(path: string, signal?: AbortSignal, body?: unknown, connection = this.connection): Promise<Response> {
    if (!connection) throw new Error('Waiting for Qubit');
    const url = new URL(connection.address);
    if (url.protocol !== 'http:' || !['127.0.0.1', 'localhost', '[::1]'].includes(url.hostname)
        || url.username || url.password || url.pathname !== '/' || url.search || url.hash) {
      throw new Error('Qubit bridge requires a loopback HTTP address');
    }
    url.pathname = `/api/office/v1/${path}`;
    url.searchParams.set('profile', connection.profile);
    const timeout = AbortSignal.timeout(2500);
    const requestSignal = signal ? AbortSignal.any([signal, timeout]) : timeout;
    const encoded = body === undefined ? undefined : JSON.stringify(body);
    if (connection.socketPath) return requestQubitSocket(connection.socketPath, url.pathname + url.search, requestSignal, encoded);
    if (!connection.token || connection.token.length < 32) throw new Error('Qubit bridge token is missing or invalid');
    return fetch(url, {
      headers: { 'X-Qubit-Office-Token': connection.token },
      ...(encoded === undefined ? {} : { method: 'POST', body: encoded }),
      redirect: 'error',
      signal: requestSignal,
    });
  }

  private async request<T>(path: string, signal?: AbortSignal): Promise<T> {
    const response = await this.fetchBridge(path, signal);
    if (!response.ok) throw new Error(`Qubit bridge returned HTTP ${response.status}`);
    return await response.json() as T;
  }

  private reading?: Promise<CityRuntime>;

  async runtime(): Promise<CityRuntime> {
    const connection = this.connection;
    if (!this.connected || this.manual || !connection?.socketPath) throw Error('Local Qubit required');
    if (!this.reading) this.reading = this.readRuntime(connection).finally(() => { this.reading = undefined; });
    const data = await this.reading;
    if (!this.connected || connection.socketPath !== this.connection?.socketPath ||
        data.profile !== connection.profile) throw Error('Qubit profile changed');
    return data;
  }

  private async readRuntime(connection: QubitConnection): Promise<CityRuntime> {
    const response = await this.fetchBridge('city-runtime', undefined, undefined, connection);
    let data;
    if (response.status === 404 && connection.profile === 'default') {
      // Older local listeners can stay online during an upgrade. No arguments from HTTP.
      const {stdout} = await promisify(execFile)(join(homedir(), '.local/bin/qubit'),
        ['office','city-runtime'], {timeout:10000, maxBuffer:1024*1024});
      data = JSON.parse(stdout);
    } else {
      if (!response.ok) throw Error('Runtime unavailable');
      data = await response.json();
    }
    if (data?.schema !== 'city-runtime/1') throw Error('Unsupported runtime');
    return data;
  }

  private seatId(agentId: string): string {
    const prefix = `qubit:${this.connection?.profile}:`;
    const seat = agentId.startsWith(prefix) ? agentId.slice(prefix.length) : '';
    if (!/^\d+$/.test(seat)) throw new Error('Unknown Qubit seat');
    return seat;
  }

  async model(agentId: string, change?: unknown): Promise<{ status: number; data: unknown }> {
    const chat = this.office.detail(agentId)?.agent;
    const path = chat?.qubitSession
      ? `chats/${encodeURIComponent(chat.sessionId)}/model`
      : `agents/${this.seatId(agentId)}/model`;
    const response = await this.fetchBridge(path, undefined, change);
    return { status: response.status, data: await response.json() };
  }

  async preview(agentId: string): Promise<string> {
    const { text } = await this.request<{ text: string }>(`agents/${this.seatId(agentId)}/preview`);
    return typeof text === 'string' ? maskSecrets(text) : '';
  }

  async transcript(agentId: string): Promise<TerminalInit> {
    const chat = this.office.detail(agentId)?.agent;
    if (!this.connection || chat?.provider !== 'qubit'
        || !agentId.startsWith(`qubit:${this.connection.profile}:`)) {
      throw new Error('Unknown Qubit agent');
    }
    const path = chat.qubitSession
      ? `chats/${encodeURIComponent(chat.sessionId)}/transcript`
      : `agents/${this.seatId(agentId)}/transcript`;
    const transcript = await this.request<{
      messages: { id: number; role: 'user' | 'assistant'; timestamp: number; text: string }[];
      truncated: boolean;
    }>(path);
    return {
      agentId,
      truncated: transcript.truncated,
      entries: transcript.messages.map(({ id, role, timestamp, text }) => ({
        id: String(id), kind: role, at: timestamp * 1000, text: maskSecrets(text),
      })),
    };
  }

  async session(agentId: string): Promise<{ terminalUrl: string | null }> {
    const connection = this.connection;
    if (!connection) throw new Error('Qubit bridge unavailable');
    const chat = this.office.detail(agentId)?.agent;
    let sessionId: string | null;
    if (chat?.qubitSession) {
      sessionId = chat.sessionId;
    } else {
      const result = await this.request<{ profile: string; session_id: string | null }>(
        `agents/${this.seatId(agentId)}/session`,
      );
      if (result.profile !== connection.profile) throw new Error('Unexpected Qubit profile');
      sessionId = result.session_id;
    }
    if (!sessionId) return { terminalUrl: null };
    if (!/^[a-zA-Z0-9._:-]{1,80}$/.test(sessionId)) throw new Error('Unexpected Qubit session');
    const terminal = new URL('/chat', connection.address);
    terminal.searchParams.set('resume', sessionId);
    terminal.searchParams.set('profile', connection.profile);
    return { terminalUrl: terminal.href };
  }

  async hire(agentId: string, change: unknown): Promise<{ status: number; data: unknown }> {
    const seat = this.seatId(agentId);
    const response = await this.fetchBridge('agents/' + seat + '/hire', undefined, change);
    return { status: response.status, data: await response.json() };
  }

  async tasks(agentId: string, change?: unknown): Promise<{ status: number; data: unknown }> {
    const response = await this.fetchBridge(`agents/${this.seatId(agentId)}/tasks`, undefined, change);
    return { status: response.status, data: await response.json() };
  }

  async send(agentId: string, change: unknown): Promise<{ status: number; data: unknown }> {
    const response = await this.fetchBridge(`agents/${this.seatId(agentId)}/message`, undefined, change);
    return { status: response.status, data: await response.json() };
  }

  async history(agentId: string): Promise<Activity[]> {
    if (this.office.detail(agentId)?.agent.qubitSession) return [];
    const seat = this.seatId(agentId);
    const result = await this.request<{ history: { id: string; text: string; at: number }[] }>(`agents/${seat}`);
    return result.history.map((item) => ({
      id: `${agentId}:${item.id}`, kind: 'other', icon: '·', text: item.text, at: item.at,
    }));
  }

  private async poll(signal: AbortSignal): Promise<void> {
    try {
      const candidates = this.connections();
      if (this.connection) {
        const active = candidates.findIndex((item) => item.address === this.connection?.address
          && item.profile === this.connection?.profile && item.socketPath === this.connection?.socketPath);
        if (active > 0) candidates.unshift(...candidates.splice(active, 1));
      }
      let roster: Roster | undefined;
      let error: unknown = new Error('Waiting for Qubit');
      for (const candidate of candidates) {
        try {
          const response = await this.fetchBridge('snapshot', signal, undefined, candidate);
          if (!response.ok) throw new Error(`Qubit bridge returned HTTP ${response.status}`);
          const result = await response.json() as Roster;
          if (result.ok !== true || result.profile !== candidate.profile
              || !Array.isArray(result.rooms) || !Array.isArray(result.agents)) throw new Error('Unexpected Qubit snapshot');
          if (signal.aborted) return;
          this.connection = candidate;
          roster = result;
          break;
        } catch (failure) {
          if (signal.aborted) return;
          error = failure;
        }
      }
      if (!roster) throw error;
      const prefix = `qubit:${roster.profile}:`;
      const rooms = roster.rooms.map((room) => ({ ...room, id: prefix + room.id }));
      const accountId = `Qubit · ${roster.profile}`;
      const agents: AgentInfo[] = roster.agents.map((agent) => ({
        ...agent,
        id: prefix + agent.id,
        roomId: prefix + agent.roomId,
        account: accountId,
        provider: this.provider,
        status: officeStatus(agent.status),
        activity: undefined,
        canMessage: agent.status !== 'offline',
      }));
      for (const agent of agents) {
        const index = recruits.findIndex(([name]) => agent.cityResident === name);
        if (index >= 0 && !agent.custom) Object.assign(agent, residentLook(index));
      }
      const chats = (roster.sessions ?? []).filter((row) => /^[a-zA-Z0-9._:-]{1,80}$/.test(row.id));
      if (chats.length) {
        const roomId = prefix + 'recent-chats';
        rooms.push({ id: roomId, name: 'Qubit Chats', path: '', slot: rooms.length, seed: 847, createdAt: 0 });
        for (const chat of chats) {
          agents.push({
            id: prefix + 'chat:' + chat.id, sessionId: chat.id, roomId,
            provider: 'qubit', qubitSession: true, account: accountId,
            kind: 'main', name: `Qubit chat · ${chat.id.slice(-8)}`, role: 'Chat session',
            model: chat.model, look: 'm', status: officeStatus(chat.status), recent: [], tasks: [],
            startedAt: chat.started_at * 1000, lastEventAt: chat.last_active * 1000,
            statusSince: chat.last_active * 1000, seed: chat.id.length,
            stats: { toolCalls: chat.tool_call_count, tokensIn: chat.input_tokens, tokensOut: chat.output_tokens, subagents: 0 },
          });
        }
      }
      const next = JSON.stringify([rooms, agents]);
      const changed = !this.connected || next !== this.previous;
      this.connected = true;
      this.count = agents.length;
      this.previous = next;
      if (changed) this.office.setQubitRoster(rooms, agents, {
        id: accountId, provider: 'qubit', short: 'Q', name: 'Qubit',
        color: '#67d8e6', configDir: roster.profile, sessions: chats.length,
        qubitWorkers: roster.agents.length, usageStatus: 'disabled',
      });
    } catch (error) {
      if (signal.aborted) return;
      const message = error instanceof Error ? error.message : 'Qubit bridge unavailable';
      const changed = this.connected || this.error !== message;
      this.connected = false;
      this.connection = undefined;
      this.error = message;
      this.count = 0;
      this.previous = '';
      if (changed) this.office.setQubitRoster([], []);
    } finally {
      if (!signal.aborted) this.timer = setTimeout(() => void this.poll(signal), 3000);
    }
  }
}
