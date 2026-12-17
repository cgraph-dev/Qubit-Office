import { tr } from '../../../../shared/i18n';
import {
  blankCompany,
  backupCompany,
  restoreCompany,
  parseCompany,
  companyLimit,
  type Company,
  type CompanySummary,
  type CompanyDraft,
} from '../../../../shared/companies';
import { h } from '../dom';
import type { Rooms } from './desks';
import './companies.css';

import { businessConnection, chooseBusinessArea } from './business-access';
const button = (text: string, click: () => void) => h('button', { type: 'button', text, on: { click } });
const field = (label: string, control: HTMLElement) => h('label', {}, h('span', { text: label }), control);
const line = (key: string, max: number) =>
  h('input', { attrs: { name: key, maxlength: max, required: true, autocomplete: 'off' } });
const area = (key: string, max: number, rows: number) =>
  h('textarea', { attrs: { name: key, maxlength: max, rows } });

export function companyPanel(rooms: Rooms, locations: Map<string, string>, teams: Map<string, string>) {
  chooseBusinessArea((access) => editCompanies(rooms, locations, teams, businessConnection(access)));
}

export function editCompanies(
  rooms: Rooms,
  locations: Map<string, string>,
  teams: Map<string, string>,
  connection: ReturnType<typeof businessConnection>,
) {
  const { request, account } = connection;
  const title = account ? tr('Empresas de {0}', [account]) : tr('Área compartilhada');
  const expired = tr('Sessão encerrada. Exporte o rascunho e abra a conta novamente.');
  const dialog = h('dialog', { class: 'town-companies', attrs: { 'aria-label': title } });
  const status = h('span', { role: 'status' });
  const list = h('select', { attrs: { 'aria-label': title } });
  const name = line('name', 80),
    owner = line('owner', 80),
    workspace = line('workspace', 120);
  const brief = area('brief', 4000, 4),
    goal = area('goal', 1000, 3);
  const team = h('select', { attrs: { 'aria-label': tr('Departamento') } });
  const flags = h('div', { class: 'company-flags' });
  const plan = area('plan', 12000, 6);
  const picker = h('input', { type: 'file', hidden: true, attrs: { accept: '.json,application/json' } });
  const body = h('fieldset');
  const form = h('form');
  const source = h('select', { attrs: { 'aria-label': tr('Notas locais') } });
  const preview = h('div', { class: 'company-preview', hidden: true });
  const copy = button(tr('Comparar nota'), compare);
  const save = h('button', { type: 'submit', text: tr('Salvar') });
  const restore = button(tr('Restaurar cópia'), () => picker.click());
  const download = button(tr('Exportar'), exportFile);
  const close = button(account ? tr('Sair da conta') : tr('Fechar'), () => {
    if (!busy && discard()) dialog.close();
  });
  const reload = button(tr('Recarregar'), () => load(current?.id ?? ''));
  const actions = [list, save, restore, download, reload];
  let current: Company | undefined;
  let draft = blankCompany();
  let dirty = false,
    busy = false;
  const checks = draft.departments.map(({ place }, i) => {
    const check = h('input', { type: 'checkbox', attrs: { value: place } });
    const label = teams.get(place)!;
    flags.append(h('label', {}, check, h('span', { text: label })));
    check.onchange = () => {
      draft.departments[i].enabled = check.checked;
      const active = draft.departments.find((d) => d.enabled);
      showTeam(check.checked ? place : team.value === place ? active?.place : team.value);
      changed();
    };
    return check;
  });
  const activeTeam = () => draft.departments.find((d) => d.place === team.value && d.enabled);
  function showTeam(id?: string) {
    team.replaceChildren();
    for (const d of draft.departments)
      if (d.enabled) team.add(new Option(teams.get(d.place) + ' · ' + locations.get(d.place), d.place));
    if (id) team.value = id;
    if (team.selectedIndex < 0 && team.options.length) team.selectedIndex = 0;
    plan.value = activeTeam()?.plan ?? '';
    team.disabled = plan.disabled = !activeTeam();
    preview.hidden = true;
    const pages = [tr('Ideias'), tr('Plano de trabalho'), tr('Relatórios')];
    source.replaceChildren();
    notes = [];
    for (const [key, r] of rooms) {
      if (key.startsWith('live:') || r.place !== team.value) continue;
      r.notes.forEach((value, i) => {
        if (!value.trim()) return;
        const caption =
          (r.title || locations.get(r.place) + ' · ' + (Number(key.split(':')[1]) + 1)) + ' · ' + pages[i];
        source.add(new Option(caption, String(notes.length)));
        notes.push(value);
      });
    }
    imports.hidden = !notes.length;
  }
  let notes: string[] = [];
  const imports = h('div', { class: 'company-imports' }, source, copy);
  function compare() {
    const note = notes[source.selectedIndex],
      dest = activeTeam();
    if (!note || !dest) return;
    const next = [plan.value, note].filter(Boolean).join('\n\n');
    const apply = button(tr('Adicionar ao rascunho'), () => {
      dest.plan = plan.value = next;
      changed();
    });
    apply.disabled = next.length > plan.maxLength;
    preview.replaceChildren(
      h('strong', {
        text: [name.value || tr('Nova empresa'), workspace.value, team.selectedOptions[0].text].join(' · '),
      }),
      h('small', { text: tr('Plano atual') }),
      h('pre', { text: plan.value || '—' }),
      h('small', { text: tr('Nota a adicionar') }),
      h('pre', { text: note }),
      apply.disabled ? h('p', { text: tr('O plano ultrapassa 12.000 caracteres.') }) : apply,
      button(tr('Cancelar'), () => {
        preview.hidden = true;
      }),
    );
    preview.hidden = false;
  }
  function changed() {
    dirty = true;
    preview.hidden = true;
    status.textContent = tr('Alterações não salvas');
  }
  team.onchange = () => showTeam(team.value);
  source.onchange = () => {
    preview.hidden = true;
  };
  for (const [key, control] of Object.entries({ name, owner, workspace, brief, goal }) as [
    keyof Omit<CompanyDraft, 'departments'>,
    HTMLInputElement | HTMLTextAreaElement,
  ][]) {
    control.oninput = () => {
      draft[key] = control.value;
      changed();
    };
  }
  plan.oninput = () => {
    const d = activeTeam();
    if (d) {
      d.plan = plan.value;
      changed();
    }
  };
  function display(next: CompanyDraft, saved?: Company, selected?: string) {
    current = saved;
    draft = next;
    list.value = saved?.id ?? '';
    name.value = next.name;
    owner.value = next.owner;
    workspace.value = next.workspace;
    brief.value = next.brief;
    goal.value = next.goal;
    checks.forEach((el, i) => {
      el.checked = next.departments[i].enabled;
    });
    showTeam(selected);
    dirty = false;
    status.textContent = saved
      ? tr('Versão {0}', [saved.revision])
      : tr('Selecione pelo menos um departamento.');
  }
  function pending(value: boolean) {
    busy = value;
    for (const el of actions) el.disabled = value;
    body.disabled = value;
    if (value) status.textContent = tr('Carregando…');
  }
  function discard() {
    return !dirty || window.confirm(tr('Descartar alterações não salvas?'));
  }
  const options = new Map<string, CompanySummary>();
  function updateList() {
    list.replaceChildren(new Option(tr('Nova empresa'), ''));
    for (const c of options.values())
      list.add(new Option(c.name + ' · ' + c.workspace + ' · ' + c.id.slice(0, 6), c.id));
    list.value = current?.id ?? '';
  }
  async function load(id: string) {
    list.value = current?.id ?? '';
    if (busy || !discard()) return;
    pending(true);
    try {
      const data: CompanySummary[] = await request('');
      const saved: Company | undefined = id ? await request('/' + id) : undefined;
      options.clear();
      for (const row of data) options.set(row.id, row);
      updateList();
      display(saved ? parseCompany(saved)! : blankCompany(), saved);
    } catch (e) {
      status.textContent =
        e instanceof Error && e.message === '401' ? expired : tr('Não foi possível carregar as empresas.');
    } finally {
      pending(false);
    }
  }
  list.onchange = () => load(list.value);
  form.onsubmit = async (e) => {
    e.preventDefault();
    if (busy) return;
    const valid = parseCompany(draft);
    if (!valid) {
      status.textContent = tr('Preencha os campos obrigatórios e escolha um departamento.');
      return;
    }
    pending(true);
    try {
      const saved: Company = await request(current ? '/' + current.id : '', {
        method: current ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...valid, revision: current?.revision }),
      });
      options.set(saved.id, saved);
      updateList();
      display(parseCompany(saved)!, saved, team.value);
      status.textContent = tr('Salvo no servidor · versão {0}', [saved.revision]);
    } catch (e) {
      status.textContent =
        e instanceof Error && e.message === '401'
          ? expired
          : e instanceof Error && e.message === '409'
            ? tr('Outra aba salvou alterações. Exporte o rascunho antes de recarregar.')
            : tr('Gravação não confirmada. Confira a lista antes de tentar novamente.');
    } finally {
      pending(false);
    }
  };
  function exportFile() {
    const valid = parseCompany(draft);
    if (!valid) {
      status.textContent = tr('Preencha os campos obrigatórios e escolha um departamento.');
      return;
    }
    const link = h('a');
    link.download = 'office-' + (current?.id ?? 'draft') + '.json';
    link.href = URL.createObjectURL(new Blob([backupCompany(valid)], { type: 'application/json' }));
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  }
  picker.onchange = async () => {
    const file = picker.files?.[0];
    picker.value = '';
    if (!file || busy || !discard()) return;
    pending(true);
    try {
      const next = file.size <= companyLimit && restoreCompany(await file.text());
      if (!next) throw Error();
      display(next);
      changed();
      status.textContent = tr('Confira os dados. Salvar criará uma nova empresa.');
    } catch {
      status.textContent = tr('Arquivo de empresa inválido.');
    } finally {
      pending(false);
    }
  };
  body.append(
    h(
      'section',
      {},
      field(tr('Nome da empresa'), name),
      field(tr('Responsável pela empresa'), owner),
      field(tr('Espaço de trabalho'), workspace),
      field(tr('Resumo do negócio'), brief),
      field(tr('Objetivo atual'), goal),
    ),
    h(
      'section',
      {},
      h('strong', { text: tr('Departamentos') }),
      flags,
      team,
      field(tr('Plano de trabalho'), plan),
      imports,
      preview,
    ),
  );
  form.append(body, h('footer', {}, status, save));
  dialog.append(
    h('header', {}, h('strong', { text: title }), close),
    h('div', { class: 'company-tools' }, list, reload, download, restore, picker),
    h('p', {
      text: account
        ? tr('Planos desta conta. As notas locais vêm deste navegador. Salvar não inicia tarefas.')
        : tr('Quem usa este servidor local pode ver e editar os planos. Salvar não inicia tarefas.'),
    }),
    form,
  );
  dialog.onkeydown = (e) => e.stopPropagation();
  dialog.oncancel = (e) => {
    if (busy || !discard()) e.preventDefault();
  };
  dialog.onclose = () => {
    connection.close();
    dialog.remove();
  };
  display(draft);
  document.body.append(dialog);
  dialog.showModal();
  void load('');
}
