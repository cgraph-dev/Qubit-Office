import { venueWorld } from './venueWorld';
import { serviceCue } from './serviceBay';
import type { AgentInfo } from '../../../../shared/types';
import { roomView } from './roomView';
import { lounge } from './lounge';
import { repertoire } from './repertoire';
import { palettes } from './performances';
import { journey, floor, type Point, type Routine } from './routes';
import { trail } from './effects';
import { tr } from '../../../../shared/i18n';
import { access } from '../../net/access';
import { MessageComposer } from '../composer';
import type { UiContext } from '../context';
import { aggregateTasks, statusLabel } from '../model';
import { safeLocalStorage } from '../prefs';
import { localRooms, syncProjects, assign, restore, room, session, type Rooms } from './desks';
import { desks, interior } from './interior';

const composers = new WeakMap<UiContext, MessageComposer>();
export function business(
  ctx: UiContext,
  dialog: HTMLDialogElement,
  motion: HTMLInputElement,
  visitors: () => AgentInfo[],
) {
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
  const native = document.createElement('canvas');
  native.hidden = true;
  native.className = 'town-native';
  dialog.append(native);
  const office = venueWorld(ctx, native, visitors, rooms);
  const catalog = repertoire();
  let theme: (typeof catalog)[number] = catalog[0];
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
  const keys: Routine[] = ['coffee', 'snack', 'show', 'wash', 'water', 'sit'];
  let trip:
    | { play: ReturnType<typeof journey>; action?: Routine; start: number; desk: number; id: string }
    | undefined;
  const choices = [
    tr('Pausa para café'),
    tr('Fazer um lanche'),
    tr('Assistir à ópera'),
    tr('Ir ao banheiro'),
    tr('Beber água'),
    tr('Sentar-se'),
  ].map((label, i) =>
    btn(actions, label, () => {
      if (trip?.action && !motion.checked) trail(choices[keys.indexOf(trip.action)], choices[i]);
      startTrip(keys[i]);
    }),
  );
  function startTrip(target: Routine | Point) {
    if (actions.hidden || choices[0].disabled) return;
    if (typeof target === 'string') ctx.citySound?.(target === 'show' ? 'arcade' : 'table');
    trip = {
      play: journey([[5, 12, 19][selected], 0], target),
      action: typeof target === 'string' ? target : undefined,
      start: performance.now(),
      desk: selected,
      id: here().desks[selected],
    };
    draw();
  }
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
  const deskView = document.createElement('div');
  deskView.className = 'town-desk-ui';
  deskView.hidden = true;
  const closeDesk = btn(deskView, '← ' + tr('Voltar à sala'), back);
  for (const el of [...root.children]) if (el !== stage && el !== actions) deskView.append(el);
  const scene = add('div');
  scene.className = 'town-room';
  scene.append(roomView(stage), actions);
  const toolbar = add('div', scene);
  toolbar.className = 'town-room-tools';
  const inspect = btn(toolbar, tr('Mesas de trabalho'), () => {
    scene.hidden = true;
    deskView.hidden = false;
    closeDesk.focus();
  });
  toolbar.append(actions);
  root.append(deskView);
  function back() {
    if (deskView.hidden) return false;
    deskView.hidden = true;
    scene.hidden = false;
    inspect.focus({ preventScroll: true });
    return true;
  }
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
  let unsaved = false;
  function save() {
    try {
      if (!storage || damaged || storage.getItem(key) !== raw) throw Error();
      const next = JSON.stringify(localRooms(rooms));
      storage.setItem(key, next);
      raw = next;
      unsaved = false;
      saved.textContent = tr('Salvo neste navegador');
    } catch {
      unsaved = true;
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
  function projectFloors() {
    const present = visitors();
    guestKey = JSON.stringify(present.map(session));
    const names = new Map((ctx.store.snapshot?.rooms ?? []).map((r) => [r.id, r.name]));
    syncProjects(rooms, place, present, names);
    const prefix = 'live:' + place + '/';
    const options = new Map(Array.from(list.options, (o) => [o.value, o]));
    for (const [k, r] of rooms) {
      if (!k.startsWith(prefix)) continue;
      if (r.desks.some(Boolean) || r.notes.some(Boolean) || list.value === k) {
        if (!options.has(k)) list.add(new Option('● ' + r.title, k));
      } else {
        options.get(k)?.remove();
        rooms.delete(k);
      }
    }
  }
  function refresh() {
    if (root.hidden || !dialog.open) return;
    projectFloors();
    pick.disabled = list.value.startsWith('live:');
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
  let guestKey = '';
  let automatic: { play: ReturnType<typeof journey>; action: Routine; start: number; id: string } | undefined;
  let turn = 0;
  function draw() {
    const c = stage.getContext('2d');
    if (!c) return;
    const floor = hotel.findIndex((_, i) => (i > 0 || place === 'hotel') && list.value === place + ':' + i);
    const roster = visitors(),
      agents = here().desks.map((id) => roster.find((a) => session(a) === id));
    const a = agents[selected],
      id = here().desks[selected];
    const available = !id || (a?.status === 'idle' && !a.background);
    const now = performance.now();
    if (trip && (!available || trip.desk !== selected || trip.id !== id)) trip = undefined;
    if (trip || motion.checked || actions.hidden) automatic = undefined;
    if (trip && !trip.play(now - trip.start)) trip = undefined;
    const onFloor = list.value === place + ':0' ? roster : agents.filter((v): v is AgentInfo => !!v);
    if (
      automatic &&
      (!onFloor.some((g) => g.id === automatic?.id) || !automatic.play(now - automatic.start))
    ) {
      automatic = undefined;
      turn++;
    }
    if (!automatic && !trip && !motion.checked && !actions.hidden && onFloor.length) {
      const guest = onFloor[turn % onFloor.length];
      const desk = agents.findIndex((g) => g?.id === guest.id);
      const routine = choices[2].hidden
        ? (['snack', 'coffee', 'sit'] as const)
        : ([keys[2], 'water', 'sit'] as const);
      const action = routine[turn % routine.length];
      automatic = {
        id: guest.id,
        action,
        start: now,
        play: journey([desk < 0 ? 12 : [5, 12, 19][desk], 0], action),
      };
    }
    const actor = automatic ? onFloor.find((g) => g.id === automatic?.id) : a;
    const active = trip ?? automatic;
    const step = active?.play(now - active.start);
    if (!actions.hidden) {
      player.textContent =
        automatic && actor
          ? actor.name + ' · ' + choices[keys.indexOf(automatic.action)].textContent
          : (a?.name ?? (id ? tr('Sessão indisponível') : tr('Visitante local')));
      choices.forEach((b, j) => {
        b.disabled = !available;
        b.setAttribute('aria-pressed', String(trip?.action === keys[j]));
      });
    }
    const t = motion.checked ? 0 : now;
    interior(
      c,
      agents.map((a) => (active && a && a.id === actor?.id && !motion.checked ? undefined : a)),
      selected,
      floor < 0 ? 3 : floor,
      t,
      floor < 0 ? palettes[theme[1]] : undefined,
    );
    if (!actions.hidden) {
      const guests = onFloor.filter(
        (guest) => !(active && guest.id === actor?.id) && !agents.some((desk) => desk?.id === guest.id),
      );
      lounge(
        c,
        place,
        t,
        motion.checked ? null : (step ?? null),
        active?.action,
        actor,
        theme,
        guests,
        keys[2] === 'service',
      );
    }
  }
  function enter() {
    automatic = undefined;
    turn = 0;
    trip = undefined;
    const site = catalog.find((cue) => cue[0] === place);
    if (site) theme = site;
    actions.hidden = !site;
    choices[2].hidden = ['hotel', 'restaurant', 'cafe'].includes(place);
    const service = list.value === place + ':0' ? serviceCue(place, catalog) : undefined;
    keys[2] = service ? 'service' : 'show';
    choices[2].textContent = service
      ? service[5]
      : place === 'cinema'
        ? tr('Cinema')
        : place === 'theatre'
          ? tr('Assistir à ópera')
          : tr('Ver a apresentação');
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
    if (pick.disabled) return;
    if (pick.value && !live().some((a) => session(a) === pick.value)) {
      refresh();
      return;
    }
    assign(rooms, list.value, selected, pick.value);
    save();
    refresh();
  };
  stage.onclick = (e) => {
    const scale = Math.min(stage.clientWidth / stage.width, stage.clientHeight / stage.height);
    const x = (e.offsetX - stage.clientWidth / 2) / scale + stage.width / 2,
      y = (e.offsetY - stage.clientHeight / 2) / scale + stage.height / 2;
    if (x < 0 || x >= stage.width || y < 0 || y >= stage.height) return;
    if (y >= 160) {
      const col = Math.floor(x / 16),
        row = Math.floor((y - 160) / 16);
      if (keys[2] === 'service' && col >= 9 && col <= 16 && y >= 180 && y < 240) choices[2].click();
      else if (floor.walkable(col, row)) startTrip([col, row]);
      else if (col === 2 && row === 7) choices[5].click();
      else if (row === 3 && col === 4) choices[0].click();
      else if (row === 3 && (col === 5 || col === 6)) choices[1].click();
      else if (col >= 9 && col <= 16 && row >= 2 && !choices[2].hidden) choices[2].click();
      else if (col >= 18 && row >= 2 && row <= 3) choices[3].click();
      else if (col === 22 && row === 8) choices[4].click();
      return;
    }
    const i = desks.findIndex((d) => x >= d - 12 && x < d + 76);
    if (i >= 0 && y >= 42 && y < 117) {
      buttons[i].click();
      inspect.click();
    }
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
    if (!document.hidden) {
      if (JSON.stringify(visitors().map(session)) !== guestKey) refresh();
      else draw();
    }
    timer = window.setTimeout(tick, motion.checked || document.hidden ? 1000 : !actions.hidden ? 50 : 150);
  }
  // Other tabs on this origin can create rooms and move reservations. Keep
  // this tab's visitors and active project seats, never replace an unsaved draft.
  function receive(event: StorageEvent) {
    if (!storage || event.storageArea !== storage || (event.key !== key && event.key !== null)) return;
    if (unsaved || damaged) return;
    try {
      // Read the latest value, as a second write may have overtaken the event.
      const current = storage.getItem(key);
      if (current === raw) return;
      const incoming = restore(current);
      for (const [k, r] of rooms) {
        if (k.startsWith('live:')) {
          const updated = incoming.get(k);
          if (updated) updated.desks = r.desks;
          else if (r.desks.some(Boolean) || list.value === k) {
            incoming.set(k, { ...r, notes: ['', '', ''] });
          }
        } else if (!r.title && !incoming.has(k)) incoming.set(k, room(r.place));
      }
      rooms.clear();
      for (const [k, r] of incoming) rooms.set(k, r);
      raw = current;
      office.invalidate();
      if (root.hidden || !list.options.length) return;
      const previous = list.value;
      for (const option of [...list.options]) if (!rooms.has(option.value)) option.remove();
      const keys = new Set([...list.options].map((o) => o.value));
      for (const [k, r] of rooms) {
        if (r.place === place && r.title && !k.startsWith('live:') && !keys.has(k))
          list.add(new Option(r.title, k));
      }
      if (list.value !== previous) enter();
      else {
        if (notes.value !== here().notes[page]) loadNote();
        refresh();
      }
      saved.textContent = tr('Notas e mesas locais · sem envio automático');
    } catch {
      damaged = true;
      saved.textContent = tr('Não foi possível salvar. Copie suas notas antes de sair.');
    }
  }
  if (storage) window.addEventListener('storage', receive);
  const off = [ctx.store.on('snapshot', refresh), ctx.store.on('connection', refresh)];
  function hide() {
    office.hide();
    if (root.hidden) return;
    trip = undefined;
    root.hidden = true;
    scene.hidden = false;
    deskView.hidden = true;
    clearTimeout(timer);
    composer.render(undefined);
  }
  dialog.addEventListener('close', () => {
    if (dialog.open) return;
    hide();
    window.removeEventListener('storage', receive);
    off.forEach((f) => f());
  });
  return {
    hide,
    back,
    native: office.show,
    inspect: () => inspect.click(),
    assigned() {
      if (root.hidden || !list.value) return [];
      return visitors().filter((a) => here().desks.includes(session(a)));
    },
    show(id: string, label: string) {
      place = id;
      title.textContent = label;
      root.hidden = false;
      saved.textContent = damaged || unsaved
        ? tr('Não foi possível salvar. Copie suas notas antes de sair.')
        : tr('Notas e mesas locais · sem envio automático');
      list.replaceChildren();
      const floors = [
        'tech',
        'hall',
        'hospital',
        'studio',
        'bank',
        'exchange',
        'brokerage',
        'school',
        'police',
        'airport',
      ];
      const names =
        place === 'hotel' ? hotel : [tr('Escritório'), ...(floors.includes(place) ? hotel.slice(1) : [])];
      names.forEach((name, j) => {
        const k = place + ':' + j;
        if (!rooms.has(k)) rooms.set(k, room(place));
        list.add(new Option(name, k));
      });
      for (const [k, r] of rooms)
        if (r.place === place && r.title && !k.startsWith('live:')) list.add(new Option(r.title, k));
      projectFloors();
      const firstLive = Array.from(list.options).find(
        (o) => o.value.startsWith('live:') && rooms.get(o.value)?.desks.some(Boolean),
      );
      // Hotel always opens at reception. Tech follows its first visiting team.
      if (firstLive && place === 'tech') list.value = firstLive.value;
      enter();
      tick();
    },
  };
}
