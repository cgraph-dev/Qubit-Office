import { h, setHidden, setText } from './dom';
import { tr } from '../../../shared/i18n';

type Task = {
  id: number;
  status: string;
  turns_used: number;
  reviewer_id: number | null;
  run_result: string | null;
  run_id?: string;
  receipt_status?: 'open' | 'settled' | 'halted' | null;
  recovery?: 'processing' | 'interrupted' | null;
  active: boolean;
  stopping?: boolean;
};

type Receipt = { run_id: string; started_at: number; model?: string; agent_name?: string; cap_cents?: number | null };
type ToolApproval = { task_id: number; request_id: string; description: string; command: string };
type ToolDecision = 'once' | 'deny';
type TaskChange = { task_id: number; action: TaskAction; note: string }
  | { run_id: string; action: 'settle'; cents: number; attested_as: 'entered' | 'limit' }
  | { task_id: number; action: 'tool-approval'; request_id: string; decision: ToolDecision };

type TaskAction = 'run' | 'stop' | 'accept' | 'reject';
const RUNNABLE = new Set(['open', 'running', 'fixing']);

function taskStatus(task: Task): string {
  if (task.stopping) return 'Stopping…';
  if (task.active || task.recovery === 'processing') return 'Running work request';
  if (task.recovery === 'interrupted') return task.receipt_status === 'open'
    ? 'Interrupted · usage needs review' : 'Interrupted · receipt retained';
  if (task.run_result === 'CANCELLED_UNPRICED') return 'Stopped · usage needs review';
  if (task.run_result === 'CANCELLED') return 'Stopped';
  if (task.status === 'review') return task.reviewer_id === null ? 'Awaiting your review' : 'Awaiting supervisor review';
  if (task.status === 'accepted') return 'Accepted';
  if (task.status === 'abandoned') return 'Closed';
  if (task.run_result && !['OK', 'REVIEW'].includes(task.run_result)) return `Run result: ${task.run_result}`;
  if (RUNNABLE.has(task.status) && !task.turns_used) return 'Queued';
  return task.turns_used ? 'Turn recorded. Review the conversation and receipt.' : task.status;
}

export class QubitTaskPanel {
  private readonly list = h('ul');
  private readonly receipts = h('section', { hidden: true });
  private readonly status = h('p', { class: 'ui-muted', role: 'status' });
  readonly el = h('details', { class: 'ui-qubit-tasks', hidden: true },
    h('summary', { text: 'Office tasks' }), this.status, this.receipts, this.list);
  private id: string | null = null;
  private controller = new AbortController();
  private timer?: ReturnType<typeof setTimeout>;
  private revision = '';
  private busy = false;

  constructor(private readonly scope?: {taskId:number; live:()=>boolean}) {
    this.el.addEventListener('toggle', () => this.restart());
  }

  bind(id: string | null): void {
    if (this.id === id) return;
    this.id = id;
    setHidden(this.el, !id);
    this.restart();
  }

  private restart(): void {
    this.controller.abort();
    this.controller = new AbortController();
    clearTimeout(this.timer);
    this.busy = false;
    this.revision = '';
    this.list.replaceChildren();
    this.receipts.replaceChildren();
    setHidden(this.receipts, true);
    setText(this.status, '');
    if (this.id && this.el.open) void this.poll(this.id, this.controller.signal);
  }

  private url(id: string): string {
    return `/api/agents/${encodeURIComponent(id)}/qubit-tasks`;
  }

  private async poll(id: string, signal: AbortSignal): Promise<void> {
    try {
      if(this.scope && (!this.el.isConnected || !this.scope.live())) {
        this.bind(null);
        return;
      }
      if (!this.busy) {
        const response = await fetch(this.url(id), { signal, cache: 'no-store' });
        if (!response.ok) throw new Error('Office tasks are unavailable.');
        const { tasks, receipts = [], tool_approvals = [] } = await response.json() as {
          tasks: Task[]; receipts?: Receipt[]; tool_approvals?: ToolApproval[];
        };
        if (signal.aborted || this.busy) return;
        if(this.scope){
          const rows=tasks.filter(t=>t.id===this.scope!.taskId);
          const match=rows.length===1 ? rows[0] : undefined;
          this.render(match?[match]:[],receipts.filter(r=>!!match?.run_id && r.run_id===match.run_id),
            tool_approvals.filter(a=>a.task_id===match?.id));
        } else this.render(tasks, receipts, tool_approvals);
      }
    } catch (error) {
      if (!signal.aborted) setText(this.status, error instanceof Error ? error.message : 'Office tasks are unavailable.');
    } finally {
      if (!signal.aborted) this.timer = setTimeout(() => void this.poll(id, signal), 2000);
    }
  }

  private render(tasks: Task[], receipts: Receipt[], approvals: ToolApproval[]): void {
    const revision = JSON.stringify([tasks, receipts, approvals]);
    if (revision === this.revision) return;
    this.revision = revision;
    setText(this.status, tasks.length ? '' : 'No tasks assigned to this agent yet.');
    setHidden(this.receipts, receipts.length === 0);
    this.receipts.replaceChildren(
      h('p', { text: 'Unsettled Office usage blocks new runs.' }),
      h('ul', {}, ...receipts.map((receipt) => h('li', {},
        h('span', { text: [receipt.run_id, receipt.agent_name, receipt.model,
          new Date(receipt.started_at * 1000).toLocaleString()].filter(Boolean).join(' · ') }),
        h('button', { type: 'button', class: 'ui-btn', text: 'Record charge',
          attrs: { 'aria-label': `Record charge for ${receipt.run_id}` },
          on: { click: () => this.settle(receipt.run_id) } }),
        typeof receipt.cap_cents === 'number' && receipt.cap_cents > 0
          ? h('button', { type: 'button', class: 'ui-btn', text: `Book cap · ${this.usd(receipt.cap_cents)}`,
            attrs: { 'aria-label': `Book cap for ${receipt.run_id}` },
            on: { click: () => this.settle(receipt.run_id, receipt.cap_cents!) } })
          : null,
      ))),
    );
    const button = (label: string, task: Task, action: TaskAction) =>
      h('button', { type: 'button', class: 'ui-btn', text: label, on: { click: () => void this.act(task, action) } });
    this.list.replaceChildren(...tasks.map((task) => h('li', {},
      h('span', { text: `#${task.id} · ${taskStatus(task)}` }),
      (task.run_result === 'CANCELLED_UNPRICED' || task.recovery === 'interrupted') && task.run_id
        ? h('code', { text: task.run_id, title: 'Run receipt ID' }) : null,
      task.active && !task.stopping && button('Stop task', task, 'stop'),
      ...approvals.filter((approval) => approval.task_id === task.id).map((approval) =>
        h('section', { class: 'ui-qubit-tool-approval' },
          h('strong', { text: tr('A ferramenta precisa de aprovação') }),
          h('p', { text: approval.description }),
          approval.command ? h('p', {}, h('code', { text: approval.command })) : null,
          h('button', { type: 'button', class: 'ui-btn', text: tr('Permitir uma vez'),
            on: { click: () => void this.decide(approval, 'once') } }),
          h('button', { type: 'button', class: 'ui-btn', text: tr('Recusar execução'),
            on: { click: () => void this.decide(approval, 'deny') } }),
        )),
      !this.scope && !task.active && !task.run_id && !task.turns_used && RUNNABLE.has(task.status) && button('Run task', task, 'run'),
      task.status === 'review' && task.reviewer_id === null && button('Accept', task, 'accept'),
      task.status === 'review' && task.reviewer_id === null && button('Reject', task, 'reject'),
    )));
  }

  private async decide(approval: ToolApproval, decision: ToolDecision): Promise<void> {
    const id = this.id;
    if (!id || this.busy) return;
    await this.submit(id, {
      task_id: approval.task_id, request_id: approval.request_id, action: 'tool-approval', decision,
    }, decision === 'once' ? tr('Ferramenta permitida uma vez.') : tr('Execução recusada.'));
  }

  private async act(task: Task, action: TaskAction): Promise<void> {
    const id = this.id;
    if (!id || this.busy) return;
    const note = action === 'reject' ? window.prompt('Why are you rejecting this result?')?.trim() : '';
    if (action === 'reject' && !note) return;
    const questions: Record<TaskAction, string> = {
      run: `Run Qubit task #${task.id}? This can use provider credits.`,
      stop: `Stop Qubit task #${task.id}?`,
      accept: `Accept Qubit task #${task.id}?`,
      reject: `Reject Qubit task #${task.id} and record your note?`,
    };
    if (!window.confirm(questions[action])) return;
    const message = action === 'stop' ? 'Stop requested.' : action === 'run' ? 'Task submitted.' : 'Review recorded.';
    await this.submit(id, { task_id: task.id, action, note: note ?? '' }, message);
  }

  private usd(cents: number): string {
    return `USD ${(cents / 100).toFixed(2)}`;
  }

  private settle(runId: string, cap?: number): void {
    const id = this.id;
    if (!id || this.busy) return;
    if (cap !== undefined) {
      if (!window.confirm(`Book the recorded cap of ${this.usd(cap)} for ${runId}? The ledger will label it as the cap because the provider charge is unknown.`)) return;
      void this.submit(id, { run_id: runId, action: 'settle', cents: cap, attested_as: 'limit' }, 'Recorded cap booked.');
      return;
    }
    const amount = window.prompt(`Enter the provider charge for ${runId} in USD (for example 1.25).`)?.trim();
    if (amount === undefined) return;
    if (!/^\d{1,10}(?:\.\d{1,2})?$/.test(amount)) {
      setText(this.status, 'Enter the USD charge with up to two decimal places.');
      return;
    }
    const [dollars, fraction = ''] = amount.split('.');
    const cents = Number(dollars) * 100 + Number(fraction.padEnd(2, '0'));
    if (!window.confirm(`Record ${this.usd(cents)} for ${runId} as an owner-attested charge?`)) return;
    void this.submit(id, { run_id: runId, action: 'settle', cents, attested_as: 'entered' }, 'Charge recorded.');
  }

  private async submit(id: string, payload: TaskChange, message: string): Promise<void> {
    if(this.scope && (!this.el.isConnected || !this.scope.live())) return;
    const signal = this.controller.signal;
    const post = (approval?: string) => fetch(this.url(id), {
      method: 'POST', signal, headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...payload, confirmation_id: approval }),
    });
    this.busy = true;
    setText(this.status, 'Submitting…');
    try {
      const stage = await post();
      const approval = await stage.json();
      if (stage.status !== 409 || typeof approval.confirmation_id !== 'string') {
        throw new Error(approval.code || approval.error || 'Could not prepare the task action.');
      }
      if(this.scope && (!this.el.isConnected || !this.scope.live())) return;
      const result = await post(approval.confirmation_id);
      const data = await result.json();
      if (!result.ok || !data.ok) throw new Error(data.detail || data.code || data.error || 'Could not submit the task action.');
      if (!signal.aborted) setText(this.status, message);
    } catch (error) {
      if (!signal.aborted) setText(this.status, error instanceof Error ? error.message : 'Task action failed.');
    } finally {
      if (!signal.aborted) this.busy = false;
    }
  }
}
