import { lounge, venues } from './lounge';
import { journey, type Routine } from './routes';
import { trail } from './effects';
import { tr } from '../../../../shared/i18n';
import { access } from '../../net/access';
import { MessageComposer } from '../composer';
import type { UiContext } from '../context';
import { aggregateTasks, statusLabel } from '../model';
import { safeLocalStorage } from '../prefs';
import { assign, restore, room, session, type Rooms } from './desks';
import { desks, interior } from './interior';

const composers = new WeakMap<UiContext, MessageComposer>();
export function business(ctx: UiContext, dialog: HTMLDialogElement, motion: HTMLInputElement) {
  const storage = access().remote ? null : safeLocalStorage(),
    key = 'qubit-office:workrooms:v1' + (ctx.store.mock ? ':demo' : '');
  let rooms: Rooms = new Map(),
    raw: string | null = null,
    damaged = false;
  try {
    raw = storage?.getItem(key) ?? null;
    rooms = restore(raw);
  } catch {
    damaged = true;
  }
  const root = document.createElement('div');
  root.className = 'town-work';
  root.hidden = true;
  dialog.append(root);
  function add<K extends keyof HTMLElementTagNameMap>(tag: K, parent: HTMLElement = root, text = '') {
    const e = document.createElement(tag);
    e.textContent = text;
    parent.append(e);
    return e;
  }
  function btn(parent: HTMLElement, label: string, fn: () => void) {
    const e = add('button', parent, label);
    e.onclick = fn;
    return e;
  }
  const line = () => add('div');
  const header = line(),
    title = add('strong', header),
    list = add('select', header);
  list.setAttribute('aria-label', tr('Sala de trabalho'));
  const create = add('form'),
    input = add('input', create);
  input.placeholder = tr('Nome do novo escritório');
  input.setAttribute('aria-label', input.placeholder);
  input.maxLength = 60;
  input.required = true;
  add('button', create, tr('Criar escritório'));
  const stage = add('canvas');
  stage.width = 384;
  stage.height = 160;
  stage.setAttribute('role', 'img');
  const actions = line();
  actions.className = 'town-actions';
  const player = add('small', actions);
  const keys: Routine[] = ['coffee', 'snack', 'show', 'wash', 'water'];
  let trip:
    | { play: ReturnType<typeof journey>; action: Routine; start: number; desk: number; id: string }
    | undefined;
  const choices = [
    tr('Pausa para café'),
    tr('Fazer um lanche'),
    tr('Assistir à ópera'),
    tr('Ir ao banheiro'),
    tr('Beber água'),
  ].map((label, i) =>
    btn(actions, label, () => {
      if (trip && !motion.checked) trail(choices[keys.indexOf(trip.action)], choices[i]);
      trip = {
        play: journey([[5, 12, 19][selected], 0], keys[i]),
        action: keys[i],
        start: performance.now(),
        desk: selected,
        id: here().desks[selected],
      };
      draw();
    }),
  );
  const row = line(),
    buttons = desks.map((_, i) =>
      btn(row, '', () => {
        selected = i;
        refresh();
      }),
    );
  const controls = line(),
    pick = add('select', controls);
  pick.setAttribute('aria-label', tr('Agente nesta mesa'));
  const open = btn(controls, tr('Abrir agente'), () => launch(false));
  const term = btn(controls, tr('Abrir o terminal'), () => launch(true));
  const info = add('p');
  info.className = 'town-info';
  const composer = composers.get(ctx) ?? new MessageComposer(ctx, 'town');
  composers.set(ctx, composer);
  composer.el.classList.add('ui-msg--drawer');
  root.append(composer.el);
  const tabs = line(),
    labels = [tr('Ideias'), tr('Plano de trabalho'), tr('Relatórios')];
  const notebook = labels.map((label, j) =>
    btn(tabs, label, () => {
      if (!motion.checked) trail(notebook[page], notebook[j]);
      page = j;
      loadNote();
    }),
  );
  tabs.className = 'town-actions';
  const report = add('div');
  const totals = add('p', report),
    tasks = add('ul', report);
  report.className = 'town-info';
  const notes = add('textarea');
  notes.rows = 3;
  notes.maxLength = 12000;
  const bottom = line(),
    saved = add('small', bottom);
  saved.setAttribute('role', 'status');
  const draft = btn(bottom, tr('Preparar mensagem'), () => {
    const a = currentAgent();
    if (!a || !composer.ready) return;
    const text = [title.textContent, list.selectedOptions[0].text, labels[page], notes.value].join('\n');
    if (!composer.prepareDraft(a.id, text))
      saved.textContent = tr('Verifique o rascunho existente ou reduza o texto.');
  });
  let place = '',
    selected = 0,
    page = 0,
    signature = '',
    timer = 0;
  const hotel = [tr('Recepção'), tr('1º andar · Administração'), tr('2º andar · Reuniões')];
  const here = () => rooms.get(list.value)!;
  const live = () =>
    !ctx.store.replaying && (ctx.store.connection === 'open' || ctx.store.mock)
      ? (ctx.store.snapshot?.agents ?? []).filter(
          (a) => a.kind === 'main' && a.status !== 'offline' && !ctx.dismissed.has(a.id),
        )
      : [];
  function currentAgent() {
    const id = here().desks[selected];
    return live().find((a) => session(a) === id && id === pick.value);
  }
  function canTerminal(qubit: boolean) {
    return (
      !!ctx.terminals?.available &&
      access().terminal &&
      (!qubit || (!access().remote && !!ctx.store.snapshot?.meta.terminal))
    );
  }
  function launch(terminal: boolean) {
    const a = currentAgent();
    if (!a || (terminal && !canTerminal(a.provider === 'qubit'))) return;
    dialog.close();
    ctx.select({ type: 'agent', id: a.id }, { focus: true });
    if (terminal) ctx.terminals?.open(a.id);
  }
  function save() {
    try {
      if (!storage || damaged || storage.getItem(key) !== raw) throw Error();
      const next = JSON.stringify([...rooms]);
      storage.setItem(key, next);
      raw = next;
      saved.textContent = tr('Salvo neste navegador');
    } catch {
      saved.textContent = tr('Não foi possível salvar. Copie suas notas antes de sair.');
    }
  }
  function loadNote() {
    notebook.forEach((b, j) => b.setAttribute('aria-pressed', String(j === page)));
    notes.value = here().notes[page];
    notes.setAttribute('aria-label', labels[page]);
    notes.placeholder = [
      tr('Perguntas, hipóteses e oportunidades'),
      tr('Objetivo, responsável, prazo e orçamento'),
      tr('Resultados, evidências e próximos passos'),
    ][page];
    report.hidden = page !== 2;
    if (page === 2) refresh();
    draft.disabled = !notes.value.trim();
  }
  notes.oninput = () => {
    here().notes[page] = notes.value;
    draft.disabled = !notes.value.trim();
    save();
  };
  function refresh() {
    if (root.hidden || !dialog.open) return;
    const roster = live(),
      agents = here().desks.map((id) => roster.find((a) => session(a) === id));
    const newSig = JSON.stringify(roster.map((a) => [session(a), a.name, a.roomId]).concat([here().desks]));
    if (signature !== newSig) {
      signature = newSig;
      pick.replaceChildren(new Option(tr('Mesa livre'), ''));
      for (const a of roster) {
        const project = ctx.store.snapshot?.rooms.find((r) => r.id === a.roomId)?.name;
        pick.add(
          new Option([a.name, a.provider ?? 'claude', project].filter(Boolean).join(' · '), session(a)),
        );
      }
      for (const id of here().desks)
        if (id && !roster.some((a) => session(a) === id)) pick.add(new Option(tr('Sessão indisponível'), id));
    }
    pick.value = here().desks[selected];
    buttons.forEach((b, j) => {
      const a = agents[j];
      b.textContent =
        j +
        1 +
        ' · ' +
        (a
          ? a.name + ' · ' + statusLabel(a.status)
          : here().desks[j]
            ? tr('Sessão indisponível')
            : tr('Mesa livre'));
      b.setAttribute('aria-pressed', String(j === selected));
    });
    const a = agents[selected];
    open.hidden = !a;
    term.hidden = !a || !canTerminal(a.provider === 'qubit');
    info.textContent = a
      ? [a.model, a.activity?.text ?? a.waitingFor ?? statusLabel(a.status)].filter(Boolean).join(' · ')
      : tr('Selecione uma sessão para trabalhar aqui.');
    composer.el.hidden = composer.render(a) === 'off';
    draft.hidden = !composer.ready;
    const active = agents.flatMap((a) => (a ? [a] : [])),
      progress = aggregateTasks(active);
    totals.textContent = tr('Ao vivo · {0} agentes · {1}/{2} tarefas concluídas · {3} em andamento', [
      active.length,
      progress.completed,
      progress.total,
      progress.inProgress,
    ]);
    if (page === 2) {
      tasks.replaceChildren();
      for (const member of active) {
        for (const task of member.tasks) {
          const marker = task.status === 'completed' ? '✓' : task.status === 'in_progress' ? '▶' : '○';
          add('li', tasks, marker + ' ' + member.name + ' · ' + task.title);
        }
      }
    }
    draw();
  }
  function draw() {
    const c = stage.getContext('2d');
    if (!c) return;
    const floor = hotel.findIndex((_, i) => list.value === 'hotel:' + i);
    const roster = live(),
      agents = here().desks.map((id) => roster.find((a) => session(a) === id));
    const a = agents[selected],
      id = here().desks[selected];
    const available = !id || (a?.status === 'idle' && !a.background);
    const now = performance.now();
    if (trip && (!available || trip.desk !== selected || trip.id !== id)) trip = undefined;
    const step = trip?.play(now - trip.start);
    if (!step) trip = undefined;
    if (!actions.hidden) {
      player.textContent = a?.name ?? (id ? tr('Sessão indisponível') : tr('Visitante local'));
      choices.forEach((b, j) => {
        b.disabled = !available;
        b.setAttribute('aria-pressed', String(trip?.action === keys[j]));
      });
    }
    const t = motion.checked ? 0 : now;
    interior(
      c,
      agents.map((a, i) => (trip && i === selected && !motion.checked ? undefined : a)),
      selected,
      floor < 0 ? 3 : floor,
      t,
    );
    if (!actions.hidden) lounge(c, place, t, motion.checked ? null : (step ?? null), trip?.action, a);
  }
  function enter() {
    trip = undefined;
    actions.hidden = !venues.includes(place);
    choices[2].hidden = place !== 'theatre' && place !== 'cinema';
    choices[2].textContent = place === 'cinema' ? tr('Cinema') : tr('Assistir à ópera');
    stage.height = actions.hidden ? 160 : 336;
    selected = 0;
    page = 0;
    signature = '';
    stage.setAttribute('aria-label', list.selectedOptions[0].text);
    loadNote();
    refresh();
  }
  list.onchange = enter;
  pick.onchange = () => {
    if (pick.value && !live().some((a) => session(a) === pick.value)) {
      refresh();
      return;
    }
    assign(rooms, list.value, selected, pick.value);
    save();
    refresh();
  };
  stage.onclick = (e) => {
    const x = (e.offsetX * 384) / stage.clientWidth,
      y = (e.offsetY * stage.height) / stage.clientHeight;
    if (y >= 160) {
      const i = x < 128 ? (x >= 88 ? 1 : 0) : x < 280 ? 2 : y >= 266 ? 4 : 3;
      if (!choices[i].hidden) choices[i].click();
      return;
    }
    const i = desks.findIndex((d) => x >= d - 12 && x < d + 76);
    if (i >= 0 && y >= 42 && y < 117) buttons[i].click();
  };
  create.onsubmit = (e) => {
    e.preventDefault();
    const name = input.value.trim();
    if (!name) return;
    const existing = [...list.options].find((o) => o.text === name);
    if (existing) {
      list.value = existing.value;
      input.value = '';
      enter();
      return;
    }
    const id = place + ':custom:' + crypto.getRandomValues(new Uint32Array(4)).join('-');
    rooms.set(id, room(place, name));
    list.add(new Option(name, id));
    list.value = id;
    input.value = '';
    save();
    enter();
  };
  function tick() {
    clearTimeout(timer);
    if (root.hidden || !dialog.open) return;
    if (!document.hidden) draw();
    timer = window.setTimeout(tick, motion.checked || document.hidden ? 1000 : !actions.hidden ? 50 : 150);
  }
  const off = [ctx.store.on('snapshot', refresh), ctx.store.on('connection', refresh)];
  function hide() {
    if (root.hidden) return;
    trip = undefined;
    root.hidden = true;
    clearTimeout(timer);
    composer.render(undefined);
  }
  dialog.addEventListener('close', () => {
    hide();
    off.forEach((f) => f());
  });
  return {
    hide,
    show(id: string, label: string) {
      place = id;
      title.textContent = label;
      root.hidden = false;
      saved.textContent = damaged
        ? tr('Não foi possível salvar. Copie suas notas antes de sair.')
        : tr('Notas e mesas locais · sem envio automático');
      list.replaceChildren();
      (place === 'hotel' ? hotel : [tr('Escritório')]).forEach((name, j) => {
        const k = place + ':' + j;
        if (!rooms.has(k)) rooms.set(k, room(place));
        list.add(new Option(name, k));
      });
      for (const [k, r] of rooms) if (r.place === place && r.title) list.add(new Option(r.title, k));
      enter();
      tick();
    },
  };
}
