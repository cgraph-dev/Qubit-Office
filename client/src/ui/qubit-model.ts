import { h, setHidden, setText } from './dom';

type ModelChoice = { provider: string; model: string };
type ModelInfo = ModelChoice & {
  inherits: boolean;
  providers: { slug: string; models?: string[] }[];
};

export class QubitModelPicker {
  readonly el: HTMLDivElement;
  private readonly select = h('select', { attrs: { 'aria-label': 'Qubit model' } });
  private readonly save = h('button', { type: 'button', class: 'ui-btn', text: 'Save model' });
  private readonly status = h('p', { class: 'ui-muted', attrs: { role: 'status' } });
  private readonly panel: HTMLDivElement;
  private agentId: string | null = null;
  private choices: ModelChoice[] = [];
  private request = new AbortController();

  constructor() {
    this.save.addEventListener('click', () => void this.saveModel());
    this.panel = h('div', {}, this.select, this.save, this.status);
    setHidden(this.panel, true);
    this.el = h('div', { hidden: true },
      h('button', { type: 'button', class: 'ui-btn', text: 'Qubit model', on: { click: () => void this.load() } }),
      this.panel,
    );
  }

  bind(agentId: string | null): void {
    if (this.agentId === agentId) return;
    this.agentId = agentId;
    this.request.abort();
    this.request = new AbortController();
    setHidden(this.el, !agentId);
    setHidden(this.panel, true);
  }

  private url(id: string): string {
    return `/api/agents/${encodeURIComponent(id)}/qubit-model`;
  }

  private async load(): Promise<void> {
    if (!this.agentId) return;
    const signal = this.request.signal;
    setHidden(this.panel, false);
    this.save.disabled = true;
    setText(this.status, 'Loading Qubit models…');
    try {
      const response = await fetch(this.url(this.agentId), { signal });
      if (!response.ok) throw new Error('Qubit models are unavailable');
      const info: ModelInfo = await response.json();
      if (signal.aborted) return;
      const choices = [
        { provider: '', model: '' },
        ...info.providers.flatMap(({ slug, models }) => (models ?? [])
          .filter((model) => typeof model === 'string').map((model) => ({ provider: slug, model }))),
      ];
      let current = choices.findIndex((choice) => choice.provider === info.provider && choice.model === info.model);
      if (current < 0) current = choices.push({ provider: info.provider, model: info.model }) - 1;
      this.choices = choices;
      this.select.replaceChildren(...choices.map((choice, index) =>
        h('option', { attrs: { value: String(index) }, text: this.label(choice) })));
      this.select.value = String(current);
      this.save.disabled = false;
      setText(this.status, '');
    } catch (error) {
      if (!signal.aborted) setText(this.status, error instanceof Error ? error.message : 'Qubit models are unavailable');
    }
  }

  private label(choice: ModelChoice): string {
    return choice.model ? `${choice.provider} · ${choice.model}` : 'Use profile default';
  }

  private async saveModel(): Promise<void> {
    const id = this.agentId;
    const choice = this.choices[Number(this.select.value)];
    if (!id || !choice || !window.confirm(`Set this Qubit agent to ${this.label(choice)}?`)) return;

    const signal = this.request.signal;
    const post = (body: ModelChoice & { confirmation_id?: string }) => fetch(this.url(id), {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal,
    });
    this.save.disabled = true;
    setText(this.status, 'Saving Qubit model…');
    try {
      const staged = await post(choice);
      const approval = await staged.json();
      if (staged.status !== 409 || typeof approval.confirmation_id !== 'string' || !approval.confirmation_id) {
        throw new Error(approval.detail || approval.code || 'Qubit did not stage the model change');
      }
      const saved = await post({ ...choice, confirmation_id: approval.confirmation_id });
      const result = await saved.json();
      if (!saved.ok || result.ok !== true) throw new Error(result.detail || result.code || 'Qubit could not save the model');
      if (!signal.aborted) setText(this.status, `Saved: ${this.label(result)}`);
    } catch (error) {
      if (!signal.aborted) setText(this.status, error instanceof Error ? error.message : 'Qubit could not save the model');
    } finally {
      if (!signal.aborted) this.save.disabled = false;
    }
  }
}
