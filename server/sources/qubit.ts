import type { Activity, AgentInfo, RoomInfo, SourceInfo } from '../../shared/types';
import type { Office } from '../model/office';
import type { AgentSource } from './source';

const OFFICE_STATES = new Set(['working', 'waiting', 'idle', 'shell', 'done', 'offline']);

type Roster = { ok: true; profile: string; rooms: RoomInfo[]; agents: AgentInfo[] };

export class QubitSource implements AgentSource {
  readonly provider = 'qubit' as const;
  private timer?: ReturnType<typeof setTimeout>;
  private controller?: AbortController;
  private count = 0;
  private connected = false;
  private error = 'Waiting for Qubit';
  private previous = '';

  constructor(
    private readonly office: Office,
    private readonly address: string,
    private readonly token: string,
    readonly profile: string,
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
    return [{
      label: `Qubit · ${this.profile}`, provider: this.provider, path: '',
      sessions: this.count, ok: this.connected,
      ...(this.connected ? {} : { error: this.error }),
    }];
  }

  transcriptPathOf(): undefined {
    return undefined;
  }

  private async fetchBridge(path: string, signal?: AbortSignal, body?: unknown): Promise<Response> {
    const url = new URL(this.address);
    if (url.protocol !== 'http:' || !['127.0.0.1', 'localhost', '[::1]'].includes(url.hostname)
        || url.username || url.password || url.pathname !== '/' || url.search || url.hash) {
      throw new Error('Qubit bridge requires a loopback HTTP address');
    }
    if (this.token.length < 32) throw new Error('Qubit bridge token is missing or invalid');
    url.pathname = `/api/office/v1/${path}`;
    url.searchParams.set('profile', this.profile);
    const timeout = AbortSignal.timeout(2500);
    return fetch(url, {
      headers: { 'X-Qubit-Office-Token': this.token },
      ...(body === undefined ? {} : { method: 'POST', body: JSON.stringify(body) }),
      redirect: 'error',
      signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
    });
  }

  private async request<T>(path: string, signal?: AbortSignal): Promise<T> {
    const response = await this.fetchBridge(path, signal);
    if (!response.ok) throw new Error(`Qubit bridge returned HTTP ${response.status}`);
    return await response.json() as T;
  }

  private seatId(agentId: string): string {
    const prefix = `qubit:${this.profile}:`;
    const seat = agentId.startsWith(prefix) ? agentId.slice(prefix.length) : '';
    if (!/^\d+$/.test(seat)) throw new Error('Unknown Qubit seat');
    return seat;
  }

  async model(agentId: string, change?: unknown): Promise<{ status: number; data: unknown }> {
    const response = await this.fetchBridge(`agents/${this.seatId(agentId)}/model`, undefined, change);
    return { status: response.status, data: await response.json() };
  }

  async session(agentId: string): Promise<{ terminalUrl: string | null }> {
    const result = await this.request<{ profile: string; session_id: string | null }>(
      `agents/${this.seatId(agentId)}/session`,
    );
    if (result.profile !== this.profile) throw new Error('Unexpected Qubit profile');
    if (!result.session_id) return { terminalUrl: null };
    if (!/^office-[a-f0-9]{32}$/.test(result.session_id)) throw new Error('Unexpected Qubit session');
    const terminal = new URL('/chat', this.address);
    terminal.searchParams.set('resume', result.session_id);
    terminal.searchParams.set('profile', this.profile);
    return { terminalUrl: terminal.href };
  }

  async send(agentId: string, change: unknown): Promise<{ status: number; data: unknown }> {
    const response = await this.fetchBridge(`agents/${this.seatId(agentId)}/message`, undefined, change);
    return { status: response.status, data: await response.json() };
  }

  async history(agentId: string): Promise<Activity[]> {
    const seat = this.seatId(agentId);
    const result = await this.request<{ history: { id: string; text: string; at: number }[] }>(`agents/${seat}`);
    return result.history.map((item) => ({
      id: `${agentId}:${item.id}`, kind: 'other', icon: '·', text: item.text, at: item.at,
    }));
  }

  private async poll(signal: AbortSignal): Promise<void> {
    try {
      const roster = await this.request<Roster>('snapshot', signal);
      if (signal.aborted) return;
      if (roster.ok !== true || roster.profile !== this.profile
          || !Array.isArray(roster.rooms) || !Array.isArray(roster.agents)) {
        throw new Error('Unexpected Qubit snapshot');
      }
      const prefix = `qubit:${this.profile}:`;
      const rooms = roster.rooms.map((room) => ({ ...room, id: prefix + room.id }));
      const agents = roster.agents.map((agent) => ({
        ...agent,
        id: prefix + agent.id,
        roomId: prefix + agent.roomId,
        account: `Qubit · ${this.profile}`,
        provider: this.provider,
        status: OFFICE_STATES.has(agent.status) ? agent.status : 'idle' as const,
        activity: undefined,
        canMessage: agent.status !== 'offline',
      }));
      const next = JSON.stringify([rooms, agents]);
      const changed = !this.connected || next !== this.previous;
      this.connected = true;
      this.count = agents.length;
      this.previous = next;
      if (changed) this.office.setQubitRoster(rooms, agents);
    } catch (error) {
      if (signal.aborted) return;
      const message = error instanceof Error ? error.message : 'Qubit bridge unavailable';
      const changed = this.connected || this.error !== message;
      this.connected = false;
      this.error = message;
      this.count = 0;
      this.previous = '';
      if (changed) this.office.setQubitRoster([], []);
    } finally {
      if (!signal.aborted) this.timer = setTimeout(() => void this.poll(signal), 3000);
    }
  }
}
