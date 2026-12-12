import { h, setHidden, setText } from './dom';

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
  private readonly status = h('p', { class: 'ui-muted', role: 'status' });
  readonly el = h('details', { class: 'ui-qubit-tasks', hidden: true },
    h('summary', { text: 'Office tasks' }), this.status, this.list);
  private id: string | null = null;
  private controller = new AbortController();
  private timer?: ReturnType<typeof setTimeout>;
  private revision = '';
  private busy = false;

  constructor() {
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
    setText(this.status, '');
    if (this.id && this.el.open) void this.poll(this.id, this.controller.signal);
  }

  private url(id: string): string {
    return `/api/agents/${encodeURIComponent(id)}/qubit-tasks`;
  }

  private async poll(id: string, signal: AbortSignal): Promise<void> {
    try {
      if (!this.busy) {
        const response = await fetch(this.url(id), { signal, cache: 'no-store' });
        if (!response.ok) throw new Error('Office tasks are unavailable.');
        const { tasks } = await response.json() as { tasks: Task[] };
        if (signal.aborted || this.busy) return;
        this.render(tasks);
      }
    } catch (error) {
      if (!signal.aborted) setText(this.status, error instanceof Error ? error.message : 'Office tasks are unavailable.');
    } finally {
      if (!signal.aborted) this.timer = setTimeout(() => void this.poll(id, signal), 2000);
    }
  }

  private render(tasks: Task[]): void {
    const revision = JSON.stringify(tasks);
    if (revision === this.revision) return;
    this.revision = revision;
    setText(this.status, tasks.length ? '' : 'No tasks assigned to this agent yet.');
    const button = (label: string, task: Task, action: TaskAction) =>
      h('button', { type: 'button', class: 'ui-btn', text: label, on: { click: () => void this.act(task, action) } });
    this.list.replaceChildren(...tasks.map((task) => h('li', {},
      h('span', { text: `#${task.id} · ${taskStatus(task)}` }),
      (task.run_result === 'CANCELLED_UNPRICED' || task.recovery === 'interrupted') && task.run_id
        ? h('code', { text: task.run_id, title: 'Run receipt ID' }) : null,
      task.active && !task.stopping && button('Stop task', task, 'stop'),
      !task.active && !task.run_id && !task.turns_used && RUNNABLE.has(task.status) && button('Run task', task, 'run'),
      task.status === 'review' && task.reviewer_id === null && button('Accept', task, 'accept'),
      task.status === 'review' && task.reviewer_id === null && button('Reject', task, 'reject'),
    )));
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
    const signal = this.controller.signal;
    const payload = { task_id: task.id, action, note };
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
      const result = await post(approval.confirmation_id);
      const data = await result.json();
      if (!result.ok || !data.ok) throw new Error(data.detail || data.code || data.error || 'Could not submit the task action.');
      if (!signal.aborted) {
        const message = action === 'stop' ? 'Stop requested.' : action === 'run' ? 'Task submitted.' : 'Review recorded.';
        setText(this.status, message);
      }
    } catch (error) {
      if (!signal.aborted) setText(this.status, error instanceof Error ? error.message : 'Task action failed.');
    } finally {
      if (!signal.aborted) this.busy = false;
    }
  }
}
