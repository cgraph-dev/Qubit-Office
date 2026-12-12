import { h, setHidden, setText } from './dom';

export class QubitTerminalLink {
  readonly el: HTMLDivElement;
  private readonly status = h('p', { class: 'ui-muted', attrs: { role: 'status' } });
  private readonly link = h('a', {
    class: 'ui-btn', hidden: true, text: 'Open in Qubit dashboard',
    attrs: { target: '_blank', rel: 'noopener noreferrer' },
  });
  private readonly refresh = h('button', {
    type: 'button', class: 'ui-btn', text: 'Find Qubit session',
    on: { click: () => void this.load() },
  });
  private agentId: string | null = null;
  private pending?: AbortController;

  constructor() {
    this.el = h('div', { hidden: true }, this.link, this.refresh, this.status);
  }

  bind(agentId: string | null): void {
    if (agentId === this.agentId) return;
    this.agentId = agentId;
    this.pending?.abort();
    setHidden(this.el, !agentId);
    setHidden(this.link, true);
    this.link.removeAttribute('href');
    setText(this.status, '');
    if (agentId) void this.load();
  }

  private async load(): Promise<void> {
    if (!this.agentId) return;
    this.pending?.abort();
    const request = new AbortController();
    this.pending = request;
    this.refresh.disabled = true;
    setText(this.status, 'Checking Qubit session…');
    try {
      const result = await fetch(`/api/agents/${encodeURIComponent(this.agentId)}/qubit-session`, {
        signal: request.signal, cache: 'no-store',
      });
      if (!result.ok) throw new Error('Qubit session unavailable');
      const { terminalUrl } = await result.json() as { terminalUrl: string | null };
      if (request.signal.aborted) return;
      if (terminalUrl) {
        this.link.href = terminalUrl;
        setHidden(this.link, false);
        setHidden(this.refresh, true);
        setText(this.status, '');
      } else {
        this.link.removeAttribute('href');
        setHidden(this.link, true);
        setHidden(this.refresh, false);
        setText(this.status, 'The dashboard terminal link appears after this agent starts its first Qubit turn.');
      }
    } catch {
      if (!request.signal.aborted) {
        setHidden(this.link, true);
        setHidden(this.refresh, false);
        setText(this.status, 'Qubit session unavailable. Try again.');
      }
    } finally {
      if (!request.signal.aborted) this.refresh.disabled = false;
    }
  }
}
