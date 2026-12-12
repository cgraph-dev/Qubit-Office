import { h, setHidden, setText } from './dom';

type ModelChoice = { provider: string; model: string };
type ModelRequest = ModelChoice & { state: string };
type Provider = { slug: string; name?: string; label?: string; models?: string[] };
type ModelInfo = ModelChoice & {
  inherits: boolean;
  providers: Provider[];
  target?: 'chat';
  terminal_model_request?: ModelRequest | null;
};

const option = (value: string, label = value) => h('option', { attrs: { value }, text: label });

export class QubitModelPicker {
  readonly el: HTMLDivElement;
  private readonly provider = h('select', { attrs: { 'aria-label': 'Provider' } });
  private readonly filter = h('input', { type: 'search', attrs: { 'aria-label': 'Filter models', placeholder: 'Filter models' } });
  private readonly model = h('select', { attrs: { 'aria-label': 'Model', size: 7 } });
  private readonly save = h('button', { type: 'button', class: 'ui-btn', text: 'Save model' });
  private readonly retry = h('button', { type: 'button', class: 'ui-btn', text: 'Retry', hidden: true });
  private readonly agent = h('p', { class: 'ui-muted' });
  private readonly current = h('p');
  private readonly pending = h('p', { class: 'ui-muted' });
  private readonly status = h('p', { class: 'ui-muted', role: 'status' });
  private readonly fields = h('div', { class: 'ui-qubit-model__fields' },
    h('label', {}, 'Provider', this.provider),
    h('label', {}, 'Model', this.filter, this.model),
  );
  private readonly dialog: HTMLDialogElement;
  private agentId: string | null = null;
  private info: ModelInfo | null = null;
  private busy = false;
  private request = new AbortController();

  constructor() {
    this.dialog = h('dialog', { class: 'ui-dialog ui-qubit-model', attrs: { 'aria-label': 'Model & provider' } },
      h('header', { class: 'ui-dialog__head' }, h('h2', { text: 'Model & provider' }),
        h('button', { type: 'button', class: 'ui-btn', text: 'Close', on: { click: () => this.dialog.close() } })),
      h('div', { class: 'ui-dialog__body' }, this.agent, this.current, this.pending, this.fields,
        h('div', { class: 'ui-qubit-model__actions' }, this.save, this.retry), this.status),
    );
    this.dialog.addEventListener('close', () => {
      if (!this.dialog.open) this.request.abort();
    });
    this.provider.addEventListener('change', () => {
      this.filter.value = '';
      this.renderModels();
    });
    this.filter.addEventListener('input', () => this.renderModels(this.model.value));
    this.model.addEventListener('change', () => this.updateControls());
    this.save.addEventListener('click', () => void this.saveModel());
    this.retry.addEventListener('click', () => void this.load());
    this.el = h('div', { hidden: true },
      h('button', { type: 'button', class: 'ui-btn', text: 'Model & provider', on: { click: () => {
        if (!this.dialog.open) this.dialog.showModal();
        void this.load();
      } } }),
      this.dialog,
    );
  }

  bind(agentId: string | null, name = ''): void {
    setText(this.agent, name);
    if (this.agentId === agentId) return;
    this.agentId = agentId;
    this.request.abort();
    if (this.dialog.open) this.dialog.close();
    setHidden(this.el, !agentId);
  }

  private url(id: string): string {
    return `/api/agents/${encodeURIComponent(id)}/qubit-model`;
  }

  private async load(): Promise<void> {
    if (!this.agentId) return;
    this.request.abort();
    this.request = new AbortController();
    const { signal } = this.request;
    this.info = null;
    this.busy = true;
    setHidden(this.retry, true);
    this.updateControls();
    this.renderCurrent();
    setText(this.status, 'Loading Qubit models…');
    try {
      const response = await fetch(this.url(this.agentId), { signal, cache: 'no-store' });
      const info = await response.json();
      if (!response.ok || !Array.isArray(info.providers)) {
        throw new Error(info.detail || info.error || 'Qubit models are unavailable');
      }
      if (signal.aborted) return;
      this.info = info;
      const selection = this.pendingChoice(info) ?? info;
      const providers: Provider[] = info.providers.filter(({ slug }: Provider) => typeof slug === 'string' && slug);
      this.provider.replaceChildren(
        option('', info.target === 'chat' ? 'Choose a provider' : 'Use profile default'),
        ...providers.map(({ slug, name, label }) => option(slug, name || label || slug)),
      );
      this.provider.value = providers.some(({ slug }) => slug === selection.provider) ? selection.provider : '';
      this.filter.value = '';
      this.renderModels(selection.model);
      this.renderCurrent();
      setText(this.status, providers.length ? '' : 'No providers are available in this Qubit profile.');
    } catch (error) {
      if (!signal.aborted) {
        setHidden(this.retry, false);
        setText(this.status, error instanceof Error ? error.message : 'Qubit models are unavailable');
      }
    } finally {
      if (!signal.aborted) {
        this.busy = false;
        this.updateControls();
      }
    }
  }

  private pendingChoice(info: ModelInfo): ModelRequest | null {
    const request = info.terminal_model_request;
    return request?.state === 'queued' ? request : null;
  }

  private label(choice: ModelChoice): string {
    return choice.model ? [choice.provider, choice.model].filter(Boolean).join(' · ') : 'Use profile default';
  }

  private renderCurrent(): void {
    const info = this.info;
    setText(this.current, info
      ? `Current model: ${info.model || info.inherits ? this.label(info) : 'Unavailable'}` : '');
    const request = info?.terminal_model_request;
    const messages: Record<string, string> = {
      queued: 'Requested for the next turn',
      confirmation_required: 'Terminal confirmation required',
      context_refused: 'Model could not meet the terminal context requirement',
      failed: 'Model change failed',
    };
    const message = request && messages[request.state];
    setText(this.pending, request && message ? `${message}: ${this.label(request)}` : '');
    setHidden(this.pending, !message);
  }

  private renderModels(selected = ''): void {
    const provider = this.info?.providers.find(({ slug }) => slug === this.provider.value);
    const filter = this.filter.value.trim().toLowerCase();
    const models = [...new Set((provider?.models ?? []).filter((model) =>
      typeof model === 'string' && model.toLowerCase().includes(filter)))];
    this.model.replaceChildren(...models.map((model) => option(model)));
    this.model.value = models.includes(selected) ? selected : '';
    this.updateControls();
  }

  private updateControls(): void {
    const provider = this.provider.value;
    setHidden(this.fields, !this.info);
    this.provider.disabled = this.busy;
    this.model.disabled = this.filter.disabled = this.busy || !provider;
    this.save.disabled = this.busy || !this.info || (provider ? !this.model.value : this.info.target === 'chat');
  }

  private async saveModel(): Promise<void> {
    const id = this.agentId;
    const info = this.info;
    if (!id || !info || this.save.disabled) return;
    const choice = { provider: this.provider.value, model: this.model.value };
    if (!window.confirm(`Set this Qubit agent to ${this.label(choice)}?`)) return;

    const { signal } = this.request;
    const post = (body: ModelChoice & { confirmation_id?: string; confirm_expensive_model?: boolean }) => fetch(this.url(id), {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal,
    });
    const commit = async (confirmExpensive = false) => {
      const payload = { ...choice, ...(confirmExpensive ? { confirm_expensive_model: true } : {}) };
      const staged = await post(payload);
      const approval = await staged.json();
      if (staged.status !== 409 || typeof approval.confirmation_id !== 'string' || !approval.confirmation_id) {
        throw new Error(approval.detail || approval.error || approval.code || 'Qubit did not stage the model change');
      }
      const saved = await post({ ...payload, confirmation_id: approval.confirmation_id });
      const result = await saved.json();
      if (!saved.ok || (result.ok !== true && result.confirm_required !== true)) {
        throw new Error(result.detail || result.error || result.code || 'Qubit could not save the model');
      }
      return result;
    };
    this.busy = true;
    this.updateControls();
    setText(this.status, 'Saving Qubit model…');
    try {
      let result = await commit();
      if (signal.aborted) return;
      if (result.confirm_required === true) {
        if (!window.confirm(result.confirm_message || 'Confirm this model selection?')) {
          setText(this.status, 'Model change cancelled.');
          return;
        }
        result = await commit(true);
      }
      if (signal.aborted) return;
      if (result.ok !== true) throw new Error('Qubit could not save the model');
      if (info.target === 'chat') {
        info.terminal_model_request = result.terminal_model_request;
        setText(this.status, 'Selection queued.');
      } else {
        info.provider = result.provider;
        info.model = result.model;
        info.inherits = result.inherits;
        setText(this.status, 'Model saved for this worker.');
      }
      this.renderCurrent();
    } catch (error) {
      if (!signal.aborted) setText(this.status, error instanceof Error ? error.message : 'Qubit could not save the model');
    } finally {
      if (!signal.aborted) {
        this.busy = false;
        this.updateControls();
      }
    }
  }
}
